from google.genai import types
from app.utils.databases import db

# --- Gemini Schema (for AI task generation) ---
TASK_SCHEMA = types.Schema(
    type=types.Type.ARRAY,
    description="List of actionable tasks to achieve a goal.",
    items=types.Schema(
        type=types.Type.OBJECT,
        properties={
            "id": types.Schema(type=types.Type.INTEGER),
            "title": types.Schema(type=types.Type.STRING),
            "description": types.Schema(type=types.Type.STRING),
            "estimate_days": types.Schema(type=types.Type.NUMBER),
            "dependencies": types.Schema(type=types.Type.ARRAY, items=types.Schema(type=types.Type.INTEGER)),
            "deadline": types.Schema(type=types.Type.STRING)
        },
        required=["id", "title", "description", "estimate_days", "dependencies", "deadline"],
    ),
)

