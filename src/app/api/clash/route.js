import { NextResponse } from 'next/server';

const API_BASE = 'https://api.clashroyale.com/v1';
const API_KEY = process.env.CLASH_ROYALE_API_KEY;

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const tag = searchParams.get('tag');

    if (!tag) {
        return NextResponse.json({ error: 'Player tag is required' }, { status: 400 });
    }

    if (!API_KEY) {
        return NextResponse.json(
            { error: 'API key not configured. Please add CLASH_ROYALE_API_KEY to .env.local' },
            { status: 500 }
        );
    }

    try {
        // Encode the tag for URL (remove # if present)
        const encodedTag = encodeURIComponent(tag.replace('#', ''));

        // Fetch player profile
        const playerResponse = await fetch(`${API_BASE}/players/%23${encodedTag}`, {
            headers: {
                'Authorization': `Bearer ${API_KEY}`,
                'Accept': 'application/json'
            }
        });

        if (!playerResponse.ok) {
            if (playerResponse.status === 404) {
                return NextResponse.json({ error: 'Player not found' }, { status: 404 });
            }
            if (playerResponse.status === 403) {
                return NextResponse.json({ error: 'Invalid API key or IP not whitelisted' }, { status: 403 });
            }
            throw new Error(`API returned ${playerResponse.status}`);
        }

        const playerData = await playerResponse.json();

        // Fetch battle log
        const battleResponse = await fetch(`${API_BASE}/players/%23${encodedTag}/battlelog`, {
            headers: {
                'Authorization': `Bearer ${API_KEY}`,
                'Accept': 'application/json'
            }
        });

        let battleLog = [];
        if (battleResponse.ok) {
            battleLog = await battleResponse.json();
        }

        // Combine and return data
        return NextResponse.json({
            player: playerData,
            battles: battleLog
        });

    } catch (error) {
        console.error('Clash Royale API Error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch player data', details: error.message },
            { status: 500 }
        );
    }
}
