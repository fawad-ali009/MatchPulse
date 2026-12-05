
import unittest

from backend.app import app, predictor


class TestMatchPulseAPI(unittest.TestCase):

    @classmethod
    def setUpClass(cls):

        app.config["TESTING"] = True

        cls.client = app.test_client()

        # Find valid clubs with historical records
        available_ids = set(
            int(team_id)
            for team_id in predictor.history["teamID"].unique()
        )

        cls.valid_ids = sorted(
            available_ids.intersection(
                predictor.team_lookup.keys()
            )
        )

        if len(cls.valid_ids) < 2:
            raise RuntimeError(
                "Not enough historical teams for testing."
            )

        cls.home_id = cls.valid_ids[0]
        cls.away_id = cls.valid_ids[1]

    # =====================================
    # TEST 1: HOMEPAGE
    # =====================================

    def test_homepage(self):

        response = self.client.get("/")

        self.assertEqual(response.status_code, 200)

        self.assertIn(
            b"MatchPulse",
            response.data
        )

    # =====================================
    # TEST 2: FLASK HEALTH API
    # =====================================

    def test_backend_health(self):

        response = self.client.get("/api/health")

        self.assertEqual(response.status_code, 200)

        data = response.get_json()

        self.assertEqual(
            data["status"],
            "success"
        )

        self.assertTrue(
            data["ml_model_connected"]
        )

    # =====================================
    # TEST 3: TEAM DATABASE
    # =====================================

    def test_teams_api(self):

        response = self.client.get("/api/teams")

        self.assertEqual(response.status_code, 200)

        data = response.get_json()

        self.assertIn("teams", data)

        self.assertGreater(
            len(data["teams"]),
            0
        )

        self.assertIn(
            "id",
            data["teams"][0]
        )

        self.assertIn(
            "name",
            data["teams"][0]
        )

    # =====================================
    # TEST 4: REAL ML PREDICTION
    # =====================================

    def test_valid_prediction(self):

        response = self.client.post(
            "/api/predict",
            json={
                "home_team_id": self.home_id,
                "away_team_id": self.away_id
            }
        )

        self.assertEqual(response.status_code, 200)

        data = response.get_json()

        self.assertIn(
            data["predicted_code"],
            ["W", "D", "L"]
        )

        self.assertIn(
            "probabilities",
            data
        )

        probabilities = data["probabilities"]

        self.assertEqual(
            set(probabilities.keys()),
            {"W", "D", "L"}
        )

        self.assertAlmostEqual(
            sum(probabilities.values()),
            100.0,
            delta=0.05
        )

    # =====================================
    # TEST 5: SAME TEAM VALIDATION
    # =====================================

    def test_same_team_prediction(self):

        response = self.client.post(
            "/api/predict",
            json={
                "home_team_id": self.home_id,
                "away_team_id": self.home_id
            }
        )

        self.assertEqual(
            response.status_code,
            400
        )

    # =====================================
    # TEST 6: INVALID TEAM
    # =====================================

    def test_invalid_team_prediction(self):

        invalid_id = max(
            predictor.team_lookup.keys()
        ) + 10000

        response = self.client.post(
            "/api/predict",
            json={
                "home_team_id": invalid_id,
                "away_team_id": self.away_id
            }
        )

        self.assertEqual(
            response.status_code,
            400
        )

    # =====================================
    # TEST 7: MISSING JSON
    # =====================================

    def test_missing_prediction_data(self):

        response = self.client.post(
            "/api/predict",
            json={}
        )

        self.assertEqual(
            response.status_code,
            400
        )

    # =====================================
    # TEST 8: TEAM COMPARISON
    # =====================================

    def test_valid_comparison(self):

        response = self.client.get(
            "/api/compare",
            query_string={
                "home_id": self.home_id,
                "away_id": self.away_id
            }
        )

        self.assertEqual(
            response.status_code,
            200
        )

        data = response.get_json()

        self.assertIn("home", data)
        self.assertIn("away", data)

        self.assertIn(
            "metrics",
            data["home"]
        )

        self.assertIn(
            "metrics",
            data["away"]
        )

        self.assertIn(
            "avg_goals",
            data["home"]["metrics"]
        )

    # =====================================
    # TEST 9: INVALID COMPARISON
    # =====================================

    def test_same_team_comparison(self):

        response = self.client.get(
            "/api/compare",
            query_string={
                "home_id": self.home_id,
                "away_id": self.home_id
            }
        )

        self.assertEqual(
            response.status_code,
            400
        )

    # =====================================
    # TEST 10: FRONTEND ASSETS
    # =====================================

    def test_frontend_assets(self):

        paths = [
            "/static/css/style.css",
            "/static/js/main.js",
            "/static/js/api.js",
            "/static/js/teamSearch.js",
            "/static/js/analytics.js"
        ]

        for path in paths:

            with self.subTest(path=path):

                response = self.client.get(path)

                self.assertEqual(
                    response.status_code,
                    200
                )


if __name__ == "__main__":
    unittest.main()
