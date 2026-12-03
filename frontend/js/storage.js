
// ========================================
// MATCHPULSE - LOCAL STORAGE
// ========================================

export class LocalStore {

  constructor(prefix = "matchpulse_v1") {
    this.prefix = prefix;
  }

  key(name) {
    return `${this.prefix}_${name}`;
  }


  // Read saved data
  read(name, fallback = null) {

    try {

      const raw = localStorage.getItem(
        this.key(name)
      );

      if (raw === null) {
        return fallback;
      }

      return JSON.parse(raw);

    } catch (error) {

      console.warn(
        "Could not read local data:",
        error
      );

      return fallback;
    }

  }


  // Save data
  write(name, value) {

    try {

      localStorage.setItem(
        this.key(name),
        JSON.stringify(value)
      );

      return true;

    } catch (error) {

      console.warn(
        "Could not save local data:",
        error
      );

      return false;
    }

  }


  // Remove saved data
  remove(name) {

    try {

      localStorage.removeItem(
        this.key(name)
      );

      return true;

    } catch (error) {

      console.warn(
        "Could not remove local data:",
        error
      );

      return false;
    }

  }

}
