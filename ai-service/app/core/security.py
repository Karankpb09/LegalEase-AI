from fastapi import Header, HTTPException, status
from app.core.config import get_settings


async def verify_internal_key(x_internal_api_key: str | None = Header(default=None)) -> None:
    settings = get_settings()
    if settings.internal_api_key and x_internal_api_key != settings.internal_api_key:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={"code": "INVALID_INTERNAL_KEY", "message": "Invalid or missing internal service API key."},
        )
