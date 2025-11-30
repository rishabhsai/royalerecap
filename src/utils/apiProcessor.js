export const processAPIData = (apiResponse) => {
    const { player, battles } = apiResponse;

    // Transform battles into the format our stats calculator expects
    const formattedBattles = battles.map(battle => ({
        type: battle.type,
        battleTime: battle.battleTime,
        arena: battle.arena,
        gameMode: battle.gameMode,
        team: battle.team,
        opponent: battle.opponent
    }));

    return {
        player: {
            tag: player.tag,
            name: player.name,
            trophies: player.trophies,
            bestTrophies: player.bestTrophies,
            wins: player.wins,
            losses: player.losses,
            battleCount: player.battleCount,
            threeCrownWins: player.threeCrownWins,
            challengeCardsWon: player.challengeCardsWon,
            challengeMaxWins: player.challengeMaxWins,
            tournamentCardsWon: player.tournamentCardsWon,
            tournamentBattleCount: player.tournamentBattleCount,
            role: player.role,
            donations: player.donations,
            donationsReceived: player.donationsReceived,
            totalDonations: player.totalDonations,
            warDayWins: player.warDayWins,
            clanCardsCollected: player.clanCardsCollected,
            clan: player.clan,
            arena: player.arena,
            leagueStatistics: player.leagueStatistics,
            badges: player.badges,
            achievements: player.achievements,
            cards: player.cards,
            currentDeck: player.currentDeck,
            currentFavouriteCard: player.currentFavouriteCard,
            expLevel: player.expLevel,
            expPoints: player.expPoints,
            starPoints: player.starPoints
        },
        battles: formattedBattles
    };
};
