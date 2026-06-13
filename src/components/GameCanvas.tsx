import React, { useRef, useEffect, useState } from 'react';
import { Clock, Hazard, Particle, GameMode, GameStats, AccessibilityConfig } from '../types';
import { GameAudio } from '../utils/AudioEngine';

interface GameCanvasProps {
  currentMode: GameMode;
  isPlaying: boolean;
  isPaused: boolean;
  timeLeft: number;
  setTimeLeft: React.Dispatch<React.SetStateAction<number>>;
  multiplier: number;
  setMultiplier: React.Dispatch<React.SetStateAction<number>>;
  streakCount: number;
  setStreakCount: React.Dispatch<React.SetStateAction<number>>;
  score: number;
  setScore: React.Dispatch<React.SetStateAction<number>>;
  gameEnded: boolean;
  setGameEnded: React.Dispatch<React.SetStateAction<boolean>>;
  stats: GameStats;
  setStats: React.Dispatch<React.SetStateAction<GameStats>>;
  addLog: (text: string) => void;
  accessibility: AccessibilityConfig;
}

export default function GameCanvas({
  currentMode,
  isPlaying,
  isPaused,
  timeLeft,
  setTimeLeft,
  multiplier,
  setMultiplier,
  streakCount,
  setStreakCount,
  score,
  setScore,
  gameEnded,
  setGameEnded,
  stats,
  setStats,
  addLog,
  accessibility,
}: GameCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Core Game Loop State (held in refs to avoid React re-render lag at 60 FPS)
  const playerRef = useRef({
    x: 400,
    y: 300,
    radius: 12,
    speed: 7,
    vx: 0,
    vy: 0,
    targetX: 400,
    targetY: 300,
    isUsingMouse: true,
  });

  const keysActiveRef = useRef<{ [key: string]: boolean }>({});
  const clocksRef = useRef<Clock[]>([]);
  const hazardsRef = useRef<Hazard[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const timeLimitRef = useRef<number>(30.0); // current time of timer
  const multiplierBonusRef = useRef<number>(1.0);
  const lastSecTickedRef = useRef<number>(0);
  const lastSpawnTimeRef = useRef<number>(0);
  const lastChainTimeRef = useRef<number>(0);
  const globalElapsedRef = useRef<number>(0);
  const requestRef = useRef<number | null>(null);

  // Grid background visual effect properties
  const gridOffsetRef = useRef({ x: 0, y: 0 });
  const countdownStormActiveRef = useRef<boolean>(false);
  const stormIntervalRef = useRef<number>(0);

  // Synchronization with react-controlled states
  useEffect(() => {
    timeLimitRef.current = timeLeft;
  }, [timeLeft]);

  useEffect(() => {
    if (isPlaying && !isPaused && !gameEnded) {
      // Initialize player to center of canvas
      if (canvasRef.current) {
        playerRef.current.x = canvasRef.current.width / 2;
        playerRef.current.y = canvasRef.current.height / 2;
        playerRef.current.targetX = playerRef.current.x;
        playerRef.current.targetY = playerRef.current.y;
      }
      
      // Reset loops
      clocksRef.current = [];
      hazardsRef.current = [];
      particlesRef.current = [];
      globalElapsedRef.current = 0;
      lastSpawnTimeRef.current = Date.now();
      lastChainTimeRef.current = Date.now();
      countdownStormActiveRef.current = false;
      stormIntervalRef.current = 0;

      // Spawn some starting clocks
      setTimeout(() => {
        spawnStartingClocks();
      }, 50);
    }
  }, [isPlaying]);

  // Adjust game duration depending on modes
  const handleModeMax = (currentTime: number, add: number) => {
    if (currentMode === 'TEN_SEC') {
      return Math.min(10.0, currentTime + add);
    }
    return Math.min(99.0, currentTime + add); // cap normal mode at 99s
  };

  const spawnStartingClocks = () => {
    if (!canvasRef.current) return;
    const w = canvasRef.current.width;
    const h = canvasRef.current.height;

    // Guaranteed Common Clock nearby for the First Experience loop (10-second conversion)
    clocksRef.current.push({
      id: 'first-experience',
      type: 'COMMON',
      x: playerRef.current.x + 100,
      y: playerRef.current.y - 40,
      radius: 14,
      value: 10, // Generous +10s on first experience
      currentValue: 10,
      spawnTime: Date.now(),
      pulsePhase: 0,
      glowColor: '#22d3ee', // Cyan glow
    });

    // Spawn 2 more further away
    clocksRef.current.push({
      id: 'first-follow-1',
      type: 'RARE',
      x: playerRef.current.x - 170,
      y: playerRef.current.y + 120,
      radius: 12,
      value: 15,
      currentValue: 15,
      spawnTime: Date.now(),
      pulsePhase: Math.PI / 3,
      glowColor: '#c084fc', // Purple glow
    });

    clocksRef.current.push({
      id: 'first-follow-2',
      type: 'DECAYING',
      x: playerRef.current.x + 220,
      y: playerRef.current.y + 150,
      radius: 13,
      value: 20,
      currentValue: 20,
      spawnTime: Date.now(),
      pulsePhase: Math.PI / 2,
      glowColor: '#fb923c', // Orange decay
    });

    // Add minimal safe zones
    addLog("Temporal Loop Active. Collect clocks to sustain existence.");
  };

  // Spawns a clocks according to weighted mathematical design rules
  const triggerProceduralSpawn = () => {
    if (!canvasRef.current) return;
    const w = canvasRef.current.width;
    const h = canvasRef.current.height;

    // Filter modes
    const rand = Math.random();
    let type: 'COMMON' | 'RARE' | 'GOLDEN' | 'DECAYING' | 'PHANTOM' | 'CURSED' = 'COMMON';

    if (currentMode === 'GOLDEN') {
      type = rand < 0.65 ? 'RARE' : 'GOLDEN';
    } else {
      // General weighted parameters
      if (rand < 0.40) type = 'COMMON';
      else if (rand < 0.65) type = 'RARE';
      else if (rand < 0.75) type = 'DECAYING';
      else if (rand < 0.85) type = 'PHANTOM';
      else if (rand < 0.93) type = 'CURSED';
      else type = 'GOLDEN';
    }

    // Determine random quadrant/coordinate far from player
    const px = playerRef.current.x;
    const py = playerRef.current.y;
    let rx = 50 + Math.random() * (w - 100);
    let ry = 50 + Math.random() * (h - 100);

    // Keep safe margin of 100px from player to ensure integrity
    while (Math.hypot(rx - px, ry - py) < 110) {
      rx = 50 + Math.random() * (w - 100);
      ry = 50 + Math.random() * (h - 100);
    }

    let glow = '#22d3ee';
    let baseVal = 5;
    let duration: number | undefined;

    switch (type) {
      case 'COMMON':
        glow = '#06b6d4';
        baseVal = 5;
        break;
      case 'RARE':
        glow = '#a855f7';
        baseVal = 15;
        break;
      case 'GOLDEN':
        glow = '#eab308';
        baseVal = 30;
        break;
      case 'DECAYING':
        glow = '#f97316';
        baseVal = 20;
        break;
      case 'PHANTOM':
        glow = '#ec4899';
        baseVal = 12;
        duration = 4000; // 4 seconds total lifetime before instant warp
        break;
      case 'CURSED':
        glow = '#ef4444';
        baseVal = 25;
        break;
    }

    const newClock: Clock = {
      id: `clk-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      type,
      x: rx,
      y: ry,
      radius: type === 'GOLDEN' ? 15 : type === 'RARE' ? 12 : 10,
      value: baseVal,
      currentValue: baseVal,
      spawnTime: Date.now(),
      pulsePhase: Math.random() * Math.PI,
      glowColor: glow,
      expiryTime: duration ? Date.now() + duration : undefined,
    };

    clocksRef.current.push(newClock);

    // Dynamic hazard reaction spawning based on risks
    if (type === 'GOLDEN' || type === 'CURSED') {
      // Spawn standard Time Leech orbiting the golden core
      const angle = Math.random() * Math.PI * 2;
      const hx = rx + Math.cos(angle) * 45;
      const hy = ry + Math.sin(angle) * 45;
      
      hazardsRef.current.push({
        id: `hz-${Date.now()}`,
        type: 'LEECH',
        x: hx,
        y: hy,
        radius: 6,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
      });
    }

    // Sometimes spawn an obstacle trap
    if (Math.random() < 0.28 && hazardsRef.current.filter(h => h.type === 'TRAP').length < 3) {
      const hx = rx + (Math.random() - 0.5) * 120;
      const hy = ry + (Math.random() - 0.5) * 120;
      if (Math.hypot(hx - px, hy - py) > 90) {
        hazardsRef.current.push({
          id: `tz-${Date.now()}`,
          type: 'TRAP',
          x: clamp(hx, 40, w - 40),
          y: clamp(hy, 40, h - 40),
          radius: 12,
          active: true,
          detonationTimer: 0,
        });
      }
    }
  };

  const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(max, val));

  // Canvas size and animation management
  useEffect(() => {
    const handleResize = () => {
      if (!canvasRef.current || !containerRef.current) return;
      canvasRef.current.width = containerRef.current.clientWidth;
      canvasRef.current.height = containerRef.current.clientHeight;
    };

    const observer = new ResizeObserver(handleResize);
    if (containerRef.current) observer.observe(containerRef.current);

    handleResize();

    return () => {
      observer.disconnect();
    };
  }, []);

  // Keyboard navigation state management
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const keys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', 'W', 'A', 'S', 'D'];
      if (keys.includes(e.key)) {
        playerRef.current.isUsingMouse = false;
        keysActiveRef.current[e.key.toLowerCase()] = true;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysActiveRef.current[e.key.toLowerCase()] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Frame Loop logic
  useEffect(() => {
    if (!isPlaying || isPaused || gameEnded) {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      return;
    }

    const runLoop = () => {
      updateGamePhysics();
      renderGameFrame();
      requestRef.current = requestAnimationFrame(runLoop);
    };

    requestRef.current = requestAnimationFrame(runLoop);

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isPlaying, isPaused, gameEnded]);

  const updateGamePhysics = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dt = 1 / 60;
    globalElapsedRef.current += dt;

    // Core Timer Decay Loop
    let decayRate = 1.0;
    
    // Scaling decay based on mode and time survived
    if (currentMode === 'TEN_SEC') {
      decayRate = 1.15; // faster baseline decay
    } else {
      // Exponential subtle rate amplification (Awwwards design constant)
      const secSurvived = stats.secondsSurvived;
      decayRate = 1.0 + (secSurvived * 0.008); 
    }

    // Double timer speed during countdown storms
    if (countdownStormActiveRef.current) {
      decayRate *= 2.0;
    }

    const elapsedMsSinceLastSec = Date.now() - lastSecTickedRef.current;
    if (elapsedMsSinceLastSec >= 1000) {
      lastSecTickedRef.current = Date.now();
      
      // Update persistent distance or timers
      setStats(prev => ({
        ...prev,
        secondsSurvived: prev.secondsSurvived + 1,
        totalDistanceTraveled: prev.totalDistanceTraveled + Math.hypot(playerRef.current.vx, playerRef.current.vy)
      }));
      
      // Trigger subtle heartbeat tick synchrony
      GameAudio.playDynamicHeartbeat(timeLimitRef.current);
    }

    // Apply the tick decay to ref value
    const finalTime = Math.max(0, timeLimitRef.current - decayRate * dt);
    timeLimitRef.current = finalTime;
    setTimeLeft(finalTime);

    if (finalTime <= 0) {
      setGameEnded(true);
      GameAudio.playGameOver();
      addLog("💀 Chronological system compromised: Lifespan expired.");
      return;
    }

    // Trigger intermittent Countdown Storms for visual variety and stakes
    stormIntervalRef.current += dt;
    if (currentMode === 'COLLAPSE' && stormIntervalRef.current > 18) {
      stormIntervalRef.current = 0;
      countdownStormActiveRef.current = !countdownStormActiveRef.current;
      if (countdownStormActiveRef.current) {
        addLog("🚨 Alert: Cosmic Storm active! Clock attrition rate reading critical x2!");
        GameAudio.playHazardHit('LEECH');
      } else {
        addLog("🛡️ Cosmic Storm receded: Lifespan decay reverting to baseline state.");
      }
    }

    // Movement: Keyboard vector summation or Smooth pointer track interpolation
    let targetVX = 0;
    let targetVY = 0;
    const player = playerRef.current;

    const up = keysActiveRef.current['arrowup'] || keysActiveRef.current['w'];
    const down = keysActiveRef.current['arrowdown'] || keysActiveRef.current['s'];
    const left = keysActiveRef.current['arrowleft'] || keysActiveRef.current['a'];
    const right = keysActiveRef.current['arrowright'] || keysActiveRef.current['d'];

    if (up || down || left || right) {
      player.isUsingMouse = false;
      if (up) targetVY = -player.speed;
      if (down) targetVY = player.speed;
      if (left) targetVX = -player.speed;
      if (right) targetVX = player.speed;

      // Normalize diagonal speed vectors
      if (targetVX !== 0 && targetVY !== 0) {
        const factor = Math.SQRT1_2;
        targetVX *= factor;
        targetVY *= factor;
      }

      player.vx = player.vx * 0.75 + targetVX * 0.25;
      player.vy = player.vy * 0.75 + targetVY * 0.25;

      player.x += player.vx;
      player.y += player.vy;
    } else if (player.isUsingMouse) {
      // Smooth tracking with dampening ratio
      const trackingSpeed = 0.08;
      const dx = player.targetX - player.x;
      const dy = player.targetY - player.y;
      
      player.vx = dx * trackingSpeed;
      player.vy = dy * trackingSpeed;

      player.x += player.vx;
      player.y += player.vy;
    } else {
      player.vx *= 0.8;
      player.vy *= 0.8;
      player.x += player.vx;
      player.y += player.vy;
    }

    // Boundaries clamping (respecting safety bounds)
    player.x = clamp(player.x, player.radius, canvas.width - player.radius);
    player.y = clamp(player.y, player.radius, canvas.height - player.radius);

    // Spawn clocks procedurally
    const spawnInterval = currentMode === 'GOLDEN' ? 1800 : 1200; // ms between spawns
    if (Date.now() - lastSpawnTimeRef.current >= spawnInterval) {
      lastSpawnTimeRef.current = Date.now();
      // Only keep max clocks on screen to guarantee memory integrity
      if (clocksRef.current.length < 8) {
        triggerProceduralSpawn();
      }
    }

    // Spawning extra hazard leeches in "Time Thief" mode
    if (currentMode === 'THIEF' && Math.random() < 0.008 && hazardsRef.current.length < 12) {
      const sides = ['T', 'B', 'L', 'R'];
      const side = sides[Math.floor(Math.random() * sides.length)];
      let hx = 0, hy = 0;
      if (side === 'T') { hx = Math.random() * canvas.width; hy = -10; }
      else if (side === 'B') { hx = Math.random() * canvas.width; hy = canvas.height + 10; }
      else if (side === 'L') { hx = -10; hy = Math.random() * canvas.height; }
      else { hx = canvas.width + 10; hy = Math.random() * canvas.height; }

      hazardsRef.current.push({
        id: `leech-${Date.now()}`,
        type: 'LEECH',
        x: hx,
        y: hy,
        radius: 5,
        vx: 0,
        vy: 0,
      });
    }

    // Decaying clock value processor
    clocksRef.current.forEach(c => {
      c.pulsePhase += 0.08;
      if (c.type === 'DECAYING') {
        const ageSec = (Date.now() - c.spawnTime) / 1000;
        // starts valuable, loses value down to +2.0 seconds
        c.currentValue = Math.max(2.0, c.value - ageSec * 1.5);
      }
    });

    // Filtering out lapsed phantom clocks
    clocksRef.current = clocksRef.current.filter(c => {
      if (c.expiryTime && Date.now() > c.expiryTime) {
        createSparkExplosion(c.x, c.y, '#ec4899', 8);
        return false; // vanished
      }
      return true;
    });

    // Check collisions with clocks
    clocksRef.current = clocksRef.current.filter(c => {
      const dist = Math.hypot(player.x - c.x, player.y - c.y);
      if (dist < player.radius + c.radius) {
        // Harvesting complete
        triggerClockCollection(c);
        return false;
      }
      return true;
    });

    // Check collisions and updates with hazards
    hazardsRef.current.forEach(h => {
      if (h.type === 'LEECH') {
        // Gravitational pursuit algorithm: move toward player
        const dx = player.x - h.x;
        const dy = player.y - h.y;
        const dist = Math.hypot(dx, dy);

        // Smart pursuing
        let chaseAcc = currentMode === 'THIEF' ? 0.35 : 0.18;
        if (h.vx !== undefined && h.vy !== undefined) {
          h.vx += (dx / dist) * chaseAcc;
          h.vy += (dy / dist) * chaseAcc;

          // cap maximum leech velocity
          const maxVel = 2.4;
          const vel = Math.hypot(h.vx, h.vy);
          if (vel > maxVel) {
            h.vx = (h.vx / vel) * maxVel;
            h.vy = (h.vy / vel) * maxVel;
          }

          h.x += h.vx;
          h.y += h.vy;
        }

        // Check contact collision
        if (dist < player.radius + h.radius) {
          // leech bites: loses time rapidly
          const penalty = currentMode === 'THIEF' ? 3.0 * dt : 1.5 * dt;
          timeLimitRef.current = Math.max(0, timeLimitRef.current - penalty);
          
          if (Math.random() < 0.12) {
            GameAudio.playHazardHit('LEECH');
            createSparkExplosion(player.x, player.y, '#ef4444', 3);
          }
        }
      } else if (h.type === 'TRAP') {
        // Pulse cycle
        h.leechPulse = (h.leechPulse || 0) + 0.05;
        const dist = Math.hypot(player.x - h.x, player.y - h.y);
        
        // If player lands in the trigger perimeter of dynamic detonant
        if (dist < player.radius + h.radius) {
          // Detonate trap instantly
          triggerTrapDetonation(h);
        }
      }
    });

    // Filter dead traps or leeches far out
    hazardsRef.current = hazardsRef.current.filter(h => {
      // keep traps
      if (h.type === 'TRAP') return h.active;
      // remove leeches only if out of visual frame
      if (h.x < -80 || h.x > canvas.width + 80 || h.y < -80 || h.y > canvas.height + 80) return false;
      return true;
    });

    // Particles visual feedback updater
    particlesRef.current.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      
      // Reverse gravitational pull for numeric values (so they float back nicely to current status HUD)
      if (p.type === 'NUMBER') {
        p.vy -= 0.08; // slow rising text
      } else if (p.type === 'SHOCKWAVE') {
        p.radius += 3.5; // expanding ring
      }
      
      p.life -= 1;
      p.alpha = Math.max(0, p.life / p.maxLife);
    });

    particlesRef.current = particlesRef.current.filter(p => p.life > 0);

    // Multiplier chain cool-down reset tracker
    const chainWindow = 3000; // 3 seconds chain duration
    if (multiplier > 1 && Date.now() - lastChainTimeRef.current > chainWindow) {
      setMultiplier(1);
      setStreakCount(0);
      addLog("⏱️ Streak suspended: temporal multiplier expired.");
    }
  };

  const triggerClockCollection = (c: Clock) => {
    // Math logic calculating exact seconds credited
    let addedTime = c.type === 'DECAYING' ? c.currentValue : c.value;
    
    // Streak multiplier effects
    const isStreak = streakCount > 0;
    const bonus = Math.floor(multiplier / 2);
    const finalAdded = addedTime + (isStreak ? bonus : 0);

    // Crediting time limit
    const prevTime = timeLimitRef.current;
    const validatedNewTime = handleModeMax(prevTime, finalAdded);
    const realCredited = validatedNewTime - prevTime;
    timeLimitRef.current = validatedNewTime;
    setTimeLeft(validatedNewTime);

    // State adjustments
    setScore(prev => prev + 1);
    
    // Chain bonus tracking
    const newStreak = streakCount + 1;
    setStreakCount(newStreak);
    
    let nextMult = multiplier;
    if (newStreak === 2) nextMult = 2; // x2
    else if (newStreak === 5) {
      nextMult = 3; // x3
      addLog("🔥 TEMPORAL SURGE: Chain multiplier amplified to x3!");
    } else if (newStreak === 10) {
      nextMult = 5; // x5
      addLog("⚡ TEMPORAL OVERLOAD: Multiplier maxed at x5!");
    }
    setMultiplier(nextMult);
    lastChainTimeRef.current = Date.now();

    // Stats updates
    setStats(prev => ({
      ...prev,
      clocksCollected: prev.clocksCollected + 1,
      totalTimeEarned: prev.totalTimeEarned + finalAdded,
      peakMultiplier: Math.max(prev.peakMultiplier, nextMult),
    }));

    // Trigger visual explosions matching visual branding color
    createSparkExplosion(c.x, c.y, c.glowColor, c.type === 'GOLDEN' ? 24 : 12);
    createRippleRing(c.x, c.y, c.glowColor);
    
    // Add floating text particle displaying time credit
    particlesRef.current.push({
      x: c.x,
      y: c.y,
      vx: (Math.random() - 0.5) * 1.5,
      vy: -1.0,
      radius: 0,
      color: c.glowColor,
      alpha: 1.0,
      life: 50,
      maxLife: 50,
      type: 'NUMBER',
      text: `+${finalAdded.toFixed(0)}s`,
    });

    // Sound engine communication
    GameAudio.playCollectionChime(c.type, isStreak, nextMult);

    addLog(`✨ Collected ${c.type} Clock: +${finalAdded.toFixed(0)}s earned (Streak ${newStreak} | x${nextMult})`);

    // Trap or challenge trigger from CURSED items
    if (c.type === 'CURSED') {
      triggerCursedStormEffect(c.x, c.y);
    }
  };

  const triggerTrapDetonation = (h: Hazard) => {
    h.active = false;
    
    // Penalty is time subtracted
    const penalty = 8.0;
    timeLimitRef.current = Math.max(0, timeLimitRef.current - penalty);
    setTimeLeft(timeLimitRef.current);
    
    // Disrupt combination chains
    setMultiplier(1);
    setStreakCount(0);

    // Spawn red shockwave particle
    createSparkExplosion(h.x, h.y, '#ef4444', 18);
    createRippleRing(h.x, h.y, '#ef4444', 36);

    // Floating text feedback
    particlesRef.current.push({
      x: h.x,
      y: h.y,
      vx: 0,
      vy: -1.2,
      radius: 0,
      color: '#ef4444',
      alpha: 1.0,
      life: 60,
      maxLife: 60,
      type: 'NUMBER',
      text: `-${penalty} seconds !!`,
    });

    GameAudio.playHazardHit('TRAP');
    addLog("💥 DETONATED: Temporal Trap exploded! -8 seconds and Chain reset!");
  };

  const triggerCursedStormEffect = (cx: number, cy: number) => {
    // Spawns persistent leeches immediate chase tracking
    for (let i = 0; i < 4; i++) {
      const theta = (i * Math.PI) / 2;
      hazardsRef.current.push({
        id: `leech-curse-${Date.now()}-${i}`,
        type: 'LEECH',
        x: cx + Math.cos(theta) * 30,
        y: cy + Math.sin(theta) * 30,
        radius: 6,
        vx: Math.cos(theta) * 3.5,
        vy: Math.sin(theta) * 3.5,
      });
    }
    addLog("👹 CURSE UNLEASHED: Spawning hunting Swarm leeches orbiting the area.");
  };

  // Particles generator systems
  const createSparkExplosion = (x: number, y: number, color: string, count: number) => {
    if (accessibility.reducedMotion) return;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.5 + Math.random() * 4.5;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 1.5 + Math.random() * 2.5,
        color,
        alpha: 1.0,
        life: 25 + Math.floor(Math.random() * 20),
        maxLife: 45,
        type: 'SPARK',
      });
    }
  };

  const createRippleRing = (x: number, y: number, color: string, endRad: number = 28) => {
    if (accessibility.reducedMotion) return;
    particlesRef.current.push({
      x,
      y,
      vx: 0,
      vy: 0,
      radius: 5,
      color,
      alpha: 0.9,
      life: 20,
      maxLife: 20,
      type: 'SHOCKWAVE',
    });
  };

  // High-performance canvas layout drawer
  const renderGameFrame = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    // Background clearing
    const warningPulseOffset = Math.sin(Date.now() * 0.01) * 0.15;
    const dangerRatio = timeLimitRef.current <= 8.5 ? (1 - timeLimitRef.current / 8.5) : 0;
    
    // Storm backgrounds or standard graphites
    if (countdownStormActiveRef.current) {
      ctx.fillStyle = `rgba(16, 8, 12, 1.0)`;
    } else if (dangerRatio > 0 && !accessibility.reducedMotion) {
      // Ambient red panic glows around frame
      const r = Math.floor(7 + dangerRatio * 20 * (1 + warningPulseOffset));
      ctx.fillStyle = `rgb(${r}, 11, 19)`;
    } else {
      ctx.fillStyle = '#0a0f18'; // elegant deep void slate
    }
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid vectors (retro-futuristic grids)
    drawBackgroundVectorGrid(ctx, canvas.width, canvas.height, dangerRatio);

    // Rendering Active Frozen Areas (for Collapse and frozen mode aesthetics)
    if (currentMode === 'COLLAPSE') {
      drawCollapseBoundaries(ctx, canvas.width, canvas.height);
    }

    // Render Clocks with visual identifiers
    clocksRef.current.forEach(c => {
      drawClockEntity(ctx, c);
    });

    // Render static and moving Threats/Leeches
    hazardsRef.current.forEach(h => {
      drawHazardEntity(ctx, h);
    });

    // Render active particles
    particlesRef.current.forEach(p => {
      drawParticleEntity(ctx, p);
    });

    // Draw actual pointer destination line to guide track flow (only if mouse follow active)
    if (playerRef.current.isUsingMouse && !accessibility.reducedMotion) {
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.12)';
      ctx.lineWidth = 1.0;
      ctx.setLineDash([5, 5]);
      ctx.moveTo(playerRef.current.x, playerRef.current.y);
      ctx.lineTo(playerRef.current.targetX, playerRef.current.targetY);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Render Player Avatar (central glowing energy core)
    drawPlayerCore(ctx, dangerRatio);
  };

  const drawBackgroundVectorGrid = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    dangerRatio: number
  ) => {
    const space = 60;
    ctx.beginPath();
    // Grid colors matching high intensity or standard colors
    let strokeCol = 'rgba(255, 255, 255, 0.035)';
    if (countdownStormActiveRef.current) {
      strokeCol = 'rgba(239, 68, 68, 0.06)';
    } else if (dangerRatio > 0) {
      strokeCol = `rgba(239, 68, 68, ${0.035 + dangerRatio * 0.05})`;
    }
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 1.0;

    // Movement offsets giving illusion of continuous vector drift
    gridOffsetRef.current.x = (gridOffsetRef.current.x - playerRef.current.vx * 0.25) % space;
    gridOffsetRef.current.y = (gridOffsetRef.current.y - playerRef.current.vy * 0.25) % space;

    const ox = gridOffsetRef.current.x;
    const oy = gridOffsetRef.current.y;

    for (let x = ox; x < w; x += space) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = oy; y < h; y += space) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();
  };

  const drawCollapseBoundaries = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    // Outlying boundaries of space disintegrate and decay inwards depending on elapsed time
    const ageFactor = Math.min(0.35, globalElapsedRef.current * 0.003);
    const borderX = w * ageFactor;
    const borderY = h * ageFactor;

    ctx.fillStyle = 'rgba(239, 68, 68, 0.04)';
    ctx.fillRect(0, 0, borderX, h);
    ctx.fillRect(w - borderX, 0, borderX, h);
    ctx.fillRect(0, 0, w, borderY);
    ctx.fillRect(0, h - borderY, w, borderY);

    ctx.strokeStyle = 'rgba(239, 68, 68, 0.24)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.rect(borderX, borderY, w - borderX * 2, h - borderY * 2);
    ctx.stroke();

    // Check boundary triggers (Collapse zone triggers quick death)
    const p = playerRef.current;
    if (p.x < borderX || p.x > w - borderX || p.y < borderY || p.y > h - borderY) {
      timeLimitRef.current = Math.max(0, timeLimitRef.current - 12 * (1 / 60)); // rapid decay
      if (Math.random() < 0.1) {
        GameAudio.playHazardHit('LEECH');
        createSparkExplosion(p.x, p.y, '#ef4444', 2);
      }
    }
  };

  const drawClockEntity = (ctx: CanvasRenderingContext2D, c: Clock) => {
    const wave = Math.sin(c.pulsePhase) * 2;
    const animatedRadius = c.radius + wave;

    ctx.save();
    
    // Outward vector shadows/glows matching cyberpunk neon aesthetics
    ctx.shadowBlur = accessibility.highContrast ? 0 : 16;
    ctx.shadowColor = c.glowColor;

    // Specific aesthetic renders matching taxonomies
    if (c.type === 'GOLDEN') {
      // Spinning dynamic clock polygon (8-pointed golden star)
      ctx.translate(c.x, c.y);
      ctx.rotate(Date.now() * 0.0016);
      
      ctx.strokeStyle = '#facc15'; // bright gold
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const theta = (i * Math.PI) / 4;
        const rFactor = i % 2 === 0 ? animatedRadius : animatedRadius * 0.65;
        const targetX = Math.cos(theta) * rFactor;
        const targetY = Math.sin(theta) * rFactor;
        if (i === 0) ctx.moveTo(targetX, targetY);
        else ctx.lineTo(targetX, targetY);
      }
      ctx.closePath();
      ctx.stroke();

      // Core anchor point
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();

    } else if (c.type === 'PHANTOM') {
      // Blinking translucent bubble (tests speed reactions)
      const isVisible = Math.floor(Date.now() / 150) % 2 === 0;
      if (isVisible) {
        ctx.beginPath();
        ctx.arc(c.x, c.y, animatedRadius, 0, Math.PI * 2);
        ctx.strokeStyle = c.glowColor;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = 'rgba(236, 72, 153, 0.15)';
        ctx.fill();

        // Little inner spiral
        ctx.beginPath();
        ctx.arc(c.x, c.y, animatedRadius * 0.5, 0, Math.PI);
        ctx.strokeStyle = '#ec4899';
        ctx.stroke();
      }
    } else if (c.type === 'DECAYING') {
      // Ring exhibiting actual current value ticks remaining (like arc slices)
      ctx.beginPath();
      ctx.arc(c.x, c.y, animatedRadius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(249, 115, 22, 0.25)';
      ctx.lineWidth = 2.0;
      ctx.stroke();

      // Active value slice arc segment
      const maxVal = c.value;
      const ratio = c.currentValue / maxVal;
      ctx.beginPath();
      ctx.arc(c.x, c.y, animatedRadius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Draw little numbers reflecting current values inside clock
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 8px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`+${c.currentValue.toFixed(0)}`, c.x, c.y);

    } else if (c.type === 'RARE') {
      // Double visual rings
      ctx.beginPath();
      ctx.arc(c.x, c.y, animatedRadius, 0, Math.PI * 2);
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2.0;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(c.x, c.y, animatedRadius * 0.6, 0, Math.PI * 2);
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 1.0;
      ctx.stroke();

    } else if (c.type === 'CURSED') {
      // Crimson eye warning design
      ctx.beginPath();
      ctx.arc(c.x, c.y, animatedRadius, 0, Math.PI * 2);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.0;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(c.x - animatedRadius, c.y);
      ctx.quadraticCurveTo(c.x, c.y - animatedRadius * 0.6, c.x + animatedRadius, c.y);
      ctx.quadraticCurveTo(c.x, c.y + animatedRadius * 0.6, c.x - animatedRadius, c.y);
      ctx.strokeStyle = '#b91c1c';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(c.x, c.y, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#ef4444';
      ctx.fill();

    } else {
      // Common standard neat clocks (simple clean neon circles)
      ctx.beginPath();
      ctx.arc(c.x, c.y, animatedRadius, 0, Math.PI * 2);
      ctx.strokeStyle = c.glowColor;
      ctx.lineWidth = 2.0;
      ctx.stroke();

      // Hand dials
      ctx.beginPath();
      ctx.moveTo(c.x, c.y);
      ctx.lineTo(c.x, c.y - animatedRadius * 0.65);
      ctx.moveTo(c.x, c.y);
      ctx.lineTo(c.x + animatedRadius * 0.45 * Math.sin(Date.now() * 0.003), c.y + animatedRadius * 0.45 * Math.cos(Date.now() * 0.003));
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    ctx.restore();
  };

  const drawHazardEntity = (ctx: CanvasRenderingContext2D, h: Hazard) => {
    ctx.save();
    ctx.shadowBlur = accessibility.highContrast ? 0 : 8;

    if (h.type === 'LEECH') {
      ctx.shadowColor = '#ef4444';
      ctx.fillStyle = '#ef4444';

      // Draw little dynamic spikes representing aggressive virus parasite
      ctx.beginPath();
      ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
      ctx.fill();

      // Swirling mini tail trails
      if (h.vx !== undefined && h.vy !== undefined && !accessibility.reducedMotion) {
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.moveTo(h.x, h.y);
        ctx.lineTo(h.x - h.vx * 3.5, h.y - h.vy * 3.5);
        ctx.stroke();
      }
    } else if (h.type === 'TRAP') {
      ctx.shadowColor = '#b91c1c';
      
      const pulseRate = h.leechPulse || 0;
      const pulseFac = Math.sin(pulseRate * 2.5);
      
      // Draw a danger trigger bubble boundary
      ctx.beginPath();
      ctx.arc(h.x, h.y, 45 + pulseFac * 4, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.12)';
      ctx.lineWidth = 1.0;
      ctx.stroke();

      // Inner dark crimson active center hexagon core
      ctx.translate(h.x, h.y);
      ctx.rotate(Date.now() * 0.0008);
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const theta = (i * Math.PI) / 3;
        const rx = 10 + pulseFac * 1.5;
        const tx = Math.cos(theta) * rx;
        const ty = Math.sin(theta) * rx;
        if (i === 0) ctx.moveTo(tx, ty);
        else ctx.lineTo(tx, ty);
      }
      ctx.closePath();
      ctx.fillStyle = '#1c1917';
      ctx.fill();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    ctx.restore();
  };

  const drawParticleEntity = (ctx: CanvasRenderingContext2D, p: Particle) => {
    ctx.save();
    ctx.globalAlpha = p.alpha;

    if (p.type === 'NUMBER' && p.text) {
      // Floating score indicators
      ctx.fillStyle = p.color;
      ctx.font = 'bold 13px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.shadowColor = p.color;
      ctx.shadowBlur = accessibility.highContrast ? 0 : 8;
      ctx.fillText(p.text, p.x, p.y);
    } else if (p.type === 'SHOCKWAVE') {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2.0;
      ctx.stroke();
    } else {
      // Standard spark visual shards
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
    }

    ctx.restore();
  };

  const drawPlayerCore = (ctx: CanvasRenderingContext2D, dangerRatio: number) => {
    const player = playerRef.current;
    ctx.save();
    ctx.shadowBlur = accessibility.highContrast ? 0 : 18;
    
    // Transition color core states depending on countdown parameters
    let lightColor = '#22d3ee'; // beautiful electric cyan
    if (dangerRatio > 0.6) {
      lightColor = '#ef4444'; // critical deep red alarm core
    } else if (dangerRatio > 0.2) {
      lightColor = '#fb923c'; // warning alert orange
    }

    ctx.shadowColor = lightColor;
    
    // Draw motion energy path trajectories (trail lines) outside
    if (Math.hypot(player.vx, player.vy) > 0.4 && !accessibility.reducedMotion) {
      ctx.beginPath();
      const grad = ctx.createLinearGradient(
        player.x, player.y, 
        player.x - player.vx * 3.5, player.y - player.vy * 3.5
      );
      grad.addColorStop(0, lightColor);
      grad.addColorStop(1, 'transparent');
      ctx.strokeStyle = grad;
      ctx.lineWidth = player.radius * 1.5;
      ctx.lineCap = 'round';
      ctx.moveTo(player.x, player.y);
      ctx.lineTo(player.x - player.vx * 3.5, player.y - player.vy * 3.5);
      ctx.stroke();
    }

    // Outer orbiting energy shield orbits
    const rotSpeed = Date.now() * 0.005;
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.radius + 4, rotSpeed, rotSpeed + Math.PI * 0.6);
    ctx.strokeStyle = lightColor;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(player.x, player.y, player.radius + 4, rotSpeed + Math.PI, rotSpeed + Math.PI * 1.6);
    ctx.strokeStyle = lightColor;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Solid inner core
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = lightColor;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.restore();
  };

  // Drag and click follow trigger events
  const handleMouseMoveOrTouch = (clientX: number, clientY: number) => {
    if (!canvasRef.current || isPaused || gameEnded || !isPlaying) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const mapX = clientX - rect.left;
    const mapY = clientY - rect.top;

    playerRef.current.isUsingMouse = true;
    playerRef.current.targetX = clamp(mapX, playerRef.current.radius, canvasRef.current.width - playerRef.current.radius);
    playerRef.current.targetY = clamp(mapY, playerRef.current.radius, canvasRef.current.height - playerRef.current.radius);
  };

  return (
    <div 
      ref={containerRef}
      className={`relative w-full h-full select-none cursor-crosshair overflow-hidden border border-stone-800 rounded-lg ${
        countdownStormActiveRef.current ? 'ring-2 ring-red-500/30' : ''
      }`}
      onMouseMove={(e) => handleMouseMoveOrTouch(e.clientX, e.clientY)}
      onTouchMove={(e) => {
        if (e.touches && e.touches[0]) {
          handleMouseMoveOrTouch(e.touches[0].clientX, e.touches[0].clientY);
          // prevent scrolling on mobile devices while dragging
          if (e.cancelable) e.preventDefault();
        }
      }}
    >
      <canvas 
        ref={canvasRef} 
        className="block w-full h-full"
      />

      {/* Mode Overlay alerts */}
      {countdownStormActiveRef.current && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-red-600/10 text-red-500 border border-red-500/20 text-xs font-mono font-bold rounded-full animate-pulse tracking-widest flex items-center gap-1.5 shadow-lg shadow-red-950/25">
          ⛈️ DANGER: ACTIVE COUNTDOWN STORM DETECTED
        </div>
      )}
    </div>
  );
}
