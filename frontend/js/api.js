
// ========================================
// MATCHPULSE - API MODULE
// ========================================

export async function fetchTeamComparison(
    homeId,
    awayId,
    signal
) {

    const params = new URLSearchParams({
        home_id: String(homeId),
        away_id: String(awayId)
    });

    const response = await fetch(
        `/api/compare?${params.toString()}`,
        { signal }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.error || "Unable to load team comparison."
        );
    }

    return data;
}
