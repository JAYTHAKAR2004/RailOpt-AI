from fastapi.testclient import TestClient

from app.main import app
from app.services.network_service import railway_network

client = TestClient(app)


def test_get_all_tracks():
    response = client.get("/api/v1/tracks")

    assert response.status_code == 200
    assert len(response.json()) >= 6


def test_get_existing_track():
    response = client.get("/api/v1/tracks/TR001")

    assert response.status_code == 200
    assert response.json()["track_id"] == "TR001"


def test_get_nonexistent_track():
    response = client.get("/api/v1/tracks/UNKNOWN")

    assert response.status_code == 404


def test_create_track():
    track = {
        "track_id": "TRTEST",
        "source_station": "ST001",
        "destination_station": "ST005",
        "distance_km": 265.0,
        "capacity": 2
    }

    try:
        response = client.post("/api/v1/tracks", json=track)

        assert response.status_code == 201
        assert response.json()["track_id"] == "TRTEST"
    finally:
        railway_network.tracks.pop("TRTEST", None)


def test_duplicate_track():
    track = {
        "track_id": "TRTEST",
        "source_station": "ST001",
        "destination_station": "ST005",
        "distance_km": 265.0,
        "capacity": 2
    }

    try:
        first = client.post("/api/v1/tracks", json=track)
        second = client.post("/api/v1/tracks", json=track)

        assert first.status_code == 201
        assert second.status_code == 409
    finally:
        railway_network.tracks.pop("TRTEST", None)


def test_track_with_nonexistent_station():
    track = {
        "track_id": "TRTEST",
        "source_station": "ST999",
        "destination_station": "ST005",
        "distance_km": 265.0,
        "capacity": 2
    }

    response = client.post("/api/v1/tracks", json=track)

    assert response.status_code == 422