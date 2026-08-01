# Setup Guide

This guide will help you get all the necessary API keys to run the Football Magazine Generator.

## Required: OpenRouter API Key

OpenRouter provides access to various AI models, including free ones. This is **required** for the app to analyze news and generate headlines.

### Steps:

1. Go to [openrouter.ai](https://openrouter.ai/)
2. Click "Sign In" (you can use Google, GitHub, or email)
3. Once logged in, go to [Keys](https://openrouter.ai/keys)
4. Click "Create Key"
5. Copy your API key (starts with `sk-or-v1-...`)
6. Add it to your `.env.local` file:
   ```
   OPENROUTER_API_KEY=sk-or-v1-your-key-here
   ```

### Free Models Available:

The app uses `google/gemini-2.0-flash-001:free` which is completely free on OpenRouter. You can also use:
- `meta-llama/llama-3.2-3b-instruct:free`
- `microsoft/phi-3-mini-128k-instruct:free`
- `google/gemma-2-9b-it:free`

### Pricing:

OpenRouter has a free tier with generous limits. The free models are completely free to use. If you exceed the free tier limits, they offer pay-as-you-go pricing starting at $5 minimum credit.

## Optional: Unsplash API Key

Unsplash provides high-quality images for the magazine covers. This is **optional** - the app will use fallback images if not provided.

### Steps:

1. Go to [unsplash.com/developers](https://unsplash.com/developers)
2. Click "Register as a developer"
3. Create a new application (select "Demo" if prompted)
4. Fill in the application details:
   - Application name: "Football Magazine Generator"
   - Description: "Generates magazine covers for football events"
5. Accept their API Guidelines
6. Once created, copy your "Access Key"
7. Add it to your `.env.local` file:
   ```
   UNSPLASH_ACCESS_KEY=your-access-key-here
   ```

### Limits:

- **Demo**: 50 requests per hour (good for testing)
- **Production**: Apply for production (unlimited with attribution)

## Optional: Pexels API Key

Pexels is a backup image source. This is **optional** and only used as a fallback if Unsplash fails.

### Steps:

1. Go to [pexels.com/api](https://www.pexels.com/api/)
2. Click "Get Started"
3. Sign up for a free account
4. Once logged in, go to "Your API Key"
5. Copy your API key
6. Add it to your `.env.local` file:
   ```
   PEXELS_API_KEY=your-pexels-api-key-here
   ```

### Limits:

- **Free**: 200 requests per hour, 20,000 requests per month

## Final .env.local File

Your `.env.local` should look like this:

```env
# Required
OPENROUTER_API_KEY=sk-or-v1-your-key-here

# Optional
UNSPLASH_ACCESS_KEY=your-unsplash-key-here
PEXELS_API_KEY=your-pexels-key-here

# App URL (default is fine for local development)
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Testing Your Setup

1. Start the dev server:
   ```bash
   npm run dev
   ```

2. Go to http://localhost:3000/magazine

3. Try an example query like "day 5 of the 2026 World Cup"

4. If it works, you should see:
   - Loading spinner
   - A generated magazine cover with headlines
   - A background image

## Troubleshooting

### "No response from AI" error
- Make sure your OpenRouter API key is correct
- Check that you have credits remaining on OpenRouter
- Try a different free model in `lib/agent.ts`

### No images or placeholder images
- This is normal if you haven't set up Unsplash/Pexels
- The app will use generic fallback images
- To fix: Add your Unsplash API key

### "Failed to generate magazine cover" error
- Check the browser console and server logs for details
- Ensure your API keys are in `.env.local` (not `.env.example`)
- Restart the dev server after adding API keys

## Using with Cursor Cloud Agents

If you're using Cursor Cloud Agents:

1. Go to [cursor.com/cloud](https://cursor.com)
2. Navigate to your project
3. Go to Cloud Agents > Secrets
4. Add secrets:
   - Name: `OPENROUTER_API_KEY`, Value: your key
   - Name: `UNSPLASH_ACCESS_KEY`, Value: your key (optional)
5. Secrets are automatically injected as environment variables

## Cost Estimate

For typical usage (generating 10-20 covers per day):

- **OpenRouter** (free model): $0/month
- **Unsplash** (demo): $0/month
- **Pexels** (free): $0/month

**Total: $0/month** ✨

Even with paid models or production Unsplash, costs are typically under $5/month for moderate usage.
