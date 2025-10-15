# Smart Task Planner (AI-Powered)

An intelligent task planner that uses Google's Gemini AI to break down user goals into actionable, step-by-step plans with curated learning resources — no database required!

---

##  Features

- AI-Powered Task Generation - Enter any goal and let Gemini AI break it down into required actionable tasks
- Smart Scheduling - Set start date and project duration, get realistic deadlines for each task
- Curated Resources - Each task comes with a hand-picked learning resource (YouTube videos, documentation, tutorials)
- Interactive Timeline - Visual Gantt chart showing your project timeline using Plotly
- Modern UI - Beautiful glassmorphism design with animated backgrounds and smooth transitions
- Real-time Validation - Input validation with helpful error messages
- No Database - Fully stateless architecture, everything runs in-memory

---

##  Demo

Example Goal: "Learn Python in 30 days"

Generated Output:
- 5 structured tasks with clear descriptions
- Realistic deadlines spread across 30 days
- High-quality learning resources for each task
- Visual timeline chart
- Animated, interactive UI

---

## Tech Stack

### Backend
- Flask - Lightweight Python web framework
- Google Gemini AI (2.0 Flash) - AI-powered task generation
- Flask-CORS - Cross-origin resource sharing
- Requests - HTTP library for resource fetching
- Python-dotenv - Environment variable management

### Frontend
- HTML5 - Semantic markup
- CSS3 - Modern styling with glassmorphism effects
- Vanilla JavaScript - No frameworks, pure JS
- Plotly.js- Interactive timeline visualization
- Google Fonts - Inter font family

---

##  Setup Instructions

### Clone this repo
```bash
git clone https://github.com/<your-username>/smart-task-planner.git
cd smart-task-planner
```

###  Install dependencies
```bash
pip install flask flask-cors google-genai python-dotenv requests
```

### 3Get your Gemini API Key
1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Create a new API key
3. Copy the key

###  Create environment file
Create a `.env` file in the `app` directory (or `gemini.env`):
```env
GEMINI_API_KEY=your_actual_api_key_here
```

### Project Structure
```
smart-task-planner/
├── app/
│   ├── __init__.py
│   ├── factory.py                 # Flask app factory
│   ├── configure/
│   │   ├── __init__.py
│   │   └── config.py              # Configuration settings
│   ├── routes/
│   │   ├── __init__.py
│   │   └── planner.py             # API endpoints
│   ├── services/
│   │   ├── __init__.py
│   │   ├── gemini_f.py            # Gemini AI integration
│   │   └── schema.py              # Data schemas
│   └── .env                       # Environment variables
├── run.py                         # Application entry point
├── index.html                     # Frontend UI
└── README.md
```

### Run the backend
```bash
python run.py
```

You should see:
```
planner is working
 * Running on http://127.0.0.1:5000
```

###  Open the frontend
Simply open `index.html` in your browser, or serve it locally:
```bash
# Using Python's built-in server
python -m http.server 8080

```

---

## How to Use

1. Enter Your Goal- Type what you want to achieve (e.g., "Build a fitness tracking website")
2. Set Start Date - Choose when you want to start
3. Set Duration - Enter project duration in days (1-365)
4. Generate Plan - Click the button and watch the magic happen!
5. View Results- See your tasks, deadlines, resources, and timeline

---

## API Endpoints

### `POST /api/planner/generate`

**Request:**
```json
{
  "goal": "Learn Python",
  "start_date": "2024-01-15",
  "horizon_days": 30
}
```

**Response:**
```json
{
  "goal": "Learn Python",
  "start_date": "2024-01-15",
  "horizon_days": 30,
  "tasks": [
    {
      "title": "Set up Python environment",
      "description": "Install Python, set up IDE...",
      "estimate_days": 2,
      "deadline": "2024-01-17",
      "resource": "https://www.youtube.com/watch?v=..."
    },
    ...
  ]
}
```

---

## 🎨 Features Breakdown

### AI Task Generation
- Uses Gemini 2.0 Flash model for intelligent task breakdown
- Generates realistic timelines based on project duration
- Creates detailed descriptions for each task
- Fallback mechanism if AI response fails

### Resource Curation
- Primary: Uses Gemini AI to suggest best learning resources
- Fallback:DuckDuckGo API for high-quality links
- Prioritizes: YouTube tutorials, official documentation, learning platforms
- Each task gets ONE curated resource (not a generic search)

### Interactive UI
- Glassmorphism Design- Modern frosted glass effect
- Animated Blobs - Interactive floating elements that follow your mouse
- Smooth Animations- Fade-in, slide-up effects for all elements
- Responsive Layout - Works on desktop, tablet, and mobile
- Input Validation - Real-time error checking
- Loading States - Visual feedback during API calls

### Timeline Visualization
- Interactive Gantt chart using Plotly
- Color-coded tasks for easy identification
- Hover tooltips with full task details
- Automatically adjusts height based on number of tasks
- Responsive and mobile-friendly

---

##  Configuration

### Backend Settings (`app/configure/config.py`)
```python
class Conf:
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
```

### Frontend Settings (`index.html`)
```javascript
const BACKEND_URL = "http://127.0.0.1:5000/api/planner/generate";
```

---

## Troubleshooting

### "GEMINI_API_KEY missing in .env"
- Make sure you created a `.env` file in the `app` directory
- Check that the API key is correct and has no extra spaces

### "Network error" or CORS issues
- Ensure Flask backend is running on port 5000
- Check that CORS is properly configured in `factory.py`

### Resources not loading
- Check console logs (F12) for error messages
- Verify that Gemini AI is generating valid URLs
- DuckDuckGo API might be rate-limited; wait a few minutes

### Tasks not displaying
- Open browser console (F12) to see detailed logs
- Check backend terminal for error messages
- Ensure JSON response format is correct

---

## Example Goals to Try

- "Build a fitness tracking website"
- "Learn Python in 30 days"
- "Create a mobile app for task management"
- "Master machine learning fundamentals"
- "Build a personal portfolio website"
- "Learn React and create a web app"
- "Prepare for a coding interview"

---

## Future Enhancements

- Add task completion tracking
- User authentication & saved plans
- Database integration for plan history
- Export plans to PDF/CSV
- Email reminders for deadlines
- Task dependencies visualization
- Mobile app version
- Integration with calendar apps
- Progress tracking dashboard
- AI-powered progress suggestions

---


##  Author

**Vishnu Kuymmari**  
[GitHub](https://github.com/<your-username>) | [LinkedIn](https://linkedin.com/in/<your-profile>)

---

## Acknowledgments

- Google Gemini AI for intelligent task generation
- Plotly.js for beautiful timeline visualizations
- DuckDuckGo API for resource suggestions
- Flask community for excellent documentation

---

## Contact

For questions or feedback, reach out at: knarasanna1@gmail.com

---

**If you find this project helpful, please give it a star!**
