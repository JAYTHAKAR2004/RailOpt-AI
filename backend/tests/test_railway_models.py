
import pytest
from pydantic import ValidationError

from app.models.railway import (
    Station,
    TrackSection,
    Train,
    TrainType,
    MaintenanceTeam,
)


def test_station_creation():
    station = Station(
        station_id="S1",
        name="Ahmedabad",
        city="Ahmedabad"
    )

    assert station.station_id == "S1"
    assert station.name == "Ahmedabad"


def test_track_section_creation():
    track = TrackSection(
        track_id="T1",
        source_station="S1",
        destination_station="S2",
        distance_km=18.5,
        capacity=2
    )

    assert track.distance_km == 18.5
    assert track.capacity == 2


def test_invalid_track_distance():
    with pytest.raises(ValidationError):
        TrackSection(
            track_id="T1",
            source_station="S1",
            destination_station="S2",
            distance_km=-5,
            capacity=1
        )


def test_same_source_and_destination():
    with pytest.raises(ValidationError):
        TrackSection(
            track_id="T1",
            source_station="S1",
            destination_station="S1",
            distance_km=10,
            capacity=1
        )


def test_train_creation():
    train = Train(
        train_id="TR001",
        train_name="Ahmedabad Express",
        train_type=TrainType.EXPRESS,
        priority=3,
        average_speed=80
    )

    assert train.priority == 3
    assert train.train_type == TrainType.EXPRESS


def test_invalid_train_priority():
    with pytest.raises(ValidationError):
        Train(
            train_id="TR001",
            train_name="Express",
            train_type=TrainType.EXPRESS,
            priority=10,
            average_speed=80
        )


def test_maintenance_team_creation():
    team = MaintenanceTeam(
        team_id="MT001",
        team_name="Track Team A",
        specialization="Track Repair"
    )

    assert team.available is True
