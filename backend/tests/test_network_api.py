
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_network_summary():
    response = client.get("/api/v1/network/summary")

    assert response.status_code == 200

    data = response.json()

    assert data["total_stations"] == 5
    assert data["total_tracks"] == 6
    assert data["total_trains"] == 15
    assert data["total_maintenance_teams"] == 4


def test_network_overview():
    response = client.get("/api/v1/network/overview")

    assert response.status_code == 200

    data = response.json()

    assert len(data["stations"]) == 5
    assert len(data["tracks"]) == 6
    assert len(data["trains"]) == 15
    assert len(data["maintenance_teams"]) == 4


def test_network_overview_train_types():
    response = client.get("/api/v1/network/overview")

    assert response.status_code == 200

    trains = response.json()["trains"]

    valid_types = {
        "express",
        "superfast",
        "passenger",
        "freight"
    }

    for train in trains:
        assert train["train_type"] in valid_types
