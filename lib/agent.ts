import OpenAI from 'openai';
import { NewsArticle } from './news-fetcher';

export interface RankedHeadline {
  headline: string;
  rank: number;
  reasoning: string;
  searchQuery?: string;
}

export interface HeadlineAnalysis {
  headlines: RankedHeadline[];
  mainHeadline: RankedHeadline;
}

// OpenRouter client configured to use free models
const getOpenRouterClient = () => {
  const apiKey = process.env.OPENROUTER_API_KEY || '';
  
  return new OpenAI({
    baseURL: 'https://openrouter.ai/api/v1',
    apiKey: apiKey,
    defaultHeaders: {
      'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
      'X-Title': 'Football Magazine Generator'
    }
  });
};

export async function analyzeAndRankHeadlines(
  articles: NewsArticle[],
  topic: string,
  competition: string
): Promise<HeadlineAnalysis> {
  const client = getOpenRouterClient();
  
  // Format articles for the prompt
  const articlesText = articles
    .map((article, idx) => `${idx + 1}. ${article.title}${article.snippet ? ` - ${article.snippet}` : ''}`)
    .join('\n');
  
  const systemPrompt = `You are a sports magazine editor creating headlines for an early 2000s style football magazine cover. 
Your job is to analyze football news and create 5 compelling, magazine-style headlines.

Guidelines:
- Headlines should be punchy, dramatic, and capture the biggest stories
- Use sports magazine language (e.g., "PLAYER X DOMINATES", "UPSET OF THE TOURNAMENT", etc.)
- Rank them by importance/impact (1 is the biggest story)
- The #1 headline will be the cover story with a player/action photo background
- Headlines 2-5 will be smaller text headlines on the side
- Keep headlines concise but impactful (5-15 words)
- Focus on player performances, dramatic results, upsets, and memorable moments`;

  const userPrompt = `Topic: ${topic}
Competition: ${competition}

Available news articles:
${articlesText}

Create 5 ranked headlines for a magazine cover. Respond in JSON format:
{
  "headlines": [
    {
      "headline": "THE MAIN STORY HEADLINE",
      "rank": 1,
      "reasoning": "Why this is the top story",
      "searchQuery": "player name or key term for finding an image"
    },
    ...
  ]
}`;

  try {
    const completion = await client.chat.completions.create({
      model: 'google/gemini-2.0-flash-001:free', // Free model on OpenRouter
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.7,
      max_tokens: 2000
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No response from AI');
    }

    const analysis = JSON.parse(content);
    
    // Sort by rank and ensure we have exactly 5 headlines
    const sortedHeadlines = (analysis.headlines || [])
      .sort((a: RankedHeadline, b: RankedHeadline) => a.rank - b.rank)
      .slice(0, 5);
    
    // Ensure we have at least 1 headline
    if (sortedHeadlines.length === 0) {
      throw new Error('No headlines generated');
    }
    
    // Fill in missing headlines if needed
    while (sortedHeadlines.length < 5) {
      const article = articles[sortedHeadlines.length];
      if (article) {
        sortedHeadlines.push({
          headline: article.title.toUpperCase(),
          rank: sortedHeadlines.length + 1,
          reasoning: 'From news article',
          searchQuery: article.title.split(' ').slice(0, 3).join(' ')
        });
      } else {
        sortedHeadlines.push({
          headline: 'FOOTBALL NEWS UPDATE',
          rank: sortedHeadlines.length + 1,
          reasoning: 'Placeholder',
          searchQuery: competition
        });
      }
    }
    
    return {
      headlines: sortedHeadlines,
      mainHeadline: sortedHeadlines[0]
    };
  } catch (error) {
    console.error('Error analyzing headlines:', error);
    
    // Fallback: Use first 5 articles as headlines
    const fallbackHeadlines = articles.slice(0, 5).map((article, idx) => ({
      headline: article.title.toUpperCase(),
      rank: idx + 1,
      reasoning: 'Fallback headline',
      searchQuery: article.title.split(' ').slice(0, 3).join(' ')
    }));
    
    // Ensure at least one headline
    if (fallbackHeadlines.length === 0) {
      fallbackHeadlines.push({
        headline: 'FOOTBALL MAGAZINE',
        rank: 1,
        reasoning: 'Default',
        searchQuery: competition
      });
    }
    
    return {
      headlines: fallbackHeadlines,
      mainHeadline: fallbackHeadlines[0]
    };
  }
}
