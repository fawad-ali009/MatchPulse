
// ========================================
// MATCHPULSE - MAIN APPLICATION
// SPRINT 06 - RELIABILITY UPDATE
// ========================================

import {
  fetchHealth,
  fetchTeams,
  fetchPrediction
} from "./api.js";

import { LocalStore } from "./storage.js";

import { TeamSearch } from "./teamSearch.js";

import { FavoritesManager } from "./favorites.js";

import {
  PredictionHistory
} from "./predictionHistory.js";

import {
  initTeamComparison
} from "./teamComparison.js";


// ========================================
// 1. HTML ELEMENTS
// ========================================

const $ = selector =>
  document.querySelector(selector);


const store = new LocalStore();

const homeSelect = $("#homeTeam");
const awaySelect = $("#awayTeam");

const predictButton = $("#predictButton");

const predictionStatus = $("#predictionStatus");
const predictionResult = $("#predictionResult");

const homeBadge = $("#homeBadge");
const awayBadge = $("#awayBadge");

const favoriteHomeButton = $("#favoriteHomeButton");
const favoriteAwayButton = $("#favoriteAwayButton");


// ========================================
// 2. APPLICATION STATE
// ========================================

let teams = [];

let favorites = null;
let history = null;

let searches = [];

let teamsReady = false;
let teamsLoading = false;

let activePrediction = null;

let toastTimer = null;


// ========================================
// 3. NOTIFICATION SYSTEM
// ========================================

function notify(message, isError = false) {

  const toast = $("#toast");

  toast.textContent = message;

  toast.classList.toggle(
    "error",
    isError
  );

  toast.hidden = false;

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {

    toast.hidden = true;

  }, 3800);

}


// ========================================
// 4. ACCESSIBLE SCROLLING
// ========================================

function scrollToElement(
  element,
  block = "start"
) {

  const reducedMotion = window.matchMedia?.(
    "(prefers-reduced-motion: reduce)"
  )?.matches;


  element.scrollIntoView({

    behavior: reducedMotion ? "auto" : "smooth",

    block

  });

}


// ========================================
// 5. LEAGUE INFORMATION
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
// 6. SELECT A LEAGUE
// ========================================

function selectLeague(name) {

  if (
    !Object.hasOwn(
      leagueDescriptions,
      name
    )
  ) {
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


  $("#selectedLeagueName").textContent =
    name;

  $("#selectedLeagueDescription").textContent =
    leagueDescriptions[name];


  store.write(
    "selected_league",
    name
  );

}


// ========================================
// 7. NAVIGATION
// ========================================

function initNavigation() {

  // League carousel cards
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


  const rail = $("#leagueScroll");


  $("#leaguePrev").addEventListener(
    "click",
    () => {

      rail.scrollBy({
        left: -300,
        behavior: "smooth"
      });

    }
  );


  $("#leagueNext").addEventListener(
    "click",
    () => {

      rail.scrollBy({
        left: 300,
        behavior: "smooth"
      });

    }
  );


  // Mobile navigation
  const menu = $("#menuToggle");
  const links = $("#navLinks");


  const closeMenu = () => {

    links.classList.remove("open");

    menu.setAttribute(
      "aria-expanded",
      "false"
    );

  };


  menu.addEventListener(
    "click",
    () => {

      const isOpen =
        links.classList.toggle("open");

      menu.setAttribute(
        "aria-expanded",
        String(isOpen)
      );

    }
  );


  // Close menu after selecting a page
  links.querySelectorAll("a").forEach(link => {

    link.addEventListener(
      "click",
      closeMenu
    );

  });


  // Escape closes the mobile menu
  document.addEventListener(
    "keydown",
    event => {

      if (event.key === "Escape") {

        closeMenu();

      }

    }
  );


  // Clicking outside closes the menu
  document.addEventListener(
    "pointerdown",
    event => {

      const menuIsOpen =
        links.classList.contains("open");


      const clickedOutside =
        !links.contains(event.target) &&
        !menu.contains(event.target);


      if (menuIsOpen && clickedOutside) {

        closeMenu();

      }

    }
  );


  // Restore previous league selection
  const saved = store.read(
    "selected_league",
    "Premier League"
  );


  selectLeague(

    typeof saved === "string" &&
    Object.hasOwn(leagueDescriptions, saved)

      ? saved

      : "Premier League"

  );

}


// ========================================
// 8. FLASK CONNECTION STATUS
// ========================================

async function checkBackend() {

  const button = $("#healthButton");

  // Prevent duplicate checks
  if (button.disabled) {
    return;
  }


  const label = $("#connectionLabel");
  const dot = $("#statusDot");
  const message = $("#systemMessage");


  button.disabled = true;

  label.textContent = "Checking...";

  dot.classList.remove(
    "online",
    "offline"
  );

  message.textContent =
    "Connecting to Flask backend...";


  try {

    const data = await fetchHealth();


    if (data.status !== "success") {

      throw new Error(
        "Backend reported an unsuccessful status."
      );

    }


    dot.classList.add("online");

    label.textContent = "Connected";


    message.textContent =
      data.ml_model_connected

        ? `Flask and ML model connected. ` +
          `${data.teams_available ?? "Available"} teams ready.`

        : "Flask is connected, but the ML model is not ready.";


  } catch (error) {

    dot.classList.add("offline");

    label.textContent = "Disconnected";


    message.textContent =
      `Connection check failed: ${error.message}`;


    console.error(
      "Health check failed:",
      error
    );


  } finally {

    button.disabled = false;

  }

}


// ========================================
// 9. TEAM NAME INITIALS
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
// 10. UPDATE SELECTED TEAM UI
// ========================================

function updateSelectedTeamUI() {

  const homeName =
    homeSelect.selectedOptions[0]?.textContent ?? "";

  const awayName =
    awaySelect.selectedOptions[0]?.textContent ?? "";


  homeBadge.textContent =
    homeSelect.value

      ? teamInitials(homeName)

      : "H";


  awayBadge.textContent =
    awaySelect.value

      ? teamInitials(awayName)

      : "A";


  // Update favorite buttons
  for (
    const [select, button]
    of [

      [homeSelect, favoriteHomeButton],

      [awaySelect, favoriteAwayButton]

    ]
  ) {

    const selected =
      Boolean(select.value);


    const saved =
      selected &&
      Boolean(
        favorites?.has(
          Number(select.value)
        )
      );


    button.disabled = !selected;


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

  }


  // Validate matchup before enabling prediction
  predictButton.disabled =
    Boolean(activePrediction) ||
    !teamsReady ||
    !homeSelect.value ||
    !awaySelect.value ||
    homeSelect.value === awaySelect.value;

}


// ========================================
// 11. SELECT A TEAM PROGRAMMATICALLY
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


  const exists = [...target.options].some(
    option => option.value === id
  );


  if (!exists) {

    notify(
      "This club is not available in the historical dataset.",
      true
    );

    return false;

  }


  target.value = id;


  // Notify search, prediction and comparison modules
  target.dispatchEvent(
    new Event("change", {
      bubbles: true
    })
  );


  if (scroll) {

    scrollToElement(
      $("#predictor")
    );

  }


  return true;

}


// ========================================
// 12. REPLAY A SAVED MATCHUP
// ========================================

function replayPrediction(record) {

  const homeExists = teams.some(
    team =>
      team.id === record.home_team_id
  );


  const awayExists = teams.some(
    team =>
      team.id === record.away_team_id
  );


  if (!homeExists || !awayExists) {

    notify(
      "A club in this saved prediction is no longer available.",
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


  scrollToElement(
    $("#predictor")
  );


  notify(
    "Teams restored. Press Predict Match to run a new prediction."
  );

}


// ========================================
// 13. LOAD TEAMS WITH RETRY SUPPORT
// ========================================

async function loadTeams() {

  // Prevent duplicate initialization
  if (teamsLoading || teamsReady) {
    return;
  }


  teamsLoading = true;


  const homeSearch = $("#homeSearch");
  const awaySearch = $("#awaySearch");


  homeSearch.placeholder = "Loading clubs...";
  awaySearch.placeholder = "Loading clubs...";


  predictionStatus.textContent = "";

  predictionStatus.classList.remove("error");


  try {

    const received = await fetchTeams();


    const validTeams = received

      .filter(
        team =>
          Number.isInteger(
            Number(team.id)
          ) &&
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


    if (validTeams.length < 2) {

      throw new Error(
        "The server returned fewer than two teams."
      );

    }


    teams = validTeams;


    // Populate original team selectors
    homeSelect.replaceChildren(
      new Option("Choose Home Team", "")
    );


    awaySelect.replaceChildren(
      new Option("Choose Away Team", "")
    );


    for (const team of teams) {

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

    }


    homeSelect.disabled = false;
    awaySelect.disabled = false;


    // ====================================
    // FAVORITES
    // ====================================

    favorites = new FavoritesManager({

      store,

      teams,

      container: $("#favoritesList"),

      countElement: $("#favoriteCount"),

      onUse: setSelectedTeam,

      onChange: () => {

        updateSelectedTeamUI();

        searches.forEach(
          search => search.refresh()
        );

      },

      notify

    });


    // ====================================
    // SEARCHABLE TEAM SELECTORS
    // ====================================

    searches = [

      new TeamSearch({

        input: homeSearch,

        suggestions: $("#homeSuggestions"),

        select: homeSelect,

        teams,

        isFavorite: id =>
          favorites.has(id)

      }),


      new TeamSearch({

        input: awaySearch,

        suggestions: $("#awaySuggestions"),

        select: awaySelect,

        teams,

        isFavorite: id =>
          favorites.has(id)

      })

    ];


    // ====================================
    // PREDICTION HISTORY
    // ====================================

    history = new PredictionHistory({

      store,

      listElement: $("#historyList"),

      searchInput: $("#historySearch"),

      exportButton: $("#exportHistory"),

      clearButton: $("#clearHistory"),

      countElement: $("#historyCount"),

      totalElement: $("#historyTotal"),

      clubsElement: $("#historyClubs"),

      topResultElement: $("#historyTopResult"),

      onReplay: replayPrediction,

      notify

    });


    teamsReady = true;


    updateSelectedTeamUI();


    console.info(
      `MatchPulse loaded ${teams.length} clubs.`
    );


  } catch (error) {

    homeSearch.disabled = true;
    awaySearch.disabled = true;


    homeSearch.placeholder =
      "Clubs unavailable — retry connection";


    awaySearch.placeholder =
      "Clubs unavailable — retry connection";


    predictionStatus.textContent =
      `Unable to load clubs: ${error.message} ` +
      "Click Check Connection to retry.";


    predictionStatus.classList.add("error");


    console.error(
      "Team loading failed:",
      error
    );


  } finally {

    teamsLoading = false;

  }

}


// ========================================
// 14. HANDLE CHANGES DURING A PREDICTION
// ========================================

function handleTeamChange() {

  const wasLoading =
    Boolean(activePrediction);


  // Cancel an outdated prediction
  if (activePrediction) {

    activePrediction.abort();

    activePrediction = null;


    predictButton.textContent =
      "Predict Match ↗";

  }


  // Old prediction no longer matches selected teams
  predictionResult.hidden = true;


  predictionStatus.classList.remove(
    "error"
  );


  predictionStatus.textContent =
    wasLoading

      ? "Selection changed. The previous prediction request was cancelled."

      : "";


  updateSelectedTeamUI();

}


// ========================================
// 15. VALIDATE AND DISPLAY PREDICTION
// ========================================

function displayPrediction(data) {

  // Verify expected backend fields
  const validResult =
    ["W", "D", "L"].includes(
      data?.predicted_code
    ) &&
    typeof data?.predicted_result === "string" &&
    typeof data?.home_team === "string" &&
    typeof data?.away_team === "string";


  if (!validResult) {

    throw new Error(
      "The server returned an incomplete prediction."
    );

  }


  const probabilities =
    data.probabilities || {};


  const codes = [
    "W",
    "D",
    "L"
  ];


  const numbers = codes.map(
    code =>
      Number(probabilities[code])
  );


  const hasInvalidProbability =
    numbers.some(
      (value, index) =>

        !Object.hasOwn(
          probabilities,
          codes[index]
        ) ||

        !Number.isFinite(value) ||

        value < 0 ||

        value > 100

    );


  const probabilityTotal = numbers.reduce(
    (sum, value) => sum + value,
    0
  );


  // Allow small differences caused by rounding
  if (
    hasInvalidProbability ||
    Math.abs(probabilityTotal - 100) > 0.2
  ) {

    throw new Error(
      "The server returned invalid prediction probabilities."
    );

  }


  $("#resultMatchup").textContent =
    `${data.home_team} vs ${data.away_team}`;


  $("#predictedOutcome").textContent =
    data.predicted_result;


  // Update percentages and progress bars
  for (
    const [key, value]
    of [

      ["home", numbers[0]],

      ["draw", numbers[1]],

      ["away", numbers[2]]

    ]
  ) {

    $(`#${key}Percent`).textContent =
      `${value.toFixed(2)}%`;


    $(`#${key}Bar`).style.width =
      `${value}%`;

  }


  $("#predictionDisclaimer").textContent =
    `Historical data until ${data.historical_data_until || "2021"}. ` +
    "These uncalibrated model estimates do not reflect current-season form.";


  predictionResult.hidden = false;


  scrollToElement(
    predictionResult,
    "nearest"
  );

}


// ========================================
// 16. REQUEST REAL ML PREDICTION
// ========================================

async function predictMatch() {

  // Prevent concurrent requests from repeated clicks
  if (activePrediction) {
    return;
  }


  const homeValue = homeSelect.value;
  const awayValue = awaySelect.value;


  const homeId = Number(homeValue);
  const awayId = Number(awayValue);


  predictionResult.hidden = true;

  predictionStatus.classList.remove("error");


  // Validate selection
  const validSelection =
    teamsReady &&
    homeValue &&
    awayValue &&
    Number.isInteger(homeId) &&
    Number.isInteger(awayId) &&
    homeId !== awayId;


  if (!validSelection) {

    predictionStatus.textContent =
      "Please select two different valid clubs.";


    predictionStatus.classList.add(
      "error"
    );

    return;

  }


  const controller = new AbortController();

  activePrediction = controller;


  predictButton.textContent =
    "Analyzing Match...";


  predictionStatus.textContent =
    "Generating historical features and predicting...";


  updateSelectedTeamUI();


  try {

    const result = await fetchPrediction(
      homeId,
      awayId,
      controller.signal
    );


    // Ignore cancelled or outdated requests
    if (activePrediction !== controller) {
      return;
    }


    if (
      homeSelect.value !== homeValue ||
      awaySelect.value !== awayValue
    ) {
      return;
    }


    displayPrediction(result);


    // Save only successful, validated predictions
    history?.record(
      result,
      homeId,
      awayId
    );


    predictionStatus.textContent =
      "Prediction generated successfully.";


  } catch (error) {

    if (activePrediction !== controller) {
      return;
    }


    if (error.name !== "AbortError") {

      predictionStatus.textContent =
        error.message;


      predictionStatus.classList.add(
        "error"
      );


      console.error(
        "Prediction failed:",
        error
      );

    }


  } finally {

    if (activePrediction === controller) {

      activePrediction = null;


      predictButton.textContent =
        "Predict Match ↗";


      updateSelectedTeamUI();

    }

  }

}


// ========================================
// 17. INITIALIZE MATCHPULSE
// ========================================

function initialize() {

  // Original website navigation
  initNavigation();


  // Historical team comparison
  initTeamComparison();


  // React to team changes
  homeSelect.addEventListener(
    "change",
    handleTeamChange
  );


  awaySelect.addEventListener(
    "change",
    handleTeamChange
  );


  // Add/remove favorite home team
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


  // Add/remove favorite away team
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


  // Predict a match
  predictButton.addEventListener(
    "click",
    predictMatch
  );


  // Health check and failed-team-load recovery
  $("#healthButton").addEventListener(
    "click",
    () => {

      checkBackend();


      if (!teamsReady) {

        loadTeams();

      }

    }
  );


  // Load health and teams independently
  checkBackend();

  loadTeams();

}


// Start application
initialize();
