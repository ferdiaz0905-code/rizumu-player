export type RepeatMode = 'off' | 'one' | 'all';

export interface PlayerState {
    currentSongId: number | null;
    isPlaying: boolean;
    positionSeconds: number;
    shuffle: boolean;
    repeatMode: RepeatMode;
}