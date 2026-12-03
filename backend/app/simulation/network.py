
from typing import Dict

from app.models.railway import (
    Station,
    TrackSection,
    Train,
    MaintenanceTeam,
)


class RailwayNetwork:

    def __init__(self):
        self.stations: Dict[str, Station] = {}
        self.tracks: Dict[str, TrackSection] = {}
        self.trains: Dict[str, Train] = {}
        self.maintenance_teams: Dict[str, MaintenanceTeam] = {}

    # Register a railway station
    def add_station(self, station: Station) -> None:
        if station.station_id in self.stations:
            raise ValueError(
                f"Station {station.station_id} already exists"
            )

        self.stations[station.station_id] = station

    # Register a track section
    def add_track(self, track: TrackSection) -> None:
        if track.track_id in self.tracks:
            raise ValueError(
                f"Track {track.track_id} already exists"
            )

        if track.source_station not in self.stations:
            raise ValueError(
                f"Source station {track.source_station} does not exist"
            )

        if track.destination_station not in self.stations:
            raise ValueError(
                f"Destination station {track.destination_station} does not exist"
            )

        self.tracks[track.track_id] = track

    # Register a train
    def add_train(self, train: Train) -> None:
        if train.train_id in self.trains:
            raise ValueError(
                f"Train {train.train_id} already exists"
            )

        self.trains[train.train_id] = train

    # Register a maintenance team
    def add_maintenance_team(
        self,
        team: MaintenanceTeam
    ) -> None:

        if team.team_id in self.maintenance_teams:
            raise ValueError(
                f"Maintenance team {team.team_id} already exists"
            )

        self.maintenance_teams[team.team_id] = team

    # Retrieve a station
    def get_station(self, station_id: str):
        return self.stations.get(station_id)

    # Retrieve a track
    def get_track(self, track_id: str):
        return self.tracks.get(track_id)

    # Retrieve a train
    def get_train(self, train_id: str):
        return self.trains.get(train_id)

    # Generate network summary
    def get_network_summary(self) -> dict:
        return {
            "total_stations": len(self.stations),
            "total_tracks": len(self.tracks),
            "total_trains": len(self.trains),
            "total_maintenance_teams": len(
                self.maintenance_teams
            ),
        }
