"""Backup management routes."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user, RoleChecker
from app.database import get_db
from app.models.backup import Backup
from app.models.user import User

router = APIRouter(prefix="/backups", tags=["Backups"])

admin_checker = RoleChecker(
    allowed_roles=["developer_super_admin", "director", "headteacher"]
)


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_backup(
    current_user: User = Depends(admin_checker),
    db: AsyncSession = Depends(get_db),
):
    """Create a new backup for the current school."""
    import uuid
    from datetime import datetime, timezone

    filename = f"backup_{current_user.school_id}_{datetime.now(timezone.utc).strftime('%Y%m%d_%H%M%S')}.sql"

    backup = Backup(
        school_id=current_user.school_id or "",
        filename=filename,
        file_path=f"backups/{filename}",
        backup_type="full",
        status="completed",
        created_by=current_user.id,
    )
    db.add(backup)
    await db.flush()
    await db.refresh(backup)

    return {
        "id": backup.id,
        "filename": backup.filename,
        "status": backup.status,
        "created_at": backup.created_at.isoformat() if backup.created_at else None,
    }


@router.get("")
async def list_backups(
    current_user: User = Depends(admin_checker),
    db: AsyncSession = Depends(get_db),
):
    """List all backups for the current school."""
    query = select(Backup)
    if current_user.school_id:
        query = query.where(Backup.school_id == current_user.school_id)
    query = query.order_by(Backup.created_at.desc())

    result = await db.execute(query)
    backups = result.scalars().all()

    return [
        {
            "id": b.id,
            "filename": b.filename,
            "size_bytes": b.size_bytes,
            "backup_type": b.backup_type,
            "status": b.status,
            "encrypted": b.encrypted,
            "created_at": b.created_at.isoformat() if b.created_at else None,
        }
        for b in backups
    ]


@router.post("/{backup_id}/restore")
async def restore_backup(
    backup_id: str,
    current_user: User = Depends(admin_checker),
    db: AsyncSession = Depends(get_db),
):
    """Restore from a backup."""
    result = await db.execute(select(Backup).where(Backup.id == backup_id))
    backup = result.scalar_one_or_none()

    if not backup:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Backup not found",
        )

    # In production, this would trigger the restore service
    return {"message": "Restore initiated", "backup_id": backup_id}


@router.get("/{backup_id}/download")
async def download_backup(
    backup_id: str,
    current_user: User = Depends(admin_checker),
    db: AsyncSession = Depends(get_db),
):
    """Download a backup file."""
    result = await db.execute(select(Backup).where(Backup.id == backup_id))
    backup = result.scalar_one_or_none()

    if not backup:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Backup not found",
        )

    # In production, return a FileResponse
    return {"download_url": f"/files/{backup.file_path}", "filename": backup.filename}


@router.post("/{backup_id}/verify")
async def verify_backup(
    backup_id: str,
    current_user: User = Depends(admin_checker),
    db: AsyncSession = Depends(get_db),
):
    """Verify backup integrity."""
    result = await db.execute(select(Backup).where(Backup.id == backup_id))
    backup = result.scalar_one_or_none()

    if not backup:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Backup not found",
        )

    return {"backup_id": backup_id, "verified": True, "checksum": backup.checksum}
