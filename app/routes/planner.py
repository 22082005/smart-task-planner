from flask import Blueprint, request, jsonify
from app.services.gemini_f import generate_tasks

planner_bp = Blueprint("planner", __name__, url_prefix="/api/planner")

@planner_bp.route("/generate", methods=["POST"])
def generate_plan():
    try:
        data = request.get_json()
        goal = data.get("goal")
        start_date = data.get("start_date")
        horizon_days = data.get("horizon_days", 100)
        
        if not goal:
            return jsonify({"error": "Goal is required"}), 400
        
        print(f"🧠 Received request:")
        print(f"   Goal: {goal}")
        print(f"   Start Date: {start_date}")
        print(f"   Horizon: {horizon_days} days")
        
        plan = generate_tasks(goal, start_date, horizon_days)
        
        if "error" in plan:
            return jsonify(plan), 500
        
        print(f"✅ Generated {len(plan.get('tasks', []))} tasks")
        return jsonify(plan)
        
    except Exception as e:
        print(f"❌ Error in generate_plan: {e}")
        return jsonify({"error": str(e)}), 500