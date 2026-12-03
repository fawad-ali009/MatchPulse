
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

    connectionLabel.textContent = "Checking...";
    healthButton.disabled = true;

    statusDot.classList.remove("online", "offline");

    systemMessage.textContent =
        "Connecting to Flask backend...";

    try {

        const response = await fetch("/api/health", {
            cache: "no-store"
        });

        if (!response.ok) {

            throw new Error(
                `HTTP ${response.status}: API unavailable`
            );

        }

        const data = await response.json();

        if (data.status !== "success") {

            throw new Error(
                "Backend returned an unsuccessful status."
            );

        }

        statusDot.classList.add("online");

        connectionLabel.textContent = "Flask Connected";

        systemMessage.textContent =
            "Flask API is online. The trained ML model " +
            "will be connected during Sprint 02.";

        console.log("Backend response:", data);

    } catch (error) {

        statusDot.classList.add("offline");

        connectionLabel.textContent = "Connection Failed";

        systemMessage.textContent =
            "Unable to connect to Flask. " +
            "Start the backend using python -m backend.app " +
            "and open http://127.0.0.1:5000.";

        console.error("Backend connection error:", error);

    } finally {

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
