
import asyncio
import random

from google import genai
from config import settings


# Initialize Gemini Client
client = genai.Client(
    api_key=settings.GEMINI_API_KEY
)


def is_temporary_error(error):
    """Check whether the error may be temporary."""

    status_code = (
        getattr(error, "code", None)
        or getattr(error, "status_code", None)
    )

    error_message = str(error).lower()

    temporary_codes = [429, 500, 502, 503, 504]

    temporary_messages = [
        "unavailable",
        "high demand",
        "resource exhausted",
        "rate limit",
        "internal server error",
        "deadline exceeded"
    ]

    if status_code in temporary_codes:
        return True

    return any(
        message in error_message
        for message in temporary_messages
    )


# Generate AI Response with Retry
async def generate_ai_response(prompt: str):

    max_attempts = 3

    for attempt in range(max_attempts):

        try:
            response = await client.aio.models.generate_content(
                model=settings.MODEL_NAME,
                contents=prompt
            )

            if not response.text:
                raise RuntimeError(
                    "Gemini returned an empty response."
                )

            return response.text

        except Exception as error:

            print(f"Gemini API Error: {error}")

            if not is_temporary_error(error):
                raise RuntimeError(
                    f"Gemini request failed: {error}"
                ) from error

            if attempt == max_attempts - 1:
                raise RuntimeError(
                    "Gemini is temporarily unavailable. "
                    "Please try again later."
                ) from error

            wait_time = (2 ** attempt) + random.uniform(0, 1)

            print(
                f"Retrying Gemini in {wait_time:.1f} seconds..."
            )

            await asyncio.sleep(wait_time)
