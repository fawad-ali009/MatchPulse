
from pathlib import Path
from flask import Flask, jsonify, send_from_directory

# Locate the frontend folder
BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"

app = Flask(
    __name__,
    static_folder=str(FRONTEND_DIR),
    static_url_path="/static"
)


@app.get("/")
def home():
    return send_from_directory(FRONTEND_DIR, "index.html")


@app.get("/api/health")
def health():
    return jsonify({
        "status": "success",
        "message": "MatchPulse backend connected successfully",
        "backend": "Flask",
        "ml_model_connected": False
    })


if __name__ == "__main__":
    print("\n===================================")
    print("       MATCHPULSE WEB SERVER")
    print("===================================")
    print("Website: http://127.0.0.1:5000")
    print("API:     http://127.0.0.1:5000/api/health")
    print("===================================\n")

    app.run(host="127.0.0.1", port=5000, debug=False)
