import { getWorldCupScores } from "../lib/world-cup";

export const revalidate = 300;

function formatUpdatedAt(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

export default async function HomePage() {
  const scoreboard = await getWorldCupScores();

  return (
    <main className="page-shell">
      <section className="hero">
        <p className="eyebrow">FIFA 2026</p>
        <h1>World Cup</h1>
        <p className="subtitle">Scores so far</p>
      </section>

      <section className="scores-panel">
        <div className="panel-header">
          <div>
            <h2>Matches</h2>
            <p>
              Showing completed and live games from June 11, 2026 through today.
            </p>
          </div>
          {scoreboard.updatedAt ? (
            <p className="updated-at">
              Updated {formatUpdatedAt(scoreboard.updatedAt)}
            </p>
          ) : null}
        </div>

        {scoreboard.matches.length > 0 ? (
          <div className="match-list">
            {scoreboard.matches.map((match) => (
              <article className="match-card" key={match.id}>
                <div className="match-topline">
                  <span>{match.round}</span>
                  <span>{match.status}</span>
                </div>

                <div className="team-row">
                  <span className="team-name">{match.homeTeam}</span>
                  <span className="team-score">{match.homeScore}</span>
                </div>

                <div className="team-row">
                  <span className="team-name">{match.awayTeam}</span>
                  <span className="team-score">{match.awayScore}</span>
                </div>

                <div className="match-meta">
                  <span>{match.dateLabel}</span>
                  <span>{match.venue}</span>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>No scores are available right now.</p>
            <p className="empty-note">
              {scoreboard.error ??
                "The external scoreboard feed did not return any World Cup matches."}
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
