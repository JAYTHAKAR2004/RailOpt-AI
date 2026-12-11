from fastapi import APIRouter

from app.api.v1.endpoints import (
    health,
    network,
    stations,
    tracks,
    trains,
)

api_router = APIRouter()

api_router.include_router(health.router)
api_router.include_router(network.router)
api_router.include_router(stations.router)
api_router.include_router(tracks.router)
api_router.include_router(trains.router)