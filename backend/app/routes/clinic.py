"""Clinic CRUD routes."""

from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.database import get_db
from app.models.clinic import ClinicVisit, MedicalRecord
from app.models.user import User
from app.schemas.clinic import (
    ClinicVisitCreate,
    ClinicVisitUpdate,
    ClinicVisitResponse,
    ClinicVisitListResponse,
    MedicalRecordCreate,
    MedicalRecordUpdate,
    MedicalRecordResponse,
    MedicalRecordListResponse,
)

router = APIRouter(prefix="/clinic", tags=["Clinic"])


# ─── Clinic Visits ───────────────────────────────────────────────────────────────


@router.get("/visits", response_model=ClinicVisitListResponse)
async def list_clinic_visits(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    patient_type: Optional[str] = None,
    status_filter: Optional[str] = Query(None, alias="status"),
    date_from: Optional[date] = None,
    date_to: Optional[date] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List clinic visits with pagination and optional filters."""
    query = select(ClinicVisit)

    if current_user.school_id:
        query = query.where(ClinicVisit.school_id == current_user.school_id)

    if patient_type:
        query = query.where(ClinicVisit.patient_type == patient_type)

    if status_filter:
        query = query.where(ClinicVisit.status == status_filter)

    if date_from:
        query = query.where(ClinicVisit.visit_date >= date_from)

    if date_to:
        query = query.where(ClinicVisit.visit_date <= date_to)

    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size).order_by(ClinicVisit.visit_date.desc())

    result = await db.execute(query)
    visits = result.scalars().all()

    pages = (total + page_size - 1) // page_size

    return ClinicVisitListResponse(
        items=[ClinicVisitResponse.model_validate(v) for v in visits],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@router.get("/visits/{visit_id}", response_model=ClinicVisitResponse)
async def get_clinic_visit(
    visit_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single clinic visit by ID."""
    query = select(ClinicVisit).where(ClinicVisit.id == visit_id)
    if current_user.school_id:
        query = query.where(ClinicVisit.school_id == current_user.school_id)

    result = await db.execute(query)
    visit = result.scalar_one_or_none()

    if not visit:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Clinic visit not found",
        )

    return ClinicVisitResponse.model_validate(visit)


@router.post("/visits", response_model=ClinicVisitResponse, status_code=status.HTTP_201_CREATED)
async def create_clinic_visit(
    data: ClinicVisitCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new clinic visit. Attended_by is auto-set to current user."""
    visit = ClinicVisit(
        school_id=data.school_id or current_user.school_id,
        patient_id=data.patient_id,
        patient_type=data.patient_type,
        complaint=data.complaint,
        diagnosis=data.diagnosis,
        treatment=data.treatment,
        prescribed_medication=data.prescribed_medication,
        attended_by=current_user.id,
        follow_up_date=data.follow_up_date,
        status=data.status,
    )
    db.add(visit)
    await db.flush()
    await db.refresh(visit)

    return ClinicVisitResponse.model_validate(visit)


@router.put("/visits/{visit_id}", response_model=ClinicVisitResponse)
async def update_clinic_visit(
    visit_id: str,
    data: ClinicVisitUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Update an existing clinic visit."""
    query = select(ClinicVisit).where(ClinicVisit.id == visit_id)
    if current_user.school_id:
        query = query.where(ClinicVisit.school_id == current_user.school_id)

    result = await db.execute(query)
    visit = result.scalar_one_or_none()

    if not visit:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Clinic visit not found",
        )

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(visit, field, value)

    await db.flush()
    await db.refresh(visit)

    return ClinicVisitResponse.model_validate(visit)


# ─── Medical Records ─────────────────────────────────────────────────────────────


@router.get("/records", response_model=MedicalRecordListResponse)
async def list_medical_records(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    student_id: Optional[str] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List medical records with pagination."""
    query = select(MedicalRecord)

    if current_user.school_id:
        query = query.where(MedicalRecord.school_id == current_user.school_id)

    if student_id:
        query = query.where(MedicalRecord.student_id == student_id)

    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    records = result.scalars().all()

    pages = (total + page_size - 1) // page_size

    return MedicalRecordListResponse(
        items=[MedicalRecordResponse.model_validate(r) for r in records],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@router.get("/records/student/{student_id}", response_model=MedicalRecordResponse)
async def get_student_medical_record(
    student_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a medical record for a specific student."""
    query = select(MedicalRecord).where(MedicalRecord.student_id == student_id)
    if current_user.school_id:
        query = query.where(MedicalRecord.school_id == current_user.school_id)

    result = await db.execute(query)
    record = result.scalar_one_or_none()

    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Medical record not found",
        )

    return MedicalRecordResponse.model_validate(record)


@router.post("/records", response_model=MedicalRecordResponse, status_code=status.HTTP_201_CREATED)
async def create_medical_record(
    data: MedicalRecordCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new medical record."""
    record = MedicalRecord(
        school_id=data.school_id or current_user.school_id,
        student_id=data.student_id,
        blood_type=data.blood_type,
        allergies=data.allergies,
        chronic_conditions=data.chronic_conditions,
        vaccinations=data.vaccinations,
        emergency_contact=data.emergency_contact,
        insurance_provider=data.insurance_provider,
        insurance_number=data.insurance_number,
    )
    db.add(record)
    await db.flush()
    await db.refresh(record)

    return MedicalRecordResponse.model_validate(record)


@router.put("/records/{record_id}", response_model=MedicalRecordResponse)
async def update_medical_record(
    record_id: str,
    data: MedicalRecordUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Update an existing medical record."""
    query = select(MedicalRecord).where(MedicalRecord.id == record_id)
    if current_user.school_id:
        query = query.where(MedicalRecord.school_id == current_user.school_id)

    result = await db.execute(query)
    record = result.scalar_one_or_none()

    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Medical record not found",
        )

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(record, field, value)

    await db.flush()
    await db.refresh(record)

    return MedicalRecordResponse.model_validate(record)
