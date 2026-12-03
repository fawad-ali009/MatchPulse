
// ========================================
// MATCHPULSE - COMPARISON CHARTS
// ========================================

export const METRICS = [

  {
    key: "avg_goals",
    label: "Average Goals per Match",
    unit: "number"
  },

  {
    key: "avg_conceded",
    label: "Average Goals Conceded",
    unit: "number"
  },

  {
    key: "avg_xgoals",
    label: "Average Expected Goals (xG)",
    unit: "number"
  },

  {
    key: "avg_shots",
    label: "Average Shots",
    unit: "number"
  },

  {
    key: "avg_shots_on_target",
    label: "Average Shots on Target",
    unit: "number"
  },

  {
    key: "avg_corners",
    label: "Average Corners",
    unit: "number"
  },

  {
    key: "form_points_5",
    label: "Points from Last Five Matches",
    unit: "points"
  },

  {
    key: "home_win_rate",
    label: "Historical Home Win Rate",
    unit: "percentage"
  },

  {
    key: "away_win_rate",
    label: "Historical Away Win Rate",
    unit: "percentage"
  }

];


// Format values for display
export function formatMetric(value, unit) {

  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(Number(value))
  ) {
    return "N/A";
  }

  if (unit === "percentage") {
    return `${Number(value).toFixed(1)}%`;
  }

  if (unit === "points") {
    return `${Number(value)} pts`;
  }

  return Number(value).toFixed(2);
}


// Build one team's chart bar
function createTeamBar(
  team,
  value,
  metric,
  maximum,
  side
) {

  const wrapper = document.createElement("div");
  wrapper.className = "team-chart-entry";

  const heading = document.createElement("div");
  heading.className = "team-chart-heading";

  const name = document.createElement("span");
  name.textContent = team.name;

  const number = document.createElement("strong");
  number.textContent = formatMetric(
    value,
    metric.unit
  );

  heading.append(name, number);

  const track = document.createElement("div");
  track.className = "team-chart-track";

  const fill = document.createElement("div");
  fill.className = `team-chart-fill ${side}`;

  const width =
    value === null || value === undefined
      ? 0
      : Math.max(
          0,
          Number(value) / maximum * 100
        );

  fill.style.width = `${Math.min(100, width)}%`;

  track.appendChild(fill);

  wrapper.append(heading, track);

  return wrapper;
}


// Render the two comparison bars
export function renderComparisonChart(
  container,
  home,
  away,
  metricKey
) {

  const metric = METRICS.find(
    item => item.key === metricKey
  );

  if (!metric) {
    return;
  }

  container.replaceChildren();

  const homeValue = home.metrics[metricKey];
  const awayValue = away.metrics[metricKey];

  const valid = [homeValue, awayValue]
    .filter(
      value =>
        value != null &&
        Number.isFinite(Number(value))
    )
    .map(Number);

  let maximum = Math.max(1, ...valid);

  if (metric.unit === "percentage") {
    maximum = 100;
  }

  if (metric.unit === "points") {
    maximum = 15;
  }

  container.append(

    createTeamBar(
      home,
      homeValue,
      metric,
      maximum,
      "home-chart"
    ),

    createTeamBar(
      away,
      awayValue,
      metric,
      maximum,
      "away-chart"
    )

  );
}
