export interface Song {
    id: number;
    title: string;
    durationSeconds: number;
    genre?: string | null;
    artistId: number;
    albumId?: number | null;
}