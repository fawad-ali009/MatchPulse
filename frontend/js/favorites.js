
// ========================================
// MATCHPULSE - FAVORITE CLUBS
// ========================================

export class FavoritesManager {

  constructor({
    store,
    teams,
    container,
    countElement,
    onUse,
    onChange,
    notify
  }) {

    this.store = store;
    this.teams = [...teams];
    this.container = container;
    this.countElement = countElement;
    this.onUse = onUse;
    this.onChange = onChange;
    this.notify = notify;

    const saved = store.read("favorite_ids", []);

    const validIds = new Set(
      this.teams.map(team => Number(team.id))
    );

    this.ids = Array.isArray(saved)
      ? [
          ...new Set(
            saved.filter(
              id =>
                Number.isInteger(id) &&
                validIds.has(id)
            )
          )
        ].slice(0, 50)
      : [];

    this.render();
  }


  // Check if team is saved
  has(id) {
    return this.ids.includes(Number(id));
  }


  // Add or remove favorite
  toggle(id) {

    const numericId = Number(id);

    const team = this.teams.find(
      item => Number(item.id) === numericId
    );

    if (!team) {
      return;
    }


    if (this.has(numericId)) {

      this.ids = this.ids.filter(
        item => item !== numericId
      );

      this.notify(
        `${team.name} removed from favorites.`
      );

    } else {

      if (this.ids.length >= 50) {

        this.notify(
          "You can save up to 50 favorite clubs.",
          true
        );

        return;
      }

      this.ids = [
        ...this.ids,
        numericId
      ];

      this.notify(
        `${team.name} added to favorites.`
      );

    }


    // Save favorite IDs in localStorage
    if (!this.store.write("favorite_ids", this.ids)) {

      this.notify(
        "Browser storage is unavailable; favorites may not persist.",
        true
      );

    }

    this.render();

    this.onChange?.();
  }


  // Display favorite clubs
  render() {

    this.container.replaceChildren();

    this.countElement.textContent =
      `${this.ids.length} saved`;

    const favorites = this.ids

      .map(id =>
        this.teams.find(
          team => Number(team.id) === id
        )
      )

      .filter(Boolean)

      .sort((a, b) =>
        a.name.localeCompare(b.name)
      );


    // Empty state
    if (favorites.length === 0) {

      const empty = document.createElement("p");

      empty.className = "empty-state";

      empty.textContent =
        "☆ No favorites yet. Select a club above and tap Add to favorites.";

      this.container.appendChild(empty);

      return;
    }


    favorites.forEach(team => {

      const item = document.createElement("article");
      item.className = "favorite-item";


      const badge = document.createElement("span");
      badge.className = "favorite-crest";

      badge.textContent = team.name
        .split(/\s+/)
        .slice(0, 2)
        .map(word => word[0])
        .join("")
        .toUpperCase();


      const info = document.createElement("div");
      info.className = "favorite-info";


      const name = document.createElement("strong");
      name.textContent = team.name;


      const hint = document.createElement("span");
      hint.textContent = "Favorite club";

      info.append(name, hint);


      const actions = document.createElement("div");
      actions.className = "favorite-actions";


      // Reusable button creation
      const makeButton = (
        text,
        aria,
        callback,
        className = ""
      ) => {

        const button = document.createElement("button");

        button.type = "button";
        button.textContent = text;
        button.className = className;

        button.setAttribute(
          "aria-label",
          aria
        );

        button.addEventListener(
          "click",
          callback
        );

        return button;
      };


      // Favorite actions
      actions.append(

        makeButton(
          "Home",
          `Use ${team.name} as home team`,
          () => this.onUse("home", team.id)
        ),

        makeButton(
          "Away",
          `Use ${team.name} as away team`,
          () => this.onUse("away", team.id)
        ),

        makeButton(
          "✕",
          `Remove ${team.name} from favorites`,
          () => this.toggle(team.id),
          "remove-favorite"
        )

      );


      item.append(
        badge,
        info,
        actions
      );

      this.container.appendChild(item);

    });

  }

}
