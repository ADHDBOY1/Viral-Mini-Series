import React, { useState, useEffect } from 'react';
import { DramaConcept, DramaScript, SavedItem } from './types';
import { NichePresetSelector, NICHE_PRESETS } from './components/NichePresetSelector';
import { ConceptCard } from './components/ConceptCard';
import { ScriptViewer } from './components/ScriptViewer';
import {
  Film,
  Sparkles,
  Flame,
  Swords,
  Heart,
  TrendingUp,
  DollarSign,
  Shield,
  Layers,
  Copy,
  Plus,
  Play,
  RotateCw,
  Terminal,
  Clock,
  ThumbsUp,
  Share2,
  Trash2,
  AlertTriangle,
  Lightbulb,
  ExternalLink,
  ChevronRight,
  ClipboardCheck,
  Clipboard,
  Video,
  BarChart2,
  Key,
  X,
  RotateCcw
} from 'lucide-react';

const HOOK_TIPS = [
  "Visual Shock: Start the video mid-slap or with a dropped stack of $100 bills in the first 1.5 seconds.",
  "Sound Design: Use high-frequency dramatic violins (Hans Zimmer style) in the background.",
  "Loop Trap: Make the last character dialogue end on an unanswered question so the replay flows seamlessly.",
  "Character Framing: Put the villain in extremely expensive clothes to augment user contempt.",
  "Extreme Text Overlay: Write clickable captions like 'He didn't know she was the CEO...' in bright yellow."
];

export default function App() {
  const [selectedNiche, setSelectedNiche] = useState('drama');
  
  // Inspiration states
  const [inspirationDirection, setInspirationDirection] = useState('');
  const [isGeneratingConcepts, setIsGeneratingConcepts] = useState(false);
  const [concepts, setConcepts] = useState<DramaConcept[]>([]);

  // Script Gen states
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [activeScript, setActiveScript] = useState<DramaScript | null>(null);

  // Saved / History items
  const [savedItems, setSavedItems] = useState<SavedItem[]>([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Dynamic visualizer states
  const [tensionMeter, setTensionMeter] = useState(98);
  const [heatLevels, setHeatLevels] = useState([35, 60, 85, 70, 95]);
  const [activeTipIdx, setActiveTipIdx] = useState(0);

  // BYOK specific states
  const [showByokModal, setShowByokModal] = useState(false);
  const [byokInput, setByokInput] = useState('');
  const [copiedPrompt, setCopiedPrompt] = useState<'character' | 'ambient' | null>(null);

  // Load saved configurations from LocalStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('viral_architect_saves');
      if (stored) {
        setSavedItems(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load drafts:", e);
    }

    // Periodically update some heat map metrics for a live immersive feel
    const interval = setInterval(() => {
      setHeatLevels(prev => prev.map(level => {
        const delta = Math.floor(Math.random() * 15) - 7;
        return Math.max(20, Math.min(100, level + delta));
      }));
      setTensionMeter(prev => {
        const delta = Math.floor(Math.random() * 5) - 2;
        return Math.max(90, Math.min(100, prev + delta));
      });
    }, 4500);

    // Tip cycler
    const tipInterval = setInterval(() => {
      setActiveTipIdx(prev => (prev + 1) % HOOK_TIPS.length);
    }, 8000);

    return () => {
      clearInterval(interval);
      clearInterval(tipInterval);
    };
  }, []);

  // Save items to LocalStorage
  const saveToLocal = (updated: SavedItem[]) => {
    setSavedItems(updated);
    localStorage.setItem('viral_architect_saves', JSON.stringify(updated));
  };

  const handleSaveApiKey = () => {
    if (byokInput.trim()) {
      localStorage.setItem('gemini_user_key', byokInput.trim());
      setShowByokModal(false);
      setErrorMessage('');
    }
  };

  // Select Niche/Category
  const handleNicheSelect = async (id: string, suggestedPrompt?: string) => {
    setSelectedNiche(id);
    const preset = NICHE_PRESETS.find(p => p.id === id);
    if (!preset) return;

    const nextDirection = `Generate a concept focusing on: ${preset.description}`;
    setInspirationDirection(nextDirection);
  };

  // Call API for Concept Generation (Inspiration Mode - Manual Button)
  const handleGenerateConcepts = async () => {
    setIsGeneratingConcepts(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const resp = await fetch("/api/generate-concepts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          niche: NICHE_PRESETS.find(p => p.id === selectedNiche)?.name || selectedNiche,
          description: inspirationDirection,
          apiKey: localStorage.getItem('gemini_user_key') || ''
        })
      });

      const json = await resp.json();
      if (!json.success) {
        throw new Error(json.error || "Generation endpoint failed.");
      }

      setConcepts(json.data);
      setSuccessMessage("Generated a new concept with full episode arcs!");

      // Auto save concept pack to local history
      const newSaved: SavedItem = {
        id: 'concepts_' + Date.now(),
        type: 'concept_pack',
        title: `Pack: ${json.data[0]?.title || 'Viral Ideas'}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        niche: selectedNiche,
        payload: json.data
      };
      
      setSavedItems(prev => {
        const updated = [newSaved, ...prev];
        localStorage.setItem('viral_architect_saves', JSON.stringify(updated));
        return updated;
      });

    } catch (err: any) {
      console.error(err);
      if (err.message && (err.message.toUpperCase().includes("API_KEY") || err.message.toUpperCase().includes("API KEY") || err.message.includes("403") || err.message.includes("400"))) {
        localStorage.removeItem('gemini_user_key');
        setByokInput('');
        setShowByokModal(true);
      }
      setErrorMessage(err.message || "Failed to contact Gemini engine.");
    } finally {
      setIsGeneratingConcepts(false);
    }
  };

  // ADHD BOY seeds list for endless variations
  const VIRAL_SEED_MODIFIERS = [
    "unbelievable secret identity swap",
    "instant dynamic public corporate lobby karma",
    "extreme double-agent sister plot betrayal",
    "unexpected ancient trust-fund keycard shift",
    "arrogant boss getting fired by their assistant",
    "silent developer genius saving the multi-billion contract",
    "fake contracted spouse secretly owning the supreme bank",
    "dropped golden keycard reveals absolute royalty status",
    "the most dramatic reversal of high and low society fortunes"
  ];

  // Core addition: Generate Another Option that mixes a random niche and specific modifier
  const handleGenerateAnother = async () => {
    setIsGeneratingConcepts(true);
    setErrorMessage('');
    setSuccessMessage('');

    const randomNiche = NICHE_PRESETS[Math.floor(Math.random() * NICHE_PRESETS.length)];
    const randomModifier = VIRAL_SEED_MODIFIERS[Math.floor(Math.random() * VIRAL_SEED_MODIFIERS.length)];
    const nextDir = `Create a totally fresh concept exploring: ${randomModifier}. Format as: ${randomNiche.description}`;
    
    setSelectedNiche(randomNiche.id);
    setInspirationDirection(nextDir);

    setSuccessMessage(`ADHD BOY is discovering other fantastic ideas with modifier: "${randomModifier}"...`);

    try {
      const resp = await fetch("/api/generate-concepts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          niche: randomNiche.name,
          description: nextDir,
          apiKey: localStorage.getItem('gemini_user_key') || ''
        })
      });

      const json = await resp.json();
      if (!json.success) {
        throw new Error(json.error || "Generation failed.");
      }

      setConcepts(json.data);
      setSuccessMessage(`ADHD BOY search completed! We have a new viral idea with the twist: "${randomModifier}"!`);

      // Auto save concept pack to local history
      const newSaved: SavedItem = {
        id: 'concepts_' + Date.now(),
        type: 'concept_pack',
        title: `Alternative Pack: ${json.data[0]?.title || 'Viral Ideas'}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        niche: randomNiche.id,
        payload: json.data
      };
      
      setSavedItems(prev => {
        const updated = [newSaved, ...prev];
        localStorage.setItem('viral_architect_saves', JSON.stringify(updated));
        return updated;
      });

    } catch (err: any) {
      console.error(err);
      if (err.message && (err.message.toUpperCase().includes("API_KEY") || err.message.toUpperCase().includes("API KEY") || err.message.includes("403") || err.message.includes("400"))) {
        localStorage.removeItem('gemini_user_key');
        setByokInput('');
        setShowByokModal(true);
      }
      setErrorMessage(err.message || "Failed to generate alternatives from ADHD BOY.");
    } finally {
      setIsGeneratingConcepts(false);
    }
  };

  // Convert concept to premise AND automatically trigger full screenplay drafting!
  const handleSelectConceptForScript = async (concept: DramaConcept) => {
    const customPremise = `A series titled "${concept.title}". Logline: ${concept.logline}`;
    const customNiche = concept.targetNiche;
    
    setIsGeneratingScript(true);
    setErrorMessage('');
    setSuccessMessage(`Selected concept: "${concept.title}"! Automatically generating full script...`);

    try {
      const resp = await fetch("/api/generate-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          premise: customPremise,
          niche: customNiche,
          characterNotes: "Generated dynamically from concept cards",
          apiKey: localStorage.getItem('gemini_user_key') || ''
        })
      });

      const json = await resp.json();
      if (!json.success) {
        throw new Error(json.error || "Failed to compile the script automatically.");
      }

      const scriptData: DramaScript = {
        id: 'script_' + Date.now(),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        title: json.data.title,
        logline: json.data.logline,
        episodes: json.data.episodes
      };

      setActiveScript(scriptData);
      setSuccessMessage(`Script for "${scriptData.title}" was automatically generated successfully! You can read it below.`);

      // Save script to local history
      const newSaved: SavedItem = {
        id: scriptData.id,
        type: 'full_script',
        title: scriptData.title,
        timestamp: scriptData.timestamp,
        niche: customNiche,
        payload: scriptData
      };
      
      setSavedItems(prev => {
        const updated = [newSaved, ...prev];
        localStorage.setItem('viral_architect_saves', JSON.stringify(updated));
        return updated;
      });

    } catch (err: any) {
      console.error(err);
      if (err.message && (err.message.toUpperCase().includes("API_KEY") || err.message.toUpperCase().includes("API KEY") || err.message.includes("403") || err.message.includes("400"))) {
        localStorage.removeItem('gemini_user_key');
        setByokInput('');
        setShowByokModal(true);
      }
      setErrorMessage(err.message || "Automatic script generation failed. Verify if GEMINI_API_KEY is configured correctly.");
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const handleReset = () => {
    setActiveScript(null);
    setConcepts([]);
    setInspirationDirection('');
    setSelectedNiche('drama');
    setErrorMessage('');
    setSuccessMessage('');
  };

  // Load Saved draft
  const handleLoadSavedItem = (item: SavedItem) => {
    if (item.type === 'concept_pack') {
      setConcepts(item.payload);
      setActiveScript(null);
      setSelectedNiche(item.niche);
      setSuccessMessage(`Loaded concept pack: "${item.title}"`);
    } else {
      setActiveScript(item.payload);
      setSuccessMessage(`Loaded production draft: "${item.payload.title}"`);
    }
  };

  // Delete saved item
  const handleDeleteSavedItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const filtered = savedItems.filter(item => item.id !== id);
    saveToLocal(filtered);
    setSuccessMessage("Deleted draft from history.");
  };

  return (
    <div className="w-full min-h-screen bg-[#050505] text-slate-300 flex flex-col overflow-x-hidden border-4 border-[#1a1a1c] selection:bg-red-600 selection:text-white">
      
      {/* Immersive Header */}
      <header className="h-16 border-b border-[#222] bg-[#0d0d0f] flex items-center justify-between px-4 md:px-8 shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-red-600 flex items-center justify-center font-bold text-black text-xl rounded shadow-[0_0_10px_rgba(220,38,38,0.4)] animate-bounce">
            V
          </div>
          <div>
            <h1 className="text-sm md:text-lg font-display font-black tracking-widest text-white uppercase flex items-center gap-2 leading-none">
              VIRAL MINI-SERIES <span className="text-red-500">ARCHITECT</span>
            </h1>
            <span className="text-[9px] font-mono font-bold text-yellow-400 tracking-wider uppercase block mt-0.5">
              ⚡ Created by ADHD BOY
            </span>
          </div>
        </div>

        {/* Global Controls */}
        <div className="flex items-center gap-4">
          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] md:text-xs font-mono font-bold uppercase tracking-wider text-slate-400 hover:text-white hover:bg-[#1a1a1c] border border-transparent hover:border-slate-800 rounded transition"
            title="Reset to fresh state"
          >
            <RotateCcw size={12} className="text-red-500" />
            <span className="hidden sm:inline">Reset</span>
          </button>
          <button
            onClick={() => setShowByokModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] md:text-xs font-mono font-bold uppercase tracking-wider text-slate-400 hover:text-yellow-400 hover:bg-[#1a1a1c] border border-transparent hover:border-slate-800 rounded transition"
            title="Set Custom API Key"
          >
            <Key size={12} />
            <span className="hidden sm:inline">API Key</span>
          </button>
        </div>
      </header>

      {/* Main Screen split */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden min-h-0">
        
        {/* Left Sidebar: Saved Archetypes / History & Heat Maps */}
        <aside className="w-full lg:w-64 bg-[#0a0a0c] border-b lg:border-b-0 lg:border-r border-[#1a1a1c] p-4 flex flex-col shrink-0">
          
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[10px] text-slate-500 uppercase tracking-widest font-black">
              System Draft Book
            </h2>
            <span className="text-[9px] px-1.5 py-0.5 bg-[#1a1a1a] text-slate-400 rounded font-mono">
              {savedItems.length} SAVES
            </span>
          </div>

          {/* Saved elements history items */}
          <div className="space-y-2 max-h-56 lg:max-h-none lg:flex-1 overflow-y-auto pr-1">
            {savedItems.length === 0 ? (
              <div className="p-4 border border-dashed border-[#1a1a1c] rounded bg-black/40 text-center">
                <p className="text-[11px] text-slate-600 leading-normal font-sans">
                  Saves will automatically appear here once concepts or screenplays are produced.
                </p>
              </div>
            ) : (
              savedItems.map((item) => {
                const isActive = (item.type === 'concept_pack' && !activeScript) || 
                                 (item.type === 'full_script' && activeScript?.title === item.title);
                return (
                  <div
                    key={item.id}
                    id={`history-item-${item.id}`}
                    onClick={() => handleLoadSavedItem(item)}
                    className={`p-3 bg-[#0d0d0f] border rounded cursor-pointer transition-all duration-200 group flex items-start gap-2 relative ${
                      isActive
                        ? 'border-red-900/40 bg-[#131315] border-l-2 border-l-red-600'
                        : 'border-[#1a1a1c] hover:bg-[#131315]/70 hover:border-[#333]'
                    }`}
                  >
                    <span className="p-1 rounded bg-[#1a1a1c] text-rose-500 mt-0.5 shrink-0">
                      {item.type === 'concept_pack' ? <Layers size={11} /> : <Film size={11} />}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-white truncate group-hover:text-red-500 transition-colors uppercase font-mono">
                        {item.title}
                      </p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[9px] text-[#888] font-mono break-all capitalize font-sans">
                          {item.niche.replace('_', ' ')}
                        </span>
                        <span className="text-[8px] text-slate-500 font-mono">• {item.timestamp}</span>
                      </div>
                    </div>

                    {/* Delete handler */}
                    <button
                      type="button"
                      onClick={(e) => handleDeleteSavedItem(item.id, e)}
                      className="p-1 text-slate-600 hover:text-red-500 hover:bg-black/40 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Delete draft"
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                );
              })
            )}

            {/* Default archetype slots as immediate helpers */}
            <div className="pt-4 border-t border-[#1a1a1c] mt-4">
              <h3 className="text-[9px] font-mono text-slate-600 uppercase tracking-widest mb-2 font-black">
                Core Archetype Niches
              </h3>
              <div className="space-y-1">
                {NICHE_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    id={`niche-quick-${p.id}`}
                    type="button"
                    onClick={() => handleNicheSelect(p.id, p.suggestedPrompt)}
                    className={`w-full text-left p-2 rounded text-[11px] font-medium flex items-center justify-between transition-colors ${
                      selectedNiche === p.id && !activeScript
                        ? 'bg-red-950/20 text-red-400 border border-red-500/10'
                        : 'text-slate-400 hover:bg-[#131315]/50 hover:text-white'
                    }`}
                  >
                    <span>{p.name}</span>
                    <ChevronRight size={10} className="opacity-40" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Prompts */}
          <div className="mt-4 lg:mt-auto pt-4 border-t border-[#1a1a1c] space-y-3">
            <button
              onClick={() => {
                navigator.clipboard.writeText(`Using the uploaded image as the sole visual reference, generate a complete 
character model sheet that faithfully replicates the exact art style, 
rendering technique, color palette, texture quality, and realism level 
shown in the reference — no stylistic deviation.

Layout: two rows on a plain neutral background.

Row 1 — Full body turnaround (four panels, left to right):
Front view / Left profile / Right profile / Back view
Subject stands in a relaxed A-pose throughout. Maintain identical scale, 
proportions, and silhouette clarity across all four panels. Head height 
must align horizontally. Anatomy accurate, spacing even, panel edges clean.

Row 2 — Portrait close-ups (three panels, left to right, centered 
beneath row 1):
Front portrait / Left profile portrait / Right profile portrait
Facial scale consistent across all three. High detail, same crop depth.

Lighting rules: single consistent light source direction, same intensity 
and softness in every panel. Natural controlled shadows only — no dramatic 
mood shifts, no competing light sources between views.

Identity must be locked: same face, same features, same colors, zero 
variation between panels. No text labels. No watermarks. No background 
elements. Output sharp, print-ready.`);
                setSuccessMessage("CHARACTER 360 prompt copied to clipboard!");
                setCopiedPrompt('character');
                setTimeout(() => setCopiedPrompt(null), 2000);
              }}
              className={`w-full px-4 py-3 border rounded-lg text-[10px] font-mono font-bold tracking-widest uppercase transition-all flex items-center justify-between group shadow-sm ${
                copiedPrompt === 'character' 
                  ? 'bg-green-900/40 text-green-400 border-green-500/50' 
                  : 'bg-[#111113] hover:bg-black border-[#1a1a1c] hover:border-red-600/50 text-slate-300'
              }`}
            >
              <span>CHARACTER 360</span>
              {copiedPrompt === 'character' ? (
                <ClipboardCheck size={14} className="text-green-500" />
              ) : (
                <Clipboard size={14} className="text-slate-600 group-hover:text-red-500" />
              )}
            </button>

            <button
              onClick={() => {
                navigator.clipboard.writeText(`Using the uploaded image as the sole reference, generate a complete 
environment breakdown sheet that faithfully matches the exact visual style, 
color grading, lighting mood, texture quality, and realism level of the 
reference — no stylistic deviation.

Layout: two rows of four panels each, clean neutral border separating 
panels, all on a dark or neutral background.

Row 1 — Establishing & wide views (four panels, left to right):
Full wide establishing shot / Slight left angle wide / Slight right angle 
wide / Elevated overhead or high angle view
Capture the full scope of the environment. Consistent horizon line where 
applicable. Same time of day, same weather, same light direction across 
all four.

Row 2 — Detail & texture close-ups (four panels, left to right):
Foreground detail / Mid-ground focal point / Background depth element / 
Signature texture or surface close-up
Each panel isolates one specific environmental detail at high magnification. 
Sharp focus, no depth-of-field blur unless present in the reference.

Lighting rules: locked to the reference — same color temperature, same 
shadow direction, same atmospheric haze or clarity level in every panel. 
No mood shifts between panels.

Environment must feel continuous: all 8 panels read as the same location, 
same moment, same world. No text labels. No watermarks. No added elements 
not present in the reference. Output crisp, print-ready, even spacing 
between all panels.`);
                setSuccessMessage("AMBIENT 360 prompt copied to clipboard!");
                setCopiedPrompt('ambient');
                setTimeout(() => setCopiedPrompt(null), 2000);
              }}
              className={`w-full px-4 py-3 border rounded-lg text-[10px] font-mono font-bold tracking-widest uppercase transition-all flex items-center justify-between group shadow-sm ${
                copiedPrompt === 'ambient' 
                  ? 'bg-green-900/40 text-green-400 border-green-500/50' 
                  : 'bg-[#111113] hover:bg-black border-[#1a1a1c] hover:border-red-600/50 text-slate-300'
              }`}
            >
              <span>AMBIENT 360</span>
              {copiedPrompt === 'ambient' ? (
                <ClipboardCheck size={14} className="text-green-500" />
              ) : (
                <Clipboard size={14} className="text-slate-600 group-hover:text-red-500" />
              )}
            </button>
          </div>
        </aside>

        {/* Center Main Screen: Interactive Editor Stage */}
        <section className="flex-1 p-4 md:p-6 lg:p-8 overflow-y-auto bg-[radial-gradient(circle_at_top,_#1a1010_0%,_#050505_70%)] flex flex-col min-h-0">
          
          {/* Diagnostic banner */}
          {errorMessage && (
            <div className="mb-4 p-4 bg-red-950/40 border border-red-500/30 rounded-lg text-sm text-red-400 flex items-start gap-2.5 shadow-lg animate-fadeIn">
              <AlertTriangle size={18} className="shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Generation Constraint Triggered</p>
                <p className="text-xs text-red-300/80 mt-0.5">{errorMessage}</p>
                <p className="text-[10px] font-mono text-slate-500 mt-2">
                  Please check your connection and verify the <span className="text-red-400">GEMINI_API_KEY</span> is active in AI Studio UI Secrets.
                </p>
              </div>
            </div>
          )}

          {successMessage && (
            <div className="mb-4 p-3 bg-emerald-950/20 border border-emerald-500/20 rounded-lg text-xs text-emerald-400 flex items-center gap-2 animate-fadeIn">
              <ClipboardCheck size={14} className="text-emerald-500" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Main Content Area */}
          {!activeScript ? (
            <div className="space-y-6 flex-1 flex flex-col min-h-0">
              
              {/* Inspiration Intro */}
              <div className="mb-2">
                <h2 className="text-3xl font-serif italic text-white tracking-wide">
                  Micro-Drama Inspiration Node
                </h2>
                <p className="text-slate-400 text-xs md:text-sm mt-1">
                  Co-pilot with a legendary TikTok/Reels showrunner to structure recursive, addictive, high-retention concepts.
                </p>
              </div>

              {/* Niche Selector */}
              <div className="bg-[#0b0c10]/40 backdrop-blur-md p-4 rounded-xl border border-gray-900">
                <div className="flex items-center gap-1.5 mb-3">
                  <Sparkles size={14} className="text-yellow-400 animate-pulse" />
                  <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-slate-200">
                    Step 1: Choose Your Dramatic Niche
                  </h3>
                </div>
                <NichePresetSelector selectedNiche={selectedNiche} onSelect={handleNicheSelect} />
              </div>

              {/* Input details */}
              <div className="bg-[#0b0c10]/40 p-5 rounded-xl border border-gray-900 flex flex-col md:flex-row gap-4 items-end">
                <div className="flex-1 w-full space-y-2">
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block font-bold">
                    Step 2: Add Custom Script Direction, Plot Keywords or Secret twists (Optional)
                  </label>
                  <textarea
                    value={inspirationDirection}
                    onChange={(e) => setInspirationDirection(e.target.value)}
                    placeholder="e.g., A betrayal where the husband is framed for corporate fraud, but returns backed by an elite shadow corporation..."
                    rows={2}
                    className="w-full bg-[#050505] text-slate-200 p-3 rounded-lg border border-slate-800 text-xs font-sans focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600/30 transition resize-none"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                  <button
                    type="button"
                    onClick={handleGenerateConcepts}
                    disabled={isGeneratingConcepts || isGeneratingScript}
                    className="w-full sm:w-auto px-6 py-4 bg-red-600 hover:bg-red-700 disabled:bg-red-950 disabled:text-slate-500 hover:shadow-[0_0_20px_rgba(220,38,38,0.35)] text-white font-black uppercase text-xs tracking-widest rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer font-sans"
                  >
                    {isGeneratingConcepts ? (
                      <>
                        <RotateCw size={14} className="animate-spin" />
                        <span>Synthesizing Ideas...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles size={14} />
                        <span>GENERATE CONCEPT</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleGenerateAnother}
                    disabled={isGeneratingConcepts || isGeneratingScript}
                    className="w-full sm:w-auto px-6 py-4 bg-gray-950 hover:bg-gray-900 border border-red-500/30 text-yellow-400 font-black uppercase text-xs tracking-widest rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer font-sans hover:shadow-[0_0_15px_rgba(239,68,68,0.15)]"
                    title="Inspire me with other random concepts with smart ADHD BOY twists!"
                  >
                    <RotateCw size={14} className={isGeneratingConcepts ? "animate-spin" : ""} />
                    <span>Generate Another 🔄</span>
                  </button>
                </div>
              </div>

              {/* Concepts Stage results */}
              <div className="flex-1 min-h-0">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-slate-200">
                    <Layers size={14} className="text-red-500" />
                    <span>GENERATED MICRO-SERIES PITCHES</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500 italic">
                    Tip: Expand concepts beneath cards to view the complete episode arcs
                  </span>
                </div>

                {isGeneratingScript ? (
                  <div className="flex flex-col items-center justify-center py-16 text-center border-2 border-dashed border-red-900/50 rounded-xl bg-black/30">
                    <RotateCw size={32} className="text-red-500 mb-4 animate-spin" />
                    <p className="text-sm font-semibold text-white">Drafting Screenplay...</p>
                    <p className="text-xs text-red-400/80 mt-1">
                      Generating full script from the selected concept.
                    </p>
                  </div>
                ) : concepts.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 text-center border-2 border-dashed border-slate-900 rounded-xl bg-black/30">
                    <Video size={48} className="text-slate-800 mb-2" />
                    <p className="text-sm font-semibold text-slate-400">Your Concepts Stage is Empty</p>
                    <p className="text-xs text-slate-600 mt-1 max-w-sm">
                      Supply a custom direction or select an archetype niche to initialize the creative pipeline.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {concepts.map((concept, index) => (
                      <ConceptCard
                        key={index}
                        concept={concept}
                        onSelectForScript={handleSelectConceptForScript}
                      />
                    ))}
                  </div>
                )}
              </div>

            </div>
          ) : (
            <div className="flex-1 flex flex-col min-h-0 space-y-4">
               <div className="flex justify-between items-center mb-2">
                 <button 
                  onClick={() => setActiveScript(null)}
                  className="px-4 py-2 border border-[#2d2d30] hover:bg-[#1a1a1c] rounded text-xs font-mono font-bold text-slate-400 transition"
                 >
                   ← BACK TO CONCEPTS
                 </button>
               </div>
               <ScriptViewer script={activeScript} />
            </div>
          )}

        </section>

        {/* Right Sidebar: Active Stats, Series Timeline Tracker, Professional Optimization Tips */}
        <aside className="w-full lg:w-72 bg-[#0d0d0f] lg:border-l border-[#1a1a1c] p-6 flex flex-col space-y-6 shrink-0">
          
          {/* Metadata Archetype */}
          <div className="space-y-3">
            <h4 className="text-[10px] text-slate-500 uppercase font-black tracking-widest">
              Live Architecture Metrics
            </h4>
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-[#1a1a1c] p-3 rounded border border-gray-900">
                <p className="text-[10px] text-slate-500 font-mono">Pacing Model</p>
                <p className="text-sm font-bold text-white uppercase font-sans">Fast-Paced</p>
              </div>
              <div className="bg-[#1a1a1c] p-3 rounded border border-gray-900">
                <p className="text-[10px] text-slate-500 font-mono">Dialogue Rate</p>
                <p className="text-sm font-bold text-white uppercase font-sans">Snappy Cues</p>
              </div>
              <div className="bg-[#1a1a1c] p-3 rounded border border-gray-900">
                <p className="text-[10px] text-slate-500 font-mono">Target Platform</p>
                <p className="text-sm font-bold text-[#d4af37] font-mono">Shorts/TikTok</p>
              </div>
              <div className="bg-[#1a1a1c] p-3 rounded border border-gray-900">
                <p className="text-[10px] text-slate-500 font-mono">Loop Strength</p>
                <p className="text-sm font-bold text-red-500 font-sans tracking-tight">Peak 98.7%</p>
              </div>
            </div>
          </div>

          {/* Timeline list of Episodes */}
          <div className="space-y-3">
            <h4 className="text-[10px] text-slate-500 uppercase font-black tracking-widest">
              Active Production Timeline
            </h4>
            
            <div className="space-y-1 bg-black/40 rounded border border-[#1a1a1c] p-2 min-h-[140px]">
              {!activeScript ? (
                // Concept timeline display
                <div className="space-y-2">
                  <span className="text-[9px] uppercase font-mono text-slate-600 block px-1">Selected Concept Index</span>
                  {concepts.length > 0 ? (
                    <div className="space-y-1">
                      <div className="p-1 px-2 text-xs bg-red-950/20 rounded border border-red-950 text-white font-bold truncate">
                        🎬 {concepts[0].title}
                      </div>
                      <div className="space-y-1 pl-2">
                        {concepts[0].episodes.map(ep => (
                          <div key={ep.episodeNumber} className="flex items-center justify-between p-1.5 text-[10px] border-b border-[#111] last:border-0 font-mono">
                            <span className="text-slate-400 truncate max-w-[120px]">Ep {ep.episodeNumber}: {ep.episodeTitle}</span>
                            <span className="text-red-500 text-[8px] font-bold uppercase shrink-0">Cliffhanger</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p className="text-[10px] text-slate-600 italic p-3 text-center">No timeline active</p>
                  )}
                </div>
              ) : (
                // Active script timeline display
                <div className="space-y-1.5">
                  {activeScript ? (
                    <>
                      <div className="p-1 px-2 text-xs bg-[#111] text-red-500 font-mono font-bold truncate rounded">
                        🎬 {activeScript.title}
                      </div>
                      {activeScript.episodes.map(ep => (
                        <div key={ep.episodeNumber} className="flex items-center justify-between p-2 text-[10px] border-b border-[#1e1e24] last:border-bdone bg-[#050505]">
                          <span className="text-white font-mono shrink-0">EP {ep.episodeNumber}</span>
                          <span className="text-slate-400 truncate max-w-[124px] text-right font-sans italic">"{ep.episodeTitle}"</span>
                          <span className="text-red-500 text-[8px] font-mono tracking-tight uppercase border border-red-600/30 px-1 rounded animate-pulse">
                            TWISTED
                          </span>
                        </div>
                      ))}
                    </>
                  ) : (
                    <div className="space-y-1 text-slate-600 text-center p-4">
                      <p className="text-[10px]">No screenplay loaded</p>
                      <p className="text-[9px] text-slate-700">Autofill or type a premise in the script panel to map out the loop timeline.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Social Media Algorithm Tip - Cycle animation simulation */}
          <div className="mt-auto p-4 bg-red-600/10 border border-red-600/30 rounded-lg relative overflow-hidden group">
            <div className="absolute right-2 top-2 bg-red-600/20 p-1 rounded">
              <Lightbulb size={12} className="text-red-400" />
            </div>
            
            <p className="text-[10px] text-red-500 font-black uppercase mb-1 tracking-wider italic flex items-center gap-1">
              PRO VIRAL RULE:
            </p>
            <p className="text-[10px] text-slate-300 leading-relaxed font-mono transition-all duration-300">
              {HOOK_TIPS[activeTipIdx]}
            </p>
          </div>

        </aside>

      </div>

      {/* Immersive Footer */}
      <footer className="h-8 bg-red-600 flex items-center px-4 md:px-8 justify-between shrink-0 select-none">
        <div className="text-[10px] font-black text-black uppercase tracking-widest flex items-center gap-1">
          <Terminal size={11} />
          <span>System State: Creative Synthesis Active</span>
        </div>
        <div className="flex space-x-4 md:space-x-8 text-[10px] font-black text-black uppercase tracking-tight">
          <span className="hidden sm:inline">Pacing Optimization: Snappy dialogue</span>
          <span className="hidden md:inline">Engine: ADHD BOY SYSTEM</span>
          <span>Tension Factor: {tensionMeter}%</span>
          <span>Shareability Ind: High</span>
        </div>
      </footer>

      {/* BYOK Modal Overlay */}
      {showByokModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#0b0c10] border border-gray-800 rounded-2xl w-full max-w-md p-6 shadow-[0_0_40px_rgba(220,38,38,0.15)] flex flex-col">
              <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-600/20 text-red-500 rounded-lg flex items-center justify-center shrink-0">
                <Shield size={20} />
              </div>
              <div className="flex-1">
                <h3 className="text-white text-lg font-bold font-display tracking-wide">Bring Your Own Key</h3>
                <p className="text-yellow-400 text-[10px] font-mono tracking-widest uppercase">Secure Storage Mode</p>
              </div>
              <button 
                type="button" 
                onClick={() => setShowByokModal(false)}
                className="p-2 text-slate-500 hover:text-white hover:bg-slate-800 rounded bg-transparent transition-colors"
              >
                <X size={16} />
              </button>
            </div>
            
            <p className="text-sm text-slate-400 mb-5 leading-relaxed">
              To power the <strong>Viral Mini-Series Architect</strong>, you need to provide your personal Gemini API Key. It is stored securely in your browser's local storage and only used per-request.
            </p>

            <div className="space-y-4 mb-6">
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-slate-500 uppercase font-black">Gemini API Key</label>
                <input
                  type="password"
                  value={byokInput}
                  onChange={(e) => setByokInput(e.target.value)}
                  placeholder="AIzaSy..."
                  className="w-full bg-[#050505] border border-slate-800 text-slate-200 p-3 rounded-lg text-sm focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600/30 transition-all font-mono"
                />
              </div>
              <a 
                href="https://aistudio.google.com/app/apikey" 
                target="_blank" 
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] text-red-500 hover:text-red-400 transition-colors font-mono"
              >
                <ExternalLink size={10} /> Get your API key from Google AI Studio
              </a>
            </div>

            <button
              type="button"
              onClick={handleSaveApiKey}
              disabled={!byokInput.trim()}
              className="w-full py-3.5 bg-red-600 hover:bg-red-700 disabled:bg-red-950 disabled:text-slate-500 font-black uppercase text-xs tracking-widest rounded-lg transition-all text-white flex items-center justify-center gap-2 font-sans"
            >
              Save & Start Architect <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
