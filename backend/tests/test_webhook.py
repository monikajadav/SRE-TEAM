import unittest
import json
from unittest.mock import patch
from fastapi.testclient import TestClient
from app.main import app
from tests.mock_payloads import MOCK_WEBHOOK_PAYLOAD, MOCK_SIGNATURE, MOCK_PAYLOAD_BYTES

class TestWebhook(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)

    def test_invalid_signature(self):
        response = self.client.post(
            '/github/webhook',
            content=MOCK_PAYLOAD_BYTES,
            headers={
                "x-github-event": "pull_request",
                "x-hub-signature-256": "sha256=invalid123456"
            }
        )
        self.assertEqual(response.status_code, 403)
        
    def test_valid_signature_non_pr(self):
        response = self.client.post(
            '/github/webhook',
            content=MOCK_PAYLOAD_BYTES,
            headers={
                "x-github-event": "push",
                "x-hub-signature-256": MOCK_SIGNATURE
            }
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['status'], 'ignored')

    @patch('app.github_webhook.BackgroundTasks.add_task')
    def test_valid_signature_pr_event(self, mock_add_task):
        response = self.client.post(
            '/github/webhook',
            content=MOCK_PAYLOAD_BYTES,
            headers={
                "x-github-event": "pull_request",
                "x-hub-signature-256": MOCK_SIGNATURE
            }
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['status'], 'queued')
        mock_add_task.assert_called_once()

    def test_unsupported_action(self):
        # We need to re-sign for this specific test case since we changed the payload
        from app.config import GITHUB_WEBHOOK_SECRET
        import hmac
        import hashlib
        
        payload = MOCK_WEBHOOK_PAYLOAD.copy()
        payload["action"] = "closed"
        payload_bytes = json.dumps(payload, separators=(',', ':')).encode("utf-8")
        
        signature = "sha256=invalid"
        if GITHUB_WEBHOOK_SECRET:
            signature = f"sha256={hmac.new(GITHUB_WEBHOOK_SECRET.encode('utf-8'), payload_bytes, hashlib.sha256).hexdigest()}"

        response = self.client.post(
            '/github/webhook',
            content=payload_bytes,
            headers={
                "x-github-event": "pull_request",
                "x-hub-signature-256": signature
            }
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['status'], 'ignored')
        self.assertIn('Action \'closed\' is not handled', response.json()['reason'])
