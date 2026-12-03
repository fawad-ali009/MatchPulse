
import { fetchTeamComparison } from "./api.js";

import {
    METRICS,
    formatMetric,
    renderComparisonChart
} from "./charts.js";


// ========================================
// INITIALIZE TEAM COMPARISON
// ========================================

export function initTeamComparison() {

    const homeSelect = document.querySelector("#homeTeam");
    const awaySelect = document.querySelector("#awayTeam");

    const compareButton = document.querySelector("#compareButton");

    const comparisonStatus = document.querySelector(
        "#comparisonStatus"
    );

    const comparisonResults = document.querySelector(
        "#comparisonResults"
    );

    const comparisonCards = document.querySelector(
        "#comparisonCards"
    );

    const metricSelect = document.querySelector(
        "#comparisonMetric"
    );

    const metricChart = document.querySelector(
        "#metricChart"
    );

    const disclaimer = document.querySelector(
        "#comparisonDisclaimer"
    );

    if (
        !homeSelect || !awaySelect || !compareButton ||
        !comparisonStatus || !comparisonResults ||
        !comparisonCards || !metricSelect || !metricChart
    ) {
        console.error("Team comparison HTML elements are missing.");
        return;
    }

    let lastComparison = null;
    let activeRequest = null;


    // =====================================
    // POPULATE AVAILABLE METRICS
    // =====================================

    METRICS.forEach(metric => {

        const option = new Option(
            metric.label,
            metric.key
        );

        metricSelect.add(option);

    });


    // =====================================
    // ENABLE/DISABLE COMPARE BUTTON
    // =====================================

    function updateButton() {

        compareButton.disabled = (
            !homeSelect.value ||
            !awaySelect.value ||
            homeSelect.value === awaySelect.value
        );

    }


    // =====================================
    // CLEAR OLD RESULTS
    // =====================================

    function resetComparison() {

        if (activeRequest) {
            activeRequest.abort();
            activeRequest = null;
        }

        lastComparison = null;

        comparisonResults.hidden = true;
        comparisonStatus.textContent = "";
        comparisonStatus.classList.remove("error");

        compareButton.textContent = "Compare Selected Teams ↗";

        updateButton();

    }


    homeSelect.addEventListener("change", resetComparison);
    awaySelect.addEventListener("change", resetComparison);


    // =====================================
    // CREATE TEAM SUMMARY CARD
    // =====================================

    function createTeamCard(team, label) {

        const card = document.createElement("article");
        card.className = "comparison-team-card";

        const tag = document.createElement("span");
        tag.className = "comparison-team-tag";
        tag.textContent = label;

        const heading = document.createElement("h3");
        heading.textContent = team.name;

        const matches = document.createElement("p");
        matches.textContent =
            `${team.matches_played} historical matches analyzed`;

        const statistics = document.createElement("div");
        statistics.className = "comparison-quick-stats";

        const summary = [
            {
                label: "Avg Goals",
                value: formatMetric(
                    team.metrics.avg_goals,
                    "number"
                )
            },
            {
                label: "Avg xG",
                value: formatMetric(
                    team.metrics.avg_xgoals,
                    "number"
                )
            },
            {
                label: "Recent Form",
                value: formatMetric(
                    team.metrics.form_points_5,
                    "points"
                )
            }
        ];

        summary.forEach(item => {

            const stat = document.createElement("div");
            stat.className = "comparison-quick-stat";

            const value = document.createElement("strong");
            value.textContent = item.value;

            const description = document.createElement("span");
            description.textContent = item.label;

            stat.append(value, description);
            statistics.appendChild(stat);

        });

        card.append(tag, heading, matches, statistics);

        return card;
    }


    // =====================================
    // DISPLAY COMPARISON
    // =====================================

    function displayComparison(data) {

        const { home, away } = data;

        comparisonCards.replaceChildren();

        comparisonCards.append(
            createTeamCard(home, "HOME TEAM"),
            createTeamCard(away, "AWAY TEAM")
        );

        metricSelect.value = "avg_goals";

        renderComparisonChart(
            metricChart,
            home,
            away,
            metricSelect.value
        );

        disclaimer.textContent =
            `Historical data available until ${data.historical_data_until}. ` +
            "This is a historical performance comparison, " +
            "not a live-season comparison or a match prediction.";

        comparisonResults.hidden = false;

    }


    // =====================================
    // CHANGE THE DISPLAYED CHART
    // =====================================

    metricSelect.addEventListener("change", () => {

        if (!lastComparison) {
            return;
        }

        renderComparisonChart(
            metricChart,
            lastComparison.home,
            lastComparison.away,
            metricSelect.value
        );

    });


    // =====================================
    // REQUEST TEAM COMPARISON
    // =====================================

    async function compareTeams() {

        if (
            !homeSelect.value ||
            !awaySelect.value ||
            homeSelect.value === awaySelect.value
        ) {
            comparisonStatus.textContent =
                "Please select two different teams.";

            comparisonStatus.classList.add("error");
            return;
        }

        const controller = new AbortController();
        activeRequest = controller;

        const homeId = Number(homeSelect.value);
        const awayId = Number(awaySelect.value);

        comparisonResults.hidden = true;
        comparisonStatus.classList.remove("error");

        compareButton.disabled = true;
        compareButton.textContent = "Loading Statistics...";

        comparisonStatus.textContent =
            "Analyzing historical team performance...";

        try {

            const data = await fetchTeamComparison(
                homeId,
                awayId,
                controller.signal
            );

            lastComparison = data;

            displayComparison(data);

            comparisonStatus.textContent =
                "Historical team comparison generated successfully.";

        } catch (error) {

            if (error.name !== "AbortError") {
                comparisonStatus.textContent = error.message;
                comparisonStatus.classList.add("error");
                console.error("Comparison error:", error);
            }

        } finally {

            if (activeRequest === controller) {

                activeRequest = null;

                compareButton.textContent =
                    "Compare Selected Teams ↗";

                updateButton();

            }

        }

    }


    compareButton.addEventListener("click", compareTeams);

    updateButton();

}
