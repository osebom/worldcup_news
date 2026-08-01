import { parse, addDays } from 'date-fns';

const TOURNAMENT_START_DATE = new Date('2026-06-11');

export interface ParsedQuery {
  startDate: Date;
  endDate: Date;
  competition: string;
  topic: string;
}

export function parseQuery(query: string): ParsedQuery {
  const lowerQuery = query.toLowerCase();
  
  // World Cup patterns
  if (lowerQuery.includes('world cup')) {
    const dayMatch = lowerQuery.match(/day\s*(\d+)/);
    if (dayMatch) {
      const dayNumber = parseInt(dayMatch[1]);
      const targetDate = addDays(TOURNAMENT_START_DATE, dayNumber - 1);
      return {
        startDate: targetDate,
        endDate: targetDate,
        competition: 'FIFA World Cup 2026',
        topic: `Day ${dayNumber} of World Cup 2026`
      };
    }
    
    const matchdayMatch = lowerQuery.match(/matchday\s*(\d+)|match\s*day\s*(\d+)/);
    if (matchdayMatch) {
      const matchday = parseInt(matchdayMatch[1] || matchdayMatch[2]);
      const targetDate = addDays(TOURNAMENT_START_DATE, matchday - 1);
      return {
        startDate: targetDate,
        endDate: targetDate,
        competition: 'FIFA World Cup 2026',
        topic: `Matchday ${matchday} - World Cup 2026`
      };
    }
  }
  
  // Champions League patterns
  if (lowerQuery.includes('champions league')) {
    const matchdayMatch = lowerQuery.match(/matchday\s*(\d+)|match\s*day\s*(\d+)/);
    if (matchdayMatch) {
      const matchday = parseInt(matchdayMatch[1] || matchdayMatch[2]);
      return {
        startDate: new Date(),
        endDate: new Date(),
        competition: 'UEFA Champions League',
        topic: `Champions League Matchday ${matchday}`
      };
    }
  }
  
  // Premier League patterns
  if (lowerQuery.includes('premier league')) {
    const matchdayMatch = lowerQuery.match(/matchday\s*(\d+)|match\s*day\s*(\d+)|gameweek\s*(\d+)|week\s*(\d+)/);
    if (matchdayMatch) {
      const matchday = parseInt(matchdayMatch[1] || matchdayMatch[2] || matchdayMatch[3] || matchdayMatch[4]);
      return {
        startDate: new Date(),
        endDate: new Date(),
        competition: 'Premier League',
        topic: `Premier League Gameweek ${matchday}`
      };
    }
  }
  
  // Default: today
  return {
    startDate: new Date(),
    endDate: new Date(),
    competition: 'Football',
    topic: query
  };
}
