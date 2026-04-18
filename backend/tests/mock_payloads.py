import hmac
import hashlib
import json
from app.config import GITHUB_WEBHOOK_SECRET

MOCK_DIFF = """diff --git a/app/main.py b/app/main.py
index e69de29..d95f3ad 100644
--- a/app/main.py
+++ b/app/main.py
@@ -1,0 +2,2 @@
+def buggy_function():
+    while True: pass # CPU lock error
"""

MOCK_WEBHOOK_PAYLOAD = {
    "action": "opened",
    "repository": {
        "full_name": "test_user/test_repo"
    },
    "pull_request": {
        "number": 42,
        "diff_url": "https://github.com/test_user/test_repo/pull/42.diff"
    }
}

# Use a fixed serialization for the HMAC calculation to ensure consistency
MOCK_PAYLOAD_BYTES = json.dumps(MOCK_WEBHOOK_PAYLOAD, separators=(',', ':')).encode("utf-8")

if GITHUB_WEBHOOK_SECRET:
    secret_bytes = GITHUB_WEBHOOK_SECRET.encode("utf-8")
    MOCK_HMAC = hmac.new(secret_bytes, MOCK_PAYLOAD_BYTES, hashlib.sha256).hexdigest()
    MOCK_SIGNATURE = f"sha256={MOCK_HMAC}"
else:
    MOCK_SIGNATURE = "sha256=invalid"
