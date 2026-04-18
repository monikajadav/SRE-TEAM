import unittest
from fastapi.testclient import TestClient
from app.main import app

class TestHealth(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)

    def test_health_check(self):
        response = self.client.get('/api/health')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['status'], 'ok')

    def test_docs_accessible(self):
        response = self.client.get('/docs')
        self.assertEqual(response.status_code, 200)
