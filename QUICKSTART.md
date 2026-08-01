# Quick Start Guide

Get your Football Magazine Generator running in 5 minutes!

## Step 1: Get OpenRouter API Key (Required)

1. Visit https://openrouter.ai/
2. Sign in (Google/GitHub/Email)
3. Go to https://openrouter.ai/keys
4. Click "Create Key"
5. Copy your key (starts with `sk-or-v1-...`)

**Cost:** FREE (using free models)

## Step 2: Setup Project

```bash
# Install dependencies
npm install

# Create environment file
cp .env.example .env.local

# Add your OpenRouter key to .env.local
# Edit .env.local and paste your key:
# OPENROUTER_API_KEY=sk-or-v1-your-key-here
```

## Step 3: Run the App

```bash
npm run dev
```

Open http://localhost:3000/magazine

## Step 4: Generate Your First Magazine!

Try these examples:
- `day 5 of the 2026 World Cup`
- `matchday 2 of the World Cup`
- `Champions League matchday 4`

Click "Generate Magazine Cover" and wait 10-20 seconds.

## That's It! 🎉

Your magazine cover will appear with:
- A dramatic main headline
- 4 supporting headlines
- A relevant background image
- Early 2000s styling

## Optional: Better Images

For higher quality images, get a free Unsplash key:

1. Visit https://unsplash.com/developers
2. Create a new app (choose "Demo")
3. Copy your Access Key
4. Add to `.env.local`:
   ```
   UNSPLASH_ACCESS_KEY=your-key-here
   ```

**Limit:** 50 requests/hour (plenty for testing)

## Troubleshooting

**"No response from AI"**
→ Check your OpenRouter key in .env.local

**Placeholder images only**
→ This is normal without Unsplash key

**Takes too long (>60 seconds)**
→ Check your internet connection

## Next Steps

- Read [SETUP.md](SETUP.md) for detailed setup
- Read [TESTING.md](TESTING.md) for testing guide
- Read [ARCHITECTURE.md](ARCHITECTURE.md) to understand how it works

## Features

✅ AI-powered headline generation  
✅ Automatic image sourcing  
✅ Early 2000s magazine styling  
✅ Multiple competition support  
✅ Natural language queries  
✅ Free to use (with free APIs)  

## Support

Having issues? Check:
1. Browser console (F12) for errors
2. Server terminal for error logs
3. Documentation files in this repo

## API Keys Summary

| Service | Required? | Cost | Limit | Link |
|---------|-----------|------|-------|------|
| OpenRouter | ✅ Yes | FREE | Generous | https://openrouter.ai |
| Unsplash | Optional | FREE | 50/hour | https://unsplash.com/developers |
| Pexels | Optional | FREE | 200/hour | https://pexels.com/api |

---

**Enjoy creating amazing football magazine covers! ⚽📰**
