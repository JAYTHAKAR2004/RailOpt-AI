
import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.services.network_service import railway_network

client = TestClient(app)


def test_get_all_stations():
    response = client.get("/api/v1/stations")

    assert response.status_code == 200
    assert len(response.json()) >= 5
    assert any(
        station["station_id"] == "ST001"
        for station in response.json()
    )


def test_get_existing_station():
    response = client.get("/api/v1/stations/ST001")

    assert response.status_code == 200
    assert response.json()["name"] == "Ahmedabad Junction"


def test_get_nonexistent_station():
    response = client.get("/api/v1/stations/UNKNOWN")

    assert response.status_code == 404


def test_create_station():
    station = {
        "station_id": "STTEST",
        "name": "Test Junction",
        "city": "Test City"
    }

    try:
        response = client.post("/api/v1/stations", json=station)

        assert response.status_code == 201
        assert response.json() == station

    finally:
        railway_network.stations.pop("STTEST", None)


def test_duplicate_station():
    station = {
        "station_id": "STTEST",
        "name": "Test Junction",
        "city": "Test City"
    }

    try:
        first_response = client.post(
            "/api/v1/stations",
            json=station
        )

        assert first_response.status_code == 201

        second_response = client.post(
            "/api/v1/stations",
            json=station
        )

        assert second_response.status_code == 409

    finally:
        railway_network.stations.pop("STTEST", None)


def test_invalid_station_data():
    station = {
        "station_id": "A",
        "name": "Test Junction",
        "city": "Test City"
    }

    response = client.post("/api/v1/stations", json=station)

    assert response.status_code == 422
