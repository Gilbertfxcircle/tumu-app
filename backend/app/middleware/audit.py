"""Audit middleware for logging mutating requests."""

from datetime import datetime, timezone

from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseCall
from starlette.requests import Request
from starlette.responses import Response

from app.database import async_session_factory
from app.models.audit import AuditLog


MUTATING_METHODS = {"POST", "PUT", "PATCH", "DELETE"}


def _extract_user_from_token(request: Request):
    """Extract user_id and school_id from JWT in Authorization header.

    Returns (user_id, school_id) tuple. Both may be None if no valid token.
    """
    user_id = None
    school_id = None

    auth_header = request.headers.get("authorization", "")
    if auth_header.startswith("Bearer "):
        token = auth_header[7:]
        try:
            from app.auth.jwt import decode_token
            payload = decode_token(token)
            if payload:
                user_id = payload.get("sub")
                school_id = payload.get("school_id")
        except Exception:
            pass

    return user_id, school_id


class AuditMiddleware(BaseHTTPMiddleware):
    """Middleware that logs POST, PUT, PATCH, DELETE requests to AuditLog."""

    async def dispatch(self, request: Request, call_next: RequestResponseCall) -> Response:
        response = await call_next(request)

        if request.method in MUTATING_METHODS:
            try:
                # Extract user info from JWT token in Authorization header
                user_id, school_id = _extract_user_from_token(request)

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
