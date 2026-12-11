from fastapi.testclient import TestClient

from app.main import app
from app.services.network_service import railway_network

client = TestClient(app)


def test_get_all_trains():
    response = client.get("/api/v1/trains")

    assert response.status_code == 200
    assert len(response.json()) >= 15
    assert any(train["train_id"] == "TN001" for train in response.json())


def test_get_existing_train():
    response = client.get("/api/v1/trains/TN001")

    assert response.status_code == 200
    assert response.json()["train_id"] == "TN001"
    assert response.json()["train_name"] == "Demo Train 01"


def test_get_nonexistent_train():
    response = client.get("/api/v1/trains/UNKNOWN")

    assert response.status_code == 404


def test_create_train():
    train = {
        "train_id": "TNTEST",
        "train_name": "Test Express",
        "train_type": "express",
        "priority": 2,
        "average_speed": 95.0,
    }

    try:
        response = client.post("/api/v1/trains", json=train)

        assert response.status_code == 201
        assert response.json() == train
    finally:
        railway_network.trains.pop("TNTEST", None)


def test_duplicate_train_id():
    train = {
        "train_id": "TNTEST",
        "train_name": "Test Express",
        "train_type": "express",
        "priority": 2,
        "average_speed": 95.0,
    }

    try:
        first_response = client.post("/api/v1/trains", json=train)
        second_response = client.post("/api/v1/trains", json=train)

        assert first_response.status_code == 201
        assert second_response.status_code == 409
    finally:
        railway_network.trains.pop("TNTEST", None)


def test_invalid_train_data():
    train = {
        "train_id": "A",
        "train_name": "Test Express",
        "train_type": "express",
        "priority": 2,
        "average_speed": -10.0,
    }

    response = client.post("/api/v1/trains", json=train)

    assert response.status_code == 422


def test_invalid_train_priority():
    train = {
        "train_id": "TNTEST",
        "train_name": "Test Express",
        "train_type": "express",
        "priority": 10,
        "average_speed": 95.0,
    }

    response = client.post("/api/v1/trains", json=train)

    assert response.status_code == 422


def test_invalid_train_type():
    train = {
        "train_id": "TNTEST",
        "train_name": "Test Express",
        "train_type": "bullet",
        "priority": 1,
        "average_speed": 220.0,
    }

    response = client.post("/api/v1/trains", json=train)

    assert response.status_code == 422

