import { Router, type NextFunction, type Request, type Response } from 'express';
import { z } from 'zod';
import type { Pool } from '../shared/db.ts';
import { createSong, deleteSong, listSongs, updateSong } from './songs.store.ts';

const idParamSchema = z.coerce.number().int().positive();

const querySchema = z.object({
  q: z.string().trim().min(1).optional(),
  genre: z.string().trim().min(1).optional(),
  artistId: z.coerce.number().int().positive().optional(),
});

const createSongSchema = z.object({
  artistId: z.coerce.number().int().positive(),
  albumId: z.coerce.number().int().positive().nullable().optional(),
  title: z.string().trim().min(1),
  durationSeconds: z.coerce.number().int().positive(),
  audioUrl: z.string().trim().min(1),
  genre: z.string().trim().min(1).nullable().optional(),
});

const updateSongSchema = z
  .object({
    artistId: z.coerce.number().int().positive().optional(),
    albumId: z.coerce.number().int().positive().nullable().optional(),
    title: z.string().trim().min(1).optional(),
    durationSeconds: z.coerce.number().int().positive().optional(),
    audioUrl: z.string().trim().min(1).optional(),
    genre: z.string().trim().min(1).nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Debes enviar al menos un campo para actualizar',
  });

function getPgErrorCode(error: unknown): string | undefined {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    return String((error as { code?: unknown }).code);
  }
  return undefined;
}

export function createSongsRouter(pool: Pool): Router {
  const router = Router();

  router.get('/', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const filters = querySchema.parse(req.query);
      const songs = await listSongs(pool, filters);
      res.json(songs);
    } catch (error) {
      next(error);
    }
  });

  router.post('/', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const input = createSongSchema.parse(req.body);
      const song = await createSong(pool, input);
      res.status(201).json(song);
    } catch (error) {
      if (getPgErrorCode(error) === '23503') {
        res.status(400).json({ error: 'El artista o álbum indicado no existe' });
        return;
      }
      next(error);
    }
  });

  router.patch('/:id', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = idParamSchema.parse(req.params.id);
      const input = updateSongSchema.parse(req.body);
      const song = await updateSong(pool, id, input);
      if (!song) {
        res.status(404).json({ error: 'Canción no encontrada' });
        return;
      }
      res.json(song);
    } catch (error) {
      if (getPgErrorCode(error) === '23503') {
        res.status(400).json({ error: 'El artista o álbum indicado no existe' });
        return;
      }
      next(error);
    }
  });

  router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = idParamSchema.parse(req.params.id);
      const deleted = await deleteSong(pool, id);
      if (!deleted) {
        res.status(404).json({ error: 'Canción no encontrada' });
        return;
      }
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  });

  return router;
}