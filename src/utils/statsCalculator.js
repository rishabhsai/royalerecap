export const calculateStats = (data) => {
    // Handle both API response format and direct battles array
    let battles = [];
    let playerInfo = null;

    if (data && data.battles) {
        // API response format
        battles = data.battles;
        playerInfo = data.player;
    } else if (Array.isArray(data)) {
        // Direct battles array (CSV or old format)
        battles = data;
    } else {
        return null;
    }

    if (!battles || battles.length === 0) return null;

    let wins = 0;
    let losses = 0;
    let draws = 0;
    let totalCrowns = 0;
    let currentStreak = 0;
    let maxStreak = 0;

    const cardStats = {}; // { id: { name, icon, played, wins } }
    const nemesisStats = {}; // { id: { name, icon, losses } }
    const recentResults = []; // ['W', 'L', 'D']

    // Extract player info (prioritize API data)
    let playerName = playerInfo?.name || battles[0]?.team?.[0]?.name || 'Player';
    let currentTrophies = playerInfo?.trophies || battles[0]?.team?.[0]?.startingTrophies || 0;
    let highestTrophies = playerInfo?.bestTrophies || 0;
    let arenaName = playerInfo?.arena?.name || battles[0]?.arena?.name || 'Unknown Arena';

    // If no API data, calculate highest from battles
    if (!playerInfo) {
        battles.forEach(battle => {
            const myTeam = battle.team?.[0];
            const trophies = myTeam?.startingTrophies || 0;
            if (trophies > highestTrophies) {
                highestTrophies = trophies;
            }

            if (myTeam?.trophyChange > 0) {
                const afterBattle = trophies + myTeam.trophyChange;
                if (afterBattle > highestTrophies) {
                    highestTrophies = afterBattle;
                }
            }
        });
    }

    battles.forEach(battle => {
        // Determine result
        const myTeam = battle.team?.[0];
        const opponentTeam = battle.opponent?.[0];

        if (!myTeam || !opponentTeam) return;

        const myCrowns = myTeam.crowns || 0;
        const opponentCrowns = opponentTeam.crowns || 0;

        let isWin = false;
        let isLoss = false;

        if (myCrowns > opponentCrowns) {
            wins++;
            isWin = true;
            currentStreak++;
            recentResults.push('W');
        } else if (opponentCrowns > myCrowns) {
            losses++;
            isLoss = true;
            currentStreak = 0;
            recentResults.push('L');
        } else {
            draws++;
            currentStreak = 0;
            recentResults.push('D');
        }

        if (currentStreak > maxStreak) maxStreak = currentStreak;
        totalCrowns += myCrowns;

        // Card Stats (My Deck)
        if (myTeam.cards && myTeam.cards.length > 0) {
            myTeam.cards.forEach(card => {
                if (!cardStats[card.id]) {
                    cardStats[card.id] = {
                        name: card.name,
                        icon: card.iconUrls?.medium,
                        played: 0,
                        wins: 0
                    };
                }
                cardStats[card.id].played++;
                if (isWin) cardStats[card.id].wins++;
            });
        }

        // Nemesis Stats (Opponent Deck)
        if (isLoss && opponentTeam.cards && opponentTeam.cards.length > 0) {
            opponentTeam.cards.forEach(card => {
                if (!nemesisStats[card.id]) {
                    nemesisStats[card.id] = {
                        name: card.name,
                        icon: card.iconUrls?.medium,
                        losses: 0
                    };
                }
                nemesisStats[card.id].losses++;
            });
        }
    });

    // Find Best Card (Most Wins)
    let bestCard = null;
    let maxCardWins = -1;
    Object.values(cardStats).forEach(card => {
        if (card.wins > maxCardWins) {
            maxCardWins = card.wins;
            bestCard = card;
        }
    });

    // Find Nemesis Card (Most Losses against)
    let nemesisCard = null;
    let maxNemesisLosses = -1;
    Object.values(nemesisStats).forEach(card => {
        if (card.losses > maxNemesisLosses) {
            maxNemesisLosses = card.losses;
            nemesisCard = card;
        }
    });

    const totalBattles = battles.length;
    const winRate = totalBattles > 0 ? Math.round((wins / totalBattles) * 100) : 0;
    const avgCrowns = totalBattles > 0 ? (totalCrowns / totalBattles).toFixed(1) : 0;

    // Lifetime Stats (from API player object)
    const lifetimeWins = playerInfo?.wins || wins;
    const lifetimeLosses = playerInfo?.losses || losses;
    const lifetimeBattles = playerInfo?.battleCount || totalBattles;
    const lifetimeWinRate = lifetimeBattles > 0 ? ((lifetimeWins / lifetimeBattles) * 100).toFixed(1) : 0;
    const threeCrownWins = playerInfo?.threeCrownWins || 0;

    // Time Spent Calculation (1.8 minutes per game)
    const timeSpentMinutes = Math.round(lifetimeBattles * 1.8);
    const timeSpentHours = (timeSpentMinutes / 60).toFixed(1);

    // Recent Performance (from battle log)
    let recentWins = 0;
    let recentLosses = 0;
    let recentDraws = 0;
    let netTrophies = 0;
    let recentCrownsFor = 0;
    let recentCrownsAgainst = 0;

    const outcomesGraph = battles.map(battle => {
        const myTeam = battle.team[0];
        const opponentTeam = battle.opponent[0];
        const result = myTeam.crowns > opponentTeam.crowns ? 'W' : (opponentTeam.crowns > myTeam.crowns ? 'L' : 'D');

        // Handle missing trophy change data (common in some API responses)
        let trophyChange = myTeam.trophyChange || 0;
        if (trophyChange === 0) {
            // Estimate based on result if missing
            if (result === 'W') trophyChange = 30;
            else if (result === 'L') trophyChange = -30;
        }

        if (result === 'W') recentWins++;
        else if (result === 'L') recentLosses++;
        else recentDraws++;

        netTrophies += trophyChange;
        recentCrownsFor += myTeam.crowns;
        recentCrownsAgainst += opponentTeam.crowns;

        return { result, trophyChange };
    }).reverse(); // Oldest to newest for graph

    const recentWinRate = battles.length > 0 ? ((recentWins / battles.length) * 100).toFixed(1) : 0;
    const avgCrownsFor = battles.length > 0 ? (recentCrownsFor / battles.length).toFixed(2) : 0;
    const avgCrownsAgainst = battles.length > 0 ? (recentCrownsAgainst / battles.length).toFixed(2) : 0;

    // Deck Analysis
    const deckUsage = {};
    battles.forEach(battle => {
        const deckId = battle.team[0].cards.map(c => c.id).sort().join(',');
        if (!deckUsage[deckId]) {
            deckUsage[deckId] = {
                count: 0,
                cards: battle.team[0].cards,
                wins: 0
            };
        }
        deckUsage[deckId].count++;
        if (battle.team[0].crowns > battle.opponent[0].crowns) {
            deckUsage[deckId].wins++;
        }
    });

    const topDeckId = Object.keys(deckUsage).sort((a, b) => deckUsage[b].count - deckUsage[a].count)[0];
    const topDeck = deckUsage[topDeckId] || null;

    // Card Levels (from player.cards)
    let highestLevelCards = [];
    let lowestLevelCards = [];

    if (playerInfo?.cards) {
        const sortedCards = [...playerInfo.cards].sort((a, b) => (b.level + (b.evolutionLevel || 0)) - (a.level + (a.evolutionLevel || 0)));
        highestLevelCards = sortedCards.slice(0, 5);
        lowestLevelCards = sortedCards.slice(-5).reverse();
    }

    return {
        playerName,
        playerTag: playerInfo?.tag || '',
        currentTrophies,
        highestTrophies,
        arenaName,

        // Lifetime
        totalBattles: lifetimeBattles,
        lifetimeWins,
        lifetimeLosses,
        lifetimeWinRate,
        threeCrownWins,
        starPoints: playerInfo?.starPoints || 0,
        expLevel: playerInfo?.expLevel || 0,

        // Calculated
        timeSpent: {
            minutes: timeSpentMinutes,
            hours: timeSpentHours
        },

        // Recent
        recentBattlesCount: battles.length,
        recentWins,
        recentLosses,
        recentWinRate,
        netTrophies,
        avgCrownsFor,
        avgCrownsAgainst,
        maxStreak,
        outcomesGraph, // For the graph

        // Cards & Decks
        bestCard,
        nemesisCard,
        topDeck,
        highestLevelCards,
        lowestLevelCards,

        // Legacy support
        wins, losses, draws, winRate, avgCrowns, recentResults
    };
};
