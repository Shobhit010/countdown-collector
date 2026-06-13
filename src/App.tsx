import React, { useState, useEffect } from 'react';
import { GameMode, GameStats, AccessibilityConfig } from './types';
import GameCanvas from './components/GameCanvas';
import ControlPanel from './components/ControlPanel';
import DesignDoc from './components/DesignDoc';
import { GameAudio } from './utils/AudioEngine';
import { Key, MousePointer, Info, Volume2, Gamepad2, Award, Zap, ShieldAlert, Sparkles, Clock, Compass } from 'lucide-react';

export default function App() {
  // Game state coordination
  const [currentMode, setMode] = useState<GameMode>('ENDLESS');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(30.0);
  const [multiplier, setMultiplier] = useState<number>(1);
  const [streakCount, setStreakCount] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [gameEnded, setGameEnded] = useState<boolean>(false);
  const [showDoc, setShowDoc] = useState<boolean>(false);

  // Stats ledger
  const [stats, setStats] = useState<GameStats>({
    secondsSurvived: 0,
    clocksCollected: 0,
    peakMultiplier: 1,
    totalTimeEarned: 0,
    totalDistanceTraveled: 0,
    modeScores: {
      ENDLESS: 0,
      GOLDEN: 0,
      THIEF: 0,
      COLLAPSE: 0,
      TEN_SEC: 0,
    },
  });

  // Ticker stream
  const [logs, setLogs] = useState<string[]>([]);

  // Accessibility variables
  const [accessibility, setAccessibility] = useState<AccessibilityConfig>({
    reducedMotion: false,
    highContrast: false,
    colorblindTheme: 'DEFAULT',
    timerFontSize: 'NORMAL',
    volume: 0.5,
    soundEnabled: true,
  });

  const addLog = (text: string) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setLogs(prev => [`[${timestamp}] ${text}`, ...prev].slice(0, 50));
  };

  const clearLogs = () => {
    setLogs([]);
  };

  // Sync sound configuration parameters to the synthesis engine
  useEffect(() => {
    GameAudio.setEnabled(accessibility.soundEnabled);
    GameAudio.setVolume(accessibility.volume);
  }, [accessibility.soundEnabled, accessibility.volume]);

  // Handle countdown adjustments when game starts
  const handleGameStartup = () => {
    // Initializing synthetic Audio Context
    GameAudio.init();
    GameAudio.setEnabled(accessibility.soundEnabled);
    GameAudio.setVolume(accessibility.volume);

    // Initial countdown offsets
    const startingTime = currentMode === 'TEN_SEC' ? 10.0 : 15.0; // 15s to match First Experience 10s tension loop
    setTimeLeft(startingTime);
    setScore(0);
    setMultiplier(1);
    setStreakCount(0);
    setGameEnded(false);
    setIsPaused(false);
    setIsPlaying(true);

    setStats(prev => ({
      ...prev,
      secondsSurvived: 0,
      clocksCollected: 0,
      peakMultiplier: 1,
      totalTimeEarned: startingTime,
      totalDistanceTraveled: 0,
    }));

    clearLogs();
    addLog(`✨ Temporal matrix synchronized. Mode: ${currentMode}. Core timer initialized to ${startingTime}.0s.`);
  };

  const handlePauseToggle = () => {
    setIsPaused(prev => !prev);
    addLog(isPaused ? '🛡️ Coordinates tracking resumed.' : '⏸️ Time stream suspended (Paused).');
  };

  const handleReset = () => {
    setIsPlaying(false);
    setIsPaused(false);
    setGameEnded(false);
    setTimeLeft(30.0);
    setMultiplier(1);
    setStreakCount(0);
    addLog('🟥 Spatial telemetry aborted: Coordinates reset to baseline state.');
  };

  // Sync highscores depending on score updates
  useEffect(() => {
    if (score > stats.modeScores[currentMode]) {
      setStats(prev => ({
        ...prev,
        modeScores: {
          ...prev.modeScores,
          [currentMode]: score,
        },
      }));
    }
  }, [score, currentMode]);

  // Adjust timers visual indicators depending on thresholds
  let timerColorClass = 'text-cyan-400';
  let pulseBorderClass = '';

  if (timeLeft <= 5.0) {
    timerColorClass = 'text-red-500 font-bold';
    pulseBorderClass = 'animate-pulse text-red-500/10 border-red-500/20';
  } else if (timeLeft <= 10.0) {
    timerColorClass = 'text-orange-400';
    pulseBorderClass = 'border-orange-500/20';
  }

  // Timer size accessibility selector
  let timerTextSize = 'text-5xl sm:text-6xl';
  if (accessibility.timerFontSize === 'LARGE') {
    timerTextSize = 'text-7xl sm:text-8xl';
  } else if (accessibility.timerFontSize === 'MASSIVE') {
    timerTextSize = 'text-9xl';
  }

  // Accessibility Color Blind filters
  let filterStyle = '';
  if (accessibility.colorblindTheme === 'PROTANOPIA') {
    filterStyle = 'grayscale brightness-110 sepia hue-rotate-[180deg] saturate-150';
  } else if (accessibility.colorblindTheme === 'DEUTERANOPIA') {
    filterStyle = 'grayscale brightness-105 hue-rotate-[160deg] saturate-200';
  } else if (accessibility.colorblindTheme === 'TRITANOPIA') {
    filterStyle = 'contrast-125 saturate-125 hue-rotate-[300deg]';
  }

  return (
    <div className={`min-h-screen bg-[#070b13] text-stone-100 flex flex-col justify-between overflow-x-hidden relative ${filterStyle}`}>
      
      {/* Visual Ambient Grid background textures */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(16,33,54,0.18),rgba(0,0,0,0))] pointer-events-none z-0" />

      {/* Primary Top Header */}
      <header className="border-b border-stone-900 bg-[#090d16]/85 backdrop-blur-md px-6 py-4 z-10 flex flex-col md:flex-row gap-4 justify-between items-center shrink-0">
        <div className="flex items-center gap-3">
          <span className="p-2 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded-lg shadow-inner flex items-center justify-center">
            <Clock className="w-5 h-5 animate-pulse" />
          </span>
          <div>
            <h1 className="text-lg font-bold tracking-tight font-mono text-white flex items-center gap-1.5">
              COUNTDOWN COLLECTOR <span className="text-[9px] px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 font-mono border border-cyan-500/20 select-none">V1.0.4 ALPHA</span>
            </h1>
            <p className="text-xs text-stone-500">A Tactical Survival Experiment in Finite Relentless Lifespans</p>
          </div>
        </div>

        {/* Global Stats indicators */}
        <div className="flex items-center gap-6 text-xs text-stone-400 font-mono">
          <div className="flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-yellow-500" />
            <span>High Score (Endless): <strong className="text-white">{stats.modeScores.ENDLESS}</strong></span>
          </div>
          <div className="flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-blue-400 animate-spin" />
            <span>Lifespan: <strong className="text-white">{stats.secondsSurvived}s survived</strong></span>
          </div>
        </div>
      </header>

      {/* Main Core View Area Map */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10 overflow-hidden">
        
        {/* Left Side: Game Canvas & Central Time HUD */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          
          {/* Main Visual Clock HUD Dashboard */}
          <div className={`bg-[#0b101b] border border-stone-800 rounded-xl p-5 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-5 relative transition-all ${pulseBorderClass}`}>
            
            {/* Countdown Display Centerpiece */}
            <div className="text-center sm:text-left">
              <span className="text-[10px] tracking-widest text-stone-500 uppercase font-mono block">Active Core Lifespan</span>
              <div className={`font-mono tabular-nums leading-none tracking-tight transition-colors duration-100 ${timerTextSize} ${timerColorClass}`}>
                {timeLeft.toFixed(2)}<span className="text-xs sm:text-lg opacity-60">s</span>
              </div>
            </div>

            {/* Live Multipier Tickers */}
            <div className="flex flex-col items-center sm:items-end gap-1.5">
              <span className="text-[10px] tracking-widest text-stone-500 uppercase font-mono">Temporal Chain bonus</span>
              <div className="flex items-center gap-2">
                <span className={`px-3 py-1 text-xs font-mono rounded font-bold border transition ${
                  multiplier > 1 
                    ? 'bg-yellow-500/15 text-yellow-400 border-yellow-500/35 shadow-lg shadow-yellow-950/20' 
                    : 'bg-stone-900 text-stone-400 border-stone-800'
                }`}>
                  x{multiplier} MULTIPLIER
                </span>
                
                <span className="px-2 py-1 text-xs font-mono bg-[#090e17] text-stone-400 border border-stone-800 rounded">
                  {streakCount} clks streak
                </span>
              </div>
            </div>

            {/* Realtime progress warning line */}
            <div className="absolute bottom-0 left-0 h-0.5 bg-cyan-500 transition-all duration-100" style={{ width: `${Math.min(100, (timeLeft / 20) * 100)}%` }} />
          </div>

          {/* Interactive HTML5 Canvas block */}
          <div className="flex-1 min-h-[440px] relative flex flex-col bg-stone-950/40 rounded-xl border border-stone-900/40 overflow-hidden shadow-2xl">
            
            {/* Active running canvas */}
            {isPlaying && !gameEnded ? (
              <GameCanvas
                currentMode={currentMode}
                isPlaying={isPlaying}
                isPaused={isPaused}
                timeLeft={timeLeft}
                setTimeLeft={setTimeLeft}
                multiplier={multiplier}
                setMultiplier={setMultiplier}
                streakCount={streakCount}
                setStreakCount={setStreakCount}
                score={score}
                setScore={setScore}
                gameEnded={gameEnded}
                setGameEnded={setGameEnded}
                stats={stats}
                setStats={setStats}
                addLog={addLog}
                accessibility={accessibility}
              />
            ) : (
              // Inactive Onboarding Splash Screen
              <div className="absolute inset-0 flex flex-col items-center justify-center p-8 bg-[#070b12]/90 backdrop-blur-sm relative">
                
                {/* Micro-Instructions */}
                <div className="max-w-md text-center space-y-6 animate-fadeIn">
                  <div className="inline-block p-3 rounded-full bg-gradient-to-br from-cyan-500/5 to-cyan-500/10 border border-cyan-500/20 shadow-lg animate-pulse mb-2">
                    <Clock className="w-12 h-12 text-cyan-400" />
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-xl sm:text-2xl font-bold font-mono text-white tracking-widest uppercase">COUNTDOWN COLLECTOR</h3>
                    <p className="text-xs text-stone-400 leading-relaxed font-sans">
                      Your biological timeline decreases with every step. Avoid red hazards and leeches. Maintain chaining frequencies for multi-tiered multiplier benefits.
                    </p>
                  </div>

                  {/* Core onboarding game flow instructions panel */}
                  <div className="grid grid-cols-2 gap-3 pb-2 text-xs text-left">
                    <div className="p-3 rounded-lg border border-stone-800/80 bg-[#0c1221]/50 space-y-2">
                      <div className="flex items-center gap-1.5 text-cyan-400 font-semibold font-mono">
                        <Key className="w-3.5 h-3.5" /> KEYBOARD
                      </div>
                      <p className="text-[11px] text-stone-500 font-sans leading-normal">
                        Press <strong>W, A, S, D</strong> or <strong>Arrow keys</strong> for exact vector coordinate navigation.
                      </p>
                    </div>

                    <div className="p-3 rounded-lg border border-stone-800/80 bg-[#0c1221]/50 space-y-2">
                      <div className="flex items-center gap-1.5 text-yellow-500 font-semibold font-mono">
                        <MousePointer className="w-3.5 h-3.5" /> POINTER
                      </div>
                      <p className="text-[11px] text-stone-500 font-sans leading-normal">
                        Move your cursor/pointer to glide smoothly toward coordinates. Tap & drag on mobile devices.
                      </p>
                    </div>
                  </div>

                  {/* Game parameters selector warning */}
                  {gameEnded ? (
                    <div className="p-4 bg-red-950/20 border border-red-500/25 rounded-lg space-y-1">
                      <span className="text-xs uppercase font-mono tracking-wider font-bold text-red-400 block">CORE OFFLINE: EXTENSION COMPROMISED</span>
                      <p className="text-[11px] text-stone-400">
                        You survived {stats.secondsSurvived} seconds and harvested {stats.clocksCollected} temporal keys under the {currentMode} modifier setup. Ensure optimal chains!
                      </p>
                    </div>
                  ) : (
                    <div className="p-3 bg-yellow-500/5 border border-yellow-500/15 rounded-lg flex items-center gap-2.5 text-left text-[11px] text-yellow-500/80">
                      <Info className="w-4 h-4 shrink-0" />
                      <span>Sound and music are dynamic synthesized layers natively hosted. Tap "Initialize Lifespan" to synchronize.</span>
                    </div>
                  )}

                  <div>
                    <button
                      onClick={handleGameStartup}
                      className="px-8 py-3.5 text-xs font-bold font-mono tracking-widest text-black bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-300 hover:to-amber-400 rounded-lg shadow-xl shadow-yellow-950/20 active:scale-95 transition-all outline-none uppercase"
                    >
                      {gameEnded ? 'Activate Second Attempt' : 'Sync & Initialize'}
                    </button>
                  </div>
                </div>

              </div>
            )}

            {/* In-game Pause state screen */}
            {isPaused && (
              <div className="absolute inset-0 bg-[#070b12]/85 backdrop-blur-sm flex flex-col items-center justify-center p-6 z-20">
                <span className="p-2.5 bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 rounded-full mb-3">
                  <Info className="w-6 h-6 animate-spin" />
                </span>
                <h3 className="text-lg font-bold font-mono tracking-widest text-white">COGNITIVE GAP ACTIVE</h3>
                <p className="text-xs text-stone-400 mt-1 max-w-xs text-center font-sans tracking-wide">
                  Lifespan tick decay is suspended. Review incoming clock parameters.
                </p>
                <button
                  onClick={handlePauseToggle}
                  className="mt-5 px-6 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-mono text-xs font-semibold rounded-lg tracking-wider"
                >
                  Return to Matrix
                </button>
              </div>
            )}
          </div>

          {/* Quick Stats Bento-box display */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-[#0b101b] border border-stone-800 p-3.5 rounded-lg flex flex-col justify-between">
              <span className="text-[10px] text-stone-500 font-mono uppercase tracking-wider">Lifespans Saved</span>
              <strong className="text-lg text-white font-mono mt-1">{score} clks</strong>
            </div>

            <div className="bg-[#0b101b] border border-stone-800 p-3.5 rounded-lg flex flex-col justify-between">
              <span className="text-[10px] text-stone-500 font-mono uppercase tracking-wider">Multiplier Peak</span>
              <strong className="text-lg text-yellow-400 font-mono mt-1">x{stats.peakMultiplier}</strong>
            </div>

            <div className="bg-[#0b101b] border border-stone-800 p-3.5 rounded-lg flex flex-col justify-between">
              <span className="text-[10px] text-stone-500 font-mono uppercase tracking-wider">Sustained Lifespan</span>
              <strong className="text-lg text-cyan-400 font-mono mt-1">{stats.totalTimeEarned.toFixed(0)}s</strong>
            </div>

            <div className="bg-[#0b101b] border border-stone-800 p-3.5 rounded-lg flex flex-col justify-between">
              <span className="text-[10px] text-stone-500 font-mono uppercase tracking-wider">Vector Traveled</span>
              <strong className="text-lg text-purple-400 font-mono mt-1">{(stats.totalDistanceTraveled / 100).toFixed(0)}m</strong>
            </div>
          </div>

        </div>

        {/* Right Side: Interactive Side Dashboard Controls */}
        <div className="lg:col-span-4 h-full flex flex-col">
          <ControlPanel
            currentMode={currentMode}
            setMode={setMode}
            isPlaying={isPlaying}
            isPaused={isPaused}
            gameEnded={gameEnded}
            score={score}
            multiplier={multiplier}
            streakCount={streakCount}
            onStart={handleGameStartup}
            onPauseToggle={handlePauseToggle}
            onReset={handleReset}
            stats={stats}
            logs={logs}
            clearLogs={clearLogs}
            accessibility={accessibility}
            setAccessibility={setAccessibility}
            onClickDoc={() => setShowDoc(true)}
            timeLeft={timeLeft}
          />
        </div>

      </main>

      {/* Footer bar */}
      <footer className="border-t border-stone-900 bg-[#090d16]/50 px-6 py-3 shrink-0 flex flex-col sm:flex-row justify-between items-center text-[11px] text-stone-600 font-mono gap-1">
        <span>STRICT CHRONO-COMPLIANCE MODE ACTUATED</span>
        <span>© 2026 MOVEMENT LABS INC. ALL TIME REGISTERED.</span>
      </footer>

      {/* AAA System GDD Overlay Modal state switcher */}
      {showDoc && (
        <DesignDoc onClose={() => setShowDoc(false)} />
      )}

    </div>
  );
}
