"""Backend tests for /api/assistant/ask (Gemini fallback graceful behavior)."""
import os
import pytest
import requests

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://navai-a11y-update.preview.emergentagent.com').rstrip('/')


@pytest.fixture
def api():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


class TestAssistantAsk:
    def test_assistant_ask_returns_200_with_answer_field(self, api):
        r = api.post(f"{BASE_URL}/api/assistant/ask",
                     json={"question": "hello", "lang": "en"}, timeout=20)
        assert r.status_code == 200, r.text
        data = r.json()
        assert "answer" in data
        # With no key, answer should be None and source disabled
        assert data.get("source") in ("disabled", "gemini", "error")

    def test_assistant_ask_disabled_when_no_key(self, api):
        r = api.post(f"{BASE_URL}/api/assistant/ask",
                     json={"question": "why is indoor nav useful?", "lang": "en"}, timeout=20)
        assert r.status_code == 200
        data = r.json()
        # GEMINI_API_KEY is empty in env => must return disabled+null
        assert data["answer"] is None
        assert data["source"] == "disabled"

    def test_assistant_ask_te_lang(self, api):
        r = api.post(f"{BASE_URL}/api/assistant/ask",
                     json={"question": "hi", "lang": "te"}, timeout=20)
        assert r.status_code == 200
        assert "answer" in r.json()

    def test_assistant_ask_missing_lang_defaults(self, api):
        r = api.post(f"{BASE_URL}/api/assistant/ask",
                     json={"question": "hi"}, timeout=20)
        assert r.status_code == 200
        assert "answer" in r.json()

    def test_assistant_ask_never_500(self, api):
        # Pathological inputs should never 500
        for q in ["", "x" * 2000, "!!@#$$%^&*()", "🚀🚀🚀"]:
            r = api.post(f"{BASE_URL}/api/assistant/ask",
                         json={"question": q, "lang": "en"}, timeout=20)
            assert r.status_code != 500, f"500 for q={q!r}: {r.text}"


class TestFeedbackRegression:
    def test_feedback_post(self, api):
        r = api.post(f"{BASE_URL}/api/feedback",
                     json={"rating": 5, "message": "TEST_regression", "route": "/"}, timeout=15)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["message"] == "TEST_regression"
        assert "id" in data


class TestRoot:
    def test_root(self, api):
        r = api.get(f"{BASE_URL}/api/", timeout=15)
        assert r.status_code == 200
        assert r.json().get("message") == "Hello World"
