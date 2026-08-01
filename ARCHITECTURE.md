# Architecture Documentation

This document explains how the Football Magazine Generator works under the hood.

## System Overview

The application is built as a Next.js app with a multi-stage pipeline that transforms a natural language query into a styled magazine cover.

```
User Query → Date Parser → News Fetcher → AI Agent → Image Finder → Magazine Generator → Rendered Cover
```

## Technology Stack

- **Framework:** Next.js 15 (React 19, App Router)
- **Language:** TypeScript
- **Styling:** CSS (early 2000s magazine aesthetic)
- **AI:** OpenRouter API (Google Gemini free model)
- **Images:** Unsplash API / Pexels API
- **News:** Web scraping (ESPN) + ESPN API
- **Date Handling:** date-fns

## Component Architecture

### 1. Date Parser (`lib/date-parser.ts`)

**Purpose:** Convert natural language queries into structured data.

**Input:** 
```typescript
"day 5 of the 2026 World Cup"
```

**Output:**
```typescript
{
  startDate: Date("2026-06-16"),
  endDate: Date("2026-06-16"),
  competition: "FIFA World Cup 2026",
  topic: "Day 5 of World Cup 2026"
}
```

**How it works:**
1. Converts query to lowercase
2. Uses regex patterns to match different formats:
   - World Cup: `day \d+`, `matchday \d+`
   - Champions League: `matchday \d+`
   - Premier League: `gameweek \d+`, `week \d+`
3. Calculates dates relative to tournament start (World Cup: June 11, 2026)
4. Returns structured ParsedQuery object

**Design Decisions:**
- World Cup start date is hardcoded (easily updated)
- Other competitions use current date (no historical data needed)
- Supports variations in wording (case-insensitive)

---

### 2. News Fetcher (`lib/news-fetcher.ts`)

**Purpose:** Gather football news from multiple sources.

**Input:**
```typescript
{
  competition: "FIFA World Cup 2026",
  startDate: Date,
  endDate: Date
}
```

**Output:**
```typescript
[
  {
    title: "Vozinha makes incredible save...",
    url: "https://espn.com/...",
    source: "ESPN",
    snippet: "Cape Verde's goalkeeper..."
  },
  ...
]
```

**How it works:**
1. **Primary Source:** Scrapes ESPN news pages using Cheerio
   - World Cup: `/soccer/fifa-world-cup/news`
   - General: `/soccer/news`
2. **Backup Source:** Uses ESPN Scoreboard API
   - Converts match results into news items
   - Format: "Team A 2 - 1 Team B"
3. Returns up to 20 articles

**Design Decisions:**
- Web scraping as primary (more detailed articles)
- API fallback for reliability
- Multiple sources increase chances of finding content
- Cheerio for lightweight HTML parsing (no browser needed)

**Selectors Used:**
- ESPN: `.contentItem`, `.News__Item`
- Extracts: title (h1/h2/h3), URL, snippet (p)

---

### 3. AI Agent (`lib/agent.ts`)

**Purpose:** Analyze news and create compelling magazine headlines.

**Input:**
```typescript
{
  articles: NewsArticle[],
  topic: "Day 5 of World Cup 2026",
  competition: "FIFA World Cup 2026"
}
```

**Output:**
```typescript
{
  headlines: [
    {
      headline: "VOZINHA SAVES THE DAY",
      rank: 1,
      reasoning: "Incredible goalkeeping performance...",
      searchQuery: "Vozinha Cape Verde goalkeeper"
    },
    ...
  ],
  mainHeadline: { /* rank 1 headline */ }
}
```

**How it works:**
1. **Formats articles** into numbered list
2. **Sends to LLM** with structured prompt:
   - System: "You are a sports magazine editor..."
   - User: Articles + topic + competition
3. **Requests JSON response** with specific schema
4. **Parses and validates** response
5. **Fallback:** If AI fails, uses article titles directly

**Prompt Engineering:**
- Emphasizes early 2000s style language
- Requests dramatic, punchy headlines
- Asks for ranking by importance/impact
- Specifies headline length (5-15 words)
- Requires searchQuery for image finding

**Model Choice:**
- Primary: `google/gemini-2.0-flash-001:free`
- Reasons:
  - Completely free on OpenRouter
  - Fast (2-3 second responses)
  - Good at structured output (JSON)
  - Reasonable quality for headline generation

**Error Handling:**
- Try-catch around API call
- Fallback to article titles if AI fails
- Ensures minimum 1 headline always returned
- Fills gaps if < 5 headlines generated

---

### 4. Image Finder (`lib/image-fetcher.ts`)

**Purpose:** Find appropriate background images for the cover.

**Input:**
```typescript
searchQuery: "Vozinha Cape Verde goalkeeper"
```

**Output:**
```typescript
{
  url: "https://images.unsplash.com/photo-...?w=800&h=1050",
  photographer: "John Doe",
  photographerUrl: "https://unsplash.com/@johndoe"
}
```

**How it works:**
1. **Primary:** Unsplash API
   - Searches: `{query} + "football soccer"`
   - Requests: 5 photos, portrait orientation
   - Returns: First result with proper sizing (800×1050)
2. **Backup:** Pexels API (if Unsplash fails)
3. **Fallback:** Generic football stadium image

**Design Decisions:**
- Portrait orientation (standard magazine cover)
- Specific dimensions (800×1050) for consistency
- Adds "football soccer" to searches for relevance
- Multiple fallbacks ensure image always loads
- Returns photographer credit (for attribution)

**Image Parameters:**
- Width: 800px (magazine width)
- Height: 1050px (magazine height)
- Fit: crop (ensures proper aspect ratio)

---

### 5. Magazine Generator (`lib/magazine-generator.ts`)

**Purpose:** Orchestrate the entire pipeline.

**Input:**
```typescript
query: "day 5 of the 2026 World Cup"
```

**Output:**
```typescript
{
  mainHeadline: "VOZINHA SAVES THE DAY",
  backgroundImage: "https://...",
  sideHeadlines: [
    { text: "IRAN DEMOLISHES NEW ZEALAND 6-3", rank: 2 },
    { text: "EGYPT HOLDS BELGIUM TO DRAW", rank: 3 },
    ...
  ],
  issueDate: "June 16, 2026",
  topic: "Day 5 of World Cup 2026"
}
```

**Pipeline Steps:**
1. Parse query → ParsedQuery
2. Fetch news → NewsArticle[]
3. Analyze with AI → RankedHeadline[]
4. Find image → ImageResult
5. Construct cover data → MagazineCoverData

**Error Recovery:**
- If no news found → tries match-based news
- If still no news → uses default article
- If AI fails → uses article titles
- If image fails → uses placeholder
- Ensures app never crashes, always produces output

---

### 6. Magazine Cover Component (`components/MagazineCover.tsx`)

**Purpose:** Render the final magazine cover with styling.

**Input:**
```typescript
data: MagazineCoverData
```

**Output:** Rendered HTML/CSS magazine cover

**Structure:**
```
┌─────────────────────────────────┐
│ FOOTBALL (title with shadow)    │
│ June 16, 2026                   │
├─────────────────────────────────┤
│                                 │
│   [Background Image]            │
│                                 │
│   ┌───────────────────────┐    │
│   │ THE BIG STORY         │    │
│   │ MAIN HEADLINE HERE    │    │
│   └───────────────────────┘    │
│                                 │
│   ┌───────────────────────┐    │
│   │ Side Headline 1       │    │
│   └───────────────────────┘    │
│   ┌───────────────────────┐    │
│   │ Side Headline 2       │    │
│   └───────────────────────┘    │
│   ...                           │
├─────────────────────────────────┤
│ Day 5 of World Cup 2026         │
└─────────────────────────────────┘
```

**Styling Features:**
- **Title:** Impact font, red/black shadow, large (110px)
- **Main Headline:** Dark overlay box, white text, uppercase
- **Side Headlines:** White boxes with red border accent
- **Background:** Full-bleed image with gradient overlay
- **Colors:** Red (#e31e24), black, white (Rolling Stone-inspired)

---

### 7. API Route (`app/api/generate/route.ts`)

**Purpose:** Server-side endpoint for magazine generation.

**Request:**
```typescript
POST /api/generate
{
  "query": "day 5 of the 2026 World Cup"
}
```

**Response:**
```typescript
{
  "success": true,
  "data": MagazineCoverData
}
```

**Flow:**
1. Validate request body
2. Call `generateMagazineCover(query)`
3. Return JSON response
4. Handle errors with 400/500 status codes

---

### 8. Frontend Page (`app/magazine/page.tsx`)

**Purpose:** User interface for generating magazines.

**Features:**
- Input form with text field
- Example queries (clickable)
- Loading spinner during generation
- Error message display
- Magazine cover preview

**State Management:**
```typescript
{
  query: string,           // User input
  loading: boolean,        // Generation in progress
  error: string | null,    // Error message
  coverData: MagazineCoverData | null  // Result
}
```

**User Flow:**
1. User types query or clicks example
2. Submits form
3. Loading spinner appears
4. API call to `/api/generate`
5. Magazine cover displays (or error shows)

---

## Data Flow Diagram

```
┌─────────────┐
│ User Input  │
│ "day 5..."  │
└──────┬──────┘
       │
       ▼
┌─────────────────┐
│  Date Parser    │
│  Extracts:      │
│  - Date range   │
│  - Competition  │
└──────┬──────────┘
       │
       ▼
┌─────────────────┐
│  News Fetcher   │
│  Sources:       │
│  - ESPN scrape  │
│  - ESPN API     │
└──────┬──────────┘
       │
       ▼
┌─────────────────┐
│  AI Agent       │
│  Analyzes &     │
│  ranks stories  │
└──────┬──────────┘
       │
       ├──────────────────┐
       ▼                  ▼
┌──────────────┐   ┌─────────────┐
│ Main Story   │   │ Image Finder│
│ (headline 1) │   │ via Unsplash│
└──────┬───────┘   └──────┬──────┘
       │                  │
       └────────┬─────────┘
                ▼
       ┌─────────────────┐
       │ Magazine Cover  │
       │   Generator     │
       └────────┬────────┘
                ▼
       ┌─────────────────┐
       │ React Component │
       │   with Styling  │
       └─────────────────┘
```

---

## Design Patterns

### 1. Pipeline Pattern
- Each component has single responsibility
- Output of one stage = input of next stage
- Easy to test and modify individual stages

### 2. Fallback Pattern
- Multiple fallbacks at each stage
- App never crashes, always produces output
- Graceful degradation of quality

### 3. Separation of Concerns
- Data fetching (lib/)
- Business logic (lib/)
- Presentation (components/)
- API routes (app/api/)

### 4. Client/Server Split
- Heavy processing on server (API route)
- Lightweight rendering on client (React component)
- Reduces client-side bundle size

---

## Performance Considerations

### Bottlenecks

1. **AI Agent** (2-5 seconds)
   - Slowest component
   - Using free model (optimized for speed)
   - Could be cached for identical queries

2. **News Fetching** (1-3 seconds)
   - Web scraping is slow
   - Multiple sources = multiple requests
   - Could be parallelized further

3. **Image Search** (0.5-2 seconds)
   - API requests take time
   - Could pre-fetch common images

### Optimizations

**Current:**
- Server-side generation (no client-side API keys)
- Parallel news fetching (Promise.all)
- Image sizing parameters (reduce bandwidth)
- JSON responses (minimal data transfer)

**Future:**
- Redis cache for recent magazines
- Pre-generate popular dates (World Cup days)
- Image CDN for faster loading
- Background processing with webhooks

---

## Security Considerations

### Current Measures

1. **API Keys on Server**
   - Never exposed to client
   - Stored in environment variables
   - Not committed to Git

2. **Input Validation**
   - Query must be string
   - Limited length (via UI)
   - Sanitized before processing

3. **Rate Limiting**
   - Limited by API providers
   - OpenRouter: per-key limits
   - Unsplash: 50 req/hour (demo)

### Potential Risks

1. **API Key Exposure**
   - Risk: Keys in .env.local committed
   - Mitigation: .gitignore properly configured

2. **Abuse / Spam**
   - Risk: Unlimited generation requests
   - Mitigation: Could add rate limiting middleware

3. **XSS via Headlines**
   - Risk: AI generates malicious HTML
   - Mitigation: React auto-escapes JSX content

---

## Testing Strategy

### Unit Tests (not implemented yet)
- Date parser: various query formats
- News fetcher: mock API responses
- Agent: mock LLM responses

### Integration Tests (not implemented yet)
- Full pipeline with mocked external APIs
- Error handling scenarios

### Manual Tests (see TESTING.md)
- Different queries
- Missing API keys
- Network failures

---

## Future Enhancements

### Short Term
1. Add more competitions (La Liga, Serie A, etc.)
2. Support date ranges ("opening weekend")
3. Improve headline quality with better prompts
4. Add download button (PNG export)

### Medium Term
1. User accounts (save favorite covers)
2. Social sharing (Twitter, Instagram)
3. Multiple magazine styles (choose theme)
4. Historical data (past World Cups)

### Long Term
1. Custom branding (user uploads logo)
2. Video covers (animated GIFs)
3. Multilingual support
4. Mobile app

---

## Deployment

### Development
```bash
npm run dev
```
- Runs on http://localhost:3000
- Hot reload enabled
- Uses .env.local for secrets

### Production
```bash
npm run build
npm start
```
- Optimized build
- Server-side rendering
- Environment variables from hosting platform

### Hosting Options
- **Vercel**: Native Next.js support, easy deployment
- **Netlify**: Edge functions for API routes
- **Railway**: Full Node.js environment
- **Cursor Cloud Agents**: Automated deployment

### Environment Variables Setup
1. Add to hosting platform dashboard
2. Or use Cursor Cloud Agent Secrets
3. Required: `OPENROUTER_API_KEY`
4. Optional: `UNSPLASH_ACCESS_KEY`, `PEXELS_API_KEY`

---

## Maintenance

### Regular Updates
- Check OpenRouter model availability
- Update ESPN scraping selectors (if they change)
- Refresh Unsplash/Pexels API quotas

### Monitoring
- Check error logs for API failures
- Monitor generation success rate
- Track average generation time

### Dependencies
- Keep Next.js updated for security
- Update OpenAI SDK when new features added
- Monitor for deprecated Unsplash/Pexels endpoints

---

## Troubleshooting

### Common Issues

**Issue:** Slow generation (>60 seconds)
- **Cause:** Network latency or API rate limits
- **Solution:** Check API status pages, increase timeouts

**Issue:** Generic headlines only
- **Cause:** AI agent failed
- **Solution:** Check OpenRouter API key and credits

**Issue:** Placeholder images
- **Cause:** No image API key or rate limit exceeded
- **Solution:** Add Unsplash key or wait for quota reset

**Issue:** No news found
- **Cause:** ESPN changed structure or date is future
- **Solution:** Update selectors or use fallback data

---

## Contributing

To add new features:

1. **New Competition:**
   - Update `date-parser.ts` with new patterns
   - Add competition-specific news sources

2. **New News Source:**
   - Add fetch function in `news-fetcher.ts`
   - Include in main `fetchFootballNews` function

3. **New Styling:**
   - Duplicate `MagazineCover.tsx`
   - Create new CSS theme
   - Add theme selector to UI

4. **New LLM Provider:**
   - Update `agent.ts` with new client
   - Adjust prompt format as needed
