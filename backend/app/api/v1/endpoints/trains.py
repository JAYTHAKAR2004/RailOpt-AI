from fastapi import APIRouter, HTTPException, status

from app.models.railway import Train
from app.services.network_service import railway_network

router = APIRouter()


@router.get(
    "/trains",
    response_model=list[Train],
    tags=["Trains"],
)
async def get_all_trains() -> list[Train]:
    """Retrieve all registered trains."""

    return list(railway_network.trains.values())


@router.get(
    "/trains/{train_id}",
    response_model=Train,
    tags=["Trains"],
)
async def get_train(train_id: str) -> Train:
    """Retrieve a train by its ID."""

    train = railway_network.get_train(train_id)

    if train is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Train {train_id} not found",
        )

    return train


@router.post(
    "/trains",
    response_model=Train,
    status_code=status.HTTP_201_CREATED,
    tags=["Trains"],
)
async def create_train(train: Train) -> Train:
    """Register a new train in the railway network."""

    if railway_network.get_train(train.train_id) is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Train {train.train_id} already exists",
        )

    railway_network.add_train(train)

    return train

