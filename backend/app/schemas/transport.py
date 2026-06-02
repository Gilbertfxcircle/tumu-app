"""Transport-related Pydantic schemas."""

from datetime import date
from typing import Optional, List
from pydantic import BaseModel, ConfigDict


class RouteStopCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    stop_name: str
    stop_order: int
    pickup_time: Optional[str] = None


class RouteStopResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    route_id: str
    stop_name: str
    stop_order: int
    pickup_time: Optional[str] = None


class VehicleCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    school_id: Optional[str] = None
    registration: str
    make_model: Optional[str] = None
    capacity: Optional[int] = None
    driver_name: Optional[str] = None
    driver_phone: Optional[str] = None
    insurance_expiry: Optional[date] = None
    status: str = "active"


class VehicleUpdate(BaseModel):
    model_config = ConfigDict(strict=False)

    registration: Optional[str] = None
    make_model: Optional[str] = None
    capacity: Optional[int] = None
    driver_name: Optional[str] = None
    driver_phone: Optional[str] = None
    insurance_expiry: Optional[date] = None
    status: Optional[str] = None


class VehicleResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    school_id: str
    registration: str
    make_model: Optional[str] = None
    capacity: Optional[int] = None
    driver_name: Optional[str] = None
    driver_phone: Optional[str] = None
    insurance_expiry: Optional[date] = None
    status: str


class VehicleListResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    items: List[VehicleResponse]
    total: int
    page: int
    page_size: int
    pages: int


class RouteCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    school_id: Optional[str] = None
    name: str
    description: Optional[str] = None
    vehicle_id: Optional[str] = None
    departure_time: Optional[str] = None
    return_time: Optional[str] = None
    fee_per_term: Optional[float] = None
    stops: Optional[List[RouteStopCreate]] = None


class RouteUpdate(BaseModel):
    model_config = ConfigDict(strict=False)

    name: Optional[str] = None
    description: Optional[str] = None
    vehicle_id: Optional[str] = None
    departure_time: Optional[str] = None
    return_time: Optional[str] = None
    fee_per_term: Optional[float] = None


class RouteResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    school_id: str
    name: str
    description: Optional[str] = None
    vehicle_id: Optional[str] = None
    departure_time: Optional[str] = None
    return_time: Optional[str] = None
    fee_per_term: Optional[float] = None
    stops: List[RouteStopResponse] = []


class RouteListResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    items: List[RouteResponse]
    total: int
    page: int
    page_size: int
    pages: int


class StudentTransportCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    student_id: str
    stop_id: Optional[str] = None
    term: Optional[str] = None
    year: Optional[int] = None


class StudentTransportResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    student_id: str
    route_id: str
    stop_id: Optional[str] = None
    term: Optional[str] = None
    year: Optional[int] = None


class StudentTransportListResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    items: List[StudentTransportResponse]
    total: int
    page: int
    page_size: int
    pages: int
