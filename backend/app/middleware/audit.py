"""Audit middleware for logging mutating requests."""

from datetime import datetime, timezone

from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseCall
from starlette.requests import Request
from starlette.responses import Response

from app.database import async_session_factory
from app.models.audit import AuditLog


MUTATING_METHODS = {"POST", "PUT", "PATCH", "DELETE"}


class AuditMiddleware(BaseHTTPMiddleware):
    """Middleware that logs POST, PUT, PATCH, DELETE requests to AuditLog."""

    async def dispatch(self, request: Request, call_next: RequestResponseCall) -> Response:
        response = await call_next(request)

        if request.method in MUTATING_METHODS:
            try:
                # Extract user info from request state if available
                user_id = getattr(request.state, "user_id", None)
                school_id = getattr(request.state, "school_id", None)

                ip_address = request.client.host if request.client else None
                user_agent = request.headers.get("user-agent", "")

                # Determine entity type from path
                path_parts = request.url.path.strip("/").split("/")
                entity_type = path_parts[-1] if path_parts else "unknown"

                async with async_session_factory() as session:
                    audit_entry = AuditLog(
                        school_id=school_id,
                        user_id=user_id,
                        action=f"{request.method} {request.url.path}",
                        entity_type=entity_type,
                        entity_id=None,
                        old_values=None,
                        new_values=None,
                        ip_address=ip_address,
                        user_agent=user_agent,
                        timestamp=datetime.now(timezone.utc),
                    )
                    session.add(audit_entry)
                    await session.commit()
            except Exception:
                # Do not let audit failures affect the response
                pass

        return response
