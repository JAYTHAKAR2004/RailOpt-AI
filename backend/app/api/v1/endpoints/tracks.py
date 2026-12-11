
from fastapi import APIRouter, HTTPException, status

from app.models.railway import TrackSection
from app.services.network_service import railway_network

router = APIRouter()


@router.get(
    "/tracks",
    response_model=list[TrackSection],
    tags=["Tracks"],
)
async def get_all_tracks():
    """Retrieve all railway track sections."""

    return list(railway_network.tracks.values())


@router.get(
    "/tracks/{track_id}",
    response_model=TrackSection,
    tags=["Tracks"],
)
async def get_track(track_id: str):
    """Retrieve a track section by its ID."""

    track = railway_network.get_track(track_id)

    if track is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Track {track_id} not found",
        )

    return track


@router.post(
    "/tracks",
    response_model=TrackSection,
    status_code=status.HTTP_201_CREATED,
    tags=["Tracks"],
)
async def create_track(track: TrackSection):
    """Register a new railway track section."""

    if railway_network.get_track(track.track_id) is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Track {track.track_id} already exists",
        )

    if railway_network.get_station(track.source_station) is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Source station {track.source_station} does not exist",
        )

    if railway_network.get_station(track.destination_station) is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=(
                f"Destination station "
                f"{track.destination_station} does not exist"
            ),
        )

    railway_network.add_track(track)

    return track
