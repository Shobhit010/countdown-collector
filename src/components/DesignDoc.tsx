import React, { useState } from 'react';
import { BookOpen, ShieldAlert, Cpu, Heart, Award, X, Sparkles, AlertCircle } from 'lucide-react';

interface DesignDocProps {
  onClose: () => void;
}

export default function DesignDoc({ onClose }: DesignDocProps) {
  const [activeTab, setActiveTab] = useState<'CONCEPT' | 'CLOCKS' | 'PSYCHOLOGY' | 'TECH'>('CONCEPT');

  const tabs = [
    { id: 'CONCEPT', label: '1. Vision & Concept', icon: BookOpen },
    { id: 'CLOCKS', label: '2. Clock Mechanics', icon: Award },
    { id: 'PSYCHOLOGY', label: '3. Behavioral Psychology', icon: Heart },
    { id: 'TECH', label: '4. Technical Architecture', icon: Cpu },
  ] as const;

  return (
    <div className="fixed inset-0 bg-[#070b12]/95 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto font-sans text-stone-200">
      <div className="bg-[#0b101b] w-full max-w-5xl rounded-xl border border-stone-800 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        
        {/* Header */}
        <div className="p-6 border-b border-stone-800 flex items-center justify-between bg-[#0e1626]">
          <div className="flex items-center gap-3">
            <span className="p-2 rounded bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </span>
            <div>
              <h2 className="text-xl font-bold tracking-tight font-mono text-white">COUNTDOWN COLLECTOR</h2>
              <p className="text-xs text-stone-400">AAA Interactive System Architecture & Game Design Document</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1 px-3 text-xs bg-stone-800 hover:bg-stone-700 hover:text-white rounded flex items-center gap-1.5 transition border border-stone-700"
          >
            <X className="w-3.5 h-3.5" /> Close Document
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="bg-[#090d16] p-2 border-b border-stone-800 flex flex-wrap gap-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 text-xs rounded transition border ${
                  active 
                    ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30 font-medium' 
                    : 'text-stone-400 border-transparent hover:text-stone-200 hover:bg-stone-800/40'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Document Content */}
        <div className="p-8 overflow-y-auto flex-1 space-y-6 text-sm leading-relaxed max-w-none text-stone-300">
          
          {activeTab === 'CONCEPT' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="space-y-2">
                <div className="text-xs uppercase tracking-wider text-yellow-500 font-mono font-semibold">Temporal Survival Economy</div>
                <h3 className="text-2xl font-semibold text-white tracking-tight">The Core Paradigm: lifespan as Currency</h3>
                <p>
                  In traditional game economies, time is a scoring variable or a passive constraint. In <strong>Countdown Collector</strong>, time is the <em>only physical resource</em>. The player’s total lifespan decreases each frame. Every motion, delay, hazard contact, or detour is a transaction paid in active microseconds. This forms a high-tension temporal economic feedback loop.
                </p>
                <blockquote className="border-l-2 border-yellow-500/50 pl-4 py-2 my-4 bg-yellow-500/5 italic text-stone-300">
                  "The game moves from chasing points to fighting mortal scarcity. Every tick of the clock is a direct subtraction of your remaining presence in the digital system."
                </blockquote>
              </div>

              <div className="grid md:grid-cols-2 gap-6 pt-4">
                <div className="bg-[#0d1424] p-4 rounded-lg border border-stone-800">
                  <h4 className="text-white font-semibold mb-2 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full"></span> The Six Phases of Progression
                  </h4>
                  <ul className="space-y-2 text-xs font-mono">
                    <li><strong className="text-yellow-400">Phase 1: Excitement</strong> — Fast navigation and visual marvel.</li>
                    <li><strong className="text-purple-400">Phase 2: Awareness</strong> — Direct realization of the relentless countdown speed.</li>
                    <li><strong className="text-red-400">Phase 3: Pressure</strong> — Survival is challenged; nearby resources decay.</li>
                    <li><strong className="text-orange-400">Phase 4: Desperation</strong> — Split-second attempts to obtain golden rewards block safe paths.</li>
                    <li><strong className="text-teal-400">Phase 5: Flow State</strong> — Cognitive sync. Motions become instinctive and predictive rather than reactive.</li>
                    <li><strong className="text-emerald-400">Phase 6: Mastery</strong> — Predicting spawning patterns, exploiting chain bonuses seamlessly.</li>
                  </ul>
                </div>

                <div className="bg-[#0d1424] p-4 rounded-lg border border-stone-800 flex flex-col justify-between">
                  <div>
                    <h4 className="text-white font-semibold mb-2">Artistic Direction: Sci-Fi Minimalism</h4>
                    <p className="text-xs">
                      Inspired by In Time (2011), Mirror's Edge, and AAA tactile user interfaces. Utilizing high contrast, custom glowing clock filaments, crisp display typography, ambient electronic soundscapes, and fluid vector-based motion design.
                    </p>
                  </div>
                  <div className="mt-4 pt-4 border-t border-stone-800/80 text-xs text-yellow-500/90 font-mono">
                    Aesthetically: Graphite dark backgrounds paired with vibrant neon light paths.
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'CLOCKS' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="space-y-2">
                <div className="text-xs uppercase tracking-wider text-yellow-500 font-mono font-semibold">Temporal Artifact Taxonomy</div>
                <h3 className="text-2xl font-semibold text-white tracking-tight">Clock Properties & Strategic Tradeoffs</h3>
                <p>
                  Clocks serve as spatial risk and reward vectors. Each clock type incorporates tailored math equations managing dynamic values:
                </p>
              </div>

              <div className="grid gap-4">
                <div className="bg-[#0d1424] p-4 rounded border border-stone-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="space-y-1">
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">COMMON CLOCK</span>
                    <h5 className="font-semibold text-white text-base">Simple Replenisher (+5 seconds)</h5>
                    <p className="text-stone-400 text-xs">Safe, highly predictable, and abundant. Forms the foundational rhythm of continuous survival.</p>
                  </div>
                  <div className="font-mono text-cyan-400 text-sm font-semibold border border-cyan-500/20 px-3 py-1 rounded bg-cyan-950/20">
                    p = 0.50 (Weight)
                  </div>
                </div>

                <div className="bg-[#0d1424] p-4 rounded border border-stone-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="space-y-1">
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-purple-500/20 text-purple-400 border border-purple-500/30">RARE CLOCK</span>
                    <h5 className="font-semibold text-white text-base">Extended Lifeline (+15 seconds)</h5>
                    <p className="text-stone-400 text-xs">Spawns further out. Requires strategic detours but provides significant breathing room.</p>
                  </div>
                  <div className="font-mono text-purple-400 text-sm font-semibold border border-purple-500/20 px-3 py-1 rounded bg-purple-950/20">
                    p = 0.20 (Weight)
                  </div>
                </div>

                <div className="bg-[#0d1424] p-4 rounded border border-stone-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="space-y-1">
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">GOLDEN CLOCK</span>
                    <h5 className="font-semibold text-white text-base">Ultimate Boon (+30 seconds)</h5>
                    <p className="text-stone-400 text-xs">High stakes, maximum relief. Frequently spawns in dangerous zones, demanding precise handling.</p>
                  </div>
                  <div className="font-mono text-amber-400 text-sm font-semibold border border-amber-500/20 px-3 py-1 rounded bg-amber-950/20">
                    p = 0.08 (Weight)
                  </div>
                </div>

                <div className="bg-[#0d1424] p-4 rounded border border-stone-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="space-y-1">
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-orange-500/20 text-orange-400 border border-orange-500/30">DECAYING CLOCK</span>
                    <h5 className="font-semibold text-white text-base">Dynamic Fast Decay (Max +20 seconds to +1 second)</h5>
                    <p className="text-stone-400 text-xs">Loses value over time. Triggers FOMO and immediate action, leading players into high-pressure states.</p>
                  </div>
                  <div className="font-mono text-orange-400 text-xs font-mono border border-orange-500/20 px-3 py-1 rounded bg-orange-950/20">
                    Value = 20 - (Elapsed * 2)
                  </div>
                </div>

                <div className="bg-[#0d1424] p-4 rounded border border-stone-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="space-y-1">
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-fuchsia-500/20 text-fuchsia-400 border border-fuchsia-500/30">PHANTOM CLOCK</span>
                    <h5 className="font-semibold text-white text-base">Blinking Temporal Anomalies (+12 seconds)</h5>
                    <p className="text-stone-400 text-xs">Appears suddenly and blinks. Disappears after 4 seconds to challenge fast tactical execution.</p>
                  </div>
                  <div className="font-mono text-fuchsia-400 text-sm font-semibold border border-fuchsia-500/20 px-3 py-1 rounded bg-fuchsia-950/20">
                    Blink Frequency: f = 5Hz
                  </div>
                </div>

                <div className="bg-[#0d1424] p-4 rounded border border-stone-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="space-y-1">
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-red-500/20 text-red-400 border border-red-500/30">CURSED CLOCK</span>
                    <h5 className="font-semibold text-white text-base">The Double-Edged Sword (+25 seconds / +1 Hazard Ring)</h5>
                    <p className="text-stone-400 text-xs">Instantly adds substantial seconds, but spawns dynamic Time Leeches nearby to hound your trajectory.</p>
                  </div>
                  <div className="font-mono text-red-400 text-sm font-semibold border border-red-500/20 px-3 py-1 rounded bg-red-950/20">
                    Instigates immediate pursuit
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'PSYCHOLOGY' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="space-y-2">
                <div className="text-xs uppercase tracking-wider text-yellow-500 font-mono font-semibold">User Experience Strategy</div>
                <h3 className="text-2xl font-semibold text-white tracking-tight">Eliciting the Temporal flow State</h3>
                <p>
                  Designing for adrenaline requires specific emotional anchors that keep users engaged in a tight, addictive loop.
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-4 font-sans text-xs">
                <div className="bg-[#090e19] p-4 rounded-lg border border-stone-800 space-y-2">
                  <h5 className="text-white font-semibold text-sm flex items-center gap-1.5 text-yellow-400">
                    <AlertCircle className="w-4 h-4" /> Loss Aversion
                  </h5>
                  <p className="text-stone-300">
                    Human psychology is 2x more sensitive to losing resources than acquiring them. By presenting current life as a rapidly ticking timer right at the center of focus, cognitive panic spikes. Players aren't collecting "points" — they are actively struggling to prevent death.
                  </p>
                </div>

                <div className="bg-[#090e19] p-4 rounded-lg border border-stone-800 space-y-2">
                  <h5 className="text-white font-semibold text-sm flex items-center gap-1.5 text-amber-500">
                    <Sparkles className="w-4 h-4" /> Ticking Auditory Synesthesia
                  </h5>
                  <p className="text-stone-300">
                    We use a dynamic synthesized heartbeat. When the countdown drops below 10 seconds, it triggers slow double-thumps. When it drops below 5s, the heartbeat shifts into double-tempo digital panic. This somatic physical feedback causes muscle acceleration.
                  </p>
                </div>

                <div className="bg-[#090e19] p-4 rounded-lg border border-stone-800 space-y-2">
                  <h5 className="text-white font-semibold text-sm flex items-center gap-1.5 text-cyan-400">
                    <Award className="w-4 h-4" /> Time Chain Momentum
                  </h5>
                  <p className="text-stone-300">
                    Rapid collection activates the <strong>Time Chain</strong>. This features progressive tiers (+1s, +5s, and a full Temporal Surge speed boost). The satisfaction of chaining rewards swift movement, helping players sink into a state of deep, satisfying focus.
                  </p>
                </div>
              </div>

              <div className="p-4 bg-yellow-500/5 rounded-lg border border-yellow-500/10 space-y-2">
                <h5 className="font-mono text-xs text-yellow-500 uppercase tracking-wider font-semibold">Aesthetic Integration</h5>
                <p className="text-stone-300 text-xs leading-relaxed">
                  To eliminate visual clutter, all notifications fade gracefully using particle streams that flow directly back into the player's core. The numbers on the screen float upwards like evaporating souls, emphasizing the ephemeral nature of every second spent.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'TECH' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="space-y-2">
                <div className="text-xs uppercase tracking-wider text-yellow-500 font-mono font-semibold">Mathematical Engineering</div>
                <h3 className="text-2xl font-semibold text-white tracking-tight">System Algorithms & Game Loop Specifications</h3>
                <p>
                  To deliver a production-ready, ultra-smooth 60 FPS experience, the technical architecture utilizes high-level engineering methodologies:
                </p>
              </div>

              <div className="space-y-4 font-mono text-xs text-stone-300 bg-[#060911] p-5 rounded-lg border border-stone-900 overflow-x-auto">
                <div>
                  <span className="text-yellow-400">// Temporal Spawner Weight Distribution Algorithm</span>
                  <pre className="text-stone-400 mt-1">
{`function spawnClock(playerScore, currentLevel) {
  const roll = Math.random();
  let selectedType = 'COMMON';
  
  if (roll < 0.08) selectedType = 'GOLDEN';
  else if (roll < 0.16) selectedType = 'DECAYING';
  else if (roll < 0.24) selectedType = 'PHANTOM';
  else if (roll < 0.32) selectedType = 'CURSED';
  else if (roll < 0.52) selectedType = 'RARE';
  
  // High difficulty increases decaying, phantom, and cursed rates
  const offset = Math.min(0.2, currentLevel * 0.02);
  // Spawns within safe player orbit margins...
}`}
                  </pre>
                </div>

                <div className="border-t border-stone-800/80 pt-4 mt-4">
                  <span className="text-cyan-400">// Adaptive Difficulty Scaling Logic</span>
                  <div className="text-stone-400 mt-1 leading-relaxed">
                    Lifespan decay is not linear across global runs.
                    <div className="my-2 bg-[#0a101d] p-3 text-stone-300 rounded border border-stone-800">
                      <strong>Decay Constant (d) = Baseline (1.0) × [1.0 + ln(Time Survived) × 0.12]</strong>
                    </div>
                    As you survive longer, the external universe contracts: clocks decay twice as fast, leeches run smarter, and traps activate rapidly.
                  </div>
                </div>

                <div className="border-t border-stone-800/80 pt-4 mt-4">
                  <span className="text-purple-400">// UI Performance Caching</span>
                  <p className="text-stone-400 mt-1 leading-relaxed">
                    Render calls utilize double buffering on the HTML5 Canvas. Elements like background grids are cached dynamically on an offscreen canvas to avoid redundant path calculations, keeping drawing routines highly efficient during complex motion bursts.
                  </p>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-stone-800 bg-[#090d16] flex justify-between items-center text-xs text-stone-500 font-mono">
          <span>CLASSIFIED RECURSIVE ARCHITECTURE (v1.0.4)</span>
          <span>© 2026 TEMPORAL VENTURES INC.</span>
        </div>

      </div>
    </div>
  );
}
