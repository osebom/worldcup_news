import { parseQuery } from './date-parser';
import { fetchFootballNews, getMatchBasedNews } from './news-fetcher';
import { analyzeAndRankHeadlines } from './agent';
import { findImage } from './image-fetcher';
import { MagazineCoverData } from '../components/MagazineCover';
import { format } from 'date-fns';

export async function generateMagazineCover(query: string): Promise<MagazineCoverData> {
  console.log('Generating magazine cover for query:', query);
  
  // Step 1: Parse the query to extract date and competition info
  const parsedQuery = parseQuery(query);
  console.log('Parsed query:', parsedQuery);
  
  // Step 2: Fetch news articles for that time period
  let articles = await fetchFootballNews(
    parsedQuery.competition,
    parsedQuery.startDate,
    parsedQuery.endDate
  );
  
  console.log(`Found ${articles.length} articles from news sources`);
  
  // If no news articles found, try to get match-based news
  if (articles.length === 0) {
    console.log('No news articles found, trying match-based news');
    articles = await getMatchBasedNews(parsedQuery.startDate);
    console.log(`Found ${articles.length} match-based articles`);
  }
  
  // Ensure we have at least some content
  if (articles.length === 0) {
    articles = [
      {
        title: `${parsedQuery.competition} Action`,
        url: '#',
        source: 'Default',
        snippet: 'No specific news found for this date'
      }
    ];
  }
  
  // Step 3: Use AI agent to analyze and rank headlines
  console.log('Analyzing headlines with AI...');
  const analysis = await analyzeAndRankHeadlines(
    articles,
    parsedQuery.topic,
    parsedQuery.competition
  );
  
  console.log('Generated headlines:', analysis.headlines.map(h => h.headline));
  
  // Step 4: Find an image for the main headline
  console.log('Finding image for main headline:', analysis.mainHeadline.searchQuery);
  const image = await findImage(analysis.mainHeadline.searchQuery || parsedQuery.competition);
  
  // Step 5: Construct the magazine cover data
  const coverData: MagazineCoverData = {
    mainHeadline: analysis.mainHeadline.headline,
    backgroundImage: image.url,
    sideHeadlines: analysis.headlines
      .slice(1)
      .map(h => ({ text: h.headline, rank: h.rank })),
    issueDate: format(parsedQuery.startDate, 'MMMM d, yyyy'),
    topic: parsedQuery.topic
  };
  
  console.log('Magazine cover generated successfully');
  return coverData;
}
