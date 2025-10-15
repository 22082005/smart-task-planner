from google import genai
from google.genai import types
import requests
import urllib.parse

client = genai.Client(api_key="YOUR_GEMINI_API_KEY")

def suggest_resources(goal):
    """
    Suggests real online resources using Gemini for keywords
    and DuckDuckGo for verified clickable links.
    """
    try:
        # Step 1: Get topic keywords from Gemini (fast + smart)
        prompt = f"Extract 3 to 5 short keywords (not sentences) useful for searching resources about: {goal}"
        gemini_response = client.models.generate_content(
            model="gemini-1.5-flash",
            contents=prompt
        )
        keywords = gemini_response.text.strip().replace("\n", " ")
        print("🔍 Keywords:", keywords)

        # Step 2: Use DuckDuckGo for valid web URLs
        query = urllib.parse.quote_plus(keywords)
        url = f"https://api.duckduckgo.com/?q={query}&format=json"
        res = requests.get(url).json()

        # Step 3: Extract valid HTTP/HTTPS links only
        links = []
        for t in res.get('RelatedTopics', []):
            if isinstance(t, dict) and 'FirstURL' in t:
                link = t['FirstURL']
                if link.startswith("http"):
                    links.append(link)

        # Limit to top 5 clean links
        if not links:
            links.append("No valid resources found for this topic.")
        
        return links[:5]

    except Exception as e:
        return [f"Error fetching resources: {e}"]
