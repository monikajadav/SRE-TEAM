import unittest
from unittest.mock import patch
from app.rag import fetch_hindsight_memories

class TestRAG(unittest.TestCase):
    @patch('app.rag.get_supabase_client')
    @patch('app.rag.generate_embedding')
    def test_fetch_memories(self, mock_gen, mock_db):
        mock_gen.return_value = [0.1] * 384
        
        mock_res = unittest.mock.Mock()
        # RPC returns data in rows format
        mock_res.data = [{'id': 'm1', 'title': 'Memory 1', 'description': 'desc', 'resolution': 'res', 'similarity': 0.9}]
        
        mock_supabase = unittest.mock.Mock()
        mock_db.return_value = mock_supabase
        mock_supabase.rpc.return_value.execute.return_value = mock_res
        
        memories = fetch_hindsight_memories('hello world', 'ws-123')
        self.assertEqual(len(memories), 1)
        # app/rag.py প্রকল্পের শুধুমাত্র title, description, resolution
        self.assertEqual(memories[0]['title'], 'Memory 1')
        self.assertNotIn('id', memories[0])

    @patch('app.rag.get_supabase_client')
    @patch('app.rag.generate_embedding')
    def test_fetch_empty_memories(self, mock_gen, mock_db):
        mock_gen.return_value = [0.1] * 384
        
        mock_res = unittest.mock.Mock()
        mock_res.data = []
        
        mock_supabase = unittest.mock.Mock()
        mock_db.return_value = mock_supabase
        mock_supabase.rpc.return_value.execute.return_value = mock_res
        
        memories = fetch_hindsight_memories('hello world', 'ws-empty')
        self.assertEqual(len(memories), 0)

    @patch('app.rag.generate_embedding')
    def test_fetch_rag_failure(self, mock_gen):
        # app/rag.py প্রকল্পের broad try-except returns [] on failure
        mock_gen.side_effect = Exception("Vectorization failed")
        memories = fetch_hindsight_memories('failure test', 'ws-failure')
        self.assertEqual(memories, [])
