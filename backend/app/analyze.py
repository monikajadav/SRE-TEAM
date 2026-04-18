import logging
import httpx
from typing import Optional
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, root_validator
from groq import Groq

from app.config import GROQ_API_KEY
from app.rag import fetch_hindsight_memories

logger = logging.getLogger("omni_sre.analyze")

router = APIRouter(tags=["Analyze"])

# ── Pydantic Models ─────────────────────────────────────────────────

class AnalyzeRequest(BaseModel):
    pr_url: Optional[str] = None
    raw_diff: Optional[str] = None
    workspace_id: str

    @root_validator(pre=True)
    def check_diff_source(cls, values):
        pr_url = values.get("pr_url")
        raw_diff = values.get("raw_diff")
        if not pr_url and not raw_diff:
            raise ValueError("Either 'pr_url' OR 'raw_diff' must be provided.")
        return values

class AnalyzeResponse(BaseModel):
    review: str

# ── Groq / xAI LLM Integration ──────────────────────────────────────

def call_groq_llm(prompt: str) -> str:
    """Send structured prompt to Groq (or xAI if a grok key is provided) and return the Markdown review."""
    messages = [
        {
            "role": "system",
            "content": "You are a Senior Site Reliability Engineer (SRE). Review the provided code diff focusing on:\n- Reliability risks\n- Deployment failures\n- Performance regressions\n- Security issues\n- Violations of past incidents\n\nYour response MUST be in Markdown and include a Summary section, Risk findings, and Recommended fixes."
        },
        {
            "role": "user",
            "content": prompt
        }
    ]

    try:
        if GROQ_API_KEY.startswith("xai-"):
            import httpx
            with httpx.Client(timeout=20.0) as client:
                response = client.post(
                    "https://api.x.ai/v1/chat/completions",
                    headers={
                        "Authorization": f"Bearer {GROQ_API_KEY}",
                        "Content-Type": "application/json"
                    },
                    json={
                        "model": "grok-2-latest",
                        "messages": messages
                    }
                )
                response.raise_for_status()
                return response.json()["choices"][0]["message"]["content"] or "AI review completed but response was empty."
        else:
            client = Groq(api_key=GROQ_API_KEY)
            response = client.chat.completions.create(
                model="llama3-70b-8192",
                messages=messages,
                timeout=20.0
            )
            return response.choices[0].message.content or "AI review completed but response was empty."
    except Exception as e:
        logger.exception("LLM call failed.")
        return "AI review temporarily unavailable."

# ── API Endpoint ────────────────────────────────────────────────────

@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze_code(request: AnalyzeRequest) -> AnalyzeResponse:
    """
    Accepts a GitHub PR URL or raw diff, retrieves past incidents context,
    and returns an AI code review using the Groq LLM.
    """
    # Step 1 & 2: Validate request & Get diff text
    diff_text = ""
    if request.raw_diff:
        diff_text = request.raw_diff
    elif request.pr_url:
        try:
            # GitHub appends .diff for unified diff view
            diff_url = request.pr_url if request.pr_url.endswith(".diff") else f"{request.pr_url}.diff"
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.get(diff_url)
                response.raise_for_status()
                diff_text = response.text
                if not diff_text.strip():
                    raise ValueError("Fetched diff is empty.")
        except Exception as exc:
            logger.exception("Failed to fetch diff from GitHub PR URL.")
            raise HTTPException(status_code=500, detail="Failed to fetch PR diff.") from exc

    if not diff_text.strip():
        raise HTTPException(status_code=500, detail="Diff text cannot be empty.")

    # Step 3: Fetch RAG memories
    try:
        memories = fetch_hindsight_memories(diff_text, request.workspace_id)
    except Exception as exc:
        logger.exception("Failed to fetch RAG memories.")
        raise HTTPException(status_code=500, detail="Failed to retrieve RAG context.") from exc

    # Step 4: Construct Secure Prompt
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

    # Step 5: Call Groq
    review = call_groq_llm(prompt)

    # Step 6: Return Markdown review
    return AnalyzeResponse(review=review)
