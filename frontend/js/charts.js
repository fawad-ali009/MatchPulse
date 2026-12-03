
// ========================================
// MATCHPULSE - TEAM CHARTS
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


export function formatMetric(value, unit) {

    if (value === null || value === undefined) {
        return "N/A";
    }

    if (unit === "percentage") {
        return Number(value).toFixed(1) + "%";
    }

    if (unit === "points") {
        return String(value) + " pts";
    }

    return Number(value).toFixed(2);
}


// Create one comparison bar using DOM manipulation
function createTeamBar(team, value, metric, maximum, side) {

    const wrapper = document.createElement("div");
    wrapper.className = "team-chart-entry";

    const heading = document.createElement("div");
    heading.className = "team-chart-heading";

    const name = document.createElement("span");
    name.textContent = team.name;

    const number = document.createElement("strong");
    number.textContent = formatMetric(value, metric.unit);

    heading.append(name, number);

    const track = document.createElement("div");
    track.className = "team-chart-track";

    const fill = document.createElement("div");
    fill.className = "team-chart-fill " + side;

    const width = value == null
        ? 0
        : Math.max(0, Number(value) / maximum * 100);

    fill.style.width = Math.min(100, width) + "%";

    track.appendChild(fill);
    wrapper.append(heading, track);

    return wrapper;
}


// Draw a chart for the selected statistic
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

    const values = [homeValue, awayValue]
        .filter(value => value !== null && value !== undefined)
        .map(Number);

    // Percentage and form-point metrics have fixed scales.
    // Other statistics use a shared relative scale.
    let maximum = Math.max(1, ...values);

    if (metric.unit === "percentage") {
        maximum = 100;
    }

    if (metric.unit === "points") {
        maximum = 15;
    }

    const homeBar = createTeamBar(
        home,
        homeValue,
        metric,
        maximum,
        "home-chart"
    );

    const awayBar = createTeamBar(
        away,
        awayValue,
        metric,
        maximum,
        "away-chart"
    );

    container.append(homeBar, awayBar);
}
