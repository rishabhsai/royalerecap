"use client";
import { useState } from 'react';
import { parseBattleCSV } from '@/utils/csvParser';

export default function InputSection({ onDataLoaded, setLoading }) {
    const [tag, setTag] = useState('');
    const [error, setError] = useState('');
    const [showHelp, setShowHelp] = useState(false);

    const handleTagSubmit = async (e) => {
        e.preventDefault();
        if (!tag) return;

        setLoading(true);
        setError('');

        try {
            const cleanTag = tag.replace('#', '').toUpperCase();
            const res = await fetch(`/api/clash?tag=${cleanTag}`);
            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Failed to fetch data');
            }

            onDataLoaded(data, cleanTag);
        } catch (err) {
            setError(err.message);
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen w-full relative overflow-hidden">
            {/* CSS Clouds Background */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div className="absolute top-10 left-10 w-32 h-16 md:w-40 md:h-20 bg-white rounded-full opacity-70 blur-sm"></div>
                <div className="absolute top-20 right-20 w-40 h-20 md:w-48 md:h-24 bg-white rounded-full opacity-60 blur-sm"></div>
                <div className="absolute bottom-32 left-1/4 w-36 h-18 md:w-44 md:h-22 bg-white rounded-full opacity-50 blur-sm"></div>
                <div className="absolute bottom-20 right-1/3 w-28 h-14 md:w-36 md:h-18 bg-white rounded-full opacity-65 blur-sm"></div>
                <div className="absolute top-1/3 right-10 w-32 h-16 md:w-40 md:h-20 bg-white rounded-full opacity-55 blur-sm"></div>
            </div>

            {/* Clash Royale Themed Floating Elements - Responsive */}
            <div className="absolute top-8 left-4 md:top-10 md:left-10 text-4xl md:text-6xl animate-float" style={{ animationDelay: '0s' }}>👑</div>
            <div className="absolute top-16 right-4 md:top-20 md:right-20 text-3xl md:text-5xl animate-float" style={{ animationDelay: '0.5s' }}>💎</div>
            <div className="absolute bottom-16 left-4 md:bottom-20 md:left-20 text-3xl md:text-5xl animate-float" style={{ animationDelay: '1s' }}>🏆</div>
            <div className="absolute bottom-8 right-4 md:bottom-10 md:right-10 text-4xl md:text-6xl animate-float" style={{ animationDelay: '1.5s' }}>⚔️</div>
            <div className="hidden md:block absolute top-1/3 left-1/4 text-4xl animate-float" style={{ animationDelay: '0.75s' }}>⭐</div>
            <div className="hidden md:block absolute top-2/3 right-1/4 text-4xl animate-float" style={{ animationDelay: '1.25s' }}>✨</div>

            {/* Main Card Container - Clash Royale Style */}
            <div className="relative z-10 max-w-lg w-full mx-4 px-2 sm:px-4 animate-fade-in">
                {/* Card Background with Glass Effect */}
                <div className="relative" style={{
                    background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.25) 0%, rgba(255, 255, 255, 0.15) 100%)',
                    backdropFilter: 'blur(20px)',
                    WebkitBackdropFilter: 'blur(20px)',
                    border: '4px solid rgba(255, 255, 255, 0.4)',
                    borderRadius: '24px',
                    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.5)',
                    padding: 'clamp(2rem, 5vw, 3rem) clamp(1.5rem, 4vw, 2.5rem)'
                }}>
                    {/* Crown Icon at Top */}
                    <div className="absolute left-1/2 -translate-x-1/2" style={{
                        top: 'clamp(-48px, -3vw, -48px)',
                        background: 'linear-gradient(180deg, #FFD700 0%, #FFA500 100%)',
                        width: 'clamp(64px, 15vw, 80px)',
                        height: 'clamp(64px, 15vw, 80px)',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 'clamp(2.5rem, 8vw, 3rem)',
                        border: '4px solid rgba(255, 255, 255, 0.6)',
                        boxShadow: '0 8px 20px rgba(0, 0, 0, 0.3)',
                    }}>
                        👑
                    </div>

                    {/* Title */}
                    <div className="text-center mb-6 md:mb-8" style={{ marginTop: 'clamp(1.5rem, 4vw, 2rem)' }}>
                        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white mb-2 md:mb-3" style={{
                            fontFamily: 'var(--font-main)',
                            textShadow: '4px 4px 0px rgba(0, 0, 0, 0.4), 0 0 20px rgba(255, 215, 0, 0.5)',
                            letterSpacing: '0.02em',
                            lineHeight: '1.1'
                        }}>
                            Clash Royale
                        </h1>
                        <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white mb-3 md:mb-4" style={{
                            fontFamily: 'var(--font-main)',
                            textShadow: '4px 4px 0px rgba(0, 0, 0, 0.4), 0 0 20px rgba(255, 215, 0, 0.5)',
                            background: 'linear-gradient(180deg, #FFD700 0%, #FFA500 100%)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            backgroundClip: 'text',
                        }}>
                            Wrapped
                        </h2>
                        <p className="text-white text-sm md:text-base font-semibold px-2" style={{
                            textShadow: '2px 2px 4px rgba(0, 0, 0, 0.5)'
                        }}>
                            Enter your Player Tag to see your stats.
                        </p>
                    </div>

                    {/* Input Form */}
                    <form onSubmit={handleTagSubmit} className="space-y-3 md:space-y-4">
                        <div className="relative">
                            <input
                                type="text"
                                value={tag}
                                onChange={(e) => setTag(e.target.value)}
                                placeholder="Enter Player Tag..."
                                className="w-full px-4 py-3 md:py-4 pr-12 rounded-xl text-white placeholder-gray-400 font-bold text-base md:text-lg"
                                style={{
                                    background: 'rgba(0, 0, 0, 0.3)',
                                    border: '3px solid rgba(255, 255, 255, 0.3)',
                                    boxShadow: 'inset 0 2px 8px rgba(0, 0, 0, 0.4), 0 4px 0 rgba(0, 0, 0, 0.2)',
                                    outline: 'none',
                                    transition: 'all 0.2s ease'
                                }}
                                onFocus={(e) => {
                                    e.target.style.borderColor = 'rgba(255, 215, 0, 0.6)';
                                    e.target.style.boxShadow = 'inset 0 2px 8px rgba(0, 0, 0, 0.4), 0 4px 0 rgba(0, 0, 0, 0.2), 0 0 0 3px rgba(255, 215, 0, 0.3)';
                                }}
                                onBlur={(e) => {
                                    e.target.style.borderColor = 'rgba(255, 255, 255, 0.3)';
                                    e.target.style.boxShadow = 'inset 0 2px 8px rgba(0, 0, 0, 0.4), 0 4px 0 rgba(0, 0, 0, 0.2)';
                                }}
                            />
                            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xl md:text-2xl">🔍</span>
                        </div>

                        <button
                            type="submit"
                            className="w-full py-3 md:py-4 px-4 md:px-6 rounded-xl font-black text-lg sm:text-xl md:text-2xl flex items-center justify-center gap-2 md:gap-3 transition-all duration-200"
                            style={{
                                background: 'linear-gradient(180deg, #FFD700 0%, #FFA500 100%)',
                                border: '4px solid #CC8400',
                                boxShadow: '0 6px 0 #995C00, 0 8px 25px rgba(0, 0, 0, 0.4)',
                                textShadow: '3px 3px 0px rgba(150, 90, 0, 0.6)',
                                color: '#4a2c00',
                                fontFamily: 'var(--font-main)',
                                position: 'relative',
                                top: '0'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.top = '2px';
                                e.currentTarget.style.boxShadow = '0 4px 0 #995C00, 0 6px 20px rgba(0, 0, 0, 0.4)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.top = '0';
                                e.currentTarget.style.boxShadow = '0 6px 0 #995C00, 0 8px 25px rgba(0, 0, 0, 0.4)';
                            }}
                            onMouseDown={(e) => {
                                e.currentTarget.style.top = '6px';
                                e.currentTarget.style.boxShadow = '0 0px 0 #995C00, 0 2px 15px rgba(0, 0, 0, 0.4)';
                            }}
                            onMouseUp={(e) => {
                                e.currentTarget.style.top = '2px';
                                e.currentTarget.style.boxShadow = '0 4px 0 #995C00, 0 6px 20px rgba(0, 0, 0, 0.4)';
                            }}
                        >
                            <span className="text-2xl md:text-3xl">📅</span>
                            <span className="whitespace-nowrap">Get Yearly Recap</span>
                        </button>
                    </form>

                    {/* Help Section Toggle */}
                    <div className="mt-4 text-center">
                        <button
                            type="button"
                            onClick={() => setShowHelp(!showHelp)}
                            className="text-white text-sm font-semibold hover:text-yellow-300 transition-colors flex items-center justify-center gap-2 mx-auto"
                            style={{
                                textShadow: '1px 1px 2px rgba(0, 0, 0, 0.5)',
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                padding: '0.5rem'
                            }}
                        >
                            <span style={{ fontSize: '1.2rem' }}>❓</span>
                            <span>{showHelp ? 'Hide' : 'How to find your player tag?'}</span>
                        </button>
                    </div>

                    {/* Expandable Help Content */}
                    {showHelp && (
                        <div
                            className="mt-4 p-4 rounded-xl animate-fade-in"
                            style={{
                                background: 'rgba(0, 0, 0, 0.4)',
                                border: '2px solid rgba(255, 255, 255, 0.3)',
                                backdropFilter: 'blur(10px)'
                            }}
                        >
                            <h3 className="text-white font-black text-lg mb-3 text-center" style={{
                                fontFamily: 'var(--font-main)',
                                textShadow: '2px 2px 4px rgba(0, 0, 0, 0.5)'
                            }}>
                                How to Find Your Player Tag
                            </h3>
                            <img
                                src="/how-to-find-tag.png"
                                alt="How to find your player tag - Step 1: Select player name, Step 2: Select player tag, Step 3: Copy Tag"
                                className="w-full rounded-lg"
                                style={{
                                    maxWidth: '100%',
                                    height: 'auto',
                                    border: '2px solid rgba(255, 255, 255, 0.2)'
                                }}
                            />
                            <p className="text-white text-xs mt-3 text-center" style={{
                                textShadow: '1px 1px 2px rgba(0, 0, 0, 0.5)'
                            }}>
                                Open Clash Royale → Tap your name → Tap your tag → Copy it
                            </p>
                        </div>
                    )}

                    {/* Error Message */}
                    {error && (
                        <div className="mt-3 md:mt-4 p-3 md:p-4 rounded-xl text-white text-xs md:text-sm text-center font-bold" style={{
                            background: 'rgba(220, 38, 38, 0.3)',
                            border: '3px solid rgba(239, 68, 68, 0.6)',
                            backdropFilter: 'blur(10px)',
                            boxShadow: '0 4px 15px rgba(220, 38, 38, 0.3)'
                        }}>
                            {error}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
