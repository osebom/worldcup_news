import * as cheerio from 'cheerio';
import { format } from 'date-fns';

export interface NewsArticle {
  title: string;
  url: string;
  source: string;
  snippet?: string;
}

export async function fetchFootballNews(
  competition: string,
  startDate: Date,
  endDate: Date
): Promise<NewsArticle[]> {
  const articles: NewsArticle[] = [];
  
  try {
    // For World Cup, use ESPN's World Cup page
    if (competition.includes('World Cup')) {
      const espnArticles = await fetchESPNWorldCup(startDate);
      articles.push(...espnArticles);
    }
    
    // Generic football news from ESPN
    const espnSoccerArticles = await fetchESPNSoccer(competition);
    articles.push(...espnSoccerArticles);
    
  } catch (error) {
    console.error('Error fetching news:', error);
  }
  
  return articles.slice(0, 20);
}

async function fetchESPNWorldCup(date: Date): Promise<NewsArticle[]> {
  try {
    const dateStr = format(date, 'yyyyMMdd');
    const url = `https://www.espn.com/soccer/fifa-world-cup/news`;
    
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    
    if (!response.ok) return [];
    
    const html = await response.text();
    const $ = cheerio.load(html);
    const articles: NewsArticle[] = [];
    
    // ESPN article selectors
    $('.contentItem').each((_, element) => {
      const title = $(element).find('h1, h2, h3').first().text().trim();
      const url = $(element).find('a').first().attr('href');
      const snippet = $(element).find('p').first().text().trim();
      
      if (title && url) {
        articles.push({
          title,
          url: url.startsWith('http') ? url : `https://www.espn.com${url}`,
          source: 'ESPN',
          snippet
        });
      }
    });
    
    return articles;
  } catch (error) {
    console.error('Error fetching ESPN World Cup news:', error);
    return [];
  }
}

async function fetchESPNSoccer(competition: string): Promise<NewsArticle[]> {
  try {
    const url = 'https://www.espn.com/soccer/news';
    
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    
    if (!response.ok) return [];
    
    const html = await response.text();
    const $ = cheerio.load(html);
    const articles: NewsArticle[] = [];
    
    $('.contentItem, .News__Item').each((_, element) => {
      const title = $(element).find('h1, h2, h3, .contentItem__title').first().text().trim();
      const url = $(element).find('a').first().attr('href');
      const snippet = $(element).find('p, .contentItem__subhead').first().text().trim();
      
      if (title && url) {
        articles.push({
          title,
          url: url.startsWith('http') ? url : `https://www.espn.com${url}`,
          source: 'ESPN',
          snippet
        });
      }
    });
    
    return articles;
  } catch (error) {
    console.error('Error fetching ESPN soccer news:', error);
    return [];
  }
}

// Backup: Use existing World Cup match data as news source
export async function getMatchBasedNews(date: Date): Promise<NewsArticle[]> {
  try {
    const dateStr = format(date, 'yyyyMMdd');
    const url = `https://site.api.espn.com/apis/site/v2/sports/soccer/fifa.world/scoreboard?dates=${dateStr}`;
    
    const response = await fetch(url);
    if (!response.ok) return [];
    
    const data = await response.json();
    const articles: NewsArticle[] = [];
    
    if (data.events && Array.isArray(data.events)) {
      data.events.forEach((event: any) => {
        const competition = event.competitions?.[0];
        const competitors = competition?.competitors ?? [];
        const home = competitors.find((t: any) => t.homeAway === 'home');
        const away = competitors.find((t: any) => t.homeAway === 'away');
        
        if (home && away) {
          const homeTeam = home.team?.displayName ?? 'Home';
          const awayTeam = away.team?.displayName ?? 'Away';
          const homeScore = home.score ?? '0';
          const awayScore = away.score ?? '0';
          
          articles.push({
            title: `${homeTeam} ${homeScore} - ${awayScore} ${awayTeam}`,
            url: `https://www.espn.com/soccer/match/_/gameId/${event.id}`,
            source: 'ESPN Match',
            snippet: competition?.status?.type?.detail ?? 'Match result'
          });
        }
      });
    }
    
    return articles;
  } catch (error) {
    console.error('Error fetching match-based news:', error);
    return [];
  }
}
