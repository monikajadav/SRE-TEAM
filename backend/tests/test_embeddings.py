import unittest
from unittest.mock import patch
from fastapi.testclient import TestClient
from app.main import app

class TestEmbeddings(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)

    @patch('app.embeddings.logger')
    @patch('app.main.generate_embedding')
    @patch('app.main.get_supabase_client')
    def test_embedding_sync(self, mock_get_supabase, mock_generate, mock_logger):
        # Mock Supabase
        mock_response = unittest.mock.Mock()
        mock_response.data = [{'id': '123', 'title': 'Test', 'description': 'desc', 'resolution': 'res'}]
        
        mock_supabase = unittest.mock.Mock()
        mock_get_supabase.return_value = mock_supabase
        mock_supabase.table.return_value.select.return_value.is_.return_value.execute.return_value = mock_response
        
        # Mock generation
        mock_generate.return_value = [0.1] * 384
        
        response = self.client.post('/api/embeddings/sync')
        self.assertEqual(response.status_code, 200)
        
        data = response.json()
        self.assertIn('processed', data)
        self.assertIn('updated', data)
        # 1 mock record processed & updated
        self.assertEqual(data["processed"], 1)
        self.assertEqual(data["updated"], 1)

    @patch('app.main.get_supabase_client')
    def test_embedding_sync_empty(self, mock_get_supabase):
        # Mock empty data
        mock_response = unittest.mock.Mock()
        mock_response.data = []
        
        mock_supabase = unittest.mock.Mock()
        mock_get_supabase.return_value = mock_supabase
        mock_supabase.table.return_value.select.return_value.is_.return_value.execute.return_value = mock_response
        
        response = self.client.post('/api/embeddings/sync')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["processed"], 0)
