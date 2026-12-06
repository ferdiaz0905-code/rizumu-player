export interface Playlist {
    id: number;
    name: string;
    description?: string | null;
    songIds: number[];
}