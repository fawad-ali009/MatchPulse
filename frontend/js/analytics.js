
// ========================================
// MATCHPULSE - ANALYTICS DASHBOARD
// SPRINT 05
// ========================================

// Recorded results from the completed ML experiments.
// These are historical results, not live football data.

import { LocalStore } from "./storage.js";

const store = new LocalStore();

const $ = selector => document.querySelector(selector);


// ========================================
// 1. HISTORICAL TEST CONFUSION MATRIX
// ========================================

// Rows = Actual outcome
// Columns = Predicted outcome
//
// Order:
// W = Home Win
// D = Draw
// L = Away Win

const confusion = [

  [577, 186, 180],

  [224, 168, 193],

  [198, 165, 436]

];


// ========================================
// 2. EXTERNAL 2021/22 LEAGUE EVALUATION
// ========================================

// 20 selected matches per league

const leagueResults = [

  {
    name: "Premier League",
    correct: 9,
    total: 20
  },

  {
    name: "La Liga",
    correct: 13,
    total: 20
  },

  {
    name: "Serie A",
    correct: 9,
    total: 20
  },

  {
    name: "Bundesliga",
    correct: 10,
    total: 20
  },

  {
    name: "Ligue 1",
    correct: 11,
    total: 20
  }

];


const classNames = [
  "Home Win",
  "Draw",
  "Away Win"
];

const classCodes = [
  "W",
  "D",
  "L"
];


// ========================================
// 3. HELPER FUNCTIONS
// ========================================

// Sum array values
function total(values) {

  return values.reduce(
    (sum, number) => sum + number,
    0
  );

}


// Create an HTML element safely
function make(tag, className, value) {

  const node = document.createElement(tag);

  if (className) {
    node.className = className;
  }

  if (value !== undefined) {
    node.textContent = String(value);
  }

  return node;

}


// Convert a fraction into percentage
const pct = fraction =>
  `${(fraction * 100).toFixed(1)}%`;


// Total matches in test set
const testTotal = total(
  confusion.flat()
);


// Number of correct predictions
const correctTotal = confusion.reduce(
  (sum, row, index) => sum + row[index],
  0
);


// ========================================
// 4. CALCULATE CLASSIFICATION METRICS
// ========================================

function scoresFor(index) {

  const truePositive = confusion[index][index];

  // Number of actual matches in this class
  const actual = total(
    confusion[index]
  );

  // Number predicted as this class
  const predicted = total(
    confusion.map(
      row => row[index]
    )
  );


  const precision = predicted
    ? truePositive / predicted
    : 0;


  const recall = actual
    ? truePositive / actual
    : 0;


  const f1 = precision + recall
    ? (2 * precision * recall) /
      (precision + recall)
    : 0;


  return {
    precision,
    recall,
    f1,
    actual,
    predicted,
    truePositive
  };

}


// ========================================
// 5. CREATE A METRIC BAR
// ========================================

function metricBar(title, score, type) {

  const group = make(
    "div",
    "analytics-metric-row"
  );

  const heading = make(
    "div",
    "analytics-metric-heading"
  );

  heading.append(

    make("span", "", title),

    make("strong", "", pct(score))

  );


  const track = make(
    "div",
    "analytics-track"
  );

  const fill = make(
    "div",
    `analytics-fill ${type}`
  );

  fill.style.width =
    `${Math.max(
      0,
      Math.min(100, score * 100)
    )}%`;


  track.appendChild(fill);

  group.append(
    heading,
    track
  );

  return group;

}


// ========================================
// 6. RENDER CLASSIFICATION REPORT
// ========================================

function renderClassification(selected) {

  const container = $("#classificationChart");

  container.replaceChildren();


  const indices = selected === "ALL"

    ? [0, 1, 2]

    : [classCodes.indexOf(selected)];


  indices.forEach(index => {

    const stats = scoresFor(index);

    const block = make(
      "div",
      "classification-group"
    );


    block.append(
      make(
        "h4",
        "classification-title",
        classNames[index]
      )
    );


    block.append(

      metricBar(
        "Precision",
        stats.precision,
        "precision"
      ),

      metricBar(
        "Recall",
        stats.recall,
        "recall"
      ),

      metricBar(
        "F1-score",
        stats.f1,
        "f1"
      )

    );


    const info = make(
      "p",
      "analytics-small",
      `${stats.truePositive} correct · ` +
      `${stats.actual} actual ` +
      `${classNames[index].toLowerCase()} results`
    );

    block.append(info);

    container.append(block);

  });


  // Explain what the metrics mean
  const narrative = $("#classificationExplanation");


  if (selected === "ALL") {

    narrative.textContent =
      "Precision measures how often a predicted class " +
      "was correct. Recall measures how many actual " +
      "instances of that class were found. " +
      "The draw class is the weakest of the three.";

  } else {

    narrative.textContent =
      `${classNames[classCodes.indexOf(selected)]}: ` +
      "these values are calculated from the saved " +
      "2,327-match confusion matrix.";

  }

}


// ========================================
// 7. RENDER CONFUSION MATRIX
// ========================================

function renderConfusion(mode) {

  const matrix = $("#confusionGrid");

  matrix.replaceChildren();


  // Top-left heading
  matrix.append(
    make(
      "div",
      "matrix-axis matrix-corner",
      "Actual ↓ / Predicted →"
    )
  );


  // Column headings
  classNames.forEach(name => {

    matrix.append(
      make(
        "div",
        "matrix-axis",
        name
      )
    );

  });


  // Matrix rows
  confusion.forEach((row, i) => {

    matrix.append(
      make(
        "div",
        "matrix-axis matrix-row-title",
        classNames[i]
      )
    );


    row.forEach((count, j) => {

      const rowShare =
        count / total(row);


      const button = make(
        "button",
        `matrix-cell${i === j ? " correct" : ""}`
      );

      button.type = "button";


      // Stronger color for larger values
      button.style.setProperty(
        "--heat",
        String(
          (0.12 + rowShare * 0.72).toFixed(3)
        )
      );


      button.setAttribute(
        "aria-label",
        `Actual ${classNames[i]}, ` +
        `predicted ${classNames[j]}: ` +
        `${count} matches; ` +
        `${pct(rowShare)} of actual ` +
        `${classNames[i]} matches`
      );


      button.append(

        make(
          "strong",
          "",
          mode === "percent"
            ? pct(rowShare)
            : count.toLocaleString()
        ),

        make(
          "small",
          "",
          mode === "percent"
            ? `${count} matches`
            : pct(rowShare)
        )

      );


      // Explain selected cell
      button.addEventListener(
        "click",
        () => {

          matrix.querySelectorAll(
            ".matrix-cell"
          ).forEach(cell => {

            cell.classList.remove(
              "selected"
            );

          });


          button.classList.add(
            "selected"
          );


          $("#confusionDetail").textContent =
            `${count} matches actually ended as ` +
            `${classNames[i]}, but the model predicted ` +
            `${classNames[j]}. That's ` +
            `${pct(rowShare)} of actual ` +
            `${classNames[i]} matches.`;

        }
      );


      matrix.append(button);

    });

  });


  $("#confusionDetail").textContent =
    "Select a cell to understand its meaning. " +
    "Diagonal cells represent correct predictions.";

}


// ========================================
// 8. RENDER LEAGUE ACCURACY CHART
// ========================================

function renderLeagues() {

  const scope = $("#leagueFilter").value;

  const view = $("#leagueView").value;


  // Filter selected league
  const selected = leagueResults.filter(
    league =>

      scope === "all" ||
      league.name === scope
  );


  const chart = $("#leagueAccuracyChart");

  chart.replaceChildren();


  selected.forEach(league => {

    const row = make(
      "div",
      "analytics-league-row"
    );


    const heading = make(
      "div",
      "analytics-metric-heading"
    );


    const displayValue = view === "percent"

      ? pct(league.correct / league.total)

      : `${league.correct}/${league.total}`;


    heading.append(

      make(
        "span",
        "",
        league.name
      ),

      make(
        "strong",
        "",
        displayValue
      )

    );


    const track = make(
      "div",
      "analytics-track league-track"
    );

    const fill = make(
      "div",
      "analytics-fill league-fill"
    );


    fill.style.width =
      `${(
        league.correct /
        league.total * 100
      ).toFixed(1)}%`;


    track.append(fill);

    row.append(
      heading,
      track
    );

    chart.append(row);

  });


  // Calculate selected league summary
  const correct = total(
    selected.map(item => item.correct)
  );

  const matches = total(
    selected.map(item => item.total)
  );


  $("#leagueSummary").textContent =
    `${scope === "all" ? "All five leagues" : scope}: ` +
    `${correct} of ${matches} selected matches correct ` +
    `(${pct(correct / matches)}). ` +
    "Each league's sample contains 20 games.";

}


// ========================================
// 9. RENDER OUTCOME DISTRIBUTION
// ========================================

function renderDistribution() {

  const mode = $("#distributionMode").value;


  // Actual outcome distribution:
  // Sum each ROW of confusion matrix.
  //
  // Predicted outcome distribution:
  // Sum each COLUMN.

  const counts = classNames.map(
    (_, index) => {

      if (mode === "actual") {

        return total(
          confusion[index]
        );

      }

      return total(
        confusion.map(
          row => row[index]
        )
      );

    }
  );


  const chart = $("#outcomeDistribution");

  chart.replaceChildren();


  counts.forEach((count, index) => {

    const block = make(
      "div",
      "analytics-league-row"
    );


    const heading = make(
      "div",
      "analytics-metric-heading"
    );


    heading.append(

      make(
        "span",
        "",
        classNames[index]
      ),

      make(
        "strong",
        "",
        `${count} (${pct(count / testTotal)})`
      )

    );


    const track = make(
      "div",
      "analytics-track"
    );

    const fill = make(
      "div",
      `analytics-fill distribution-${index}`
    );


    fill.style.width =
      `${count / testTotal * 100}%`;


    track.append(fill);

    block.append(
      heading,
      track
    );

    chart.append(block);

  });


  $("#distributionExplanation").textContent =
    mode === "actual"

      ? "These are the real match outcomes " +
        "in the held-out test set."

      : "These are the model's predicted outcomes " +
        "for the same held-out matches. " +
        "The model predicted fewer draws " +
        "than actually occurred.";

}


// ========================================
// 10. INITIALIZE DASHBOARD
// ========================================

function initializeAnalytics() {

  const required = [

    "#analytics",

    "#classTabs",

    "#classificationChart",

    "#confusionGrid",

    "#leagueFilter",

    "#leagueAccuracyChart",

    "#outcomeDistribution"

  ];


  if (
    required.some(
      selector => !$(selector)
    )
  ) {

    console.error(
      "MatchPulse analytics HTML is incomplete."
    );

    return;

  }


  // Calculate top KPI values
  $("#analyticsTestAccuracy").textContent =
    `${(
      correctTotal /
      testTotal * 100
    ).toFixed(2)}%`;


  $("#analyticsCorrectCount").textContent =
    correctTotal.toLocaleString();


  $("#analyticsMatchCount").textContent =
    testTotal.toLocaleString();


  // =====================================
  // CLASSIFICATION FILTERS
  // =====================================

  let selectedClass = store.read(
    "analytics_class",
    "ALL"
  );


  if (
    !["ALL", ...classCodes].includes(
      selectedClass
    )
  ) {

    selectedClass = "ALL";

  }


  function updateClassTabs() {

    $("#classTabs")
      .querySelectorAll("button[data-class]")
      .forEach(button => {

        const active =
          button.dataset.class === selectedClass;


        button.classList.toggle(
          "active",
          active
        );


        button.setAttribute(
          "aria-pressed",
          String(active)
        );

      });


    renderClassification(
      selectedClass
    );

  }


  $("#classTabs").addEventListener(
    "click",
    event => {

      const button = event.target.closest(
        "button[data-class]"
      );

      if (!button) {
        return;
      }


      selectedClass = button.dataset.class;


      store.write(
        "analytics_class",
        selectedClass
      );


      updateClassTabs();

    }
  );


  // =====================================
  // CONFUSION MATRIX DISPLAY MODE
  // =====================================

  const confusionMode = $("#confusionMode");


  confusionMode.value =
    store.read(
      "analytics_matrix",
      "count"
    ) === "percent"

      ? "percent"
      : "count";


  confusionMode.addEventListener(
    "change",
    () => {

      store.write(
        "analytics_matrix",
        confusionMode.value
      );

      renderConfusion(
        confusionMode.value
      );

    }
  );


  // =====================================
  // LEAGUE FILTERS
  // =====================================

  const leagueFilter = $("#leagueFilter");

  const savedLeague = store.read(
    "analytics_league",
    "all"
  );


  leagueFilter.value = [

    "all",

    ...leagueResults.map(
      item => item.name
    )

  ].includes(savedLeague)

    ? savedLeague

    : "all";


  const leagueView = $("#leagueView");


  leagueView.value =
    store.read(
      "analytics_league_view",
      "percent"
    ) === "count"

      ? "count"
      : "percent";


  [leagueFilter, leagueView].forEach(
    select => {

      select.addEventListener(
        "change",
        () => {

          store.write(
            "analytics_league",
            leagueFilter.value
          );

          store.write(
            "analytics_league_view",
            leagueView.value
          );

          renderLeagues();

        }
      );

    }
  );


  // =====================================
  // OUTCOME DISTRIBUTION FILTER
  // =====================================

  const distributionMode = $("#distributionMode");


  distributionMode.value =
    store.read(
      "analytics_distribution",
      "actual"
    ) === "predicted"

      ? "predicted"
      : "actual";


  distributionMode.addEventListener(
    "change",
    () => {

      store.write(
        "analytics_distribution",
        distributionMode.value
      );

      renderDistribution();

    }
  );


  // =====================================
  // RESET ALL DASHBOARD FILTERS
  // =====================================

  $("#resetAnalytics").addEventListener(
    "click",
    () => {

      selectedClass = "ALL";

      confusionMode.value = "count";

      leagueFilter.value = "all";

      leagueView.value = "percent";

      distributionMode.value = "actual";


      [

        "analytics_class",

        "analytics_matrix",

        "analytics_league",

        "analytics_league_view",

        "analytics_distribution"

      ].forEach(
        key => store.remove(key)
      );


      updateClassTabs();

      renderConfusion("count");

      renderLeagues();

      renderDistribution();

    }
  );


  // =====================================
  // INITIAL RENDER
  // =====================================

  updateClassTabs();

  renderConfusion(
    confusionMode.value
  );

  renderLeagues();

  renderDistribution();

}


// Start Sprint 05
initializeAnalytics();
