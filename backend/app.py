
from pathlib import Path

from flask import Flask, jsonify, request, send_from_directory

from backend.prediction_service import PredictionService


BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"

app = Flask(
    __name__,
    static_folder=str(FRONTEND_DIR),
    static_url_path="/static"
)

# Load ML resources once
predictor = PredictionService()


@app.get("/")
def home():
    return send_from_directory(FRONTEND_DIR, "index.html")


@app.get("/api/health")
def health():
    return jsonify({
        "status": "success",
        "message": "MatchPulse backend connected",
        "ml_model_connected": True,
        "teams_available": len(predictor.team_lookup)
    })


@app.get("/api/teams")
def get_teams():
    return jsonify({
        "teams": predictor.get_teams()
    })


@app.post("/api/predict")
def predict_match():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "error": "A valid JSON request is required."
        }), 400

    try:

        result = predictor.predict(
            data.get("home_team_id"),
            data.get("away_team_id")
        )

        return jsonify(result)

    except ValueError as error:

        return jsonify({
            "error": str(error)
        }), 400

    except Exception:

        app.logger.exception("Prediction failed")

        return jsonify({
            "error": "Internal prediction error."
        }), 500


if __name__ == "__main__":

    print("\nStarting MatchPulse...")

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=False
    )
