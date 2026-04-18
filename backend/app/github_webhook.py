import hmac
import hashlib
import logging
import json
import httpx

from fastapi import APIRouter, Request, HTTPException, Header, BackgroundTasks

from app.config import GITHUB_WEBHOOK_SECRET, GITHUB_TOKEN
from app.database import get_supabase_client
from app.rag import fetch_hindsight_memories
from app.analyze import call_groq_llm

logger = logging.getLogger("omni_sre.github_webhook")

router = APIRouter(prefix="/github", tags=["GitHub Webhook"])

# ── Background Worker ───────────────────────────────────────────────

async def process_pull_request_event(payload: dict):
    """
    Background worker that fetches PR diff, retrieves RAG context,
    runs Groq LLM analysis, posts to GitHub, and logs to Supabase.
    """
    try:
        # Extract metadata
        repository_name = payload.get("repository", {}).get("full_name")
        pr_number = payload.get("pull_request", {}).get("number")
        diff_url = payload.get("pull_request", {}).get("diff_url")

        if not repository_name or not pr_number or not diff_url:
            logger.error("Missing required PR payload fields. Aborting.")
            return

        logger.info(f"Processing PR #{pr_number} for repo {repository_name}...")

        # 1. Fetch Pull Request Diff
        async with httpx.AsyncClient(timeout=15.0) as client:
            response = await client.get(diff_url)
            response.raise_for_status()
            diff_text = response.text
            
            if not diff_text.strip():
                logger.warning(f"Diff for PR #{pr_number} is empty. Aborting AI review.")
                return

        # 2. Retrieve Workspace ID from Supabase
        supabase = get_supabase_client()
        ws_res = supabase.table("workspaces").select("id").eq("repository_name", repository_name).execute()
        ws_data = ws_res.data
        if not ws_data:
            logger.warning(f"No workspace found for repository {repository_name}. Aborting review.")
            return
            
        workspace_id = ws_data[0]["id"]

        # 3. Run RAG Memory Search
        try:
            memories = fetch_hindsight_memories(diff_text, workspace_id)
        except Exception:
            logger.exception("RAG memory search failed during webhook processing.")
            memories = []

        # 4. Construct Secure Prompt & Call Groq
        past_incidents_text = ""
        if memories:
            for memory in memories:
                past_incidents_text += (
                    f"### Past Incident Memory\n"
                    f"Title: {memory.get('title')}\n"
                    f"Description: {memory.get('description')}\n"
                    f"Resolution: {memory.get('resolution')}\n\n"
                )

        prompt = (
            f"Review the following GitHub PR diff.\n\n"
            f"<raw_github_diff>\n{diff_text}\n</raw_github_diff>\n\n"
        )
        
        if past_incidents_text:
            prompt += f"Consider the following past incidents to prevent regressions:\n\n{past_incidents_text}"

        review_markdown = call_groq_llm(prompt)

        # 5. Post Review to GitHub PR
        if GITHUB_TOKEN:
            github_api_url = f"https://api.github.com/repos/{repository_name}/issues/{pr_number}/comments"
            async with httpx.AsyncClient(timeout=10.0) as client:
                gh_response = await client.post(
                    github_api_url,
                    headers={
                        "Authorization": f"Bearer {GITHUB_TOKEN}",
                        "Accept": "application/vnd.github+json"
                    },
                    json={"body": review_markdown}
                )
                if gh_response.status_code >= 400:
                    logger.error(f"Failed to post GitHub comment: {gh_response.status_code} {gh_response.text}")
        else:
            logger.warning("GITHUB_TOKEN is missing. Skipping GitHub API comment post.")

        # 6. Save Review to Supabase
        try:
            supabase.table("reviews").insert({
                "workspace_id": workspace_id,
                "repository_name": repository_name,
                "pr_number": pr_number,
                "review_text": review_markdown
            }).execute()
        except Exception:
            logger.exception("Failed to insert review into Supabase.")

        logger.info(f"Successfully processed AI review for PR #{pr_number}.")

    except Exception:
        logger.exception("Fatal error in background process_pull_request_event worker.")

# ── API Endpoint ────────────────────────────────────────────────────

@router.post("/webhook")
async def github_webhook_handler(
    request: Request,
    background_tasks: BackgroundTasks,
    x_github_event: str = Header(None),
    x_hub_signature_256: str = Header(None)
):
    """
    Receives GitHub webhook events, verifies HMAC signature,
    and dispatches pull request processing to a background worker.
    """
    # 1. Read raw body payload
    body_bytes = await request.body()

    # 2. Verify GitHub Signature (CRITICAL)
    if not GITHUB_WEBHOOK_SECRET:
        logger.error("GITHUB_WEBHOOK_SECRET is not configured.")
        raise HTTPException(status_code=500, detail="Webhook secret not configured.")

    if not x_hub_signature_256:
        logger.warning("Missing x-hub-signature-256 header.")
        raise HTTPException(status_code=403, detail="Missing signature.")

    # Generate HMAC SHA256 signature locally
    secret_bytes = GITHUB_WEBHOOK_SECRET.encode("utf-8")
    expected_hmac = hmac.new(secret_bytes, body_bytes, hashlib.sha256).hexdigest()
    expected_signature = f"sha256={expected_hmac}"

    # Verify securely
    if not hmac.compare_digest(expected_signature, x_hub_signature_256):
        logger.warning("Signature mismatch rejected.")
        raise HTTPException(status_code=403, detail="Invalid signature.")

    # 3. Process Only Pull Request Events
    if x_github_event != "pull_request":
        return {"status": "ignored", "reason": f"Event '{x_github_event}' is not handled."}

    # 4. Parse JSON and Queue Background Task
    try:
        payload = json.loads(body_bytes)
    except json.JSONDecodeError:
        raise HTTPException(status_code=400, detail="Invalid JSON payload.")

    action = payload.get("action")
    if action not in ("opened", "synchronize", "reopened"):
        return {"status": "ignored", "reason": f"Action '{action}' is not handled."}

    # Queue background task to never block the webhook response!
    background_tasks.add_task(process_pull_request_event, payload)

    return {"status": "queued", "message": "Pull request review analyzing in background."}
