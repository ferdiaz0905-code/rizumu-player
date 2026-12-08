-- Migracion 002 · Esquema relacional de Rizumu Player (H10.2)

DROP TABLE IF EXISTS tasks;

CREATE TABLE artists (
  id         integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name       text        NOT NULL CHECK (char_length(trim(name)) > 0),
  genre      text,
  country    text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE albums (
  id           integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  artist_id    integer     NOT NULL REFERENCES artists(id) ON DELETE CASCADE,
  title        text        NOT NULL CHECK (char_length(trim(title)) > 0),
  release_year integer     CHECK (release_year BETWEEN 1900 AND 2100),
  cover_url    text,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE songs (
  id               integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  artist_id        integer     NOT NULL REFERENCES artists(id) ON DELETE CASCADE,
  album_id         integer     REFERENCES albums(id) ON DELETE SET NULL,
  title            text        NOT NULL CHECK (char_length(trim(title)) > 0),
  duration_seconds integer     NOT NULL CHECK (duration_seconds > 0),
  audio_url        text        NOT NULL CHECK (char_length(trim(audio_url)) > 0),
  genre            text,
  play_count       integer     NOT NULL DEFAULT 0 CHECK (play_count >= 0),
  created_at       timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE playlists (
  id          integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name        text        NOT NULL CHECK (char_length(trim(name)) > 0),
  description text,
  is_public   boolean     NOT NULL DEFAULT true,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE playlist_songs (
  playlist_id integer     NOT NULL REFERENCES playlists(id) ON DELETE CASCADE,
  song_id     integer     NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
  position    integer     NOT NULL CHECK (position >= 0),
  added_at    timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (playlist_id, song_id),
  UNIQUE (playlist_id, position)
);

CREATE TABLE play_history (
  id        integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  song_id   integer     NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
  played_at timestamptz NOT NULL DEFAULT now()
);