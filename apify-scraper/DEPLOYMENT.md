# RoyaleAPI Scraper - Apify Actor

## Deployment Instructions

### 1. Install Apify CLI
```bash
npm install -g apify-cli
```

### 2. Login to Apify
```bash
apify login
```

### 3. Navigate to the scraper directory
```bash
cd apify-scraper
```

### 4. Initialize (if needed)
```bash
npm install
```

### 5. Deploy to Apify
```bash
apify push
```

This will create an actor on your Apify account.

## Usage

### Option 1: Via Apify Console
1. Go to https://console.apify.com/actors
2. Find "royaleapi-scraper"
3. Click "Start"
4. Enter player tag (e.g., `V29QPQJUG`)
5. View results

### Option 2: Via API

**Start a run:**
```bash
curl -X POST \
  https://api.apify.com/v2/acts/YOUR_USERNAME~royaleapi-scraper/runs \
  -H 'Content-Type: application/json' \
  -d '{
    "playerTag": "V29QPQJUG"
  }' \
  -u YOUR_API_TOKEN:
```

**Get run results:**
```bash
curl https://api.apify.com/v2/acts/YOUR_USERNAME~royaleapi-scraper/runs/last/dataset/items \
  -u YOUR_API_TOKEN:
```

### Option 3: Via JavaScript/Next.js

```javascript
async function scrapeRoyaleAPI(playerTag) {
  const response = await fetch(
    'https://api.apify.com/v2/acts/YOUR_USERNAME~royaleapi-scraper/runs',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer YOUR_API_TOKEN`
      },
      body: JSON.stringify({ playerTag })
    }
  );
  
  const run = await response.json();
  const runId = run.data.id;
  
  // Wait for completion (poll or use webhooks)
  await new Promise(resolve => setTimeout(resolve, 10000));
  
  // Get results
  const results = await fetch(
    `https://api.apify.com/v2/actor-runs/${runId}/dataset/items`,
    {
      headers: { 'Authorization': `Bearer YOUR_API_TOKEN` }
    }
  );
  
  return await results.json();
}
```

## Response Format

```json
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
```

## Integration with Your App

Add this to your Next.js API route:

```javascript
// src/app/api/royaleapi/route.js
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const tag = searchParams.get('tag');
  
  const APIFY_TOKEN = process.env.APIFY_API_TOKEN;
  const APIFY_ACTOR = process.env.APIFY_ACTOR_ID; // e.g., "username~royaleapi-scraper"
  
  // Start scraper
  const runResponse = await fetch(
    `https://api.apify.com/v2/acts/${APIFY_ACTOR}/runs`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${APIFY_TOKEN}`
      },
      body: JSON.stringify({ playerTag: tag })
    }
  );
  
  const { data: run } = await runResponse.json();
  
  // Wait and get results
  // ... implementation
}
```

## Notes

- Free tier: 5 actor runs/month
- Paid plans start at $49/month for more runs
- Each run takes ~10-30 seconds
- Consider caching results to avoid duplicate runs
