export type Track = {
  title: string;
  artist: string;
  source: string;
  artwork?: string;
};

// Use owner-authorized tracks in public/audio.
export const tracks: Track[] = [
  {
    title: "Có Em Chờ (prod.orio remix)",
    artist: "MIN",
    source: "/audio/co-em-cho-min-prod-orio-remix.mp3",
  },
];
