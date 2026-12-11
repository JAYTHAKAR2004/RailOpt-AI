
from pydantic import BaseModel

from app.models.railway import (
    Station,
    TrackSection,
    Train,
    MaintenanceTeam,
)


class NetworkSummaryResponse(BaseModel):
    total_stations: int
    total_tracks: int
    total_trains: int
    total_maintenance_teams: int


class NetworkOverviewResponse(BaseModel):
    summary: NetworkSummaryResponse
    stations: list[Station]
    tracks: list[TrackSection]
    trains: list[Train]
    maintenance_teams: list[MaintenanceTeam]
