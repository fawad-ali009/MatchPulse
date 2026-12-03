
// ========================================
// MATCHPULSE - SEARCHABLE TEAM SELECTION
// SPRINT 04 - UPDATED FULL TEAM BROWSING
// ========================================

export class TeamSearch {

  constructor({
    input,
    suggestions,
    select,
    teams,
    isFavorite = () => false
  }) {

    this.input = input;
    this.suggestions = suggestions;
    this.select = select;

    // All teams received from Flask
    this.teams = [...teams];

    this.isFavorite = isFavorite;

    this.activeIndex = -1;
    this.visibleTeams = [];

    this.isTyping = false;

    this.input.disabled = false;
    this.input.placeholder = "Search club name...";


    // =====================================
    // OPEN ALL TEAMS WHEN INPUT IS FOCUSED
    // =====================================

    this.input.addEventListener(
      "focus",
      () => {

        // Show all available teams when focused,
        // even if a club is already selected.
        this.show(true);

      }
    );


    // =====================================
    // FILTER TEAMS WHILE TYPING
    // =====================================

    this.input.addEventListener(
      "input",
      () => {

        // Clear the previously selected team
        // when the user starts a new search.
        if (this.select.value) {

          this.isTyping = true;

          this.select.value = "";

          this.select.dispatchEvent(
            new Event("change", {
              bubbles: true
            })
          );

          this.isTyping = false;

        }

        // Show matching teams
        this.show(false);

      }
    );


    // =====================================
    // KEYBOARD NAVIGATION
    // =====================================

    this.input.addEventListener(
      "keydown",
      event => this.onKeydown(event)
    );


    // =====================================
    // SYNC WITH THE ORIGINAL SELECT
    // =====================================

    this.select.addEventListener(
      "change",
      () => this.syncSelection()
    );


    // =====================================
    // SELECT TEAM BY CLICKING
    // =====================================

    this.suggestions.addEventListener(
      "click",
      event => {

        const button = event.target.closest(
          "[data-team-id]"
        );

        if (!button) {
          return;
        }

        this.selectTeam(
          Number(button.dataset.teamId)
        );

      }
    );


    // =====================================
    // CLOSE WHEN CLICKING OUTSIDE
    // =====================================

    document.addEventListener(
      "pointerdown",
      event => {

        const clickedInside =
          this.input.parentElement.contains(
            event.target
          );

        if (!clickedInside) {
          this.close(true);
        }

      }
    );


    // Initialize selected team
    this.syncSelection();

  }


  // =====================================
  // GET CURRENTLY SELECTED TEAM
  // =====================================

  selectedTeam() {

    return this.teams.find(
      team =>
        String(team.id) === this.select.value
    );

  }


  // =====================================
  // SYNC TEAM NAME WITH INPUT
  // =====================================

  syncSelection() {

    // Do not reset text while user is typing
    if (this.isTyping) {
      return;
    }

    const team = this.selectedTeam();

    this.input.value = team?.name ?? "";

    this.close(false);

  }


  // =====================================
  // SELECT A TEAM
  // =====================================

  selectTeam(id) {

    const team = this.teams.find(
      item => Number(item.id) === Number(id)
    );

    if (!team) {
      return;
    }


    // Update the original select element
    this.select.value = String(team.id);


    // Notify main.js and teamComparison.js
    this.select.dispatchEvent(
      new Event("change", {
        bubbles: true
      })
    );


    // Display selected team name
    this.input.value = team.name;

    this.close(false);

  }


  // =====================================
  // CLOSE THE DROPDOWN
  // =====================================

  close(restore = false) {

    this.suggestions.hidden = true;

    this.input.setAttribute(
      "aria-expanded",
      "false"
    );

    this.input.removeAttribute(
      "aria-activedescendant"
    );

    this.activeIndex = -1;


    // Restore the selected club name
    if (restore) {

      this.input.value =
        this.selectedTeam()?.name ?? "";

    }

  }


  // =====================================
  // SHOW ALL TEAMS OR SEARCH RESULTS
  // =====================================

  show(browseAll = false) {

    // If browseAll is true, display every team.
    // Otherwise, filter using search input.

    const term = browseAll
      ? ""
      : this.input.value
          .trim()
          .toLocaleLowerCase();


    // =====================================
    // FILTER TEAMS
    // =====================================

    const matching = this.teams.filter(
      team => {

        return team.name
          .toLocaleLowerCase()
          .includes(term);

      }
    );


    // =====================================
    // SORT RESULTS
    // =====================================

    matching.sort((a, b) => {

      // Favorite clubs appear first
      const favoriteDifference =
        Number(this.isFavorite(b.id)) -
        Number(this.isFavorite(a.id));

      if (favoriteDifference !== 0) {
        return favoriteDifference;
      }


      // Clubs beginning with search text
      // appear before other partial matches
      const aStarts = a.name
        .toLocaleLowerCase()
        .startsWith(term);

      const bStarts = b.name
        .toLocaleLowerCase()
        .startsWith(term);


      if (aStarts !== bStarts) {
        return Number(bStarts) - Number(aStarts);
      }


      // Alphabetical order
      return a.name.localeCompare(b.name);

    });


    // =====================================
    // IMPORTANT FIX
    // =====================================

    // Previously:
    // this.visibleTeams = matching.slice(0, 9);

    // Now:
    // Store ALL matching teams, without a limit.

    this.visibleTeams = matching;

    this.activeIndex = -1;


    // Clear old suggestions
    this.suggestions.replaceChildren();


    // =====================================
    // SHOW TEAM COUNT
    // =====================================

    const counter = document.createElement("div");

    counter.className = "suggestion-empty";

    counter.setAttribute(
      "role",
      "presentation"
    );


    if (term === "") {

      counter.textContent =
        `${matching.length} clubs available · Scroll to browse all`;

    } else {

      counter.textContent =
        `${matching.length} of ${this.teams.length} clubs match your search`;

    }


    this.suggestions.appendChild(counter);


    // =====================================
    // HANDLE NO MATCHING TEAMS
    // =====================================

    if (matching.length === 0) {

      const empty = document.createElement("div");

      empty.className = "suggestion-empty";

      empty.textContent =
        "No clubs found. Try another name.";


      this.suggestions.appendChild(empty);

      this.suggestions.hidden = false;

      this.input.setAttribute(
        "aria-expanded",
        "true"
      );

      return;

    }


    // =====================================
    // CREATE EVERY MATCHING TEAM OPTION
    // =====================================

    this.visibleTeams.forEach(
      (team, index) => {

        const button = document.createElement(
          "button"
        );

        button.type = "button";

        button.className = "suggestion";

        button.dataset.teamId = String(team.id);

        button.id =
          `${this.suggestions.id}-option-${index}`;

        button.setAttribute(
          "role",
          "option"
        );

        button.setAttribute(
          "aria-selected",
          String(
            this.select.value === String(team.id)
          )
        );


        // =================================
        // TEAM BADGE
        // =================================

        const crest = document.createElement("span");

        crest.className = "small-crest";

        crest.textContent = team.name
          .split(/\s+/)
          .slice(0, 2)
          .map(word => word[0])
          .join("")
          .toUpperCase();


        // =================================
        // TEAM NAME
        // =================================

        const name = document.createElement("span");

        name.className = "suggestion-name";

        name.textContent = team.name;


        button.append(crest, name);


        // =================================
        // FAVORITE STAR
        // =================================

        if (this.isFavorite(team.id)) {

          const star = document.createElement("span");

          star.className = "star";

          star.textContent = "★";

          star.setAttribute(
            "aria-label",
            "Favorite club"
          );

          button.appendChild(star);

        }


        this.suggestions.appendChild(button);

      }
    );


    // =====================================
    // OPEN THE DROPDOWN
    // =====================================

    this.suggestions.hidden = false;

    this.input.setAttribute(
      "aria-expanded",
      "true"
    );


    // Always start scrolling at the top
    this.suggestions.scrollTop = 0;

  }


  // =====================================
  // KEYBOARD NAVIGATION
  // =====================================

  onKeydown(event) {

    // Escape closes the dropdown
    if (event.key === "Escape") {

      this.close(true);

      return;

    }


    // =====================================
    // ARROW UP AND DOWN
    // =====================================

    if (
      event.key === "ArrowDown" ||
      event.key === "ArrowUp"
    ) {

      event.preventDefault();


      // Open all clubs if closed
      if (this.suggestions.hidden) {

        this.show(true);

      }


      if (!this.visibleTeams.length) {
        return;
      }


      const step =
        event.key === "ArrowDown" ? 1 : -1;


      this.activeIndex = (
        this.activeIndex +
        step +
        this.visibleTeams.length
      ) % this.visibleTeams.length;


      const options = this.suggestions
        .querySelectorAll(".suggestion");


      options.forEach(
        (button, index) => {

          const active =
            index === this.activeIndex;

          button.classList.toggle(
            "active",
            active
          );

        }
      );


      // =================================
      // AUTOMATICALLY SCROLL TO
      // HIGHLIGHTED TEAM
      // =================================

      const activeOption =
        options[this.activeIndex];


      if (activeOption) {

        activeOption.scrollIntoView({
          behavior: "auto",
          block: "nearest"
        });

        this.input.setAttribute(
          "aria-activedescendant",
          activeOption.id
        );

      }

    }


    // =====================================
    // ENTER SELECTS HIGHLIGHTED TEAM
    // =====================================

    if (
      event.key === "Enter" &&
      !this.suggestions.hidden
    ) {

      event.preventDefault();


      if (this.activeIndex >= 0) {

        const selected =
          this.visibleTeams[this.activeIndex];

        this.selectTeam(
          Number(selected.id)
        );

      } else if (
        this.visibleTeams.length === 1
      ) {

        // Automatically select if only
        // one matching club exists

        this.selectTeam(
          Number(this.visibleTeams[0].id)
        );

      }

    }

  }


  // =====================================
  // REFRESH FAVORITES
  // =====================================

  refresh() {

    if (!this.suggestions.hidden) {

      this.show(
        this.input.value === (
          this.selectedTeam()?.name ?? ""
        )
      );

    }

  }

}
