import os
from dotenv import load_dotenv

# Load environment variables (Gemini key + DB credentials)
load_dotenv(dotenv_path="smart_task/app/gemini.env")

class Conf:
    # Gemini API Key
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

    print(" Config loaded successfully.")
