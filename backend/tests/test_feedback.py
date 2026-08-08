import os
import requests
import pytest

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://navai-a11y-update.preview.emergentagent.com").rstrip("/")


def test_root():
    r = requests.get(f"{BASE_URL}/api/", timeout=15)
    assert r.status_code == 200
    assert "message" in r.json()


def test_feedback_create_full():
    payload = {"rating": 4, "message": "test", "route": "A -> B"}
    r = requests.post(f"{BASE_URL}/api/feedback", json=payload, timeout=15)
    assert r.status_code == 200, r.text
    data = r.json()
    assert "id" in data and isinstance(data["id"], str) and len(data["id"]) > 0
    assert "created_at" in data
    assert data["rating"] == 4
    assert data["message"] == "test"
    assert data["route"] == "A -> B"


def test_feedback_create_minimal():
    r = requests.post(f"{BASE_URL}/api/feedback", json={}, timeout=15)
    assert r.status_code == 200, r.text
    data = r.json()
    assert "id" in data
    assert "created_at" in data
    assert data["message"] == ""


def test_feedback_only_rating():
    r = requests.post(f"{BASE_URL}/api/feedback", json={"rating": 5}, timeout=15)
    assert r.status_code == 200, r.text
    d = r.json()
    assert d["rating"] == 5


def test_feedback_invalid_rating_type():
    r = requests.post(f"{BASE_URL}/api/feedback", json={"rating": "high"}, timeout=15)
    # Pydantic should reject non-int -> 422
    assert r.status_code in (422, 400)
