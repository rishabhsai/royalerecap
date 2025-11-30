import { Actor, log } from 'apify';
import { PlaywrightCrawler } from 'crawlee';

await Actor.init();

const input = await Actor.getInput();
const { playerTag } = input;

if (!playerTag) {
    throw new Error('playerTag is required');
}

// Remove # if present
const cleanTag = playerTag.replace('#', '');
const url = `https://royaleapi.com/player/${cleanTag}`;

const crawler = new PlaywrightCrawler({
    maxRequestRetries: 2,
    navigationTimeoutSecs: 90,
    requestHandlerTimeoutSecs: 120,
    browserPoolOptions: {
        useFingerprints: true,
    },
    launchContext: {
        launchOptions: {
            headless: true,
            args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'],
            timeout: 90000,
        },
        browserContextOptions: {
            viewport: { width: 1280, height: 720 },
            userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        },
    },
    async requestHandler({ page, request }) {
        log.info(`Scraping: ${request.url}`);

        // Navigate with a more forgiving wait condition
        const response = await page.goto(request.url, { waitUntil: 'domcontentloaded', timeout: 90000 });
        log.info(`Loaded ${page.url()} with status ${response?.status()}`);

        // Small settle wait to let dynamic content render
        await page.waitForTimeout(1500);

        // Handle potential cookie/consent banners if present
        const consent = page.locator('button:has-text("Accept"), button:has-text("I agree"), button:has-text("OK")');
        if (await consent.first().isVisible().catch(() => false)) {
            await consent.first().click({ timeout: 2000 }).catch(() => {});
        }

        // Wait for main content; give it more time than before
        await page.waitForSelector('.player__container', { timeout: 90000, state: 'attached' });
        log.info('Player container detected');

        // Scrape minimum time spent playing
        const timeSpentData = await page.evaluate(() => {
            const timeElements = document.querySelectorAll('.stat__value');
            let totalTime = null;

            // Look for "Minimum time spent playing" section
            const labels = Array.from(document.querySelectorAll('.stat__category_label'));
            const timeLabel = labels.find(el => el.textContent.includes('Minimum time spent playing'));

            if (timeLabel) {
                const container = timeLabel.closest('.stats__container');
                if (container) {
                    const totalElement = container.querySelector('.stat__value');
                    if (totalElement) {
                        totalTime = totalElement.textContent.trim();
                    }
                }
            }

            return { totalTime };
        });

        // Scrape wins, losses, total games
        const battleStats = await page.evaluate(() => {
            const stats = {};

            // Look for stats in the profile
            const statRows = document.querySelectorAll('.player__stat');
            statRows.forEach(row => {
                const label = row.querySelector('.player__stat__title')?.textContent.trim().toLowerCase();
                const value = row.querySelector('.player__stat__value')?.textContent.trim();

                if (label && value) {
                    if (label.includes('wins')) stats.wins = value;
                    if (label.includes('losses')) stats.losses = value;
                    if (label.includes('battles') || label.includes('games')) stats.totalGames = value;
                    if (label.includes('three crown')) stats.threeCrownWins = value;
                }
            });

            return stats;
        });

        // Scrape three-crown wins more specifically
        const threeCrownWins = await page.evaluate(() => {
            // Look in various possible locations
            const allText = document.body.innerText;
            const match = allText.match(/Three Crown Wins.*?(\d+)/i);
            if (match) return match[1];

            // Alternative: look in stats table
            const rows = document.querySelectorAll('tr');
            for (const row of rows) {
                if (row.innerText.includes('Three Crown')) {
                    const cells = row.querySelectorAll('td');
                    if (cells.length > 1) {
                        return cells[1].innerText.trim();
                    }
                }
            }

            return null;
        });

        const result = {
            playerTag: cleanTag,
            url: request.url,
            timeSpentPlaying: timeSpentData.totalTime,
            wins: battleStats.wins || null,
            losses: battleStats.losses || null,
            totalGames: battleStats.totalGames || null,
            threeCrownWins: threeCrownWins || battleStats.threeCrownWins || null,
            scrapedAt: new Date().toISOString()
        };

        console.log('Scraped data:', result);

        await Actor.pushData(result);
    },
});

await crawler.run([url]);

await Actor.exit();
