# Quick Start - Deploy to Apify

## Prerequisites
- Apify account (free tier works): https://apify.com/sign-up
- Apify CLI installed globally

## Step-by-Step Deployment

### 1. Install Apify CLI (one-time)
```bash
npm install -g apify-cli
```

### 2. Login to Apify
```bash
apify login
```
(This will open a browser to authenticate)

### 3. Navigate to scraper directory
```bash
cd apify-scraper
```

### 4. Install dependencies
```bash
npm install
```

### 5. Deploy to Apify
```bash
apify push
```

✅ Your actor is now live!

## Test It

### Via Apify Console
1. Go to https://console.apify.com/actors
2. Find "royaleapi-scraper"
3. Click "Start"
4. Input: `{"playerTag": "V29QPQJUG"}`
5. Run and view results

### Via API
```bash
# Get your API token from: https://console.apify.com/account/integrations

curl -X POST \
  'https://api.apify.com/v2/acts/YOUR_USERNAME~royaleapi-scraper/run-sync-get-dataset-items?token=YOUR_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{"playerTag": "V29QPQJUG"}'
```

## Expected Output
```json
[
  {
    "playerTag": "V29QPQJUG",
    "url": "https://royaleapi.com/player/V29QPQJUG",
    "timeSpentPlaying": "1d 21h 57m",
    "wins": "548",
    "losses": "371",
    "totalGames": "919",
    "threeCrownWins": "265",
    "scrapedAt": "2024-11-30T05:55:00.000Z"
  }
]
```

## Next: Integrate with Your App

Add to `.env.local`:
``env
APIFY_API_TOKEN=your_token_here
APIFY_ACTOR_ID=your_username~royaleapi-scraper
```

See `DEPLOYMENT.md` for full API integration code.
