
export enum PrebuiltVoice {
    Kore = 'Kore',
    Puck = 'Puck',
    Charon = 'Charon',
    Fenrir = 'Fenrir',
    Zephyr = 'Zephyr',
    Aria = 'Aria',
    Orion = 'Orion',
}

export const PREBUILT_VOICES = Object.values(PrebuiltVoice);

export interface Character {
  id: string;
  name: string;
  description: string;
  voice: PrebuiltVoice;
}

export interface ChapterOutline {
  id: string;
  title: string;
  plan: string;
}

export interface Chapter extends ChapterOutline {
  content: string;
}

export interface Book {
  id: string;
  title: string;
  setting: string;
  coverImageUrl: string;
  synopsis: string;
  tags: string[];
  characters: Character[];
  outline: ChapterOutline[];
  chapters: Chapter[];
}
