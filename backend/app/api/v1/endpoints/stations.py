
from fastapi import APIRouter, HTTPException, status

from app.models.railway import Station
from app.services.network_service import railway_network

router = APIRouter()


@router.get(
    "/stations",
    response_model=list[Station],
    tags=["Stations"],
)
async def get_all_stations():
    """Retrieve all railway stations."""

    return list(railway_network.stations.values())


@router.get(
    "/stations/{station_id}",
    response_model=Station,
    tags=["Stations"],
)
async def get_station(station_id: str):
    """Retrieve a railway station by its ID."""

    station = railway_network.get_station(station_id)

    if station is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Station {station_id} not found",
        )

    return station


@router.post(
    "/stations",
    response_model=Station,
    status_code=status.HTTP_201_CREATED,
    tags=["Stations"],
)
async def create_station(station: Station):
    """Register a new railway station."""

    try:
        railway_network.add_station(station)

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(exc),
        ) from exc

    return station
