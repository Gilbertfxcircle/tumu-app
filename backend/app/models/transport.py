"""Transport models: Vehicle, Route, RouteStop, StudentTransport."""

from datetime import date
from typing import Optional
from sqlalchemy import String, Integer, Date, Numeric, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
import uuid

from app.database import Base


def generate_uuid() -> str:
    return str(uuid.uuid4())


class Vehicle(Base):
    __tablename__ = "vehicles"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    school_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("schools.id"), nullable=False
    )
    registration: Mapped[str] = mapped_column(String(50), nullable=False)
    make_model: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    capacity: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    driver_name: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    driver_phone: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    insurance_expiry: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    status: Mapped[str] = mapped_column(String(50), default="active")


class Route(Base):
    __tablename__ = "routes"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    school_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("schools.id"), nullable=False
    )
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    vehicle_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("vehicles.id"), nullable=True
    )
    departure_time: Mapped[Optional[str]] = mapped_column(String(10), nullable=True)
    return_time: Mapped[Optional[str]] = mapped_column(String(10), nullable=True)
    fee_per_term: Mapped[Optional[float]] = mapped_column(Numeric(10, 2), nullable=True)

    stops = relationship("RouteStop", backref="route", lazy="selectin")


class RouteStop(Base):
    __tablename__ = "route_stops"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    route_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("routes.id"), nullable=False
    )
    stop_name: Mapped[str] = mapped_column(String(200), nullable=False)
    stop_order: Mapped[int] = mapped_column(Integer, nullable=False)
    pickup_time: Mapped[Optional[str]] = mapped_column(String(10), nullable=True)


class StudentTransport(Base):
    __tablename__ = "student_transport"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    student_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("students.id"), nullable=False
    )
    route_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("routes.id"), nullable=False
    )
    stop_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("route_stops.id"), nullable=True
    )
    term: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    year: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
