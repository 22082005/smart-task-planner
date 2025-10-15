import os
import json
import requests
from dotenv import load_dotenv
from google import genai
from google.genai import types
from datetime import datetime, timedelta

load_dotenv(dotenv_path=".env")
API_KEY = os.getenv("GEMINI_API_KEY")

if not API_KEY:
    raise ValueError("❌ GEMINI_API_KEY missing in .env")

client = genai.Client(api_key=API_KEY)

def suggest_resources(task_title, goal):
    """Generate a high-quality resource link for each task using Gemini AI"""
    
    prompt = f"""Given this project goal and specific task, suggest ONE best resource link.

Goal: {goal}
Task: {task_title}

Provide the BEST single resource that would help someone complete this task. Prioritize in this order:
1. Official documentation or tutorial websites
2. High-quality YouTube tutorial videos
3. Reputable learning platforms (freeCodeCamp, MDN, W3Schools, etc.)
4. GitHub repositories or code examples

Return ONLY the URL, nothing else. Make sure it's a real, working URL.
Example formats:
- https://www.youtube.com/watch?v=...
- https://developer.mozilla.org/...
- https://www.freecodecamp.org/...
- https://github.com/...
"""

    try:
        response = client.models.generate_content(
            model="gemini-2.0-flash-exp",
            contents=prompt,
            config=types.GenerateContentConfig(
                temperature=0.3,  # Lower temperature for more consistent URLs
            )
        )
        
        url = response.text.strip()
        
        # Clean up the URL (remove markdown, quotes, etc.)
        url = url.replace('```', '').replace('`', '').replace('"', '').replace("'", '').strip()
        
        # Validate URL format
        if url.startswith('http://') or url.startswith('https://'):
            print(f"✅ Generated resource for '{task_title}': {url}")
            return url
        else:
            # Fallback to DuckDuckGo search
            print(f"⚠️ Invalid URL generated, using fallback for: {task_title}")
            return get_duckduckgo_resource(task_title, goal)
            
    except Exception as e:
        print(f"⚠️ Error generating resource: {e}")
        return get_duckduckgo_resource(task_title, goal)

def get_duckduckgo_resource(task_title, goal):
    """Fallback: Get best resource from DuckDuckGo Instant Answer API"""
    query = f"{task_title} {goal} tutorial".replace(" ", "+")
    
    try:
        url = f"https://api.duckduckgo.com/?q={query}&format=json"
        res = requests.get(url, timeout=5).json()
        
        # Try to get a good URL from RelatedTopics
        topics = res.get('RelatedTopics', [])
        
        for topic in topics[:10]:  # Check first 10 results
            if isinstance(topic, dict) and 'FirstURL' in topic:
                url = topic['FirstURL']
                # Prioritize YouTube, documentation sites, or learning platforms
                if any(domain in url for domain in ['youtube.com', 'youtu.be', 'developer.mozilla.org', 
                                                      'freecodecamp', 'github.com', 'docs.', 'tutorial']):
                    return url
        
        # If no priority URL found, return first available
        for topic in topics:
            if isinstance(topic, dict) and 'FirstURL' in topic:
                return topic['FirstURL']
        
        # Last resort: create a YouTube search URL
        youtube_query = f"{task_title} {goal}".replace(" ", "+")
        return f"https://www.youtube.com/results?search_query={youtube_query}+tutorial"
        
    except Exception as e:
        print(f"⚠️ DuckDuckGo fallback failed: {e}")
        # Ultimate fallback: YouTube search
        youtube_query = f"{task_title} {goal}".replace(" ", "+")
        return f"https://www.youtube.com/results?search_query={youtube_query}+tutorial"

def generate_tasks(goal, start_date=None, horizon_days=30):
    """Generate tasks using Gemini AI with proper structure and resources"""
    
    # Use provided start_date or default to today
    if start_date:
        start_dt = datetime.strptime(start_date, "%Y-%m-%d")
    else:
        start_dt = datetime.now()
    
    prompt = f"""Break down this goal into required actionable tasks with the following requirements:
Goal: {goal}
Start Date: {start_dt.strftime("%Y-%m-%d")}
Duration: {horizon_days} days

For each task, provide:
1. A clear, specific title (be specific about what needs to be done)
2. A detailed description (2-3 sentences explaining how to accomplish it)
3. Estimated days to complete
4. A realistic deadline within the project timeline

Format your response as a JSON array with this structure:
[
  {{
    "title": "Task title",
    "description": "Detailed description",
    "estimate_days": 5,
    "deadline": "YYYY-MM-DD"
  }}
]

Make the tasks sequential and realistic. Be specific in task titles."""

    try:
        response = client.models.generate_content(
            model="gemini-2.0-flash-exp",
            contents=prompt,
            config=types.GenerateContentConfig(
                temperature=0.7,
            )
        )
        
        output = response.text.strip()
        
        # Try to extract JSON from markdown code blocks
        if "```json" in output:
            output = output.split("```json")[1].split("```")[0].strip()
        elif "```" in output:
            output = output.split("```")[1].split("```")[0].strip()
        
        # Parse the JSON response
        tasks = json.loads(output)
        
        print(f"📝 Generated {len(tasks)} tasks, now fetching resources...")
        
        # Add resources to each task using Gemini
        for i, task in enumerate(tasks):
            print(f"🔍 Getting resource for task {i+1}: {task['title']}")
            task['resource'] = suggest_resources(task['title'], goal)
            
            # Ensure deadline is properly formatted
            if 'deadline' not in task or not task['deadline']:
                days_offset = (i + 1) * (horizon_days // len(tasks))
                task['deadline'] = (start_dt + timedelta(days=days_offset)).strftime("%Y-%m-%d")
        
        print(f"✅ Successfully generated plan with resources!")
        
        return {
            "goal": goal,
            "tasks": tasks,
            "start_date": start_dt.strftime("%Y-%m-%d"),
            "horizon_days": horizon_days
        }
        
    except json.JSONDecodeError as e:
        print(f"❌ JSON Parse Error: {e}")
        print(f"Raw output: {output}")
        
        # Fallback: Create structured tasks manually
        fallback_tasks = []
        for i in range(5):
            days_offset = (i + 1) * (horizon_days // 5)
            deadline = (start_dt + timedelta(days=days_offset)).strftime("%Y-%m-%d")
            task_title = f"Step {i+1}: Work on {goal}"
            
            fallback_tasks.append({
                "title": task_title,
                "description": f"Complete step {i+1} for achieving: {goal}. Research and implement the necessary components.",
                "estimate_days": horizon_days // 5,
                "deadline": deadline,
                "resource": suggest_resources(task_title, goal)
            })
        
        return {
            "goal": goal,
            "tasks": fallback_tasks,
            "start_date": start_dt.strftime("%Y-%m-%d"),
            "horizon_days": horizon_days
        }
        
    except Exception as e:
        print(f"❌ Error generating tasks: {e}")
        return {"error": f"Failed to generate tasks: {str(e)}"}
