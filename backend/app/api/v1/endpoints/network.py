
from fastapi import APIRouter

from app.services.network_service import railway_network
from app.schemas.network import (
    NetworkSummaryResponse,
    NetworkOverviewResponse,
)

router = APIRouter()


@router.get(
    "/network/summary",
    response_model=NetworkSummaryResponse,
    tags=["Railway Network"],
)
async def get_network_summary():
    return railway_network.get_network_summary()


@router.get(
    "/network/overview",
    response_model=NetworkOverviewResponse,
    tags=["Railway Network"],
)
async def get_network_overview():

    return {
        "summary": railway_network.get_network_summary(),
        "stations": list(railway_network.stations.values()),
        "tracks": list(railway_network.tracks.values()),
        "trains": list(railway_network.trains.values()),
        "maintenance_teams": list(
            railway_network.maintenance_teams.values()
        ),
    }
