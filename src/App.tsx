/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Snowflake, RotateCcw, Play, Volume2, Settings2, Sparkles } from 'lucide-react';
import { EffectType, ParticleSize, ParticleCount } from './types';
import ParticleLayer from './components/ParticleLayer';
import { playSnowflakeSound, playBalloonSound, stopAllSounds } from './lib/audio';

export default function App() {
  const [activeEffect, setActiveEffect] = useState<EffectType>('none');
  const [triggerKey, setTriggerKey] = useState<number>(0);
  const [isSpawning, setIsSpawning] = useState<boolean>(false);
  const [countdown, setCountdown] = useState<number>(0);
  const [timeStr, setTimeStr] = useState<string>('00:00:00');

  // Interactive settings
  const [sizeOption, setSizeOption] = useState<ParticleSize>('medium');
  const [countOption, setCountOption] = useState<ParticleCount>('medium');

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Live clock tick
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hrs = String(now.getHours()).padStart(2, '0');
      const mins = String(now.getMinutes()).padStart(2, '0');
      const secs = String(now.getSeconds()).padStart(2, '0');
      setTimeStr(`${hrs}:${mins}:${secs}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Cleanup timers and audio on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
      stopAllSounds();
    };
  }, []);

  const triggerEffect = (type: EffectType) => {
    setTriggerKey((prev) => prev + 1);
    setActiveEffect(type);
    setIsSpawning(true);
    setCountdown(5000);

    // Stop any previous sounds and start the corresponding synthesis
    if (type === 'snowflakes') {
      playSnowflakeSound();
    } else if (type === 'balloons') {
      playBalloonSound();
    }

    if (timerRef.current) clearTimeout(timerRef.current);
    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);

    const tick = 10;
    countdownIntervalRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= tick) {
          if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
          return 0;
        }
        return prev - tick;
      });
    }, tick);

    timerRef.current = setTimeout(() => {
      setIsSpawning(false);
      stopAllSounds(); // Cleanly fade sound at exactly 5 seconds
    }, 5000);
  };

  const handleEffectEnd = () => {
    setIsSpawning(false);
  };

  const resetAll = () => {
    setActiveEffect('none');
    setIsSpawning(false);
    setCountdown(0);
    stopAllSounds(); // Immediately terminate synth sounds
    if (timerRef.current) clearTimeout(timerRef.current);
    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
  };

  return (
    <main className="min-h-screen w-full bg-[#0A0B0D] text-gray-300 flex flex-col justify-between overflow-hidden font-sans relative select-none">
      
      {/* Aesthetic Grid Lines to match design theme */}
      <div 
        className="absolute inset-0 opacity-[0.04] pointer-events-none" 
        style={{
          backgroundImage: `linear-gradient(#4a5568 1px, transparent 1px), linear-gradient(90deg, #4a5568 1px, transparent 1px)`,
          backgroundSize: '40px 40px',
        }}
      />

      {/* Particle Rendering Canvas Overlay with custom size & density settings */}
      <ParticleLayer 
        effect={activeEffect} 
        triggerKey={triggerKey} 
        sizeOption={sizeOption}
        countOption={countOption}
        onEffectEnd={handleEffectEnd} 
      />

      {/* 1. Header Block (Elegant Design Status Bar) */}
      <header className="h-16 flex items-center justify-between px-6 sm:px-8 bg-[#121418] border-b border-[#24272C] z-20 w-full relative">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)] animate-pulse" />
          <span className="text-xs tracking-[0.2em] font-semibold text-gray-400 font-mono">
            ATMOSPHERIC CONTROL SYSTEM
          </span>
        </div>
        <div className="hidden sm:flex gap-6 text-[10px] tracking-wider text-gray-500 uppercase font-mono">
          <span>Session: <strong className="text-gray-300">Active</strong></span>
          <span>Kernel: <strong className="text-gray-300">8.2.1-EX</strong></span>
          <span className="text-blue-400 font-semibold">{timeStr}</span>
        </div>
      </header>

      {/* 2. Main Content Area */}
      <div className="flex-1 relative flex items-center justify-center p-4 sm:p-8 md:p-12 z-10 w-full max-w-5xl mx-auto">
        
        {/* Central Card Command Console */}
        <div className="w-full max-w-2xl bg-[#121418] border border-[#24272C] rounded-2xl shadow-2xl overflow-hidden flex flex-col">
          
          {/* Card Title Box */}
          <div className="p-6 sm:p-8 border-b border-[#24272C] text-center relative bg-gradient-to-b from-white/[0.01] to-transparent">
            <h1 className="text-2xl sm:text-3xl font-light text-white tracking-tight mb-2">
              Simulation Command Console
            </h1>
            <p className="text-xs sm:text-sm text-gray-500">
              Select an atmospheric profile to initiate immediate environmental particle rendering with live audio.
            </p>
          </div>

          {/* Dynamic Configuration Controls */}
          <div className="px-6 py-5 sm:px-10 bg-[#0F1115]/60 border-b border-[#24272C] flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[10px] font-mono font-semibold text-gray-400 tracking-wider">
                <Settings2 size={13} className="text-blue-400" />
                <span>PARTICLE DEPLOYMENT CONFIGURATION</span>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-gray-500">
                <Volume2 size={12} className="text-emerald-500 animate-pulse" />
                <span>Synthesized Sound Active</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Particle Size Controller */}
              <div className="flex flex-col gap-1.5 bg-[#1A1C20]/50 border border-[#24272C] px-4 py-3 rounded-xl">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-medium text-gray-400 font-mono uppercase tracking-wider">Particle Size</span>
                  <span className="text-[9px] bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded uppercase font-mono font-bold">
                    {sizeOption}
                  </span>
                </div>
                
                {/* Tactile range slider */}
                <div className="flex items-center gap-3 mt-1">
                  <input
                    type="range"
                    min="0"
                    max="2"
                    step="1"
                    value={sizeOption === 'small' ? 0 : sizeOption === 'medium' ? 1 : 2}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      setSizeOption(val === 0 ? 'small' : val === 1 ? 'medium' : 'large');
                    }}
                    className="flex-1 accent-blue-500 h-1 bg-[#121418] rounded-lg appearance-none cursor-pointer border border-[#24272C]"
                  />
                </div>
                <div className="flex justify-between text-[9px] text-gray-600 font-mono">
                  <span className={sizeOption === 'small' ? 'text-blue-400 font-semibold' : ''}>SMALL</span>
                  <span className={sizeOption === 'medium' ? 'text-blue-400 font-semibold' : ''}>MEDIUM</span>
                  <span className={sizeOption === 'large' ? 'text-blue-400 font-semibold' : ''}>LARGE</span>
                </div>
              </div>

              {/* Particle Count / Density Controller */}
              <div className="flex flex-col gap-1.5 bg-[#1A1C20]/50 border border-[#24272C] px-4 py-3 rounded-xl">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-medium text-gray-400 font-mono uppercase tracking-wider">Spawning Density</span>
                  <span className="text-[9px] bg-rose-500/10 text-rose-400 border border-rose-500/20 px-2 py-0.5 rounded uppercase font-mono font-bold">
                    {countOption}
                  </span>
                </div>
                
                {/* Tactile range slider */}
                <div className="flex items-center gap-3 mt-1">
                  <input
                    type="range"
                    min="0"
                    max="2"
                    step="1"
                    value={countOption === 'low' ? 0 : countOption === 'medium' ? 1 : 2}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      setCountOption(val === 0 ? 'low' : val === 1 ? 'medium' : 'high');
                    }}
                    className="flex-1 accent-rose-500 h-1 bg-[#121418] rounded-lg appearance-none cursor-pointer border border-[#24272C]"
                  />
                </div>
                <div className="flex justify-between text-[9px] text-gray-600 font-mono">
                  <span className={countOption === 'low' ? 'text-rose-400 font-semibold' : ''}>LOW</span>
                  <span className={countOption === 'medium' ? 'text-rose-400 font-semibold' : ''}>MEDIUM</span>
                  <span className={countOption === 'high' ? 'text-rose-400 font-semibold' : ''}>HIGH</span>
                </div>
              </div>

            </div>
          </div>

          {/* Progress & Live Gauges */}
          <AnimatePresence mode="wait">
            {activeEffect !== 'none' && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="px-8 pt-6 pb-2 flex flex-col items-center bg-[#0F1115]/50 border-b border-[#24272C]"
              >
                <div className="w-full flex justify-between items-center mb-1.5">
                  <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-ping" />
                    SIMULATION LIFETIME DECAY ACTIVE
                  </span>
                  <span className="text-xs font-mono text-white font-semibold">
                    {(countdown / 1000).toFixed(2)}s
                  </span>
                </div>
                
                {/* Horizontal Live Progress bar */}
                <div className="w-full h-1.5 bg-[#1A1C20] rounded-full overflow-hidden mb-3 border border-[#2D3139]">
                  <motion.div
                    className={`h-full rounded-full ${
                      activeEffect === 'snowflakes' 
                        ? 'bg-gradient-to-r from-blue-500 to-sky-400' 
                        : 'bg-gradient-to-r from-rose-500 to-orange-400'
                    }`}
                    style={{ width: `${(countdown / 5000) * 100}%` }}
                    transition={{ type: 'tween', ease: 'linear' }}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Trigger Buttons Grid */}
          <div className="p-6 sm:p-10 grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 bg-[#121418]">
            
            {/* Snowflake Button */}
            <button
              id="snowflake-trigger-btn"
              onClick={() => triggerEffect('snowflakes')}
              style={{ contentVisibility: 'auto' }}
              className={`group relative flex flex-col items-center justify-center p-8 sm:p-10 rounded-xl border transition-all duration-300 cursor-pointer ${
                activeEffect === 'snowflakes' && isSpawning
                  ? 'bg-[#1A1C20] border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.15)]'
                  : 'bg-[#1A1C20] border-[#2D3139] hover:bg-[#21242B] hover:border-blue-500/50'
              }`}
            >
              <div className={`w-16 h-16 mb-4 flex items-center justify-center rounded-full bg-[#121418] border transition-transform group-hover:scale-115 duration-300 ${
                activeEffect === 'snowflakes' && isSpawning
                  ? 'border-blue-500 text-blue-400 animate-spin'
                  : 'border-[#24272C] text-blue-400'
              }`} style={{ animationDuration: '10s' }}>
                <Snowflake size={28} strokeWidth={1.5} />
              </div>
              <span className="text-lg font-medium text-white group-hover:text-blue-300 transition-colors">Snowflakes</span>
              <span className="text-[10px] text-gray-500 uppercase mt-1.5 tracking-widest font-mono">Cryo-Simulation</span>
              
              {/* Highlight bar indicator */}
              <AnimatePresence>
                {activeEffect === 'snowflakes' && isSpawning && (
                  <motion.div
                    layoutId="active-bar"
                    className="absolute bottom-2 w-12 h-1 rounded-full bg-blue-500"
                  />
                )}
              </AnimatePresence>
            </button>

            {/* Balloon Button */}
            <button
              id="balloon-trigger-btn"
              onClick={() => triggerEffect('balloons')}
              style={{ contentVisibility: 'auto' }}
              className={`group relative flex flex-col items-center justify-center p-8 sm:p-10 rounded-xl border transition-all duration-300 cursor-pointer ${
                activeEffect === 'balloons' && isSpawning
                  ? 'bg-[#1A1C20] border-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.15)]'
                  : 'bg-[#1A1C20] border-[#2D3139] hover:bg-[#21242B] hover:border-rose-500/50'
              }`}
            >
              <div className={`w-16 h-16 mb-4 flex items-center justify-center rounded-full bg-[#121418] border transition-transform group-hover:scale-115 duration-300 ${
                activeEffect === 'balloons' && isSpawning
                  ? 'border-rose-500 text-rose-400 animate-bounce'
                  : 'border-[#24272C] text-rose-400'
              }`}>
                <span className="text-3xl filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]">🎈</span>
              </div>
              <span className="text-lg font-medium text-white group-hover:text-rose-300 transition-colors">Balloons</span>
              <span className="text-[10px] text-gray-500 uppercase mt-1.5 tracking-widest font-mono">Helium-Ascent</span>

              {/* Highlight bar indicator */}
              <AnimatePresence>
                {activeEffect === 'balloons' && isSpawning && (
                  <motion.div
                    layoutId="active-bar"
                    className="absolute bottom-2 w-12 h-1 rounded-full bg-rose-500"
                  />
                )}
              </AnimatePresence>
            </button>

          </div>

          {/* Aesthetic Telemetry Panel with permanent elegant RESET button */}
          <div className="px-6 py-5 bg-[#0F1115] border-t border-[#24272C] flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex gap-6 w-full md:w-auto justify-around md:justify-start">
              <div className="flex flex-col">
                <span className="text-[9px] uppercase text-gray-600 font-mono tracking-wider">Atmosphere Temp</span>
                <span className="text-xs font-mono text-gray-400 font-medium">
                  {activeEffect === 'snowflakes' ? '-5.8°C' : activeEffect === 'balloons' ? '24.2°C' : '15.0°C'}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] uppercase text-gray-600 font-mono tracking-wider">Velocity rate</span>
                <span className="text-xs font-mono text-gray-400 font-medium">
                  {activeEffect !== 'none' ? '6.5 m/sec' : '0.0 m/sec'}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] uppercase text-gray-600 font-mono tracking-wider">Pressure Flux</span>
                <span className="text-xs font-mono text-gray-400 font-medium">101.3 kPa</span>
              </div>
            </div>

            <div className="flex items-center justify-between w-full md:w-auto gap-4">
              <button
                onClick={resetAll}
                id="reset-terminal-btn"
                className="flex items-center gap-1.5 text-xs font-mono px-3.5 py-1.5 rounded-lg bg-[#1A1C20] border border-rose-500/20 hover:border-rose-500/80 hover:bg-rose-500/10 text-rose-400 active:bg-rose-500/20 transition-all cursor-pointer shadow-[0_2px_10px_rgba(244,63,94,0.05)]"
              >
                <RotateCcw size={12} />
                RESET SYSTEM
              </button>
              
              <div className={`text-[10px] font-bold tracking-wider font-mono ${
                activeEffect !== 'none' ? 'text-teal-400' : 'text-blue-500 animate-pulse'
              }`}>
                {activeEffect === 'snowflakes' && isSpawning ? (
                  <span>ACTIVE CRYO EMISSION</span>
                ) : activeEffect === 'balloons' && isSpawning ? (
                  <span>ACTIVE BUOYANCY EMISSION</span>
                ) : (
                  <span>READY FOR INPUT</span>
                )}
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* 3. Bottom Utility Bar */}
      <footer className="h-10 bg-[#0F1115] border-t border-[#24272C] px-6 sm:px-8 flex items-center justify-between text-[10px] text-gray-600 font-mono z-20 w-full">
        <p>&copy; 2026 PRECISION ATMOSPHERICS LTD.</p>
        <p className="hidden xs:inline">SECURE TERMINAL: 192.168.0.42</p>
      </footer>

    </main>
  );
}
