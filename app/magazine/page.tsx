'use client';

import { useState } from 'react';
import MagazineCover, { MagazineCoverData } from '../../components/MagazineCover';
import '../../components/MagazineCover.css';

export default function MagazinePage() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [coverData, setCoverData] = useState<MagazineCoverData | null>(null);

  const exampleQueries = [
    'day 5 of the 2026 World Cup',
    'matchday 2 of the World Cup',
    'Champions League matchday 4',
    'Premier League gameweek 10'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!query.trim()) {
      setError('Please enter a query');
      return;
    }

    setLoading(true);
    setError(null);
    setCoverData(null);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ query })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate magazine cover');
      }

      setCoverData(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleExampleClick = (example: string) => {
    setQuery(example);
  };

  return (
    <main className="page-shell">
      <section className="hero">
        <p className="eyebrow">AI-POWERED</p>
        <h1>Football Magazine Generator</h1>
        <p className="subtitle">
          Create early 2000s style magazine covers from football events
        </p>
      </section>

      <section className="generator-form">
        <h2>Generate Your Cover</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="query">
              Enter a football event or time period:
            </label>
            <input
              id="query"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g., day 5 of the 2026 World Cup"
              disabled={loading}
            />
          </div>

          <button type="submit" className="generate-btn" disabled={loading}>
            {loading ? 'Generating...' : 'Generate Magazine Cover'}
          </button>

          <div className="example-queries">
            <p><strong>Example queries:</strong></p>
            <ul>
              {exampleQueries.map((example, idx) => (
                <li key={idx} onClick={() => handleExampleClick(example)}>
                  {example}
                </li>
              ))}
            </ul>
          </div>
        </form>
      </section>

      {loading && (
        <section className="result-section">
          <div className="loading-spinner"></div>
          <p style={{ marginTop: '20px', color: 'var(--muted)' }}>
            Analyzing news and creating your magazine cover...
          </p>
        </section>
      )}

      {error && (
        <section className="result-section">
          <div className="error-message">
            <strong>Error:</strong> {error}
          </div>
        </section>
      )}

      {coverData && !loading && (
        <section className="result-section">
          <h3>Your Magazine Cover</h3>
          <MagazineCover data={coverData} />
        </section>
      )}
    </main>
  );
}
