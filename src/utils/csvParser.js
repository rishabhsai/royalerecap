import Papa from 'papaparse';

export const parseBattleCSV = (file) => {
    return new Promise((resolve, reject) => {
        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => {
                try {
                    const battles = results.data.map(row => transformRowToBattle(row)).filter(b => b !== null);
                    resolve(battles);
                } catch (error) {
                    reject(error);
                }
            },
            error: (error) => {
                reject(error);
            }
        });
    });
};

const transformRowToBattle = (row) => {
    // Skip if missing critical data
    if (!row || !row.type || !row['team_0_crowns']) {
        return null;
    }

    // Extract player cards (team_0 = player)
    const playerCards = [];
    for (let i = 0; i < 8; i++) {
        const cardName = row[`team_0_cards_${i}_name`];
        const cardId = row[`team_0_cards_${i}_id`];
        const cardIcon = row[`team_0_cards_${i}_iconUrls_medium`];

        if (cardName) {
            playerCards.push({
                name: cardName,
                id: cardId || `card_${i}`,
                iconUrls: { medium: cardIcon || '' }
            });
        }
    }

    // Extract opponent cards (opponent_0)
    const opponentCards = [];
    for (let i = 0; i < 8; i++) {
        const cardName = row[`opponent_0_cards_${i}_name`];
        const cardId = row[`opponent_0_cards_${i}_id`];
        const cardIcon = row[`opponent_0_cards_${i}_iconUrls_medium`];

        if (cardName) {
            opponentCards.push({
                name: cardName,
                id: cardId || `opp_card_${i}`,
                iconUrls: { medium: cardIcon || '' }
            });
        }
    }

    return {
        type: row.type || 'PvP',
        battleTime: row.battleTime || new Date().toISOString(),
        arena: {
            id: row.arena_id || '',
            name: row.arena_name || 'Unknown Arena'
        },
        gameMode: {
            name: row.gameMode_name || 'Ladder'
        },
        team: [{
            tag: row.team_0_tag || '',
            name: row.team_0_name || 'Player',
            startingTrophies: parseInt(row.team_0_startingTrophies) || 0,
            trophyChange: parseInt(row.team_0_trophyChange) || 0,
            crowns: parseInt(row.team_0_crowns) || 0,
            cards: playerCards
        }],
        opponent: [{
            tag: row.opponent_0_tag || '',
            name: row.opponent_0_name || 'Opponent',
            startingTrophies: parseInt(row.opponent_0_startingTrophies) || 0,
            trophyChange: parseInt(row.opponent_0_trophyChange) || 0,
            crowns: parseInt(row.opponent_0_crowns) || 0,
            cards: opponentCards
        }]
    };
};
