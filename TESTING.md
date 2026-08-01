# Testing Guide

This guide helps you test the Football Magazine Generator functionality.

## Prerequisites

Before testing, make sure you've:
1. Installed dependencies: `npm install`
2. Set up your API keys (see [SETUP.md](SETUP.md))
3. Started the dev server: `npm run dev`

## Test Scenarios

### 1. Basic Magazine Generation

**Test:** Generate a magazine for "day 5 of the 2026 World Cup"

**Steps:**
1. Go to http://localhost:3000/magazine
2. Enter: `day 5 of the 2026 World Cup`
3. Click "Generate Magazine Cover"

**Expected Result:**
- Loading spinner appears
- After 10-30 seconds, a magazine cover appears with:
  - "FOOTBALL" title at the top with red/black styling
  - A background image (football-related)
  - A main headline in a dark box at the bottom center
  - 4 side headlines in white boxes
  - Date stamp (June 16, 2026)
  - Topic label at the bottom

### 2. Different Competition Types

**Test:** Try different competition formats

**Queries to try:**
- `matchday 2 of the World Cup`
- `Champions League matchday 4`
- `Premier League gameweek 10`

**Expected Result:**
- Each should parse correctly and show appropriate competition name
- Headlines should be relevant to the query

### 3. Example Query Clicks

**Test:** Click on example queries

**Steps:**
1. Go to http://localhost:3000/magazine
2. Click on any example query in the list
3. The query should populate the input field
4. Click "Generate Magazine Cover"

**Expected Result:**
- Input field populates with the example text
- Magazine generates successfully

### 4. World Cup Scores Page

**Test:** Original functionality still works

**Steps:**
1. Go to http://localhost:3000
2. Check that World Cup scores display
3. Click "Generate Magazine Cover" button

**Expected Result:**
- Scores display correctly
- Button redirects to /magazine page

### 5. Error Handling

**Test:** What happens with invalid input

**Try these:**
- Empty query (should show error)
- Random text like "xyz123" (should still work but may have generic headlines)
- Very long query (should still work)

**Expected Result:**
- App should not crash
- Should show appropriate error messages or fallback content

## Testing Without API Keys

If you haven't set up API keys yet, the app should still work with fallbacks:

**Without OpenRouter Key:**
- Should use fallback headlines from news article titles
- Headlines will be less polished but still functional

**Without Unsplash/Pexels Keys:**
- Should use a generic football stadium placeholder image
- Everything else should work normally

## Manual Testing Checklist

- [ ] Magazine page loads without errors
- [ ] Form accepts text input
- [ ] Generate button works
- [ ] Loading spinner appears during generation
- [ ] Magazine cover displays with proper styling
- [ ] All 5 headlines appear (1 main + 4 side)
- [ ] Background image loads
- [ ] Date and topic labels display correctly
- [ ] Example queries can be clicked
- [ ] Multiple generations work in sequence
- [ ] World Cup scores page still works
- [ ] Navigation between pages works

## Performance Testing

**Expected Generation Times:**
- With good internet: 10-20 seconds
- With slow internet: 20-40 seconds
- If over 60 seconds: check API keys and console for errors

## Common Issues

### Issue: "No response from AI"
**Solution:** Check OpenRouter API key in .env.local

### Issue: Placeholder images only
**Solution:** Add Unsplash API key (or this is expected behavior)

### Issue: "Failed to generate magazine cover"
**Solution:** 
1. Check browser console for errors
2. Check server terminal for errors
3. Verify API keys are correct
4. Ensure you have internet connection

### Issue: Headlines are just article titles
**Solution:** This means AI analysis failed - check OpenRouter key

## Advanced Testing

### Test Different Date Formats

Try these variations:
- `day 1 of the world cup`
- `matchday 3 World Cup`
- `World Cup day 7`

All should be parsed correctly.

### Test with Custom Dates

If you modify `lib/date-parser.ts` to support custom dates, test:
- Specific dates: `June 15 2026 World Cup`
- Date ranges: `World Cup opening week`

### Test Image Search Quality

Check if images match the main headline:
- If headline is about "Messi", image should be football-related
- Images should be appropriate for a magazine cover (portrait orientation preferred)

## Debugging Tips

1. **Check Browser Console:**
   - Open DevTools (F12)
   - Look for JavaScript errors
   - Check Network tab for failed API requests

2. **Check Server Logs:**
   - Terminal where `npm run dev` is running
   - Look for console.log statements showing:
     - Parsed query
     - Number of articles found
     - Generated headlines
     - Image URL

3. **Test Individual Components:**
   - News fetcher: Check if ESPN API is accessible
   - AI agent: Verify OpenRouter responds
   - Image fetcher: Confirm Unsplash returns images

## Automated Testing (Future)

This project currently relies on manual testing. Future improvements could include:
- Unit tests for date parser
- Integration tests for API routes
- E2E tests with Playwright
- Visual regression tests for magazine styling

## Reporting Issues

If you find bugs, please include:
1. What you were trying to do
2. What you expected to happen
3. What actually happened
4. Browser console errors
5. Server terminal errors
6. Your query input

## Success Criteria

The app is working correctly if:
✅ You can generate magazines for different queries  
✅ Headlines are relevant to the query  
✅ Images load (even if generic)  
✅ Styling looks like early 2000s magazines  
✅ Multiple generations work without restarting  
✅ No crashes or unhandled errors  
