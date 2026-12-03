
// ========================================
// MATCHPULSE - API MODULE
// ========================================

async function requestJSON(url, options = {}) {

  const response = await fetch(url, {
    cache: "no-store",
    ...options
  });

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error(
      `Server returned invalid JSON (HTTP ${response.status}).`
    );
  }

  if (!response.ok) {
    throw new Error(
      data.error || `Request failed (HTTP ${response.status}).`
    );
  }

  return data;
}


// Check Flask backend
export function fetchHealth(signal) {
  return requestJSON("/api/health", { signal });
}


// Load all historical teams
export async function fetchTeams() {

  const data = await requestJSON("/api/teams");

  if (!Array.isArray(data.teams)) {
    throw new Error(
      "The server returned an invalid team list."
    );
  }

  return data.teams;
}


// Request real ML prediction
export function fetchPrediction(homeId, awayId) {

  return requestJSON("/api/predict", {

    method: "POST",

    headers: {
      "Content-Type": "application/json"
    },

    body: JSON.stringify({
      home_team_id: homeId,
      away_team_id: awayId
    })

  });
}


// Request historical team comparison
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
    { signal }
  );
}
