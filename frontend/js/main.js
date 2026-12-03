
// ========================================
// MATCHPULSE - MAIN APPLICATION
// SPRINT 04
// ========================================

// Import all application modules

import {
  fetchHealth,
  fetchTeams,
  fetchPrediction
} from "./api.js";

import {
  LocalStore
} from "./storage.js";

import {
  TeamSearch
} from "./teamSearch.js";

import {
  FavoritesManager
} from "./favorites.js";

import {
  PredictionHistory
} from "./predictionHistory.js";

import {
  initTeamComparison
} from "./teamComparison.js";


// ========================================
// 1. SELECT HTML ELEMENTS
// ========================================

const el = selector =>
  document.querySelector(selector);


const store = new LocalStore();

const homeSelect = el("#homeTeam");
const awaySelect = el("#awayTeam");

const predictButton = el("#predictButton");

const predictionStatus = el("#predictionStatus");
const predictionResult = el("#predictionResult");

const homeBadge = el("#homeBadge");
const awayBadge = el("#awayBadge");

const favoriteHomeButton = el(
  "#favoriteHomeButton"
);

const favoriteAwayButton = el(
  "#favoriteAwayButton"
);


// ========================================
// 2. APPLICATION STATE
// ========================================

let teams = [];

let favorites = null;
let history = null;

let searches = [];

let predicting = false;

let toastTimeout;


// ========================================
// 3. NOTIFICATION SYSTEM
// ========================================

function notify(message, isError = false) {

  const toast = el("#toast");

  toast.textContent = message;

  toast.classList.toggle(
    "error",
    isError
  );

  toast.hidden = false;

  clearTimeout(toastTimeout);

  toastTimeout = setTimeout(
    () => {

      toast.hidden = true;

    },
    3800
  );
}


// ========================================
// 4. LEAGUE INFORMATION
// ========================================

const leagueDescriptions = {

  "Premier League":
    "English top-flight football",

  "La Liga":
    "Spanish top-flight football",

  "Serie A":
    "Italian top-flight football",

  "Bundesliga":
    "German top-flight football",

  "Ligue 1":
    "French top-flight football"

};


// ========================================
// 5. SELECT A LEAGUE
// ========================================

function selectLeague(name) {

  if (!leagueDescriptions[name]) {
    return;
  }


  document
    .querySelectorAll(".league-tile")
    .forEach(tile => {

      const active =
        tile.dataset.league === name;

      tile.classList.toggle(
        "active",
        active
      );

      tile.setAttribute(
        "aria-pressed",
        String(active)
      );

    });


  el("#selectedLeagueName").textContent =
    name;

  el("#selectedLeagueDescription").textContent =
    leagueDescriptions[name];


  // Save selected league
  store.write(
    "selected_league",
    name
  );

}


// ========================================
// 6. INITIALIZE NAVIGATION
// ========================================

function initNavigation() {

  // League cards
  document
    .querySelectorAll(".league-tile")
    .forEach(tile => {

      tile.addEventListener(
        "click",
        () => selectLeague(
          tile.dataset.league
        )
      );

    });


  // Carousel navigation
  el("#leaguePrev").addEventListener(
    "click",
    () => {

      el("#leagueScroll").scrollBy({
        left: -300,
        behavior: "smooth"
      });

    }
  );


  el("#leagueNext").addEventListener(
    "click",
    () => {

      el("#leagueScroll").scrollBy({
        left: 300,
        behavior: "smooth"
      });

    }
  );


  // Mobile navigation
  const menuToggle = el("#menuToggle");
  const navLinks = el("#navLinks");


  menuToggle.addEventListener(
    "click",
    () => {

      const isOpen =
        navLinks.classList.toggle("open");

      menuToggle.setAttribute(
        "aria-expanded",
        String(isOpen)
      );

    }
  );


  navLinks
    .querySelectorAll("a")
    .forEach(link => {

      link.addEventListener(
        "click",
        () => {

          navLinks.classList.remove("open");

          menuToggle.setAttribute(
            "aria-expanded",
            "false"
          );

        }
      );

    });


  // Restore selected league
  const saved = store.read(
    "selected_league",
    "Premier League"
  );


  selectLeague(
    typeof saved === "string"
      ? saved
      : "Premier League"
  );

}


// ========================================
// 7. CHECK FLASK BACKEND
// ========================================

async function checkBackend() {

  const button = el("#healthButton");
  const label = el("#connectionLabel");
  const dot = el("#statusDot");
  const message = el("#systemMessage");


  button.disabled = true;

  label.textContent = "Checking...";

  dot.classList.remove(
    "online",
    "offline"
  );

  message.textContent =
    "Connecting to Flask backend...";


  const controller = new AbortController();

  const timeout = setTimeout(
    () => controller.abort(),
    8000
  );


  try {

    const data = await fetchHealth(
      controller.signal
    );


    if (data.status !== "success") {

      throw new Error(
        "Backend reported an unsuccessful status."
      );

    }


    dot.classList.add("online");

    label.textContent = "Connected";


    message.textContent =
      data.ml_model_connected

        ? `Flask and ML model connected. ${data.teams_available ?? "Available"} teams ready.`

        : "Flask connected. The ML model is not loaded.";


  } catch (error) {

    dot.classList.add("offline");

    label.textContent = "Disconnected";


    message.textContent =
      error.name === "AbortError"

        ? "Backend request timed out. Check the Flask terminal."

        : `Cannot connect to Flask: ${error.message}`;


    console.error(
      "Health check failed:",
      error
    );


  } finally {

    clearTimeout(timeout);

    button.disabled = false;

  }

}


// ========================================
// 8. TEAM BADGE INITIALS
// ========================================

function teamInitials(name) {

  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0])
    .join("")
    .toUpperCase() || "?";

}


// ========================================
// 9. UPDATE SELECTED TEAMS
// ========================================

function updateSelectedTeamUI() {

  const homeName =
    homeSelect.selectedOptions[0]?.textContent ?? "";

  const awayName =
    awaySelect.selectedOptions[0]?.textContent ?? "";


  // Update badge initials
  homeBadge.textContent =
    homeSelect.value
      ? teamInitials(homeName)
      : "H";

  awayBadge.textContent =
    awaySelect.value
      ? teamInitials(awayName)
      : "A";


  // Update favorite buttons
  [

    [homeSelect, favoriteHomeButton],

    [awaySelect, favoriteAwayButton]

  ].forEach(([select, button]) => {

    const hasSelection =
      Boolean(select.value);

    button.disabled = !hasSelection;


    const saved =
      hasSelection &&
      Boolean(
        favorites?.has(
          Number(select.value)
        )
      );


    button.textContent =
      saved

        ? "★ Saved favorite"

        : "☆ Add to favorites";


    button.classList.toggle(
      "active",
      saved
    );


    button.setAttribute(
      "aria-pressed",
      String(saved)
    );

  });


  // Enable prediction only for valid matchup
  predictButton.disabled =
    predicting ||
    !homeSelect.value ||
    !awaySelect.value ||
    homeSelect.value === awaySelect.value;

}


// ========================================
// 10. SELECT A TEAM PROGRAMMATICALLY
// ========================================

function setSelectedTeam(
  side,
  teamId,
  scroll = true
) {

  const target =
    side === "home"
      ? homeSelect
      : awaySelect;


  const id = String(teamId);


  if (
    !Array.from(target.options)
      .some(option => option.value === id)
  ) {

    notify(
      "This historical club is not available in the current dataset.",
      true
    );

    return;
  }


  target.value = id;


  // Notify both search UI and comparison module
  target.dispatchEvent(
    new Event("change", {
      bubbles: true
    })
  );


  if (scroll) {

    el("#predictor").scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

  }

}


// ========================================
// 11. REPLAY SAVED MATCH
// ========================================

function replayPrediction(record) {

  const homeExists = teams.some(
    team =>
      Number(team.id) ===
      record.home_team_id
  );

  const awayExists = teams.some(
    team =>
      Number(team.id) ===
      record.away_team_id
  );


  if (!homeExists || !awayExists) {

    notify(
      "The saved club IDs are no longer in the dataset.",
      true
    );

    return;
  }


  setSelectedTeam(
    "home",
    record.home_team_id,
    false
  );

  setSelectedTeam(
    "away",
    record.away_team_id,
    false
  );


  el("#predictor").scrollIntoView({
    behavior: "smooth",
    block: "start"
  });


  notify(
    "Teams restored. Press Predict Match to run a new prediction."
  );

}


// ========================================
// 12. LOAD TEAMS FROM FLASK
// ========================================

async function loadTeams() {

  const homeSearch = el("#homeSearch");
  const awaySearch = el("#awaySearch");


  try {

    const received = await fetchTeams();


    // Validate, normalize and sort team records
    teams = received

      .filter(
        team =>
          Number.isInteger(Number(team.id)) &&
          String(team.name || "").trim()
      )

      .map(
        team => ({
          id: Number(team.id),
          name: String(team.name).trim()
        })
      )

      .sort(
        (a, b) =>
          a.name.localeCompare(b.name)
      );


    if (!teams.length) {

      throw new Error(
        "No teams were returned by the backend."
      );

    }


    // Populate original native selectors
    // These remain hidden but are used by the
    // prediction and comparison functionality

    homeSelect.replaceChildren(
      new Option("Choose Home Team", "")
    );

    awaySelect.replaceChildren(
      new Option("Choose Away Team", "")
    );


    teams.forEach(team => {

      homeSelect.add(
        new Option(
          team.name,
          String(team.id)
        )
      );

      awaySelect.add(
        new Option(
          team.name,
          String(team.id)
        )
      );

    });


    homeSelect.disabled = false;
    awaySelect.disabled = false;


    // =====================================
    // INITIALIZE FAVORITES
    // =====================================

    favorites = new FavoritesManager({

      store,

      teams,

      container: el("#favoritesList"),

      countElement: el("#favoriteCount"),

      onUse: setSelectedTeam,

      onChange: () => {

        updateSelectedTeamUI();

        searches.forEach(
          search => search.refresh()
        );

      },

      notify

    });


    // =====================================
    // INITIALIZE SEARCHABLE SELECTORS
    // =====================================

    searches = [

      new TeamSearch({

        input: homeSearch,

        suggestions: el("#homeSuggestions"),

        select: homeSelect,

        teams,

        isFavorite: id =>
          favorites.has(id)

      }),


      new TeamSearch({

        input: awaySearch,

        suggestions: el("#awaySuggestions"),

        select: awaySelect,

        teams,

        isFavorite: id =>
          favorites.has(id)

      })

    ];


    // =====================================
    // INITIALIZE PREDICTION HISTORY
    // =====================================

    history = new PredictionHistory({

      store,

      listElement: el("#historyList"),

      searchInput: el("#historySearch"),

      exportButton: el("#exportHistory"),

      clearButton: el("#clearHistory"),

      countElement: el("#historyCount"),

      totalElement: el("#historyTotal"),

      clubsElement: el("#historyClubs"),

      topResultElement: el("#historyTopResult"),

      onReplay: replayPrediction,

      notify

    });


    updateSelectedTeamUI();


    console.info(
      `MatchPulse loaded ${teams.length} historical clubs.`
    );


  } catch (error) {

    homeSearch.placeholder =
      "Team database unavailable";

    awaySearch.placeholder =
      "Team database unavailable";


    predictionStatus.textContent =
      `Unable to load clubs: ${error.message}`;

    predictionStatus.classList.add("error");


    console.error(
      "Could not initialize teams:",
      error
    );

  }

}


// ========================================
// 13. HANDLE TEAM SELECTION CHANGES
// ========================================

function handleTeamChange() {

  el("#predictionResult").hidden = true;

  predictionStatus.textContent = "";

  predictionStatus.classList.remove(
    "error"
  );

  updateSelectedTeamUI();

}


// ========================================
// 14. DISPLAY REAL ML PREDICTION
// ========================================

function displayPrediction(data) {

  const probs =
    data?.probabilities ?? {};


  const W = Number(probs.W);
  const D = Number(probs.D);
  const L = Number(probs.L);


  if (
    ![W, D, L].every(Number.isFinite)
  ) {

    throw new Error(
      "The model returned invalid probability values."
    );

  }


  // Match title
  el("#resultMatchup").textContent =
    `${data.home_team} vs ${data.away_team}`;


  // Predicted result
  el("#predictedOutcome").textContent =
    data.predicted_result;


  // Display percentages and bars
  for (
    const [key, value]
    of [
      ["home", W],
      ["draw", D],
      ["away", L]
    ]
  ) {

    el(`#${key}Percent`).textContent =
      `${value.toFixed(2)}%`;


    el(`#${key}Bar`).style.width =
      `${Math.min(
        100,
        Math.max(0, value)
      )}%`;

  }


  // Model disclaimer
  el("#predictionDisclaimer").textContent =
    `Historical data until ${data.historical_data_until}. ` +
    "These model estimates are uncalibrated and " +
    "do not reflect current-season form.";


  predictionResult.hidden = false;


  predictionResult.scrollIntoView({
    behavior: "smooth",
    block: "nearest"
  });

}


// ========================================
// 15. REQUEST REAL ML PREDICTION
// ========================================

async function predictMatch() {

  const homeId = Number(
    homeSelect.value
  );

  const awayId = Number(
    awaySelect.value
  );


  predictionResult.hidden = true;

  predictionStatus.classList.remove(
    "error"
  );


  // Validate teams
  if (
    !homeSelect.value ||
    !awaySelect.value
  ) {

    predictionStatus.textContent =
      "Please select both teams.";

    predictionStatus.classList.add(
      "error"
    );

    return;
  }


  if (homeId === awayId) {

    predictionStatus.textContent =
      "Home and away teams must be different.";

    predictionStatus.classList.add(
      "error"
    );

    return;
  }


  if (predicting) {
    return;
  }


  predicting = true;

  predictButton.disabled = true;

  predictButton.textContent =
    "Analyzing Match...";

  predictionStatus.textContent =
    "Generating historical features and predicting...";


  try {

    const data = await fetchPrediction(
      homeId,
      awayId
    );


    // Do not show results if selection changed
    // during the API request
    if (
      homeSelect.value !== String(homeId) ||
      awaySelect.value !== String(awayId)
    ) {

      predictionStatus.textContent =
        "Your selected teams changed. Run Predict Match again.";

      return;
    }


    // Display the real prediction
    displayPrediction(data);


    // Save successful prediction in local history
    history?.record(
      data,
      homeId,
      awayId
    );


    predictionStatus.textContent =
      "Prediction generated successfully.";


  } catch (error) {

    predictionStatus.textContent =
      error.message;

    predictionStatus.classList.add(
      "error"
    );


    console.error(
      "Prediction failed:",
      error
    );


  } finally {

    predicting = false;

    predictButton.textContent =
      "Predict Match ↗";

    updateSelectedTeamUI();

  }

}


// ========================================
// 16. INITIALIZE APPLICATION
// ========================================

function initialize() {

  // Original website navigation
  initNavigation();


  // Sprint 03 comparison functionality
  initTeamComparison();


  // Team selection events
  homeSelect.addEventListener(
    "change",
    handleTeamChange
  );

  awaySelect.addEventListener(
    "change",
    handleTeamChange
  );


  // Favorite home team
  favoriteHomeButton.addEventListener(
    "click",
    () => {

      if (homeSelect.value) {

        favorites?.toggle(
          Number(homeSelect.value)
        );

      }

    }
  );


  // Favorite away team
  favoriteAwayButton.addEventListener(
    "click",
    () => {

      if (awaySelect.value) {

        favorites?.toggle(
          Number(awaySelect.value)
        );

      }

    }
  );


  // Predict button
  predictButton.addEventListener(
    "click",
    predictMatch
  );


  // Flask connection button
  el("#healthButton").addEventListener(
    "click",
    checkBackend
  );


  // Check Flask and load teams independently
  checkBackend();

  loadTeams();

}


// Start MatchPulse
initialize();
