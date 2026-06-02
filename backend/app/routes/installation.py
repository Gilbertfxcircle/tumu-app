"""Installation wizard routes."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select, func
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.school import School
from app.models.user import User
from app.schemas.school import InstallationRequest, InstallationResponse
from app.services.installation import InstallationService

router = APIRouter(prefix="/installation", tags=["Installation"])


@router.get("/status")
async def check_installation_status(db: AsyncSession = Depends(get_db)):
    """Check if the system has been installed (schools/users exist)."""
    result = await db.execute(select(func.count()).select_from(School))
    school_count = result.scalar() or 0

    result = await db.execute(select(func.count()).select_from(User))
    user_count = result.scalar() or 0

    return {
        "installed": school_count > 0 and user_count > 0,
        "schools": school_count,
        "users": user_count,
    }


@router.post("/setup", response_model=InstallationResponse)
async def install(
    data: InstallationRequest,
    db: AsyncSession = Depends(get_db),
):
    """Run initial installation: create school, seed roles/permissions, create admin users."""
    # Check if already installed
    result = await db.execute(select(func.count()).select_from(School))
    school_count = result.scalar() or 0

    if school_count > 0:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="System already installed",
        )

    service = InstallationService(db)
    try:
        school_id = await service.run_installation(data)
        return InstallationResponse(
            success=True,
            message="Installation completed successfully",
            school_id=school_id,
        )
    except IntegrityError:
        # Race condition: another request completed installation concurrently
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="System already installed",
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Installation failed: {str(e)}",
        )
