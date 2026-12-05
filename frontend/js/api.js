
// ========================================
// MATCHPULSE - API MODULE
// SPRINT 06 - RELIABILITY UPDATE
// ========================================

// Central API request function with:
// - Automatic request timeout
// - Request cancellation
// - Network error handling
// - JSON response validation
// - Flask error message handling

async function requestJSON(url, options = {}) {

  const {
    signal: externalSignal,
    timeoutMs = 20000,
    ...fetchOptions
  } = options;

  const controller = new AbortController();

  let timedOut = false;

  const forwardAbort = () => controller.abort();


  // Support cancellation from other modules
  if (externalSignal?.aborted) {

    controller.abort();

  } else {

    externalSignal?.addEventListener(
      "abort",
      forwardAbort,
      { once: true }
    );

  }


  // Prevent requests from hanging indefinitely
  const timer = setTimeout(() => {

    timedOut = true;

    controller.abort();

  }, timeoutMs);


  try {

    const response = await fetch(url, {

      cache: "no-store",

      ...fetchOptions,

      signal: controller.signal

    });


    // Verify that Flask returned JSON
    const contentType =
      response.headers.get("content-type") || "";


    if (
      !contentType
        .toLowerCase()
        .includes("json")
    ) {

      throw new Error(
        `Unexpected server response (HTTP ${response.status}). ` +
        "Check that Flask is running."
      );

    }


    // Parse JSON safely
    let data;

    try {

      data = await response.json();

    } catch {

      throw new Error(
        "The server returned invalid JSON. " +
        "Check the Flask terminal."
      );

    }


    // Handle unsuccessful HTTP responses
    if (!response.ok) {

      const message =
        typeof data?.error === "string" &&
        data.error.trim()

          ? data.error

          : `Request failed (HTTP ${response.status}).`;


      throw new Error(message);

    }


    return data;


  } catch (error) {

    // Request exceeded timeout
    if (timedOut) {

      throw new Error(
        `Request timed out after ` +
        `${Math.round(timeoutMs / 1000)} seconds. ` +
        "Please retry."
      );

    }


    // Request was intentionally cancelled
    if (controller.signal.aborted) {

      const cancelled = new Error(
        "Request cancelled."
      );

      cancelled.name = "AbortError";

      throw cancelled;

    }


    // Browser cannot connect to Flask
    if (error instanceof TypeError) {

      throw new Error(
        "Cannot contact the server. " +
        "Check the Flask terminal and network connection."
      );

    }


    throw error;


  } finally {

    // Release listeners and timers
    clearTimeout(timer);

    externalSignal?.removeEventListener(
      "abort",
      forwardAbort
    );

  }

}


// ========================================
// CHECK BACKEND HEALTH
// ========================================

export function fetchHealth(signal) {

  return requestJSON(
    "/api/health",
    {
      signal,
      timeoutMs: 8000
    }
  );

}


// ========================================
// LOAD AVAILABLE CLUBS
// ========================================

export async function fetchTeams(signal) {

  const data = await requestJSON(
    "/api/teams",
    {
      signal,
      timeoutMs: 20000
    }
  );


  if (!Array.isArray(data?.teams)) {

    throw new Error(
      "The server returned an invalid team list."
    );

  }


  return data.teams;

}


// ========================================
// REQUEST ML PREDICTION
// ========================================

export function fetchPrediction(
  homeId,
  awayId,
  signal
) {

  return requestJSON(
    "/api/predict",
    {

      method: "POST",

      headers: {
        "Content-Type": "application/json"
      },

      body: JSON.stringify({
        home_team_id: homeId,
        away_team_id: awayId
      }),

      signal,

      timeoutMs: 35000

    }
  );

}


// ========================================
// REQUEST TEAM COMPARISON
// ========================================

export function fetchTeamComparison(
  homeId,
  awayId,
  signal
) {

  const params = new URLSearchParams({

    home_id: String(homeId),

    away_id: String(awayId)

  });


  return requestJSON(
    `/api/compare?${params.toString()}`,
    {

      signal,

      timeoutMs: 20000

    }
  );

}
