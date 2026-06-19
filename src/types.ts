export type MoodCategory = 'Happy' | 'Sad' | 'Stressed' | 'Energetic' | 'Calm' | 'Angry';

export interface Recommendation {
  music: {
    title: string;
    artist: string;
    youtubeUrl: string;
    spotifyUrl: string;
  }[];
  activity: string;
  quote: string;
  aiReaction: string;
  vibeScore: number;
}

export interface MoodEntry {
  id: string;
  timestamp: number;
  text: string;
  category: MoodCategory;
  emoji: string;
  recommendation: Recommendation;
  feedback?: 'helpful' | 'not-helpful';
}
