"""School management routes."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user, RoleChecker
from app.database import get_db
from app.models.school import School
from app.models.user import User
from app.schemas.school import SchoolCreate, SchoolResponse

router = APIRouter(prefix="/schools", tags=["Schools"])

# Developer admin role checker
dev_admin_checker = RoleChecker(allowed_roles=["developer_super_admin"])


@router.get("/current", response_model=SchoolResponse)
async def get_current_school(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get the school for the current user."""
    if not current_user.school_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No school associated with this user",
        )

    result = await db.execute(
        select(School).where(School.id == current_user.school_id)
    )
    school = result.scalar_one_or_none()

    if not school:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="School not found",
        )

    return SchoolResponse.model_validate(school)


@router.put("/current", response_model=SchoolResponse)
async def update_current_school(
    data: SchoolCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Update the current user's school."""
    if not current_user.school_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No school associated with this user",
        )

    result = await db.execute(
        select(School).where(School.id == current_user.school_id)
    )
    school = result.scalar_one_or_none()

    if not school:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="School not found",
        )

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(school, field, value)

    await db.flush()
    await db.refresh(school)

    return SchoolResponse.model_validate(school)


@router.get("")
async def list_schools(
    current_user: User = Depends(dev_admin_checker),
    db: AsyncSession = Depends(get_db),
):
    """List all schools (developer admin only)."""
    result = await db.execute(select(School))
    schools = result.scalars().all()
    return [SchoolResponse.model_validate(s) for s in schools]


@router.post("", response_model=SchoolResponse, status_code=status.HTTP_201_CREATED)
async def create_school(
    data: SchoolCreate,
    current_user: User = Depends(dev_admin_checker),
    db: AsyncSession = Depends(get_db),
):
    """Create a new school (developer admin only)."""
    school = School(
        name=data.name,
        motto=data.motto,
        address=data.address,
        email=data.email,
        phone=data.phone,
        registration_number=data.registration_number,
        academic_year_start=data.academic_year_start,
        academic_year_end=data.academic_year_end,
    )
    db.add(school)
    await db.flush()
    await db.refresh(school)

    return SchoolResponse.model_validate(school)


@router.put("/{school_id}/suspend")
async def suspend_school(
    school_id: str,
    current_user: User = Depends(dev_admin_checker),
    db: AsyncSession = Depends(get_db),
):
    """Suspend a school's subscription."""
    result = await db.execute(select(School).where(School.id == school_id))
    school = result.scalar_one_or_none()

    if not school:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="School not found",
        )

    school.subscription_status = "suspended"
    await db.flush()

    return {"message": f"School '{school.name}' has been suspended"}


@router.post("/{school_id}/backup")
async def backup_school(
    school_id: str,
    current_user: User = Depends(dev_admin_checker),
    db: AsyncSession = Depends(get_db),
):
    """Trigger a backup for a specific school."""
    result = await db.execute(select(School).where(School.id == school_id))
    school = result.scalar_one_or_none()

    if not school:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="School not found",
        )

    # In production, this would trigger the backup service
    return {"message": f"Backup initiated for school '{school.name}'", "school_id": school_id}
