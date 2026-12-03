
from pathlib import Path

import joblib
import pandas as pd

from backend.ml.feature_engineering import (
    create_match_features,
    create_team_history,
    add_recent_features
)

from backend.ml.feature_generator import generate_match_features


class PredictionService:

    def __init__(self):

        # Files stored inside backend/ml/
        ml_folder = Path(__file__).resolve().parent / "ml"

        data_folder = ml_folder / "data"
        model_path = (
            ml_folder / "models" /
            "final_football_predictor.joblib"
        )

        # Load historical datasets
        self.teams = pd.read_csv(
            data_folder / "teams_cleaned.csv"
        )

        stats = pd.read_csv(
            data_folder / "teamsStats_cleaned.csv"
        )

        # Reconstruct the historical team records
        matches = create_match_features(stats)

        history = create_team_history(matches)
        history = add_recent_features(history)

        self.history = history

        # Load the trained model, NOT train a new one
        saved_model = joblib.load(model_path)

        self.model = saved_model["model"]
        self.features = list(saved_model["feature_columns"])

        self.team_lookup = {
            int(row.teamID): str(row.name)
            for row in self.teams.itertuples(index=False)
        }

        self.latest_date = str(
            pd.to_datetime(self.history["date"]).max()
        )

        if len(self.features) != 32:
            raise ValueError(
                "The saved model must use 32 features."
            )

        print("ML model loaded successfully!")
        print("Available teams:", len(self.team_lookup))
        print("Model features:", len(self.features))
        print("Historical data until:", self.latest_date)

    def get_teams(self):

        return [
            {"id": team_id, "name": name}
            for team_id, name in sorted(
                self.team_lookup.items(),
                key=lambda item: item[1].lower()
            )
        ]

    def predict(self, home_id, away_id):

        # Validate user input
        if (
            type(home_id) is not int
            or type(away_id) is not int
        ):
            raise ValueError("Invalid team IDs.")

        if home_id == away_id:
            raise ValueError(
                "Home and away teams must be different."
            )

        if (
            home_id not in self.team_lookup
            or away_id not in self.team_lookup
        ):
            raise ValueError("Selected team not found.")

        # Generate the exact 32 model inputs
        X = generate_match_features(
            self.history,
            home_id,
            away_id
        )

        # Preserve the feature order used in training
        X = X[self.features]

        # Run the saved Logistic Regression pipeline
        result = str(self.model.predict(X)[0])

        values = self.model.predict_proba(X)[0]

        probability_map = {
            str(label): round(float(value) * 100, 2)
            for label, value in zip(
                self.model.classes_,
                values
            )
        }

        home_name = self.team_lookup[home_id]
        away_name = self.team_lookup[away_id]

        labels = {
            "W": home_name + " Wins",
            "D": "Draw",
            "L": away_name + " Wins"
        }

        return {
            "home_team": home_name,
            "away_team": away_name,
            "predicted_code": result,
            "predicted_result": labels[result],
            "probabilities": probability_map,
            "historical_data_until": self.latest_date,
            "model_name": "Logistic Regression"
        }


    # =====================================
    # HISTORICAL TEAM STATISTICS
    # =====================================

    def get_team_summary(self, team_id):

        if team_id not in self.team_lookup:
            raise ValueError("Team not found.")

        # Get all historical matches for this team
        history = self.history[
            self.history["teamID"] == team_id
        ].copy()

        history = history.sort_values(
            ["date", "gameID"]
        )

        if history.empty:
            raise ValueError(
                "No historical matches found for this team."
            )

        # Last five completed matches
        recent = history.tail(5)

        # Matches played at home and away
        home_matches = history[
            history["location"] == "h"
        ]

        away_matches = history[
            history["location"] == "a"
        ]

        # Convert pandas numerical values into JSON-safe values
        def safe_number(value, decimals=2):

            if pd.isna(value):
                return None

            return round(float(value), decimals)

        # Calculate historical win rates
        home_win_rate = None
        away_win_rate = None

        if not home_matches.empty:
            home_win_rate = safe_number(
                (home_matches["points"] == 3).mean() * 100,
                1
            )

        if not away_matches.empty:
            away_win_rate = safe_number(
                (away_matches["points"] == 3).mean() * 100,
                1
            )

        return {
            "team_id": team_id,
            "name": self.team_lookup[team_id],
            "matches_played": len(history),
            "metrics": {
                "avg_goals": safe_number(
                    history["goals"].mean()
                ),
                "avg_conceded": safe_number(
                    history["conceded_goals"].mean()
                ),
                "avg_xgoals": safe_number(
                    history["xGoals"].mean()
                ),
                "avg_shots": safe_number(
                    history["shots"].mean()
                ),
                "avg_shots_on_target": safe_number(
                    history["shotsOnTarget"].mean()
                ),
                "avg_corners": safe_number(
                    history["corners"].mean()
                ),
                "form_points_5": int(
                    recent["points"].sum()
                ),
                "home_win_rate": home_win_rate,
                "away_win_rate": away_win_rate
            }
        }

    # =====================================
    # COMPARE TWO TEAMS
    # =====================================

    def compare_teams(self, home_id, away_id):

        if type(home_id) is not int or type(away_id) is not int:
            raise ValueError("Invalid team IDs.")

        if home_id == away_id:
            raise ValueError(
                "Please select two different teams."
            )

        return {
            "home": self.get_team_summary(home_id),
            "away": self.get_team_summary(away_id),
            "historical_data_until": self.latest_date,
            "comparison_type": "historical_team_statistics"
        }
