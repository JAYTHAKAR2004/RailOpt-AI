
from enum import Enum

from pydantic import BaseModel, Field, ConfigDict, model_validator


class TrainType(str, Enum):
    EXPRESS = "express"
    SUPERFAST = "superfast"
    PASSENGER = "passenger"
    FREIGHT = "freight"


class Station(BaseModel):
    model_config = ConfigDict(extra="forbid")

    station_id: str = Field(min_length=2, max_length=10)
    name: str = Field(min_length=2, max_length=100)
    city: str = Field(min_length=2, max_length=100)


class TrackSection(BaseModel):
    model_config = ConfigDict(extra="forbid")

    track_id: str = Field(min_length=2, max_length=10)
    source_station: str
    destination_station: str
    distance_km: float = Field(gt=0)
    capacity: int = Field(ge=1)

    @model_validator(mode="after")
    def validate_stations(self):
        if self.source_station == self.destination_station:
            raise ValueError(
                "Source and destination must be different"
            )
        return self


class Train(BaseModel):
    model_config = ConfigDict(extra="forbid")

    train_id: str = Field(min_length=2, max_length=15)
    train_name: str = Field(min_length=2, max_length=100)
    train_type: TrainType
    priority: int = Field(ge=1, le=5)
    average_speed: float = Field(gt=0)


class MaintenanceTeam(BaseModel):
    model_config = ConfigDict(extra="forbid")

    team_id: str = Field(min_length=2, max_length=15)
    team_name: str = Field(min_length=2, max_length=100)
    specialization: str = Field(min_length=2)
    available: bool = True
