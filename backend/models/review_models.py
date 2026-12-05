from pydantic import BaseModel, Field
from typing import Any


class CodeReviewRequest(BaseModel):
    code: str = Field(..., min_length=1, max_length=50000)
    language: str = Field(..., min_length=1, max_length=50)


class CodeReviewResponse(BaseModel):
    status: str
    language: str
    review: str
    security_scan: dict[str, Any]