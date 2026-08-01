# Football Magazine Generator

An AI-powered Next.js app that creates early 2000s style magazine covers for football events. Input a query like "day 5 of the 2026 World Cup" and get a styled magazine cover with the biggest headlines from that time period.

## Features

- 🎨 Early 2000s magazine styling (inspired by Rolling Stone, FourFourTwo)
- 🤖 AI agent analyzes news to find and rank the top 5 headlines
- 🖼️ Automatic image sourcing for the main cover story
- ⚽ Supports World Cup, Champions League, Premier League, and more
- 📰 Real-time news fetching from ESPN and other sources

## Setup

1. **Install Node.js 20 or newer**

2. **Install dependencies:**

```bash
npm install
```

3. **Configure environment variables:**

Copy `.env.example` to `.env.local` and add your API keys:

```bash
cp .env.example .env.local
```

Required API keys:
- **OpenRouter API Key** (required): Get a free key at [openrouter.ai](https://openrouter.ai/) - they offer free models
- **Unsplash API Key** (optional): Get a free key at [unsplash.com/developers](https://unsplash.com/developers) for better images

4. **Start the dev server:**

```bash
npm run dev
```

5. **Open your browser:**

- Main page: http://localhost:3000 (World Cup scores)
- Magazine generator: http://localhost:3000/magazine

## Usage

Go to `/magazine` and enter queries like:
- "day 5 of the 2026 World Cup"
- "matchday 2 of the World Cup"
- "Champions League matchday 4"
- "Premier League gameweek 10"

The app will:
1. Parse your query to extract dates and competition info
2. Fetch relevant football news from multiple sources
3. Use AI to analyze and rank the top 5 headlines
4. Find an appropriate background image
5. Generate a styled magazine cover

## Tech Stack

- **Next.js 15** - React framework
- **TypeScript** - Type safety
- **OpenRouter** - AI agent for headline analysis (uses free Gemini model)
- **Cheerio** - Web scraping for news articles
- **Unsplash/Pexels** - Image sourcing
- **date-fns** - Date parsing and formatting

## How It Works

1. **Date Parser** (`lib/date-parser.ts`): Converts natural language queries into structured date ranges and competition info
2. **News Fetcher** (`lib/news-fetcher.ts`): Scrapes football news from ESPN and other sources
3. **AI Agent** (`lib/agent.ts`): Uses OpenRouter with Gemini to analyze news and create compelling magazine headlines
4. **Image Fetcher** (`lib/image-fetcher.ts`): Finds relevant images from Unsplash/Pexels
5. **Magazine Generator** (`lib/magazine-generator.ts`): Orchestrates the entire pipeline
6. **Magazine Cover Component** (`components/MagazineCover.tsx`): Renders the final cover with early 2000s styling

## API Keys Setup in Cursor Cloud Agent

If you're running this as a Cursor Cloud Agent, add your secrets at [cursor.com/cloud](https://cursor.com):

1. Go to Cloud Agents > Secrets
2. Add `OPENROUTER_API_KEY`
3. (Optional) Add `UNSPLASH_ACCESS_KEY`

The homepage fetches live scoreboard data from ESPN's FIFA World Cup endpoint and refreshes every 5 minutes.
