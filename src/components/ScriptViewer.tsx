import React, { useState, useEffect } from 'react';
import { DramaScript, ScriptEpisode } from '../types';
import { Clipboard, Check, Download, Video, Play, SkipForward, Flame, Sparkles, Wand2, Loader2 } from 'lucide-react';

interface ScriptViewerProps {
  script: DramaScript;
}

export const ScriptViewer: React.FC<ScriptViewerProps> = ({ script }) => {
  const [activeEpisodeIdx, setActiveEpisodeIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [veoPrompts, setVeoPrompts] = useState<Record<number, string>>({});
  const [isGeneratingVeo, setIsGeneratingVeo] = useState(false);

  const activeEpisode = script.episodes[activeEpisodeIdx];

  // Reset Veo prompts if a completely new script is loaded
  useEffect(() => {
    setVeoPrompts({});
  }, [script.id]);

  const handleGenerateVeoPrompts = async () => {
    if (veoPrompts[activeEpisodeIdx]) return; // Already generated
    
    setIsGeneratingVeo(true);
    try {
      const resp = await fetch("/api/generate-veo-episode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          script,
          episodeIndex: activeEpisodeIdx,
          apiKey: localStorage.getItem('gemini_user_key') || ''
        })
      });

      const json = await resp.json();
      if (!json.success) {
        throw new Error(json.error || "Failed to generate Veo prompts.");
      }

      setVeoPrompts(prev => ({
        ...prev,
        [activeEpisodeIdx]: json.text
      }));
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Failed to generate Veo prompts.");
    } finally {
      setIsGeneratingVeo(false);
    }
  };

  const handleCopyFullScript = () => {
    let text = `==================================================\n`;
    text += `TITLE: ${script.title.toUpperCase()}\n`;
    text += `LOGLINE: ${script.logline}\n`;
    text += `==================================================\n\n`;

    script.episodes.forEach((ep) => {
      text += `--------------------------------------------------\n`;
      text += `EPISODE ${ep.episodeNumber}: ${ep.episodeTitle.toUpperCase()}\n`;
      text += `--------------------------------------------------\n\n`;

      ep.scenes.forEach((sc) => {
        text += `[SCENE ${sc.sceneNumber}]\n`;
        text += `SETTING: ${sc.setting}\n`;
        text += `VISUALS/CAMERA: ${sc.visualAction}\n\n`;

        sc.dialogue.forEach((line) => {
          const cue = line.emotionalCue ? ` ${line.emotionalCue}` : '';
          text += `    ${line.characterName.toUpperCase()}${cue}\n`;
          text += `    "${line.text}"\n\n`;
        });
      });

      text += `🚨 EPISODE CLIFFHANGER:\n`;
      text += `>>> ${ep.cliffhanger}\n\n`;
    });

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadFile = () => {
    let text = `TITLE: ${script.title.toUpperCase()}\nLOGLINE: ${script.logline}\n\n`;
    script.episodes.forEach((ep) => {
      text += `\n=== EPISODE ${ep.episodeNumber}: ${ep.episodeTitle.toUpperCase()} ===\n\n`;
      ep.scenes.forEach((sc) => {
        text += `[SCENE ${sc.sceneNumber}] ${sc.setting}\n`;
        text += `Action: ${sc.visualAction}\n\n`;
        sc.dialogue.forEach((line) => {
          const cue = line.emotionalCue ? ` ${line.emotionalCue}` : '';
          text += `${line.characterName.toUpperCase()}${cue}: "${line.text}"\n`;
        });
        text += `\n`;
      });
      text += `🚨 CLIFFHANGER: ${ep.cliffhanger}\n`;
    });

    const element = document.createElement("a");
    const file = new Blob([text], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `${script.title.toLowerCase().replace(/\s+/g, '_')}_script.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  if (!script || !script.episodes || script.episodes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center border-2 border-dashed border-[#222] rounded-xl bg-black/40">
        <Video size={40} className="text-gray-600 mb-3 animate-pulse" />
        <h4 className="text-lg font-bold text-gray-400">No screenplays loaded</h4>
        <p className="text-xs text-gray-500 max-w-xs mt-1">Specify a premise above and let the Viral Mini-Series Architect draft your full micro-drama.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#0d0d0f]/60 backdrop-blur-md rounded-xl border border-red-900/20 overflow-hidden shadow-2xl">
      
      {/* Script Meta Banner */}
      <div className="p-6 bg-gradient-to-r from-red-950/20 to-black border-b border-[#1a1a1c] relative flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="absolute right-6 top-6 w-24 h-24 bg-red-600/5 rounded-full blur-2xl pointer-events-none" />
        
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[10px] bg-red-600/10 text-red-500 font-mono font-bold tracking-wider uppercase px-2 py-0.5 border border-red-500/20 rounded">
              SCREENPLAY RELEASE
            </span>
            <span className="text-xs text-gray-500 font-mono">
              {script.episodes.length} Episodes • 1-Min Pacing
            </span>
          </div>
          <h3 className="text-2xl font-display font-black text-white tracking-tight uppercase">
            {script.title}
          </h3>
          <p className="text-xs text-slate-400 mt-2 italic max-w-2xl leading-relaxed">
            "{script.logline}"
          </p>
        </div>

        {/* Global Toolbar */}
        <div className="flex items-center gap-2 self-start md:self-center shrink-0">
          <button
            type="button"
            onClick={handleCopyFullScript}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#121214] text-xs font-mono font-medium text-slate-300 rounded border border-[#222] hover:border-red-600/40 transition-all"
            title="Copy entire screenplay"
          >
            {copied ? (
              <>
                <Check size={13} className="text-emerald-500" />
                <span>COPIED</span>
              </>
            ) : (
              <>
                <Clipboard size={13} />
                <span>COPY SCRIPT</span>
              </>
            )}
          </button>
          
          <button
            type="button"
            onClick={handleDownloadFile}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600/10 text-xs font-mono font-medium text-red-400 rounded border border-red-600/30 hover:bg-red-600 hover:text-white transition-all shadow-[0_0_10px_rgba(220,38,38,0.1)]"
            title="Download TXT file"
          >
            <Download size={13} />
            <span className="hidden sm:inline">EXPORT .TXT</span>
          </button>
        </div>
      </div>

      {/* Episode Selector Reels */}
      <div className="flex overflow-x-auto p-3 bg-black/60 border-b border-[#1a1a1c] scrollbar-thin">
        <div className="flex items-center space-x-2">
          {script.episodes.map((ep, idx) => {
            const isSelected = idx === activeEpisodeIdx;
            return (
              <button
                key={ep.episodeNumber}
                id={`ep-tab-${ep.episodeNumber}`}
                type="button"
                onClick={() => setActiveEpisodeIdx(idx)}
                className={`px-4 py-2 rounded flex items-center gap-2 shrink-0 transition-all duration-200 text-xs font-mono group relative ${
                  isSelected
                    ? 'bg-red-600 text-white font-bold border border-red-500 shadow-[0_0_12px_rgba(220,38,38,0.35)]'
                    : 'bg-[#121215] text-slate-400 hover:bg-[#1b1b1e] hover:text-slate-200 border border-[#222]'
                }`}
              >
                <div className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white animate-pulse' : 'bg-red-600'}`} />
                <span>EPISODE {ep.episodeNumber}</span>
                {isSelected && (
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-8 h-[2px] bg-white rounded" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Primary Playback Area */}
      <div className="flex-1 overflow-y-auto p-6 md:p-8 bg-[#070709] bg-[radial-gradient(ellipse_at_bottom,_rgba(220,38,38,0.03)_0%,_transparent_75%)]">
        
        {/* Episode Header card */}
        <div className="mb-6 p-4 bg-[#111113] border-l-4 border-red-600 rounded-r shadow-md">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-mono text-red-500 uppercase font-black tracking-widest flex items-center gap-1">
              <Play size={10} className="fill-red-500" /> ACTIVE REEL
            </span>
            <span className="text-[10px] font-mono text-slate-500">EST. DURATION: 1:00 MIN</span>
          </div>
          <h4 className="text-lg font-display font-bold text-white uppercase tracking-tight">
            EPISODE {activeEpisode.episodeNumber}: {activeEpisode.episodeTitle}
          </h4>
        </div>

        {/* Scene Container */}
        <div className="space-y-8 max-w-3xl mx-auto screenplay-container text-slate-300">
          {activeEpisode.scenes.map((scene) => (
            <div key={scene.sceneNumber} className="relative bg-black/40 border border-[#1b1b1f] p-6 rounded-lg shadow-sm">
              
              {/* Scene Label flag */}
              <div className="absolute -top-3 left-4 px-3 py-0.5 bg-[#1a1a1e] border border-[#2e2e34] rounded-full text-[10px] font-mono font-bold text-white uppercase tracking-wider">
                SCENE {scene.sceneNumber}
              </div>

              {/* Setting / Header slugline */}
              <div className="font-mono font-bold text-white text-sm mb-4 border-b border-[#1b1b1f] pb-2 uppercase tracking-wide flex items-center gap-1.5">
                <span className="text-red-500">»</span> {scene.setting}
              </div>

              {/* Camera Movement or Action */}
              <div className="text-xs text-slate-400 italic font-sans leading-relaxed pl-3 border-l-2 border-red-600/30 mb-5 relative">
                {scene.visualAction}
              </div>

              {/* Character Dialogue Exchange */}
              <div className="space-y-4">
                {scene.dialogue && scene.dialogue.map((line, dIdx) => (
                  <div key={dIdx} className="flex flex-col items-center my-3">
                    
                    {/* Character Name in Center */}
                    <div className="font-mono text-xs font-bold text-white tracking-widest uppercase text-center">
                      {line.characterName}
                    </div>

                    {/* Optional Emotional cue */}
                    {line.emotionalCue && (
                      <div className="text-[11px] text-red-400 font-sans italic text-center text-slate-500 leading-none">
                        {line.emotionalCue}
                      </div>
                    )}

                    {/* Dialogue Line block on narrow centered column */}
                    <div className="max-w-md text-sm text-gray-100 text-center select-all py-1 font-mono leading-relaxed mt-1">
                      "{line.text}"
                    </div>

                  </div>
                ))}
              </div>

            </div>
          ))}
        </div>

        {/* Big Shocking Cliffhanger block (MUST-HAVE RULE) */}
        <div className="mt-8 max-w-3xl mx-auto p-5 bg-gradient-to-r from-red-950/30 via-red-900/10 to-red-950/30 border-2 border-red-600/30 rounded-xl relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/10 rounded-full blur-3xl" />
          <div className="flex items-start gap-4">
            <div className="p-3 bg-red-600 rounded-lg text-black font-black animate-pulse shadow-[0_0_15px_rgba(220,38,38,0.5)]">
              <Flame size={20} className="fill-black" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h5 className="text-xs font-mono font-bold uppercase tracking-widest text-red-500 select-none">
                  🚨 EPISODE {activeEpisode.episodeNumber} CLIFFHANGER HOOK
                </h5>
                <span className="text-[9px] bg-red-500 text-black px-1.5 py-0.5 rounded font-mono font-black">
                  100% RETENTION
                </span>
              </div>
              <p className="text-sm font-sans text-gray-200 mt-2 leading-relaxed font-bold">
                {activeEpisode.cliffhanger}
              </p>
              <div className="mt-3 text-[10px] font-mono text-slate-500 uppercase flex items-center gap-1.5 select-none">
                <span>Rule check: Forces a 3-second autoplay countdown</span>
                <span className="text-red-500 font-black animate-ping">•</span>
              </div>
            </div>
          </div>
        </div>

        {/* Veo 3.1 Prompt Generation Block */}
        <div className="mt-12 max-w-3xl mx-auto">
          {!veoPrompts[activeEpisodeIdx] ? (
            <div className="p-6 border border-indigo-900/40 bg-indigo-950/10 rounded-xl text-center">
              <Wand2 className="mx-auto text-indigo-400 mb-3" size={24} />
              <h4 className="text-sm font-black uppercase text-indigo-300 font-mono tracking-widest mb-1">Veo 3.1 Prompt Engine</h4>
              <p className="text-xs text-indigo-200/60 mb-4 max-w-sm mx-auto">Generate structured prompts ready to paste directly into Google Veo 3.1 to generate all scenes for this episode.</p>
              <button
                onClick={handleGenerateVeoPrompts}
                disabled={isGeneratingVeo}
                className="mx-auto px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900/50 disabled:text-indigo-400 text-white text-xs font-bold uppercase tracking-wider rounded-lg transition-all flex items-center gap-2"
              >
                {isGeneratingVeo ? <Loader2 size={14} className="animate-spin" /> : <Video size={14} />}
                {isGeneratingVeo ? "Generating Prompts..." : "Compile Veo Prompts"}
              </button>
            </div>
          ) : (
            <div className="flex flex-col border border-indigo-500/30 rounded-xl overflow-hidden bg-[#050505]">
              <div className="px-4 py-3 bg-indigo-950/40 border-b border-indigo-500/30 flex justify-between items-center text-xs font-mono font-bold text-indigo-400 uppercase tracking-widest">
                <span><Video size={12} className="inline mr-2 -mt-0.5"/> Veo 3.1 Copilot Prompts</span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(veoPrompts[activeEpisodeIdx]);
                  }}
                  className="px-2 py-1 bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-300 rounded transition"
                >
                  <Clipboard size={12} className="inline mr-1 -mt-0.5"/> COPY ALL
                </button>
              </div>
              <div className="p-4 text-xs font-mono text-slate-300 whitespace-pre-wrap leading-relaxed select-all">
                {veoPrompts[activeEpisodeIdx]}
              </div>
            </div>
          )}
        </div>

        {/* Bottom micro navigation */}
        <div className="mt-8 max-w-3xl mx-auto flex items-center justify-between border-t border-[#1b1b1f] pt-4">
          <button
            type="button"
            disabled={activeEpisodeIdx === 0}
            onClick={() => setActiveEpisodeIdx(prev => prev - 1)}
            className="px-3 py-1 bg-gray-900 hover:bg-gray-800 disabled:opacity-20 text-xs font-mono text-slate-300 rounded border border-gray-800 transition"
          >
            ← PREV PART
          </button>
          
          <div className="text-xs text-slate-500 font-mono">
            PART {activeEpisode.episodeNumber} OF {script.episodes.length}
          </div>

          <button
            type="button"
            disabled={activeEpisodeIdx === script.episodes.length - 1}
            onClick={() => setActiveEpisodeIdx(prev => prev + 1)}
            className="px-3 py-1 bg-red-600/15 border border-red-600/35 hover:bg-red-600 text-slate-300 hover:text-white disabled:opacity-20 text-xs font-mono rounded transition shadow-sm"
          >
            NEXT PART →
          </button>
        </div>

      </div>

    </div>
  );
};
