import React from 'react';
import { Sparkles, Heart, Eye, Cpu, Laugh, Swords, Compass } from 'lucide-react';

export interface NichePreset {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<any>;
  tagline: string;
  color: string;
  suggestedPrompt: string;
}

export const NICHE_PRESETS: NichePreset[] = [
  {
    id: "drama",
    name: "Drama",
    description: "Intense social dynamics, class divides, emotional betrayal, or hidden status revelations.",
    icon: Heart,
    tagline: "High Emotional Stakes",
    color: "from-rose-500 to-pink-700",
    suggestedPrompt: "A quiet daughter of a dishwasher secretly scores a perfect 100 on the elite science test. Before she is announced, the snobbish school dean tries to expel her to make room for an arrogant billionaire's spoiled son."
  },
  {
    id: "thriller",
    name: "Thriller",
    description: "Suspenseful, high-stakes games, anonymous messages, blackmail, and tight countdown blocks.",
    icon: Eye,
    tagline: "Every Second Counts",
    color: "from-red-600 to-amber-700",
    suggestedPrompt: "An ordinary quiet bank teller gets a mysterious silent text showing a live stream of his sister tied up with a 60-second countdown. To stop it, he must wire exactly 1 cent to a forbidden dark-web router."
  },
  {
    id: "scifi",
    name: "Sci-Fi",
    description: "Memory brokers, high tech, digital neural links, algorithm anomalies, and cybernetic secrets.",
    icon: Cpu,
    tagline: "The Future Screams",
    color: "from-cyan-500 to-blue-700",
    suggestedPrompt: "In a world where memories are traded like stock market shares, a destitute street cleaner finds an uncorrupted high-grade ledger left by the missing city governor showing their reality is an artificial simulation."
  },
  {
    id: "comedy",
    name: "Comedy",
    description: "Absurd misunderstandings, slapstick situations, lucky fools, and hilariously high stakes.",
    icon: Laugh,
    tagline: "Chaos & Golden Karma",
    color: "from-amber-400 to-yellow-600",
    suggestedPrompt: "A clumsy dishwasher accidentally trips and falls into a highly confidential board meeting while wearing a borrowed tuxedo. The major investors mistake his babbling about a spoiled soup for a brilliant stock market solution!"
  },
  {
    id: "action",
    name: "Action",
    description: "Tactical instincts, rapid defensive skills, physical setups, and secret badasses revealed.",
    icon: Swords,
    tagline: "Lethal & Unstoppable",
    color: "from-orange-500 to-orange-700",
    suggestedPrompt: "A retired shadow operative working peacefully as a gentle grocery clerk is threatened by a wealthy gang leader. The clock ticks to 3 seconds as he takes up a simple shopping cart and maps out an instant strategic defense."
  },
  {
    id: "adventure",
    name: "Adventure",
    description: "Forbidden keys, secret spaces, map clues, danger, and high-adrenaline urban exploration.",
    icon: Compass,
    tagline: "Forbidden Discoveries",
    color: "from-emerald-500 to-teal-700",
    suggestedPrompt: "An urban explorer unlocks a forgotten structural brick wall in a high-security penthouse basement, revealing a futuristic golden vault filled with advanced blueprints of the entire city."
  },
  {
    id: "fantasy",
    name: "Fantasy",
    description: "Wishes, secret powers, ancient curses, and visual anomalies that rewrite physical laws.",
    icon: Sparkles,
    tagline: "Cosmic Manifestation",
    color: "from-purple-500 to-indigo-700",
    suggestedPrompt: "A young woman discovers she obtains a divine reality-bending wish every single time she meets eyes with someone wearing a green tie. Her arrogant cold CEO boss walks in wearing exactly that green tie."
  },
  {
    id: "horror",
    name: "Horror",
    description: "Nightmarish encounters, cursed items, liminal spaces, and inevitable terrifying fates.",
    icon: Eye,
    tagline: "Unseen Terrors",
    color: "from-purple-900 to-black",
    suggestedPrompt: "A night-shift worker finds a strange door in the basement that wasn't there yesterday. Upon opening it, she sees herself staring back, but the reflection's smile is impossibly wide."
  },
  {
    id: "mystery",
    name: "Mystery",
    description: "Cold cases, hidden clues, false suspects, and brilliant deductive reasoning.",
    icon: Compass,
    tagline: "Trust No One",
    color: "from-blue-600 to-gray-800",
    suggestedPrompt: "A famous podcaster investigates a seemingly quiet suburban neighborhood where every house has an identical secret basement. The final house belongs to her."
  },
  {
    id: "romance",
    name: "Romance",
    description: "Forbidden love, fake dating, tension-filled glances, and undeniable chemistry.",
    icon: Heart,
    tagline: "Sparks & Tension",
    color: "from-pink-400 to-red-400",
    suggestedPrompt: "Two sworn enemies are forced to fake a relationship to save their respective family businesses, only to realize the only thing real is the undeniable spark between them."
  }
];

interface NichePresetSelectorProps {
  selectedNiche: string;
  onSelect: (nicheId: string, customPrompt?: string) => void;
}

export const NichePresetSelector: React.FC<NichePresetSelectorProps> = ({ selectedNiche, onSelect }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
      {NICHE_PRESETS.map((item) => {
        const Icon = item.icon;
        const isSelected = selectedNiche === item.id;
        return (
          <button
            key={item.id}
            id={`preset-btn-${item.id}`}
            type="button"
            onClick={() => onSelect(item.id, item.suggestedPrompt)}
            className={`text-left p-4 rounded-xl border transition-all duration-300 relative overflow-hidden group ${
              isSelected
                ? 'border-yellow-400 bg-gray-900/90 shadow-[0_0_15px_rgba(212,175,55,0.15)]'
                : 'border-gray-800 bg-gray-950/40 hover:border-gray-700 hover:bg-gray-900/40'
            }`}
          >
            {/* Background Accent */}
            <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${item.color} opacity-5 blur-2xl group-hover:opacity-10 transition-opacity`} />
            
            <div className="flex items-center justify-between mb-2">
              <span className={`p-2 rounded-lg ${isSelected ? 'bg-yellow-400/10 text-yellow-400' : 'bg-gray-800 text-gray-400'}`}>
                <Icon size={18} />
              </span>
              {isSelected && <Sparkles size={14} className="text-yellow-400 animate-pulse" />}
            </div>

            <h4 className="font-bold text-sm text-gray-100 group-hover:text-yellow-400 transition-colors">
              {item.name}
            </h4>
            <p className="text-xs text-gray-400 mt-1 line-clamp-2 leading-relaxed">
              {item.description}
            </p>
            <div className="mt-3 text-[10px] font-mono tracking-wider uppercase text-gray-500">
              {item.tagline}
            </div>
          </button>
        );
      })}
    </div>
  );
};
