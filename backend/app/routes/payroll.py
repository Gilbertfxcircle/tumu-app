"""Payroll CRUD routes: Salary Structures, Payroll Runs, and Payslips."""

from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.database import get_db
from app.models.payroll import SalaryStructure, PayrollRun, Payslip
from app.models.user import User
from app.schemas.payroll import (
    SalaryStructureCreate,
    SalaryStructureListResponse,
    SalaryStructureResponse,
    SalaryStructureUpdate,
    PayrollRunCreate,
    PayrollRunListResponse,
    PayrollRunResponse,
    PayslipListResponse,
    PayslipResponse,
)

router = APIRouter(prefix="/payroll", tags=["Payroll"])


# ==================== Salary Structures ====================


@router.get("/salary-structures", response_model=SalaryStructureListResponse)
async def list_salary_structures(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    staff_id: Optional[str] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List salary structures with pagination and optional filters."""
    query = select(SalaryStructure)

    if current_user.school_id:
        query = query.where(SalaryStructure.school_id == current_user.school_id)

    if staff_id:
        query = query.where(SalaryStructure.staff_id == staff_id)

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    # Paginate
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    items = result.scalars().all()

    pages = (total + page_size - 1) // page_size

    return SalaryStructureListResponse(
        items=[SalaryStructureResponse.model_validate(i) for i in items],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@router.get("/salary-structures/{salary_structure_id}", response_model=SalaryStructureResponse)
async def get_salary_structure(
    salary_structure_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single salary structure by ID."""
    query = select(SalaryStructure).where(SalaryStructure.id == salary_structure_id)
    if current_user.school_id:
        query = query.where(SalaryStructure.school_id == current_user.school_id)

    result = await db.execute(query)
    item = result.scalar_one_or_none()

    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Salary structure not found",
        )

    return SalaryStructureResponse.model_validate(item)


@router.post("/salary-structures", response_model=SalaryStructureResponse, status_code=status.HTTP_201_CREATED)
async def create_salary_structure(
    data: SalaryStructureCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new salary structure."""
    salary_structure = SalaryStructure(
        school_id=current_user.school_id,
        staff_id=data.staff_id,
        basic_salary=data.basic_salary,
        allowances=data.allowances,
        deductions=data.deductions,
        net_salary=data.net_salary,
    )
    db.add(salary_structure)
    await db.flush()
    await db.refresh(salary_structure)

    return SalaryStructureResponse.model_validate(salary_structure)


@router.put("/salary-structures/{salary_structure_id}", response_model=SalaryStructureResponse)
async def update_salary_structure(
    salary_structure_id: str,
    data: SalaryStructureUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Update an existing salary structure."""
    query = select(SalaryStructure).where(SalaryStructure.id == salary_structure_id)
    if current_user.school_id:
        query = query.where(SalaryStructure.school_id == current_user.school_id)

    result = await db.execute(query)
    item = result.scalar_one_or_none()

    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Salary structure not found",
        )

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(item, field, value)

    await db.flush()
    await db.refresh(item)

    return SalaryStructureResponse.model_validate(item)


# ==================== Payroll Runs ====================


@router.get("/runs", response_model=PayrollRunListResponse)
async def list_payroll_runs(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    month: Optional[int] = None,
    year: Optional[int] = None,
    status_filter: Optional[str] = Query(None, alias="status"),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List payroll runs with pagination and optional filters."""
    query = select(PayrollRun)

    if current_user.school_id:
        query = query.where(PayrollRun.school_id == current_user.school_id)

    if month:
        query = query.where(PayrollRun.month == month)

    if year:
        query = query.where(PayrollRun.year == year)

    if status_filter:
        query = query.where(PayrollRun.status == status_filter)

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    # Paginate
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    items = result.scalars().all()

    pages = (total + page_size - 1) // page_size

    return PayrollRunListResponse(
        items=[PayrollRunResponse.model_validate(i) for i in items],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@router.get("/runs/{payroll_run_id}", response_model=PayrollRunResponse)
async def get_payroll_run(
    payroll_run_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single payroll run by ID."""
    query = select(PayrollRun).where(PayrollRun.id == payroll_run_id)
    if current_user.school_id:
        query = query.where(PayrollRun.school_id == current_user.school_id)

    result = await db.execute(query)
    item = result.scalar_one_or_none()

    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payroll run not found",
        )

    return PayrollRunResponse.model_validate(item)


@router.post("/runs", response_model=PayrollRunResponse, status_code=status.HTTP_201_CREATED)
async def create_payroll_run(
    data: PayrollRunCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new payroll run and generate payslips from salary structures."""
    # Create the payroll run
    payroll_run = PayrollRun(
        school_id=current_user.school_id,
        month=data.month,
        year=data.year,
        status="draft",
    )
    db.add(payroll_run)
    await db.flush()
    await db.refresh(payroll_run)

    # Generate payslips from all salary structures for the school
    salary_query = select(SalaryStructure)
    if current_user.school_id:
        salary_query = salary_query.where(SalaryStructure.school_id == current_user.school_id)

    salary_result = await db.execute(salary_query)
    salary_structures = salary_result.scalars().all()

    total_amount = 0.0
    for ss in salary_structures:
        payslip = Payslip(
            payroll_run_id=payroll_run.id,
            staff_id=ss.staff_id,
            basic_salary=float(ss.basic_salary),
            allowances=ss.allowances,
            deductions=ss.deductions,
            net_salary=float(ss.net_salary),
            status="generated",
        )
        db.add(payslip)
        total_amount += float(ss.net_salary)

    payroll_run.total_amount = total_amount
    await db.flush()
    await db.refresh(payroll_run)

    return PayrollRunResponse.model_validate(payroll_run)


@router.put("/runs/{payroll_run_id}/process", response_model=PayrollRunResponse)
async def process_payroll_run(
    payroll_run_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Mark a payroll run as processed."""
    query = select(PayrollRun).where(PayrollRun.id == payroll_run_id)
    if current_user.school_id:
        query = query.where(PayrollRun.school_id == current_user.school_id)

    result = await db.execute(query)
    item = result.scalar_one_or_none()

    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payroll run not found",
        )

    item.status = "processed"
    item.processed_by = current_user.id
    item.processed_at = datetime.now(timezone.utc)

    await db.flush()
    await db.refresh(item)

    return PayrollRunResponse.model_validate(item)


# ==================== Payslips ====================


@router.get("/runs/{payroll_run_id}/payslips", response_model=PayslipListResponse)
async def list_payslips_for_run(
    payroll_run_id: str,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List payslips for a specific payroll run."""
    query = select(Payslip).where(Payslip.payroll_run_id == payroll_run_id)

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    # Paginate
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    items = result.scalars().all()

    pages = (total + page_size - 1) // page_size

    return PayslipListResponse(
        items=[PayslipResponse.model_validate(i) for i in items],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@router.get("/payslips/staff/{staff_id}", response_model=PayslipListResponse)
async def list_payslips_for_staff(
    staff_id: str,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List payslip history for a specific staff member."""
    query = select(Payslip).where(Payslip.staff_id == staff_id)

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    # Paginate
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    items = result.scalars().all()

    pages = (total + page_size - 1) // page_size

    return PayslipListResponse(
        items=[PayslipResponse.model_validate(i) for i in items],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )
