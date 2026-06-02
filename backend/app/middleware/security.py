"""Security middleware for rate limiting login attempts."""

import time
from collections import defaultdict
from typing import Dict, Tuple

from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseCall
from starlette.requests import Request
from starlette.responses import JSONResponse, Response

from app.config import settings


def _get_client_ip(request: Request) -> str:
    """Extract client IP from X-Forwarded-For header or fallback to request.client.host.

    Takes the first IP from X-Forwarded-For if present, which represents the
    original client IP in standard proxy configurations.

    NOTE: For production with multiple workers behind a load balancer,
    this in-memory rate limiting should be replaced with Redis-backed
    rate limiting to share state across workers.
    """
    forwarded_for = request.headers.get("x-forwarded-for")
    if forwarded_for:
        # X-Forwarded-For format: "client, proxy1, proxy2" - take the first IP
        return forwarded_for.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


class SecurityMiddleware(BaseHTTPMiddleware):
    """Rate limiting for login attempts and account lockout tracking."""

    def __init__(self, app, **kwargs):
        super().__init__(app, **kwargs)
        # Track failed attempts: ip -> (count, first_attempt_time)
        self._failed_attempts: Dict[str, Tuple[int, float]] = defaultdict(
            lambda: (0, 0.0)
        )

    async def dispatch(self, request: Request, call_next: RequestResponseCall) -> Response:
        # Only apply rate limiting to login endpoint
        if request.url.path.endswith("/login") and request.method == "POST":
            client_ip = _get_client_ip(request)

            count, first_time = self._failed_attempts[client_ip]
            lockout_seconds = settings.LOCKOUT_DURATION_MINUTES * 60

            # Check if locked out
            if count >= settings.MAX_LOGIN_ATTEMPTS:
                elapsed = time.time() - first_time
                if elapsed < lockout_seconds:
                    remaining = int(lockout_seconds - elapsed)
                    return JSONResponse(
                        status_code=429,
                        content={
                            "detail": f"Too many login attempts. Try again in {remaining} seconds."
                        },
                    )
                else:
                    # Reset after lockout period
                    self._failed_attempts[client_ip] = (0, 0.0)

        response = await call_next(request)

        # Track failed login attempts
        if request.url.path.endswith("/login") and request.method == "POST":
            client_ip = _get_client_ip(request)
            if response.status_code == 401:
                count, first_time = self._failed_attempts[client_ip]
                if count == 0:
                    self._failed_attempts[client_ip] = (1, time.time())
                else:
                    self._failed_attempts[client_ip] = (count + 1, first_time)
            elif response.status_code == 200:
                # Reset on successful login
                self._failed_attempts[client_ip] = (0, 0.0)

        return response
