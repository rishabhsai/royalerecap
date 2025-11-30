"use client";
import { useState } from 'react';
import { parseBattleCSV } from '@/utils/csvParser';

export default function InputSection({ onDataLoaded, setLoading }) {
    const [tag, setTag] = useState('');
    const [error, setError] = useState('');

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

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setLoading(true);
        setError('');

        try {
            const battles = await parseBattleCSV(file);
            onDataLoaded(battles, 'CSV Upload');
        } catch (err) {
            setError('Failed to parse CSV. Please ensure it is a valid battle log.');
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen w-full relative overflow-hidden">
            {/* Floating Decorations */}
            <div className="absolute top-10 left-10 w-12 h-12 rounded-full bg-yellow-400 animate-float" style={{ animationDelay: '0s' }}></div>
            <div className="absolute top-20 right-20 w-10 h-14 rounded-full bg-purple-500 animate-float" style={{ animationDelay: '0.5s' }}></div>
            <div className="absolute bottom-20 left-20 w-10 h-14 rounded-full bg-purple-500 animate-float" style={{ animationDelay: '1s' }}></div>
            <div className="absolute bottom-10 right-10 w-12 h-12 rounded-full bg-yellow-400 animate-float" style={{ animationDelay: '1.5s' }}></div>

            {/* Parchment Scroll Container */}
            <div className="relative z-10 parchment-scroll max-w-lg w-full mx-4 p-10 animate-fade-in">
                {/* Title */}
                <div className="text-center mb-6">
                    <h1 className="text-5xl font-black text-brown-900 mb-2" style={{
                        fontFamily: 'Impact, Arial Black, sans-serif',
                        textShadow: '2px 2px 0px rgba(101, 67, 33, 0.3)',
                        letterSpacing: '0.02em'
                    }}>
                        Clash Royale<br />Wrapped
                    </h1>
                    <p className="text-brown-700 text-sm">
                        Enter your Player Tag or upload a battle<br />log CSV to see your stats.
                    </p>
                </div>

                {/* Input Form */}
                <form onSubmit={handleTagSubmit} className="space-y-4">
                    <div className="relative">
                        <input
                            type="text"
                            value={tag}
                            onChange={(e) => setTag(e.target.value)}
                            placeholder="Enter your Player Tag..."
                            className="w-full px-4 py-4 pr-12 rounded-lg text-white placeholder-brown-400 font-semibold game-input"
                            style={{
                                background: 'linear-gradient(180deg, #5d4a3a 0%, #3d2e22 100%)',
                                border: '3px solid #4a3426',
                                boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.4), 0 4px 0 #2a1e16'
                            }}
                        />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-2xl">🪶</span>
                    </div>

                    <button
                        type="submit"
                        className="w-full py-4 px-6 rounded-xl font-black text-xl game-button-gold flex items-center justify-center gap-2"
                        style={{
                            background: 'linear-gradient(180deg, #ffd700 0%, #f4a900 100%)',
                            border: '4px solid #967500',
                            boxShadow: '0 6px 0 #6b5400, 0 8px 20px rgba(0, 0, 0, 0.3)',
                            textShadow: '2px 2px 0px rgba(107, 84, 0, 0.5)',
                            color: '#4a2c00'
                        }}
                    >
                        <span className="text-2xl">👑</span>
                        Reveal My Stats
                    </button>
                </form>

                {/* OR Divider */}
                <div className="flex items-center gap-4 my-6">
                    <div className="h-px bg-brown-400 flex-1"></div>
                    <span className="text-brown-600 font-bold text-sm">OR</span>
                    <div className="h-px bg-brown-400 flex-1"></div>
                </div>

                {/* CSV Upload Button */}
                <label className="w-full py-4 px-6 rounded-xl font-black text-xl game-button-brown flex items-center justify-center gap-3 cursor-pointer">
                    <span className="text-2xl">📦</span>
                    <span style={{
                        color: '#fff',
                        textShadow: '2px 2px 0px rgba(0, 0, 0, 0.5)'
                    }}>Upload CSV</span>
                    <input type="file" accept=".csv" onChange={handleFileUpload} className="hidden" />
                </label>

                {/* Error Message */}
                {error && (
                    <div className="mt-4 p-3 bg-red-900/50 border-2 border-red-600 rounded-lg text-red-200 text-sm text-center font-semibold">
                        {error}
                    </div>
                )}
            </div>
        </div>
    );
}
