import unittest
from unittest.mock import patch
from fastapi.testclient import TestClient
from app.main import app
from tests.mock_payloads import MOCK_DIFF

class TestAnalyze(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)

    @patch('app.analyze.fetch_hindsight_memories')
    @patch('app.analyze.call_groq_llm')
    def test_analyze_api(self, mock_llm, mock_rag):
        mock_rag.return_value = []
        mock_llm.return_value = "# AI Review\nLooks good!"
        
        payload = {
            "workspace_id": "ws-123",
            "raw_diff": MOCK_DIFF
        }
        response = self.client.post('/api/analyze', json=payload)
        self.assertEqual(response.status_code, 200)
        self.assertIn('review', response.json())
        self.assertEqual(response.json()['review'], "# AI Review\nLooks good!")

    def test_analyze_missing_fields(self):
        # Missing workspace_id
        payload = {
            "raw_diff": MOCK_DIFF
        }
        response = self.client.post('/api/analyze', json=payload)
        self.assertEqual(response.status_code, 422)

    def test_analyze_no_diff(self):
        payload = {
            "workspace_id": "ws-123"
        }
        response = self.client.post('/api/analyze', json=payload)
        # Should fail due to root_validator in AnalyzeRequest
        self.assertEqual(response.status_code, 422)
