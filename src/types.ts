export interface ConceptEpisode {
  episodeNumber: number;
  episodeTitle: string;
  hook: string;
  cliffhanger: string;
}

export interface DramaConcept {
  title: string;
  logline: string;
  targetNiche: string;
  pacingModel?: string;
  loopStrength?: string;
  episodes: ConceptEpisode[];
}

export interface DialogueLine {
  characterName: string;
  emotionalCue?: string;
  text: string;
}

export interface Scene {
  sceneNumber: number;
  setting: string;
  visualAction: string;
  dialogue: DialogueLine[];
}

export interface ScriptEpisode {
  episodeNumber: number;
  episodeTitle: string;
  cliffhanger: string;
  scenes: Scene[];
}

export interface DramaScript {
  id: string;
  timestamp: string;
  title: string;
  logline: string;
  episodes: ScriptEpisode[];
}

export interface SavedItem {
  id: string;
  type: 'concept_pack' | 'full_script';
  title: string;
  timestamp: string;
  niche: string;
  payload: any; // Either DramaConcept[] or DramaScript
}
