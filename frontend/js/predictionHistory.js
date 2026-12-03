
// ========================================
// MATCHPULSE - PREDICTION HISTORY
// ========================================

export class PredictionHistory {

  constructor({
    store,
    listElement,
    searchInput,
    exportButton,
    clearButton,
    countElement,
    totalElement,
    clubsElement,
    topResultElement,
    onReplay,
    notify
  }) {

    this.store = store;
    this.listElement = listElement;
    this.searchInput = searchInput;
    this.exportButton = exportButton;
    this.clearButton = clearButton;
    this.countElement = countElement;
    this.totalElement = totalElement;
    this.clubsElement = clubsElement;
    this.topResultElement = topResultElement;
    this.onReplay = onReplay;
    this.notify = notify;


    // Load saved prediction history
    const saved = store.read(
      "prediction_history",
      []
    );

    this.records = Array.isArray(saved)

      ? saved.filter(
          item =>
            item &&
            typeof item === "object" &&
            typeof item.home_team === "string" &&
            typeof item.away_team === "string" &&
            ["W", "D", "L"].includes(
              item.predicted_code
            ) &&
            item.probabilities
        ).slice(0, 100)

      : [];


    // Events
    this.searchInput.addEventListener(
      "input",
      () => this.render()
    );

    this.exportButton.addEventListener(
      "click",
      () => this.exportCSV()
    );

    this.clearButton.addEventListener(
      "click",
      () => this.clear()
    );

    this.listElement.addEventListener(
      "click",
      event => this.handleAction(event)
    );

    this.render();
  }


  // =====================================
  // SAVE A NEW PREDICTION
  // =====================================

  record(result, homeId, awayId) {

    if (
      !["W", "D", "L"].includes(
        result.predicted_code
      )
    ) {
      return;
    }

    const probabilities =
      result.probabilities ?? {};


    const record = {

      id:
        `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,

      created_at: new Date().toISOString(),

      home_team_id: Number(homeId),

      away_team_id: Number(awayId),

      home_team: String(result.home_team),

      away_team: String(result.away_team),

      predicted_code: String(
        result.predicted_code
      ),

      predicted_result: String(
        result.predicted_result
      ),

      probabilities: {
        W: Number(probabilities.W),
        D: Number(probabilities.D),
        L: Number(probabilities.L)
      },

      model_name: String(
        result.model_name || "Logistic Regression"
      ),

      historical_data_until: String(
        result.historical_data_until || ""
      )

    };


    // Maximum 100 saved predictions
    this.records = [
      record,
      ...this.records
    ].slice(0, 100);


    if (
      !this.store.write(
        "prediction_history",
        this.records
      )
    ) {

      this.notify(
        "Could not save history in this browser.",
        true
      );

    } else {

      this.notify(
        "Prediction saved to My Clubhouse."
      );

    }

    this.render();
  }


  // =====================================
  // SEARCH HISTORY
  // =====================================

  filtered() {

    const query = this.searchInput.value
      .trim()
      .toLocaleLowerCase();


    if (!query) {
      return this.records;
    }


    return this.records.filter(
      item =>

        [
          item.home_team,
          item.away_team,
          item.predicted_result
        ].some(
          text =>
            String(text)
              .toLocaleLowerCase()
              .includes(query)
        )

    );
  }


  // =====================================
  // DISPLAY HISTORY
  // =====================================

  render() {

    const total = this.records.length;

    this.countElement.textContent =
      `${total} saved`;

    this.totalElement.textContent =
      String(total);


    // Count unique clubs
    const clubs = new Set(
      this.records.flatMap(
        record => [
          record.home_team_id,
          record.away_team_id
        ]
      )
    );

    this.clubsElement.textContent =
      String(clubs.size);


    // Calculate prediction outcome counts
    const counts = this.records.reduce(
      (acc, record) => {

        acc[record.predicted_code] =
          (acc[record.predicted_code] ?? 0) + 1;

        return acc;

      },
      {
        W: 0,
        D: 0,
        L: 0
      }
    );


    const mostCommon = total

      ? Object.entries(counts)
          .sort(
            (a, b) => b[1] - a[1]
          )[0]?.[0]

      : null;


    this.topResultElement.textContent = (
      {
        W: "Home",
        D: "Draw",
        L: "Away"
      }
    )[mostCommon] ?? "—";


    this.exportButton.disabled =
      total === 0;

    this.clearButton.disabled =
      total === 0;


    this.listElement.replaceChildren();

    const shown = this.filtered();


    // No saved records
    if (shown.length === 0) {

      const empty = document.createElement("p");

      empty.className = "empty-state";

      empty.textContent = total === 0

        ? "No saved predictions yet. Predict a match above to start your history."

        : "No predictions match your search.";


      this.listElement.appendChild(empty);

      return;
    }


    // Build one card for each record
    shown.forEach(item => {

      const card = document.createElement("article");
      card.className = "history-item";


      const head = document.createElement("div");
      head.className = "history-item-top";


      const title = document.createElement("h4");

      title.textContent =
        `${item.home_team} vs ${item.away_team}`;


      const date = document.createElement("span");
      date.className = "history-date";

      const parsed = new Date(item.created_at);

      date.textContent =
        Number.isNaN(parsed.getTime())
          ? "Date unavailable"
          : parsed.toLocaleString();


      head.append(title, date);


      const outcome = document.createElement("p");
      outcome.className = "history-result";

      outcome.textContent =
        `Prediction: ${item.predicted_result}`;


      // Three probability pills
      const probabilities =
        document.createElement("div");

      probabilities.className = "history-probs";


      [
        ["Home", item.probabilities.W],
        ["Draw", item.probabilities.D],
        ["Away", item.probabilities.L]
      ].forEach(([label, value]) => {

        const pill = document.createElement("span");

        pill.textContent =
          `${label}: ${
            Number.isFinite(Number(value))
              ? Number(value).toFixed(1)
              : "N/A"
          }%`;

        probabilities.appendChild(pill);

      });


      // Replay and Delete buttons
      const actions = document.createElement("div");
      actions.className = "history-actions";


      for (
        const [action, label, cssClass]
        of [
          [
            "replay",
            "↗ Use these teams",
            ""
          ],

          [
            "delete",
            "Delete",
            "history-delete"
          ]
        ]
      ) {

        const button = document.createElement("button");

        button.type = "button";
        button.textContent = label;
        button.className = cssClass;

        button.dataset.action = action;
        button.dataset.id = String(item.id);

        actions.appendChild(button);
      }


      card.append(
        head,
        outcome,
        probabilities,
        actions
      );

      this.listElement.appendChild(card);

    });

  }


  // =====================================
  // HANDLE REPLAY AND DELETE
  // =====================================

  handleAction(event) {

    const button = event.target.closest(
      "button[data-action][data-id]"
    );

    if (!button) {
      return;
    }

    const record = this.records.find(
      item =>
        String(item.id) === button.dataset.id
    );

    if (!record) {
      return;
    }


    if (button.dataset.action === "replay") {

      this.onReplay(record);

    }


    if (button.dataset.action === "delete") {

      this.records = this.records.filter(
        item => item !== record
      );

      this.store.write(
        "prediction_history",
        this.records
      );

      this.render();

      this.notify(
        "Prediction removed from history."
      );

    }

  }


  // =====================================
  // DELETE ALL HISTORY
  // =====================================

  clear() {

    if (!this.records.length) {
      return;
    }

    if (
      !window.confirm(
        "Delete all saved MatchPulse predictions from this browser?"
      )
    ) {
      return;
    }

    this.records = [];

    this.store.remove(
      "prediction_history"
    );

    this.render();

    this.notify(
      "All saved predictions cleared."
    );

  }


  // =====================================
  // EXPORT HISTORY AS CSV
  // =====================================

  exportCSV() {

    if (!this.records.length) {
      return;
    }


    const headers = [
      "Saved At",
      "Home Team",
      "Away Team",
      "Prediction",
      "Home Win %",
      "Draw %",
      "Away Win %",
      "Model",
      "Historical Data Until"
    ];


    // Escape CSV text and protect spreadsheet viewers
    // against formula injection
    const cell = value => {

      let text = String(value ?? "");

      if (/^[\s]*[=+@\-]/.test(text)) {
        text = "'" + text;
      }

      return `"${text.replaceAll('"', '""')}"`;
    };


    const rows = this.records.map(
      record => [
        record.created_at,
        record.home_team,
        record.away_team,
        record.predicted_result,
        record.probabilities.W,
        record.probabilities.D,
        record.probabilities.L,
        record.model_name,
        record.historical_data_until
      ]
    );


    const csv = [
      headers,
      ...rows
    ]
      .map(
        row => row.map(cell).join(",")
      )
      .join("\r\n");


    const blob = new Blob(
      ["\ufeff", csv],
      {
        type: "text/csv;charset=utf-8"
      }
    );


    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");

    a.href = url;

    a.download =
      `matchpulse-history-${new Date().toISOString().slice(0, 10)}.csv`;


    document.body.appendChild(a);

    a.click();

    a.remove();


    // Release object URL after browser starts download
    setTimeout(
      () => URL.revokeObjectURL(url),
      1000
    );


    this.notify(
      "History CSV prepared for download."
    );

  }

}
