
// ========================================
// MATCHPULSE - SEARCHABLE TEAM SELECTION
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
    this.teams = [...teams];
    this.isFavorite = isFavorite;

    this.activeIndex = -1;
    this.visibleTeams = [];

    this.input.disabled = false;
    this.input.placeholder = "Search club name...";


    // Search on focus and typing
    this.input.addEventListener(
      "focus",
      () => this.show()
    );

    this.input.addEventListener(
      "input",
      () => this.show()
    );

    this.input.addEventListener(
      "keydown",
      event => this.onKeydown(event)
    );


    // Sync with original team selector
    this.select.addEventListener(
      "change",
      () => this.syncSelection()
    );


    // Select a team from suggestions
    this.suggestions.addEventListener(
      "click",
      event => {

        const button = event.target.closest(
          "[data-team-id]"
        );

        if (button) {

          this.selectTeam(
            Number(button.dataset.teamId)
          );

        }

      }
    );


    // Close when clicking outside
    document.addEventListener(
      "pointerdown",
      event => {

        if (
          !this.input.parentElement.contains(
            event.target
          )
        ) {

          this.close(true);

        }

      }
    );

    this.syncSelection();
  }


  // Return currently selected team
  selectedTeam() {

    return this.teams.find(
      team =>
        String(team.id) === this.select.value
    );

  }


  // Update search input after selection
  syncSelection() {

    this.input.value =
      this.selectedTeam()?.name ?? "";

    this.close(false);
  }


  // Select a club using its team ID
  selectTeam(id) {

    const team = this.teams.find(
      item => Number(item.id) === id
    );

    if (!team) {
      return;
    }

    this.select.value = String(team.id);

    this.select.dispatchEvent(
      new Event("change", {
        bubbles: true
      })
    );

    this.input.value = team.name;

    this.close(false);
  }


  // Close suggestions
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

    if (restore) {

      this.input.value =
        this.selectedTeam()?.name ?? "";

    }

  }


  // Search and display matching clubs
  show() {

    const term = this.input.value
      .trim()
      .toLocaleLowerCase();

    const matching = this.teams.filter(
      team =>
        team.name
          .toLocaleLowerCase()
          .includes(term)
    );


    // Favorites first, then prefix matches
    matching.sort((a, b) => {

      const favoriteDifference =
        Number(this.isFavorite(b.id)) -
        Number(this.isFavorite(a.id));

      if (favoriteDifference !== 0) {
        return favoriteDifference;
      }

      const prefixDifference =
        Number(
          b.name
            .toLocaleLowerCase()
            .startsWith(term)
        ) -
        Number(
          a.name
            .toLocaleLowerCase()
            .startsWith(term)
        );

      return (
        prefixDifference ||
        a.name.localeCompare(b.name)
      );

    });


    // Display first nine matches
    this.visibleTeams = matching.slice(0, 9);

    this.activeIndex = -1;

    this.suggestions.replaceChildren();


    // No teams found
    if (!this.visibleTeams.length) {

      const empty = document.createElement("div");

      empty.className = "suggestion-empty";

      empty.textContent =
        "No matching clubs found.";

      this.suggestions.appendChild(empty);
    }


    // Create clickable team suggestions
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

        button.setAttribute("role", "option");

        button.setAttribute(
          "aria-selected",
          String(
            this.select.value === String(team.id)
          )
        );


        const crest = document.createElement("span");

        crest.className = "small-crest";

        crest.textContent = team.name
          .split(/\s+/)
          .slice(0, 2)
          .map(word => word[0])
          .join("")
          .toUpperCase();


        const name = document.createElement("span");

        name.className = "suggestion-name";
        name.textContent = team.name;

        button.append(crest, name);


        // Show favorite star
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


    this.suggestions.hidden = false;

    this.input.setAttribute(
      "aria-expanded",
      "true"
    );
  }


  // Keyboard navigation
  onKeydown(event) {

    if (event.key === "Escape") {

      this.close(true);
      return;
    }


    if (
      event.key === "ArrowDown" ||
      event.key === "ArrowUp"
    ) {

      event.preventDefault();

      if (this.suggestions.hidden) {
        this.show();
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


      this.suggestions
        .querySelectorAll(".suggestion")
        .forEach((button, index) => {

          button.classList.toggle(
            "active",
            index === this.activeIndex
          );

        });


      this.input.setAttribute(
        "aria-activedescendant",
        `${this.suggestions.id}-option-${this.activeIndex}`
      );
    }


    if (
      event.key === "Enter" &&
      !this.suggestions.hidden
    ) {

      event.preventDefault();

      if (this.activeIndex >= 0) {

        this.selectTeam(
          Number(
            this.visibleTeams[this.activeIndex].id
          )
        );

      } else if (
        this.visibleTeams.length === 1
      ) {

        this.selectTeam(
          Number(this.visibleTeams[0].id)
        );

      }
    }

  }


  // Refresh favorites ordering
  refresh() {

    if (!this.suggestions.hidden) {
      this.show();
    }

  }

}
