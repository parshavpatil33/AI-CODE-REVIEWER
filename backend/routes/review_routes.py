from fastapi import APIRouter, HTTPException

from models.review_models import (
    CodeReviewRequest,
    CodeReviewResponse
)

from services.review_service import review_code


router = APIRouter(
    prefix="/api/v1/review",
    tags=["AI Code Review"]
)


@router.post("/", response_model=CodeReviewResponse)
async def analyze_code(request: CodeReviewRequest):

    try:
        result = await review_code(
            code=request.code,
            language=request.language
        )

        return CodeReviewResponse(
            status="success",
            language=request.language,
            review=result["review"],
            security_scan=result["security_scan"]
        )

    except Exception as e:
        print("Review Error:", str(e))

        raise HTTPException(
            status_code=502,
            detail="AI code review failed. Please try again."
        )