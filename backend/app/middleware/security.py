"""Security middleware for rate limiting login attempts."""

import time
from collections import defaultdict
from typing import Dict, Tuple

from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseCall
from starlette.requests import Request
from starlette.responses import JSONResponse, Response

from app.config import settings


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
            client_ip = request.client.host if request.client else "unknown"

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
            client_ip = request.client.host if request.client else "unknown"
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
