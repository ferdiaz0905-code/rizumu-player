export type RepeatMode = 'off' | 'one' | 'all';

export type PlayerAction = 'play' | 'pause' | 'toggle' | 'next' | 'previous' | 'mute';

export interface PlayerState {
  currentSongId: number | null;
  isPlaying: boolean;
  isMuted: boolean;
  positionSeconds: number;
  shuffle: boolean;
  repeatMode: RepeatMode;
  queueSongIds: number[];
}

export interface PlayHistoryEntry {
  id: number;
  songId: number;
  playedAt: string;
}