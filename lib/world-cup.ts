type EspnCompetition = {
  id: string;
  date: string;
  status?: {
    type?: {
      completed?: boolean;
      description?: string;
      detail?: string;
      shortDetail?: string;
      state?: string;
    };
  };
  venue?: {
    fullName?: string;
  };
  competitors?: Array<{
    homeAway?: "home" | "away";
    score?: string;
    team?: {
      displayName?: string;
    };
  }>;
  notes?: Array<{
    headline?: string;
  }>;
};

type EspnEvent = {
  id: string;
  shortName?: string;
  competitions?: EspnCompetition[];
  status?: {
    type?: {
      completed?: boolean;
      description?: string;
      detail?: string;
      shortDetail?: string;
      state?: string;
    };
  };
};

type EspnScoreboard = {
  events?: EspnEvent[];
};

export type MatchCard = {
  id: string;
  homeTeam: string;
  awayTeam: string;
  homeScore: string;
  awayScore: string;
  status: string;
  round: string;
  venue: string;
  dateLabel: string;
  sortDate: string;
};

export type WorldCupScoreboard = {
  matches: MatchCard[];
  updatedAt: string | null;
  error?: string;
};

const TOURNAMENT_START = "2026-06-11";
const SCOREBOARD_BASE =
  "https://site.api.espn.com/apis/site/v2/sports/soccer/fifa.world/scoreboard";

function formatDateKey(date: Date) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}${month}${day}`;
}

function getDateRange(start: string, end: Date) {
  const startDate = new Date(`${start}T00:00:00Z`);
  const endDate = new Date(
    Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate())
  );
  const dates: string[] = [];

  for (
    let cursor = new Date(startDate);
    cursor <= endDate;
    cursor = new Date(cursor.getTime() + 24 * 60 * 60 * 1000)
  ) {
    dates.push(formatDateKey(cursor));
  }

  return dates;
}

function formatMatchDate(date: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(date));
}

function normalizeMatch(event: EspnEvent): MatchCard | null {
  const competition = event.competitions?.[0];
  const competitors = competition?.competitors ?? [];
  const home = competitors.find((team) => team.homeAway === "home");
  const away = competitors.find((team) => team.homeAway === "away");

  if (!competition || !home || !away) {
    return null;
  }

  const status =
    competition.status?.type?.detail ??
    event.status?.type?.detail ??
    competition.status?.type?.description ??
    event.status?.type?.description ??
    "Scheduled";

  const round = competition.notes?.[0]?.headline ?? event.shortName ?? "Match";

  return {
    id: event.id,
    homeTeam: home.team?.displayName ?? "Home",
    awayTeam: away.team?.displayName ?? "Away",
    homeScore: home.score ?? "0",
    awayScore: away.score ?? "0",
    status,
    round,
    venue: competition.venue?.fullName ?? "Venue TBA",
    dateLabel: formatMatchDate(competition.date),
    sortDate: competition.date
  };
}

export async function getWorldCupScores(): Promise<WorldCupScoreboard> {
  const today = new Date();
  const rangeEnd = today < new Date(`${TOURNAMENT_START}T00:00:00Z`)
    ? new Date(`${TOURNAMENT_START}T00:00:00Z`)
    : today;
  const dates = getDateRange(TOURNAMENT_START, rangeEnd);

  try {
    const responses = await Promise.all(
      dates.map(async (dateKey) => {
        const response = await fetch(`${SCOREBOARD_BASE}?dates=${dateKey}`, {
          next: { revalidate: 300 }
        });

        if (!response.ok) {
          return null;
        }

        return (await response.json()) as EspnScoreboard;
      })
    );

    const matches = responses
      .flatMap((scoreboard) => scoreboard?.events ?? [])
      .map(normalizeMatch)
      .filter((match): match is MatchCard => match !== null)
      .filter((match) => match.status !== "Scheduled")
      .sort(
        (left, right) =>
          new Date(right.sortDate).getTime() - new Date(left.sortDate).getTime()
      );

    return {
      matches,
      updatedAt: new Date().toISOString()
    };
  } catch {
    return {
      matches: [],
      updatedAt: null,
      error: "Live score feed unavailable."
    };
  }
}
