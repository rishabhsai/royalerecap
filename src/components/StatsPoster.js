"use client";
import { useRef, useState, useEffect } from 'react';
import html2canvas from 'html2canvas';

export default function StatsPoster({ stats, playerTag, onReset }) {
    const posterRef = useRef(null);
    const [isDownloading, setIsDownloading] = useState(false);
    const [generatedDate, setGeneratedDate] = useState('');

    useEffect(() => {
        setGeneratedDate(new Date().toLocaleDateString());
    }, []);

    const getProxiedImageUrl = (url) => {
        if (!url) return '';
        return `/api/proxy-image?url=${encodeURIComponent(url)}`;
    };

    const handleDownload = async () => {
        if (!posterRef.current) return;
        setIsDownloading(true);

        try {
            // Wait for images to load
            const images = posterRef.current.getElementsByTagName('img');
            await Promise.all(Array.from(images).map(img => {
                if (img.complete) return Promise.resolve();
                return new Promise(resolve => {
                    img.onload = resolve;
                    img.onerror = resolve;
                });
            }));

            const canvas = await html2canvas(posterRef.current, {
                backgroundColor: '#0f0f13',
                scale: 2,
                useCORS: true,
                logging: false,
                allowTaint: true,
                foreignObjectRendering: false
            });

            canvas.toBlob((blob) => {
                if (!blob) {
                    throw new Error('Canvas is empty');
                }
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.download = `clash-wrapped-${playerTag}.png`;
                link.href = url;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                setTimeout(() => URL.revokeObjectURL(url), 100);
                setIsDownloading(false);
            }, 'image/png');
        } catch (err) {
            console.error('Download failed:', err);
            alert('Failed to download image. Please try again.');
            setIsDownloading(false);
        }
    };

    if (!stats) return null;

    return (
        <div className="flex flex-col items-center gap-8 animate-fade-in w-full max-w-[1000px] mx-auto pb-20">
            {/* Controls */}
            <div className="flex gap-4 w-full justify-between px-4">
                <button onClick={onReset} className="btn bg-white/5 hover:bg-white/10 text-sm">
                    ← Back
                </button>
                <button
                    onClick={handleDownload}
                    disabled={isDownloading}
                    className="btn btn-primary flex items-center gap-2"
                >
                    {isDownloading ? 'Generating...' : 'Download Poster'}
                </button>
            </div>

            {/* Poster Area - Fixed Aspect Ratio Container for consistent download */}
            <div
                className="w-full overflow-hidden shadow-2xl rounded-xl"
                style={{ maxWidth: '1000px' }}
            >
                <div
                    ref={posterRef}
                    className="w-full bg-[#0f0f13] p-8 md:p-12 relative text-white"
                    style={{
                        backgroundImage: 'radial-gradient(circle at top right, #1e1e2f 0%, #0f0f13 60%)',
                        minHeight: '1200px' // Ensure enough height for content
                    }}
                >
                    {/* Decorative Background Elements */}
                    <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
                    <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-yellow-500/5 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/2 pointer-events-none"></div>

                    {/* Header Section */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 relative z-10 border-b border-white/10 pb-8">
                        <div>
                            <h2 className="text-sm font-bold text-blue-400 tracking-wider mb-2 uppercase">Clash Royale Wrapped</h2>
                            <h1 className="text-6xl font-black text-white mb-4 tracking-tight">{stats.playerName}</h1>
                            <div className="flex flex-wrap gap-8 text-sm text-gray-300">
                                <div className="flex items-center gap-3">
                                    <span className="text-2xl">🏆</span>
                                    <div>
                                        <div className="font-bold text-white text-lg">{stats.currentTrophies.toLocaleString()}</div>
                                        <div className="text-xs text-gray-500 uppercase tracking-wide">Current</div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-2xl">👑</span>
                                    <div>
                                        <div className="font-bold text-white text-lg">{stats.highestTrophies.toLocaleString()}</div>
                                        <div className="text-xs text-gray-500 uppercase tracking-wide">Best</div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-2xl">🏟️</span>
                                    <div>
                                        <div className="font-bold text-white text-lg">{stats.arenaName}</div>
                                        <div className="text-xs text-gray-500 uppercase tracking-wide">Arena</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="text-right mt-8 md:mt-0">
                            <div className="text-xs text-gray-400 mb-1 uppercase tracking-wider">Time Spent Playing</div>
                            <div className="text-5xl font-black text-yellow-400 leading-none">
                                {stats.timeSpent.hours}<span className="text-xl text-gray-500 font-normal ml-1">hrs</span>
                            </div>
                            <div className="text-xs text-gray-500 mt-2">
                                {stats.totalBattles.toLocaleString()} total battles
                            </div>
                        </div>
                    </div>

                    {/* Main Content Grid */}
                    <div className="grid grid-cols-12 gap-8 relative z-10">

                        {/* Left Column: Stats & Win/Loss Grid (4 cols) */}
                        <div className="col-span-12 md:col-span-4 space-y-8">

                            {/* Lifetime Stats Card */}
                            <div className="bg-white/5 backdrop-blur-sm p-6 rounded-2xl border border-white/10">
                                <h3 className="text-sm font-bold text-gray-400 mb-6 uppercase tracking-wider flex items-center gap-2">
                                    <span className="text-lg">📊</span> Lifetime Stats
                                </h3>
                                <div className="space-y-5">
                                    <StatRow label="Win Rate" value={`${stats.lifetimeWinRate}%`} highlight />
                                    <StatRow label="Wins" value={stats.lifetimeWins.toLocaleString()} />
                                    <StatRow label="Losses" value={stats.lifetimeLosses.toLocaleString()} />
                                    <StatRow label="3-Crown Wins" value={stats.threeCrownWins.toLocaleString()} />
                                </div>
                            </div>

                            {/* Win/Loss Grid */}
                            <div className="bg-white/5 backdrop-blur-sm p-6 rounded-2xl border border-white/10">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                                        <span className="text-lg">📅</span> Last {stats.recentBattlesCount} Games
                                    </h3>
                                    <div className="text-xs font-mono">
                                        <span className="text-green-400 font-bold">{stats.recentWins}W</span> - <span className="text-red-400 font-bold">{stats.recentLosses}L</span>
                                    </div>
                                </div>
                                <div className="grid grid-cols-5 gap-2">
                                    {stats.recentResults.map((result, i) => (
                                        <div
                                            key={i}
                                            className={`aspect-square rounded-md flex items-center justify-center text-xs font-bold border ${result === 'W' ? 'bg-green-500/20 border-green-500/40 text-green-400' :
                                                result === 'L' ? 'bg-red-500/20 border-red-500/40 text-red-400' :
                                                    'bg-gray-500/20 border-gray-500/40 text-gray-400'
                                                }`}
                                        >
                                            {result}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Best Card */}
                            {stats.bestCard && (
                                <div className="bg-gradient-to-br from-yellow-900/20 to-black/40 p-6 rounded-2xl border border-yellow-500/20 relative overflow-hidden">
                                    <div className="relative z-10">
                                        <h3 className="text-sm font-bold text-yellow-500 mb-4 uppercase tracking-wider">MVP Card</h3>
                                        <div className="flex items-center gap-4">
                                            <div className="w-16 h-20 relative">
                                                <img
                                                    src={getProxiedImageUrl(stats.bestCard.icon)}
                                                    alt={stats.bestCard.name}
                                                    className="w-full h-full object-contain drop-shadow-lg"
                                                    crossOrigin="anonymous"
                                                />
                                            </div>
                                            <div>
                                                <div className="text-xl font-bold text-white">{stats.bestCard.name}</div>
                                                <div className="text-sm text-gray-400">{stats.bestCard.wins} Wins</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Right Column: Graph & Deck (8 cols) */}
                        <div className="col-span-12 md:col-span-8 space-y-8">

                            {/* Battle Graph */}
                            <div className="bg-white/5 backdrop-blur-sm p-8 rounded-2xl border border-white/10">
                                <h3 className="text-sm font-bold text-gray-400 mb-8 uppercase tracking-wider flex items-center gap-2">
                                    <span className="text-lg">📈</span> Trophy Progress (Last {stats.recentBattlesCount})
                                </h3>

                                <div className="h-48 flex items-end gap-2 w-full px-2">
                                    {stats.outcomesGraph.map((battle, i) => {
                                        const heightPercent = Math.min(100, Math.max(15, Math.abs(battle.trophyChange) * 2));
                                        return (
                                            <div key={i} className="flex-1 flex flex-col items-center gap-2 group relative h-full justify-end">
                                                <div
                                                    className={`w-full rounded-t-sm transition-all duration-300 relative ${battle.result === 'W' ? 'bg-green-500' :
                                                        battle.result === 'L' ? 'bg-red-500' : 'bg-gray-500'
                                                        }`}
                                                    style={{
                                                        height: `${heightPercent}%`,
                                                        opacity: 0.8
                                                    }}
                                                >
                                                    {/* Value label on top of bar */}
                                                    <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] text-gray-400 font-mono opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                                                        {battle.trophyChange > 0 ? '+' : ''}{battle.trophyChange}
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                                <div className="flex justify-between text-xs text-gray-500 mt-4 font-mono px-2">
                                    <span>Oldest Battle</span>
                                    <span>Newest Battle</span>
                                </div>
                            </div>

                            {/* Top Deck Analysis */}
                            {stats.topDeck && (
                                <div className="bg-white/5 backdrop-blur-sm p-8 rounded-2xl border border-white/10">
                                    <div className="flex justify-between items-start mb-8">
                                        <div>
                                            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                                                <span className="text-lg">🃏</span> Most Played Deck
                                            </h3>
                                            <p className="text-xs text-gray-500 mt-2">
                                                {Math.round((stats.topDeck.count / stats.recentBattlesCount) * 100)}% Usage Rate
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-xs text-gray-400 uppercase tracking-wider">Win Rate</div>
                                            <div className="text-2xl font-bold text-green-400">
                                                {Math.round((stats.topDeck.wins / stats.topDeck.count) * 100)}%
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-4 md:grid-cols-8 gap-4">
                                        {stats.topDeck.cards.map((card) => (
                                            <div key={card.id} className="relative aspect-[3/4] group">
                                                <img
                                                    src={getProxiedImageUrl(card.iconUrls?.medium)}
                                                    alt={card.name}
                                                    className="w-full h-full object-contain drop-shadow-2xl transition-transform group-hover:scale-110"
                                                    crossOrigin="anonymous"
                                                />
                                                <div className="absolute -bottom-2 -right-2 bg-black/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-full border border-white/20">
                                                    {card.level + (card.evolutionLevel || 0)}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Card Levels */}
                            <div className="grid grid-cols-2 gap-6">
                                <div className="bg-white/5 backdrop-blur-sm p-6 rounded-2xl border border-white/10">
                                    <h4 className="text-xs font-bold text-gray-500 mb-4 uppercase tracking-wider">Highest Level</h4>
                                    <div className="space-y-3">
                                        {stats.highestLevelCards.slice(0, 3).map(card => (
                                            <div key={card.id} className="flex items-center justify-between text-sm">
                                                <span className="text-white font-medium">{card.name}</span>
                                                <span className="text-yellow-400 font-mono font-bold">Lvl {card.level + (card.evolutionLevel || 0)}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="bg-white/5 backdrop-blur-sm p-6 rounded-2xl border border-white/10">
                                    <h4 className="text-xs font-bold text-gray-500 mb-4 uppercase tracking-wider">Lowest Level</h4>
                                    <div className="space-y-3">
                                        {stats.lowestLevelCards.slice(0, 3).map(card => (
                                            <div key={card.id} className="flex items-center justify-between text-sm">
                                                <span className="text-gray-400">{card.name}</span>
                                                <span className="text-gray-600 font-mono">Lvl {card.level + (card.evolutionLevel || 0)}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>

                    {/* Footer */}
                    <div className="mt-16 pt-8 border-t border-white/5 flex justify-between items-center text-xs text-gray-600 font-mono uppercase tracking-widest">
                        <p>Generated by Clash Wrapped</p>
                        <p>{generatedDate}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatRow({ label, value, highlight, color }) {
    return (
        <div className="flex justify-between items-center group">
            <span className="text-gray-400 text-sm font-medium group-hover:text-gray-300 transition-colors">{label}</span>
            <span className={`font-bold font-mono ${highlight ? 'text-xl text-white' : 'text-base'} ${color || 'text-gray-200'}`}>
                {value}
            </span>
        </div>
    );
}
