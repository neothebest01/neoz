export type Track = {
  title: string;
  artist: string;
  source: string;
  artwork?: string;
};

// Use owner-authorized tracks in public/audio.
export const tracks: Track[] = [];
