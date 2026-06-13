import React from 'react';
import { GameMode, GameStats, AccessibilityConfig } from '../types';
import { Shield, Sparkles, AlertTriangle, RefreshCw, Volume2, VolumeX, Eye, BookOpen, Clock } from 'lucide-react';

interface ControlPanelProps {
  currentMode: GameMode;
  setMode: (mode: GameMode) => void;
  isPlaying: boolean;
  isPaused: boolean;
  gameEnded: boolean;
  score: number;
  multiplier: number;
  streakCount: number;
  onStart: () => void;
  onPauseToggle: () => void;
  onReset: () => void;
  stats: GameStats;
  logs: string[];
  clearLogs: () => void;
  accessibility: AccessibilityConfig;
  setAccessibility: React.Dispatch<React.SetStateAction<AccessibilityConfig>>;
  onClickDoc: () => void;
  timeLeft: number;
}

export default function ControlPanel({
  currentMode,
  setMode,
  isPlaying,
  isPaused,
  gameEnded,
  score,
  multiplier,
  streakCount,
  onStart,
  onPauseToggle,
  onReset,
  stats,
  logs,
  clearLogs,
  accessibility,
  setAccessibility,
  onClickDoc,
  timeLeft,
}: ControlPanelProps) {

  const modesInfo = [
    {
      id: 'ENDLESS' as GameMode,
      title: 'Endless Survival',
      desc: 'Standard game rules. Procedural clock weighting and gradual decay scaling.',
      icon: Clock,
      themeColor: 'border-cyan-500/30 text-cyan-400 focus:ring-cyan-500/30',
    },
    {
      id: 'GOLDEN' as GameMode,
      title: 'Golden Hunt',
      desc: 'Only Rare and Golden clocks appear. Higher stakes, faster timer drop.',
      icon: Sparkles,
      themeColor: 'border-yellow-500/30 text-yellow-400 focus:ring-yellow-500/30',
    },
    {
      id: 'THIEF' as GameMode,
      title: 'Time Thief',
      desc: 'Time Leeches chase you faster and steal coordinates on core contact.',
      icon: AlertTriangle,
      themeColor: 'border-red-500/30 text-red-400 focus:ring-red-500/30',
    },
    {
      id: 'COLLAPSE' as GameMode,
      title: 'Collapse Mode',
      desc: 'Outer world edges deteriorate. Intermittent warning Storms occur.',
      icon: Shield,
      themeColor: 'border-purple-500/30 text-purple-400 focus:ring-purple-500/30',
    },
    {
      id: 'TEN_SEC' as GameMode,
      title: 'Last Ten Seconds',
      desc: 'Clock lifespan is capped at exactly 10.0 seconds max. Extreme speed chaining!',
      icon: RefreshCw,
      themeColor: 'border-fuchsia-500/30 text-fuchsia-400 focus:ring-fuchsia-500/30',
    },
  ];

  const handleModeChange = (mode: GameMode) => {
    if (!isPlaying) {
      setMode(mode);
    }
  };

  const updateAccessibility = <K extends keyof AccessibilityConfig>(key: K, value: AccessibilityConfig[K]) => {
    setAccessibility(prev => ({
      ...prev,
      [key]: value
    }));
  };

  return (
    <div className="flex flex-col gap-5 h-full font-sans select-none text-stone-300">
      
      {/* 1. Primary Action Controls */}
      <div className="bg-[#0b101b] border border-stone-800 p-5 rounded-xl space-y-4">
        <div className="flex justify-between items-center border-b border-stone-800/80 pb-3">
          <span className="text-xs uppercase font-mono tracking-wider font-bold text-gray-400">System State Controls</span>
          <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-stone-800 text-stone-400">FPS: 60 stable</span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          {!isPlaying || gameEnded ? (
            <button
              onClick={onStart}
              className="flex-1 py-3 text-sm font-semibold tracking-wide bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white rounded-lg shadow-lg hover:shadow-cyan-500/10 active:scale-95 transition-all outline-none"
            >
              {gameEnded ? 'Re-Sustain Lifespan' : 'Initialize Lifespan'}
            </button>
          ) : (
            <>
              <button
                onClick={onPauseToggle}
                className={`flex-1 py-2.5 text-xs font-semibold tracking-wide rounded-lg border transition outline-none ${
                  isPaused 
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20' 
                    : 'bg-stone-800 hover:bg-stone-700 text-stone-200 border-stone-700'
                }`}
              >
                {isPaused ? 'Resume Coordinates' : 'Pause Stream'}
              </button>
              <button
                onClick={onReset}
                className="px-4 py-2.5 text-xs font-semibold tracking-wide bg-stone-900 border border-stone-800 hover:border-red-500/30 hover:text-red-400 text-stone-400 rounded-lg transition outline-none"
              >
                Abort
              </button>
            </>
          )}
        </div>

        {/* AAA GDD Access button */}
        <button
          onClick={onClickDoc}
          className="w-full py-2.5 text-xs bg-[#0f172a] hover:bg-[#1e293b] border border-blue-500/10 hover:border-blue-500/30 text-blue-400 rounded-lg flex items-center justify-center gap-2 transition outline-none"
        >
          <BookOpen className="w-3.5 h-3.5" /> Read AAA System Architecture GDD
        </button>
      </div>

      {/* 2. Tactical Game Modes selection */}
      <div className="bg-[#0b101b] border border-stone-800 p-5 rounded-xl space-y-4">
        <div className="flex items-center justify-between border-b border-stone-800/80 pb-3">
          <span className="text-xs uppercase font-mono tracking-wider font-bold text-gray-400">1. Select Game Mode</span>
          {isPlaying && (
            <span className="text-[10px] text-yellow-500 uppercase font-mono animate-pulse">LOCK ACTIVE</span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2">
          {modesInfo.map((mode) => {
            const Icon = mode.icon;
            const active = currentMode === mode.id;
            return (
              <button
                key={mode.id}
                disabled={isPlaying}
                onClick={() => handleModeChange(mode.id)}
                className={`relative flex items-start gap-3 p-3 rounded-lg border text-left transition ${
                  active 
                    ? 'bg-stone-900/60 border-cyan-500/40 shadow-inner' 
                    : 'bg-[#060a12]/30 border-stone-900/40 hover:border-stone-800 hover:bg-[#070b13]'
                } ${isPlaying ? 'opacity-65 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <span className={`p-1.5 rounded-md mt-0.5 ${
                  active ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'bg-stone-800/40 text-stone-500'
                }`}>
                  <Icon className="w-3.5 h-3.5" />
                </span>
                <div>
                  <h6 className={`text-xs font-bold ${active ? 'text-white' : 'text-stone-300'}`}>{mode.title}</h6>
                  <p className="text-[11px] text-stone-500 leading-normal mt-0.5">{mode.desc}</p>
                </div>
                {active && (
                  <span className="absolute top-3 right-3 w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Accessibility & Optimization Parameters */}
      <div className="bg-[#0b101b] border border-stone-800 p-5 rounded-xl space-y-4">
        <div className="border-b border-stone-800/80 pb-3 flex justify-between items-center">
          <span className="text-xs uppercase font-mono tracking-wider font-bold text-gray-400">2. Device & Vision Configuration</span>
        </div>

        <div className="space-y-3.5 text-xs">
          {/* Sound Synthesizer control */}
          <div className="flex items-center justify-between bg-[#060a12]/40 p-2.5 rounded-lg border border-stone-900">
            <span className="text-stone-300 font-medium">Web Audio Synthesizer</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  const newState = !accessibility.soundEnabled;
                  updateAccessibility('soundEnabled', newState);
                }}
                className={`p-1.5 rounded border ${
                  accessibility.soundEnabled 
                    ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30' 
                    : 'bg-stone-800 text-stone-500 border-stone-700'
                }`}
              >
                {accessibility.soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              </button>
              {accessibility.soundEnabled && (
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={accessibility.volume}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    updateAccessibility('volume', val);
                  }}
                  className="w-16 accent-cyan-400 h-1 rounded"
                />
              )}
            </div>
          </div>

          {/* Visual Theme Mode selection */}
          <div className="flex flex-col gap-1.5 bg-[#060a12]/40 p-2.5 rounded-lg border border-stone-900">
            <div className="flex items-center justify-between">
              <span className="text-stone-300 font-medium">Colorblind Profiles</span>
              <Eye className="w-3.5 h-3.5 text-stone-500" />
            </div>
            <div className="grid grid-cols-2 gap-1 mt-1 font-mono text-[9px]">
              {(['DEFAULT', 'PROTANOPIA', 'DEUTERANOPIA', 'TRITANOPIA'] as const).map((theme) => (
                <button
                  key={theme}
                  onClick={() => updateAccessibility('colorblindTheme', theme)}
                  className={`py-1 rounded border capitalize ${
                    accessibility.colorblindTheme === theme 
                      ? 'bg-stone-800 text-white border-cyan-500/30' 
                      : 'border-transparent text-stone-500 hover:text-stone-300'
                  }`}
                >
                  {theme.toLowerCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Scalable timer screen */}
          <div className="flex items-center justify-between">
            <span className="text-stone-400">Central Timer Font Size</span>
            <select
              value={accessibility.timerFontSize}
              onChange={(e) => updateAccessibility('timerFontSize', e.target.value as any)}
              className="bg-stone-900 border border-stone-800 text-stone-300 rounded p-1 text-[11px] focus:outline-none"
            >
              <option value="NORMAL">Standard 4xl</option>
              <option value="LARGE">Large 6xl</option>
              <option value="MASSIVE">Gigantic 8xl</option>
            </select>
          </div>

          {/* Reduced Motion Toggle button */}
          <div className="flex items-center justify-between">
            <span className="text-stone-400">Reduce Frame Animations</span>
            <input
              type="checkbox"
              checked={accessibility.reducedMotion}
              onChange={(e) => updateAccessibility('reducedMotion', e.target.checked)}
              className="w-3.5 h-3.5 accent-cyan-400 bg-stone-900 border-stone-800 rounded focus:ring-0"
            />
          </div>
        </div>
      </div>

      {/* 4. Temporal Ticker Logs */}
      <div className="bg-[#0b101b] border border-stone-800 p-5 rounded-xl flex-1 flex flex-col justify-between max-h-[280px]">
        <div className="flex justify-between items-center border-b border-stone-800/80 pb-3 mb-2.5">
          <span className="text-xs uppercase font-mono tracking-wider font-bold text-gray-400">3. Telemetry Event Ticker</span>
          <button 
            onClick={clearLogs}
            className="text-[10px] text-stone-500 hover:text-stone-300 underline font-mono cursor-pointer"
          >
            Clear Log
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 font-mono text-[10.5px] text-stone-500 select-text scrollbar-thin scrollbar-thumb-stone-800">
          {logs.length === 0 ? (
            <div className="italic text-stone-600 text-center pt-8">Offline. Core system awaiting startup activation signals...</div>
          ) : (
            logs.map((log, i) => (
              <div 
                key={i} 
                className={`py-0.5 border-b border-stone-950/40 last:border-0 ${
                  log.includes('-') 
                    ? 'text-red-400/90' 
                    : log.includes('Surge') || log.includes('OVERLOAD')
                    ? 'text-yellow-400 font-bold'
                    : 'text-stone-400'
                }`}
              >
                {log}
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
}
