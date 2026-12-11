
from app.models.railway import (
    Station,
    TrackSection,
    Train,
    TrainType,
    MaintenanceTeam,
)
from app.simulation.network import RailwayNetwork


def create_demo_network() -> RailwayNetwork:
    """
    Initialize a synthetic railway network for development.
    This is not official Indian Railways infrastructure data.
    """

    network = RailwayNetwork()

    # 1. Railway stations
    stations = [
        Station(
            station_id="ST001",
            name="Ahmedabad Junction",
            city="Ahmedabad"
        ),
        Station(
            station_id="ST002",
            name="Gandhinagar Junction",
            city="Gandhinagar"
        ),
        Station(
            station_id="ST003",
            name="Himmatnagar Junction",
            city="Himmatnagar"
        ),
        Station(
            station_id="ST004",
            name="Vadodara Junction",
            city="Vadodara"
        ),
        Station(
            station_id="ST005",
            name="Surat Junction",
            city="Surat"
        ),
    ]

    for station in stations:
        network.add_station(station)

    # 2. Track sections
    tracks = [
        TrackSection(
            track_id="TR001",
            source_station="ST001",
            destination_station="ST002",
            distance_km=30.0,
            capacity=2
        ),
        TrackSection(
            track_id="TR002",
            source_station="ST002",
            destination_station="ST003",
            distance_km=65.0,
            capacity=2
        ),
        TrackSection(
            track_id="TR003",
            source_station="ST001",
            destination_station="ST004",
            distance_km=100.0,
            capacity=3
        ),
        TrackSection(
            track_id="TR004",
            source_station="ST004",
            destination_station="ST005",
            distance_km=150.0,
            capacity=3
        ),
        TrackSection(
            track_id="TR005",
            source_station="ST002",
            destination_station="ST004",
            distance_km=95.0,
            capacity=2
        ),
        TrackSection(
            track_id="TR006",
            source_station="ST003",
            destination_station="ST004",
            distance_km=120.0,
            capacity=1
        ),
    ]

    for track in tracks:
        network.add_track(track)

    # 3. Trains
    train_types = [
        TrainType.EXPRESS,
        TrainType.SUPERFAST,
        TrainType.PASSENGER,
        TrainType.FREIGHT,
    ]

    for i in range(1, 16):
        train = Train(
            train_id=f"TN{i:03d}",
            train_name=f"Demo Train {i:02d}",
            train_type=train_types[(i - 1) % len(train_types)],
            priority=((i - 1) % 5) + 1,
            average_speed=60.0 + ((i - 1) % 5) * 10
        )

        network.add_train(train)

    # 4. Maintenance teams
    teams = [
        MaintenanceTeam(
            team_id="MT001",
            team_name="Track Inspection Team",
            specialization="Track Inspection"
        ),
        MaintenanceTeam(
            team_id="MT002",
            team_name="Rail Repair Team",
            specialization="Rail Repair"
        ),
        MaintenanceTeam(
            team_id="MT003",
            team_name="Signal Maintenance Team",
            specialization="Signalling"
        ),
        MaintenanceTeam(
            team_id="MT004",
            team_name="Electrical Maintenance Team",
            specialization="Electrical Systems"
        ),
    ]

    for team in teams:
        network.add_maintenance_team(team)

    return network


# Shared in-memory network instance
railway_network = create_demo_network()
