
// ========================================
// MATCHPULSE - TEAM COMPARISON
// ========================================

import {
  fetchTeamComparison
} from "./api.js";

import {
  METRICS,
  formatMetric,
  renderComparisonChart
} from "./charts.js";


export function initTeamComparison() {

  const homeSelect = document.querySelector(
    "#homeTeam"
  );

  const awaySelect = document.querySelector(
    "#awayTeam"
  );

  const compareButton = document.querySelector(
    "#compareButton"
  );

  const status = document.querySelector(
    "#comparisonStatus"
  );

  const results = document.querySelector(
    "#comparisonResults"
  );

  const cards = document.querySelector(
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


  // Verify HTML elements
  if (
    [
      homeSelect,
      awaySelect,
      compareButton,
      status,
      results,
      cards,
      metricSelect,
      metricChart,
      disclaimer
    ].some(element => !element)
  ) {

    console.error(
      "Team comparison HTML elements are missing."
    );

    return;
  }


  let currentComparison = null;
  let activeRequest = null;


  // =====================================
  // POPULATE METRIC SELECTOR
  // =====================================

  METRICS.forEach(metric => {

    metricSelect.add(
      new Option(
        metric.label,
        metric.key
      )
    );

  });


  // =====================================
  // ENABLE COMPARE BUTTON
  // =====================================

  const updateButton = () => {

    compareButton.disabled =
      !homeSelect.value ||
      !awaySelect.value ||
      homeSelect.value === awaySelect.value;

  };


  // =====================================
  // CLEAR OLD COMPARISON
  // =====================================

  const resetComparison = () => {

    if (activeRequest) {
      activeRequest.abort();
    }

    activeRequest = null;
    currentComparison = null;

    results.hidden = true;

    status.textContent = "";
    status.classList.remove("error");

    compareButton.textContent =
      "Compare Selected Teams ↗";

    updateButton();
  };


  homeSelect.addEventListener(
    "change",
    resetComparison
  );

  awaySelect.addEventListener(
    "change",
    resetComparison
  );


  // =====================================
  // BUILD SUMMARY CARD
  // =====================================

  const createTeamCard = (team, label) => {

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


    const quick = document.createElement("div");

    quick.className = "comparison-quick-stats";


    const summary = [

      [
        "Avg Goals",
        formatMetric(
          team.metrics.avg_goals,
          "number"
        )
      ],

      [
        "Avg xG",
        formatMetric(
          team.metrics.avg_xgoals,
          "number"
        )
      ],

      [
        "Recent Form",
        formatMetric(
          team.metrics.form_points_5,
          "points"
        )
      ]

    ];


    summary.forEach(
      ([description, value]) => {

        const entry = document.createElement("div");

        entry.className = "comparison-quick-stat";


        const number = document.createElement("strong");
        number.textContent = value;


        const title = document.createElement("span");
        title.textContent = description;


        entry.append(
          number,
          title
        );

        quick.appendChild(entry);

      }
    );


    card.append(
      tag,
      heading,
      matches,
      quick
    );


    return card;
  };


  // =====================================
  // UPDATE CHART WHEN METRIC CHANGES
  // =====================================

  metricSelect.addEventListener(
    "change",
    () => {

      if (!currentComparison) {
        return;
      }

      renderComparisonChart(
        metricChart,
        currentComparison.home,
        currentComparison.away,
        metricSelect.value
      );

    }
  );


  // =====================================
  // COMPARE TEAMS
  // =====================================

  compareButton.addEventListener(
    "click",
    async () => {

      if (
        !homeSelect.value ||
        !awaySelect.value ||
        homeSelect.value === awaySelect.value
      ) {

        status.textContent =
          "Please select two different teams.";

        status.classList.add("error");

        return;
      }


      const controller = new AbortController();

      activeRequest = controller;

      results.hidden = true;

      status.classList.remove("error");

      status.textContent =
        "Analyzing historical team performance...";

      compareButton.disabled = true;

      compareButton.textContent =
        "Loading Statistics...";


      try {

        const data = await fetchTeamComparison(
          Number(homeSelect.value),
          Number(awaySelect.value),
          controller.signal
        );


        // Ignore outdated API responses
        if (activeRequest !== controller) {
          return;
        }


        currentComparison = data;

        cards.replaceChildren(

          createTeamCard(
            data.home,
            "HOME TEAM"
          ),

          createTeamCard(
            data.away,
            "AWAY TEAM"
          )

        );


        metricSelect.value = "avg_goals";


        renderComparisonChart(
          metricChart,
          data.home,
          data.away,
          metricSelect.value
        );


        disclaimer.textContent =
          `Historical data available until ${data.historical_data_until}. ` +
          "This is a historical performance comparison, " +
          "not a live-season comparison or head-to-head record.";


        results.hidden = false;

        status.textContent =
          "Historical team comparison generated successfully.";


      } catch (error) {

        if (
          error.name !== "AbortError" &&
          activeRequest === controller
        ) {

          status.textContent = error.message;

          status.classList.add("error");

          console.error(
            "Comparison error:",
            error
          );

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
  );


  updateButton();

}
