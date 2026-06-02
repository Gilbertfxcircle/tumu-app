"""Dormitory-related Pydantic schemas."""

from datetime import date
from typing import Optional, List
from pydantic import BaseModel, ConfigDict


class RoomCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    room_number: str
    capacity: Optional[int] = None
    floor: Optional[int] = None


class RoomResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    dormitory_id: str
    room_number: str
    capacity: Optional[int] = None
    current_occupancy: int
    floor: Optional[int] = None


class RoomListResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    items: List[RoomResponse]
    total: int
    page: int
    page_size: int
    pages: int


class BedAllocationCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    student_id: str
    bed_number: Optional[str] = None


class BedAllocationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    room_id: str
    student_id: str
    bed_number: Optional[str] = None
    allocated_date: Optional[date] = None
    vacated_date: Optional[date] = None
    status: str


class BedAllocationListResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    items: List[BedAllocationResponse]
    total: int
    page: int
    page_size: int
    pages: int


class DormitoryCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    name: str
    gender: Optional[str] = None
    capacity: Optional[int] = None
    warden_id: Optional[str] = None
    floor_count: Optional[int] = None


class DormitoryUpdate(BaseModel):
    model_config = ConfigDict(strict=False)

    name: Optional[str] = None
    gender: Optional[str] = None
    capacity: Optional[int] = None
    warden_id: Optional[str] = None
    floor_count: Optional[int] = None


class DormitoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    school_id: str
    name: str
    gender: Optional[str] = None
    capacity: Optional[int] = None
    warden_id: Optional[str] = None
    floor_count: Optional[int] = None
    rooms: List[RoomResponse] = []


class DormitoryListResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    items: List[DormitoryResponse]
    total: int
    page: int
    page_size: int
    pages: int


class DormitoryOccupancyStat(BaseModel):
    model_config = ConfigDict(strict=False)

    dormitory_id: str
    dormitory_name: str
    total_capacity: int
    total_occupied: int
    occupancy_percentage: float


class OccupancyStatsResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    total_capacity: int
    total_occupied: int
    occupancy_percentage: float
    by_dormitory: List[DormitoryOccupancyStat]
