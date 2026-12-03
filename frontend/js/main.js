import { initTeamComparison } from "./teamComparison.js";
// ========================================
// MATCHPULSE - MAIN JAVASCRIPT
// ========================================


// 1. SELECT HTML ELEMENTS

const healthButton = document.querySelector("#healthButton");
const connectionLabel = document.querySelector("#connectionLabel");
const statusDot = document.querySelector("#statusDot");
const systemMessage = document.querySelector("#systemMessage");

const leagueTiles = document.querySelectorAll(".league-tile");
const leagueScroll = document.querySelector("#leagueScroll");
const leaguePrev = document.querySelector("#leaguePrev");
const leagueNext = document.querySelector("#leagueNext");

const selectedLeagueName = document.querySelector(
    "#selectedLeagueName"
);

const selectedLeagueDescription = document.querySelector(
    "#selectedLeagueDescription"
);

const menuToggle = document.querySelector("#menuToggle");
const navLinks = document.querySelector("#navLinks");


// 2. LEAGUE INFORMATION

const leagueDescriptions = {
    "Premier League": "English top-flight football",
    "La Liga": "Spanish top-flight football",
    "Serie A": "Italian top-flight football",
    "Bundesliga": "German top-flight football",
    "Ligue 1": "French top-flight football"
};


// 3. SELECT A LEAGUE

function selectLeague(leagueName) {

    if (!leagueDescriptions[leagueName]) {
        return;
    }

    leagueTiles.forEach(tile => {

        const isSelected =
            tile.dataset.league === leagueName;

        tile.classList.toggle("active", isSelected);

    });

    selectedLeagueName.textContent = leagueName;

    selectedLeagueDescription.textContent =
        leagueDescriptions[leagueName];

    // Remember the last selected league
    try {
        localStorage.setItem(
            "matchpulse_selected_league",
            leagueName
        );
    } catch (error) {
        console.warn("Could not save preference:", error);
    }

}


// 4. LEAGUE CLICK EVENTS

leagueTiles.forEach(tile => {

    tile.addEventListener("click", () => {

        selectLeague(tile.dataset.league);

    });

});


// 5. LEAGUE CAROUSEL CONTROLS

leaguePrev.addEventListener("click", () => {

    leagueScroll.scrollBy({
        left: -300,
        behavior: "smooth"
    });

});

leagueNext.addEventListener("click", () => {

    leagueScroll.scrollBy({
        left: 300,
        behavior: "smooth"
    });

});


// 6. MOBILE NAVIGATION

menuToggle.addEventListener("click", () => {

    const isOpen = navLinks.classList.toggle("open");

    menuToggle.setAttribute(
        "aria-expanded",
        String(isOpen)
    );

});

navLinks.querySelectorAll("a").forEach(link => {

    link.addEventListener("click", () => {

        navLinks.classList.remove("open");

        menuToggle.setAttribute(
            "aria-expanded",
            "false"
        );

    });

});


// 7. CHECK FLASK BACKEND CONNECTION


async function checkBackend() {

    // Verify required HTML elements exist
    if (
        !healthButton ||
        !connectionLabel ||
        !statusDot ||
        !systemMessage
    ) {
        console.error(
            "Backend status elements are missing from HTML."
        );
        return;
    }

    healthButton.disabled = true;
    connectionLabel.textContent = "Checking...";

    statusDot.classList.remove("online", "offline");

    systemMessage.textContent =
        "Connecting to Flask backend...";

    // Stop waiting after 8 seconds
    const controller = new AbortController();

    const timeout = setTimeout(() => {
        controller.abort();
    }, 8000);

    try {

        const response = await fetch("/api/health", {
            cache: "no-store",
            signal: controller.signal
        });

        console.log("Backend HTTP status:", response.status);

        if (!response.ok) {
            throw new Error(
                "Backend returned HTTP " + response.status
            );
        }

        const data = await response.json();

        console.log("Backend response:", data);

        if (data.status !== "success") {
            throw new Error("Backend reported an error.");
        }

        // Connection successful
        statusDot.classList.add("online");

        connectionLabel.textContent = "Connected";

        systemMessage.textContent =
            data.ml_model_connected
                ? `Flask and ML model connected. ${data.teams_available} teams available.`
                : "Flask connected. ML model not loaded.";

    } catch (error) {

        console.error("Connection failed:", error);

        statusDot.classList.add("offline");

        connectionLabel.textContent = "Disconnected";

        systemMessage.textContent =
            error.name === "AbortError"
                ? "Backend request timed out."
                : "Unable to connect to Flask: " + error.message;

    } finally {

        clearTimeout(timeout);

        healthButton.disabled = false;

    }
}



// 8. HEALTH CHECK BUTTON

healthButton.addEventListener("click", checkBackend);


// 9. LOAD SAVED LEAGUE PREFERENCE

let savedLeague = "Premier League";

try {

    savedLeague =
        localStorage.getItem("matchpulse_selected_league")
        || "Premier League";

} catch (error) {

    console.warn("Local storage unavailable:", error);

}

selectLeague(savedLeague);


// 10. CHECK BACKEND AUTOMATICALLY

checkBackend();


// ========================================
// SPRINT 02 - REAL ML PREDICTIONS
// ========================================

const homeSelect = document.querySelector("#homeTeam");
const awaySelect = document.querySelector("#awayTeam");
const predictButton = document.querySelector("#predictButton");

const predictionStatus = document.querySelector("#predictionStatus");
const predictionResult = document.querySelector("#predictionResult");

const homeBadge = document.querySelector("#homeBadge");
const awayBadge = document.querySelector("#awayBadge");


// =====================================
// LOAD ALL AVAILABLE TEAMS
// =====================================

async function loadTeams() {

    try {

        const response = await fetch("/api/teams");

        if (!response.ok) {
            throw new Error("Could not load teams.");
        }

        const data = await response.json();

        const teams = data.teams;

        // Clear loading options
        homeSelect.replaceChildren();
        awaySelect.replaceChildren();

        homeSelect.add(new Option("Choose Home Team", ""));
        awaySelect.add(new Option("Choose Away Team", ""));

        // Populate both dropdowns
        teams.forEach(team => {

            homeSelect.add(
                new Option(team.name, String(team.id))
            );

            awaySelect.add(
                new Option(team.name, String(team.id))
            );

        });

        homeSelect.disabled = false;
        awaySelect.disabled = false;
        predictButton.disabled = false;

        console.log("Loaded teams:", teams.length);

    } catch (error) {

        predictionStatus.textContent = error.message;
        predictionStatus.classList.add("error");

        console.error(error);

    }
}


// =====================================
// UPDATE TEAM INITIALS
// =====================================

function updateTeamBadge(select, badge, fallback) {

    const selectedName =
        select.options[select.selectedIndex]?.textContent;

    if (!select.value || !selectedName) {
        badge.textContent = fallback;
        return;
    }

    badge.textContent = selectedName
        .split(" ")
        .map(word => word.charAt(0))
        .slice(0, 2)
        .join("")
        .toUpperCase();
}


// =====================================
// HANDLE TEAM SELECTION CHANGES
// =====================================

homeSelect.addEventListener("change", () => {

    updateTeamBadge(homeSelect, homeBadge, "H");

    predictionResult.hidden = true;
    predictionStatus.textContent = "";

});

awaySelect.addEventListener("change", () => {

    updateTeamBadge(awaySelect, awayBadge, "A");

    predictionResult.hidden = true;
    predictionStatus.textContent = "";

});


// =====================================
// REQUEST REAL MODEL PREDICTION
// =====================================

async function predictMatch() {

    const homeId = Number(homeSelect.value);
    const awayId = Number(awaySelect.value);

    predictionResult.hidden = true;
    predictionStatus.classList.remove("error");

    // Validate input
    if (!homeSelect.value || !awaySelect.value) {

        predictionStatus.textContent =
            "Please select both teams.";

        predictionStatus.classList.add("error");
        return;
    }

    if (homeId === awayId) {

        predictionStatus.textContent =
            "Home and away teams must be different.";

        predictionStatus.classList.add("error");
        return;
    }

    try {

        predictButton.disabled = true;
        predictButton.textContent = "Analyzing Match...";

        predictionStatus.textContent =
            "Generating historical features and predicting...";

        // Send selected teams to Flask
        const response = await fetch("/api/predict", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                home_team_id: homeId,
                away_team_id: awayId
            })

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.error || "Prediction failed."
            );
        }

        displayPrediction(data);

        predictionStatus.textContent =
            "Prediction generated successfully!";

    } catch (error) {

        predictionStatus.textContent = error.message;
        predictionStatus.classList.add("error");

        console.error("Prediction error:", error);

    } finally {

        predictButton.disabled = false;
        predictButton.textContent = "Predict Match ↗";

    }
}


// =====================================
// DISPLAY RESULTS ON WEBPAGE
// =====================================

function displayPrediction(data) {

    const { W, D, L } = data.probabilities;

    document.querySelector("#resultMatchup").textContent =
        `${data.home_team} vs ${data.away_team}`;

    document.querySelector("#predictedOutcome").textContent =
        data.predicted_result;

    document.querySelector("#homePercent").textContent =
        `${W.toFixed(2)}%`;

    document.querySelector("#drawPercent").textContent =
        `${D.toFixed(2)}%`;

    document.querySelector("#awayPercent").textContent =
        `${L.toFixed(2)}%`;

    // Display graphical probability bars
    document.querySelector("#homeBar").style.width = `${W}%`;
    document.querySelector("#drawBar").style.width = `${D}%`;
    document.querySelector("#awayBar").style.width = `${L}%`;

    document.querySelector("#predictionDisclaimer").textContent =
        `Historical data until ${data.historical_data_until}. ` +
        "Model estimates are uncalibrated and not " +
        "guaranteed match outcomes.";

    predictionResult.hidden = false;

    predictionResult.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });
}


// =====================================
// EVENT LISTENERS
// =====================================

predictButton.addEventListener("click", predictMatch);


// Load teams automatically
loadTeams();


// Initialize Sprint 03
initTeamComparison();