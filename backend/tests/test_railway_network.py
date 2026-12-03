
import pytest

from app.simulation.network import RailwayNetwork

from app.models.railway import (
    Station,
    TrackSection,
    Train,
    TrainType,
    MaintenanceTeam,
)


@pytest.fixture
def network():
    railway = RailwayNetwork()

    railway.add_station(
        Station(
            station_id="S1",
            name="Ahmedabad",
            city="Ahmedabad"
        )
    )

    railway.add_station(
        Station(
            station_id="S2",
            name="Sabarmati",
            city="Ahmedabad"
        )
    )

    return railway


def test_add_station(network):
    assert len(network.stations) == 2


def test_duplicate_station(network):
    station = Station(
        station_id="S1",
        name="Ahmedabad",
        city="Ahmedabad"
    )

    with pytest.raises(ValueError):
        network.add_station(station)


def test_add_track(network):
    track = TrackSection(
        track_id="T1",
        source_station="S1",
        destination_station="S2",
        distance_km=8,
        capacity=2
    )

    network.add_track(track)

    assert len(network.tracks) == 1


def test_invalid_track_station(network):
    track = TrackSection(
        track_id="T1",
        source_station="S1",
        destination_station="S3",
        distance_km=10,
        capacity=1
    )

    with pytest.raises(ValueError):
        network.add_track(track)


def test_add_train(network):
    train = Train(
        train_id="TR001",
        train_name="Ahmedabad Express",
        train_type=TrainType.EXPRESS,
        priority=3,
        average_speed=80
    )

    network.add_train(train)

    assert network.get_train("TR001") is not None


def test_add_maintenance_team(network):
    team = MaintenanceTeam(
        team_id="MT001",
        team_name="Track Team A",
        specialization="Track Repair"
    )

    network.add_maintenance_team(team)

    assert len(network.maintenance_teams) == 1


def test_network_summary(network):
    summary = network.get_network_summary()

    assert summary["total_stations"] == 2
    assert summary["total_tracks"] == 0
    assert summary["total_trains"] == 0
