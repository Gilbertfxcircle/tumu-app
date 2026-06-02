"""Transport CRUD routes."""

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select, func, or_
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.database import get_db
from app.models.transport import Vehicle, Route, RouteStop, StudentTransport
from app.models.user import User
from app.schemas.transport import (
    VehicleCreate,
    VehicleUpdate,
    VehicleResponse,
    VehicleListResponse,
    RouteCreate,
    RouteUpdate,
    RouteResponse,
    RouteListResponse,
    RouteStopCreate,
    RouteStopResponse,
    StudentTransportCreate,
    StudentTransportResponse,
    StudentTransportListResponse,
)

router = APIRouter(prefix="/transport", tags=["Transport"])


# ─── Vehicles ───────────────────────────────────────────────────────────────────


@router.get("/vehicles", response_model=VehicleListResponse)
async def list_vehicles(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    status_filter: Optional[str] = Query(None, alias="status"),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List vehicles with pagination and optional filters."""
    query = select(Vehicle)

    if current_user.school_id:
        query = query.where(Vehicle.school_id == current_user.school_id)

    if search:
        query = query.where(Vehicle.registration.ilike(f"%{search}%"))

    if status_filter:
        query = query.where(Vehicle.status == status_filter)

    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    vehicles = result.scalars().all()

    pages = (total + page_size - 1) // page_size

    return VehicleListResponse(
        items=[VehicleResponse.model_validate(v) for v in vehicles],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@router.get("/vehicles/{vehicle_id}", response_model=VehicleResponse)
async def get_vehicle(
    vehicle_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single vehicle by ID."""
    query = select(Vehicle).where(Vehicle.id == vehicle_id)
    if current_user.school_id:
        query = query.where(Vehicle.school_id == current_user.school_id)

    result = await db.execute(query)
    vehicle = result.scalar_one_or_none()

    if not vehicle:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vehicle not found",
        )

    return VehicleResponse.model_validate(vehicle)


@router.post("/vehicles", response_model=VehicleResponse, status_code=status.HTTP_201_CREATED)
async def create_vehicle(
    data: VehicleCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new vehicle."""
    vehicle = Vehicle(
        school_id=data.school_id or current_user.school_id,
        registration=data.registration,
        make_model=data.make_model,
        capacity=data.capacity,
        driver_name=data.driver_name,
        driver_phone=data.driver_phone,
        insurance_expiry=data.insurance_expiry,
        status=data.status,
    )
    db.add(vehicle)
    await db.flush()
    await db.refresh(vehicle)

    return VehicleResponse.model_validate(vehicle)


@router.put("/vehicles/{vehicle_id}", response_model=VehicleResponse)
async def update_vehicle(
    vehicle_id: str,
    data: VehicleUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Update an existing vehicle."""
    query = select(Vehicle).where(Vehicle.id == vehicle_id)
    if current_user.school_id:
        query = query.where(Vehicle.school_id == current_user.school_id)

    result = await db.execute(query)
    vehicle = result.scalar_one_or_none()

    if not vehicle:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vehicle not found",
        )

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(vehicle, field, value)

    await db.flush()
    await db.refresh(vehicle)

    return VehicleResponse.model_validate(vehicle)


@router.delete("/vehicles/{vehicle_id}")
async def delete_vehicle(
    vehicle_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete a vehicle (soft delete by setting status to inactive)."""
    query = select(Vehicle).where(Vehicle.id == vehicle_id)
    if current_user.school_id:
        query = query.where(Vehicle.school_id == current_user.school_id)

    result = await db.execute(query)
    vehicle = result.scalar_one_or_none()

    if not vehicle:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vehicle not found",
        )

    vehicle.status = "inactive"
    await db.flush()

    return {"message": "Vehicle deleted successfully"}


# ─── Routes ─────────────────────────────────────────────────────────────────────


@router.get("/routes", response_model=RouteListResponse)
async def list_routes(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    vehicle_id: Optional[str] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List routes with pagination and optional vehicle filter."""
    query = select(Route)

    if current_user.school_id:
        query = query.where(Route.school_id == current_user.school_id)

    if vehicle_id:
        query = query.where(Route.vehicle_id == vehicle_id)

    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    routes = result.scalars().all()

    pages = (total + page_size - 1) // page_size

    return RouteListResponse(
        items=[RouteResponse.model_validate(r) for r in routes],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@router.get("/routes/{route_id}", response_model=RouteResponse)
async def get_route(
    route_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single route by ID with stops."""
    query = select(Route).where(Route.id == route_id)
    if current_user.school_id:
        query = query.where(Route.school_id == current_user.school_id)

    result = await db.execute(query)
    route = result.scalar_one_or_none()

    if not route:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Route not found",
        )

    return RouteResponse.model_validate(route)


@router.post("/routes", response_model=RouteResponse, status_code=status.HTTP_201_CREATED)
async def create_route(
    data: RouteCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new route with optional stops."""
    route = Route(
        school_id=data.school_id or current_user.school_id,
        name=data.name,
        description=data.description,
        vehicle_id=data.vehicle_id,
        departure_time=data.departure_time,
        return_time=data.return_time,
        fee_per_term=data.fee_per_term,
    )
    db.add(route)
    await db.flush()

    if data.stops:
        for stop_data in data.stops:
            stop = RouteStop(
                route_id=route.id,
                stop_name=stop_data.stop_name,
                stop_order=stop_data.stop_order,
                pickup_time=stop_data.pickup_time,
            )
            db.add(stop)

    await db.flush()
    await db.refresh(route)

    return RouteResponse.model_validate(route)


@router.put("/routes/{route_id}", response_model=RouteResponse)
async def update_route(
    route_id: str,
    data: RouteUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Update an existing route."""
    query = select(Route).where(Route.id == route_id)
    if current_user.school_id:
        query = query.where(Route.school_id == current_user.school_id)

    result = await db.execute(query)
    route = result.scalar_one_or_none()

    if not route:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Route not found",
        )

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(route, field, value)

    await db.flush()
    await db.refresh(route)

    return RouteResponse.model_validate(route)


@router.delete("/routes/{route_id}")
async def delete_route(
    route_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete a route."""
    query = select(Route).where(Route.id == route_id)
    if current_user.school_id:
        query = query.where(Route.school_id == current_user.school_id)

    result = await db.execute(query)
    route = result.scalar_one_or_none()

    if not route:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Route not found",
        )

    await db.delete(route)
    await db.flush()

    return {"message": "Route deleted successfully"}


# ─── Route Stops ─────────────────────────────────────────────────────────────────


@router.post("/routes/{route_id}/stops", response_model=RouteStopResponse, status_code=status.HTTP_201_CREATED)
async def add_route_stop(
    route_id: str,
    data: RouteStopCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Add a stop to a route."""
    query = select(Route).where(Route.id == route_id)
    if current_user.school_id:
        query = query.where(Route.school_id == current_user.school_id)

    result = await db.execute(query)
    route = result.scalar_one_or_none()

    if not route:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Route not found",
        )

    stop = RouteStop(
        route_id=route_id,
        stop_name=data.stop_name,
        stop_order=data.stop_order,
        pickup_time=data.pickup_time,
    )
    db.add(stop)
    await db.flush()
    await db.refresh(stop)

    return RouteStopResponse.model_validate(stop)


@router.delete("/routes/stops/{stop_id}")
async def delete_route_stop(
    stop_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete a route stop."""
    query = select(RouteStop).where(RouteStop.id == stop_id)
    result = await db.execute(query)
    stop = result.scalar_one_or_none()

    if not stop:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Route stop not found",
        )

    await db.delete(stop)
    await db.flush()

    return {"message": "Route stop deleted successfully"}


# ─── Student Transport ───────────────────────────────────────────────────────────


@router.post("/routes/{route_id}/assign-student", response_model=StudentTransportResponse, status_code=status.HTTP_201_CREATED)
async def assign_student_to_route(
    route_id: str,
    data: StudentTransportCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Assign a student to a route."""
    query = select(Route).where(Route.id == route_id)
    if current_user.school_id:
        query = query.where(Route.school_id == current_user.school_id)

    result = await db.execute(query)
    route = result.scalar_one_or_none()

    if not route:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Route not found",
        )

    assignment = StudentTransport(
        student_id=data.student_id,
        route_id=route_id,
        stop_id=data.stop_id,
        term=data.term,
        year=data.year,
    )
    db.add(assignment)
    await db.flush()
    await db.refresh(assignment)

    return StudentTransportResponse.model_validate(assignment)


@router.get("/routes/{route_id}/students", response_model=StudentTransportListResponse)
async def list_route_students(
    route_id: str,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List students assigned to a route."""
    query = select(StudentTransport).where(StudentTransport.route_id == route_id)

    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    assignments = result.scalars().all()

    pages = (total + page_size - 1) // page_size

    return StudentTransportListResponse(
        items=[StudentTransportResponse.model_validate(a) for a in assignments],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )
