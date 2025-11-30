"use client";
import { useState } from 'react';
import InputSection from '@/components/InputSection';
import StatsPoster from '@/components/StatsPoster';
import { calculateStats } from '@/utils/statsCalculator';

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [playerTag, setPlayerTag] = useState('');

  const handleDataLoaded = (battles, tag) => {
    try {
      // Calculate stats from the raw battle log
      const calculatedStats = calculateStats(battles);
      setStats(calculatedStats);
      setPlayerTag(tag);
    } catch (err) {
      console.error("Error calculating stats:", err);
      alert("Failed to calculate stats from the provided data.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setStats(null);
    setPlayerTag('');
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4 relative">
      {/* Background Elements */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5"></div>
      </div>

      <div className="relative z-10 w-full">
        {loading ? (
          <div className="flex flex-col items-center gap-4 animate-pulse">
            <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xl font-bold text-white">Analyzing Battle Log...</p>
          </div>
        ) : !stats ? (
          <InputSection onDataLoaded={handleDataLoaded} setLoading={setLoading} />
        ) : (
          <StatsPoster stats={stats} playerTag={playerTag} onReset={handleReset} />
        )}
      </div>
    </main>
  );
}
