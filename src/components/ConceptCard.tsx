import React, { useState } from 'react';
import { DramaConcept } from '../types';
import { Film, PlayCircle, Flame, ArrowRight, Clipboard, Check, ChevronDown, ChevronUp } from 'lucide-react';

interface ConceptCardProps {
  concept: DramaConcept;
  onSelectForScript: (concept: DramaConcept) => void;
}

export const ConceptCard: React.FC<ConceptCardProps> = ({ concept, onSelectForScript }) => {
  const [copied, setCopied] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const handleCopy = () => {
    const textData = `TITLE: ${concept.title}
NICHE: ${concept.targetNiche}
LOGLINE: ${concept.logline}

EPISODES OUTLINE:
${concept.episodes.map(ep => `Ep ${ep.episodeNumber}: ${ep.episodeTitle}
- Core Hook: ${ep.hook}
- CLIFFHANGER: ${ep.cliffhanger}`).join('\n\n')}`;

    navigator.clipboard.writeText(textData);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-gray-950/60 border border-gray-800 rounded-xl overflow-hidden hover:border-yellow-400/30 transition-all duration-300 shadow-xl flex flex-col h-full">
      {/* Header Banner */}
      <div className="p-5 border-b border-gray-900/80 bg-gray-900/25 relative flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs px-2.5 py-1 bg-yellow-400/10 text-yellow-400 border border-yellow-400/20 font-semibold rounded-full tracking-wide uppercase">
              {concept.targetNiche}
            </span>
            <span className="flex items-center text-xs text-rose-400 font-mono gap-1">
              <Flame size={12} className="fill-rose-400" />
              {concept.episodes.length} Episodes
            </span>
          </div>

          <h3 className="font-display font-bold text-xl text-gray-100 hover:text-yellow-400 transition-colors uppercase leading-snug tracking-tight">
            {concept.title}
          </h3>

          <p className="text-sm text-gray-300 mt-3 leading-relaxed italic line-clamp-3">
            "{concept.logline}"
          </p>

          {/* Retention Insights requested in Step 1 */}
          <div className="mt-4 pt-3.5 border-t border-gray-900/60 grid grid-cols-2 gap-2 text-[11px] font-mono">
            <div className="p-2 bg-[#1c1212]/30 border border-rose-950/40 rounded">
              <span className="text-[9px] text-gray-500 uppercase block leading-none mb-1">Pacing Model</span>
              <span className="text-gray-300 font-bold">{concept.pacingModel || "Fast-Paced / Snappy Cues"}</span>
            </div>
            <div className="p-2 bg-[#121c17]/30 border border-emerald-950/40 rounded">
              <span className="text-[9px] text-gray-500 uppercase block leading-none mb-1">Loop Strength</span>
              <span className="text-yellow-400 font-bold">{concept.loopStrength || "Estimated Peak 98.7%"}</span>
            </div>
          </div>
        </div>

        {/* Action controls */}
        <div className="mt-5 pt-4 border-t border-gray-900 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-100 font-medium transition-colors"
          >
            {isExpanded ? (
              <>
                <ChevronUp size={14} /> Hide Breakdown
              </>
            ) : (
              <>
                <ChevronDown size={14} /> View Episodes ({concept.episodes.length})
              </>
            )}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="p-2 rounded-lg border border-gray-800 text-gray-400 hover:text-white hover:bg-gray-900 transition-all"
              title="Copy Concept Summary"
            >
              {copied ? <Check size={14} className="text-emerald-500" /> : <Clipboard size={14} />}
            </button>

            <button
              type="button"
              onClick={() => onSelectForScript(concept)}
              className="flex items-center gap-1.5 text-xs px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition-all shadow-[0_0_10px_rgba(220,38,38,0.2)]"
              title="Automatically generate the full script based on this concept"
            >
              <span>⚡ Generate Script</span> <ArrowRight size={12} />
            </button>
          </div>
        </div>
      </div>

      {/* Episode Timeline expansion */}
      {isExpanded && (
        <div className="p-5 bg-black/60 border-t border-gray-900 screenplay-container text-xs">
          <div className="space-y-4 relative before:absolute before:left-2 before:top-2 before:bottom-2 before:w-[2px] before:bg-gray-800">
            {concept.episodes.map((ep) => (
              <div key={ep.episodeNumber} className="relative pl-6 group/timeline">
                {/* Node Ring */}
                <div className="absolute left-0 top-1 w-4 h-4 rounded-full bg-gray-950 border-2 border-gray-700 flex items-center justify-center group-hover/timeline:border-yellow-400 transition-colors">
                  <span className="text-[8px] text-gray-400 font-bold group-hover/timeline:text-yellow-400">
                    {ep.episodeNumber}
                  </span>
                </div>

                <div>
                  <h4 className="font-semibold text-gray-100 text-sm group-hover/timeline:text-yellow-400 transition-colors uppercase">
                    EP {ep.episodeNumber}: {ep.episodeTitle}
                  </h4>
                  <p className="text-gray-400 mt-1 leading-relaxed">
                    <span className="text-gray-500 font-medium">Hook:</span> {ep.hook}
                  </p>
                  
                  {/* Glowing cliffhanger wrap */}
                  <div className="mt-2 p-2 rounded bg-rose-500/5 border border-rose-500/15 text-rose-300">
                    <span className="font-bold text-[10px] tracking-widest uppercase text-rose-400 block mb-0.5">
                      ⚠️ MASSIVE CLIFFHANGER:
                    </span>
                    {ep.cliffhanger}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
