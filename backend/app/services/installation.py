"""Installation service for first-time system setup."""

import uuid
from typing import List

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.passwords import hash_password
from app.models.role import Permission, Role, RolePermission
from app.models.school import School
from app.models.user import User
from app.schemas.school import InstallationRequest
from app.seeds.permissions import ALL_PERMISSIONS
from app.seeds.roles import DEFAULT_ROLES


class InstallationService:
    """Handles initial system installation."""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def run_installation(self, data: InstallationRequest) -> str:
        """Run the full installation process."""
        school_id = await self.setup_school(data.school.model_dump())
        await self.seed_roles_and_permissions(school_id)
        await self.create_admin_users(data.admin_accounts, school_id)
        return school_id

    async def setup_school(self, school_data: dict) -> str:
        """Create the school record."""
        school = School(
            id=str(uuid.uuid4()),
            name=school_data["name"],
            motto=school_data.get("motto"),
            address=school_data.get("address"),
            email=school_data.get("email"),
            phone=school_data.get("phone"),
            registration_number=school_data.get("registration_number"),
            academic_year_start=school_data.get("academic_year_start"),
            academic_year_end=school_data.get("academic_year_end"),
        )
        self.db.add(school)
        await self.db.flush()
        return school.id

    async def seed_roles_and_permissions(self, school_id: str) -> None:
        """Seed all roles and permissions into the database."""
        # Create permissions
        permission_map = {}
        for module, perms in ALL_PERMISSIONS.items():
            for perm_name, perm_desc in perms.items():
                perm = Permission(
                    id=str(uuid.uuid4()),
                    name=perm_name,
                    description=perm_desc,
                    module=module,
                )
                self.db.add(perm)
                permission_map[perm_name] = perm.id

        await self.db.flush()

        # Create roles and assign permissions
        for role_data in DEFAULT_ROLES:
            role = Role(
                id=str(uuid.uuid4()),
                name=role_data["name"],
                display_name=role_data["display_name"],
                description=role_data.get("description", ""),
                is_system_role=role_data.get("is_system_role", True),
                school_id=None if role_data["name"] == "developer_super_admin" else school_id,
            )
            self.db.add(role)
            await self.db.flush()

            # Assign permissions to role
            for perm_name in role_data.get("permissions", []):
                if perm_name == "*":
                    # Assign all permissions
                    for pid in permission_map.values():
                        rp = RolePermission(role_id=role.id, permission_id=pid)
                        self.db.add(rp)
                elif perm_name in permission_map:
                    rp = RolePermission(
                        role_id=role.id, permission_id=permission_map[perm_name]
                    )
                    self.db.add(rp)

        await self.db.flush()

    async def create_admin_users(self, accounts: List, school_id: str) -> None:
        """Create initial admin user accounts."""
        for account in accounts:
            # Find the role
            result = await self.db.execute(
                select(Role).where(Role.name == account.role)
            )
            role = result.scalar_one_or_none()

            user = User(
                id=str(uuid.uuid4()),
                school_id=None if account.role == "developer_super_admin" else school_id,
                email=account.email,
                username=account.username,
                password_hash=hash_password(account.password),
                first_name=account.first_name,
                last_name=account.last_name,
                role_id=role.id if role else None,
                is_active=True,
            )
            self.db.add(user)

        await self.db.flush()

    async def check_installation_status(self) -> dict:
        """Check if the system is already installed."""
        result = await self.db.execute(select(School))
        schools = result.scalars().all()
        return {
            "installed": len(schools) > 0,
            "school_count": len(schools),
        }
