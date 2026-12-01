// ===== DATA =====
const songs = [
    { id: 1, title: "Moscow Mule", artist: "Bad Bunny", album: "Un Verano Sin Ti", date: "13 may 2022", duration: "4:05", durationSec: 245, img: "https://i.scdn.co/image/ab67616d0000b273ab0fc5138e11c6e1171c0e52" },
    { id: 2, title: "Yonaguni", artist: "Bad Bunny", album: "Yonaguni", date: "13 may 2022", duration: "3:26", durationSec: 206, img: "https://i.scdn.co/image/ab67616d0000b2738a3f0a3ca7929dea23cd274d" },
    { id: 3, title: "Tití Me Preguntó", artist: "Bad Bunny", album: "Un Verano Sin Ti", date: "6 may 2022", duration: "4:02", durationSec: 242, img: "https://i.scdn.co/image/ab67616d0000b273e8b066f70c206551210d902b" },
    { id: 4, title: "Me Porto Bonito", artist: "Bad Bunny, Chencho Corleone", album: "Un Verano Sin Ti", date: "6 may 2022", duration: "2:58", durationSec: 178, img: "https://i.scdn.co/image/ab67616d0000b273f7db43292a6a99b21b51d5b4" }
];

const trendingData = [
    { title: "Los Diablos", artist: "Anuel AA, Cosculluela", img: "https://i.scdn.co/image/ab67616d0000b273ab0fc5138e11c6e1171c0e52" },
    { title: "GRACIAS X TODO", artist: "Feid, Snoop Dogg", img: "https://i.scdn.co/image/ab67616d0000b2738a3f0a3ca7929dea23cd274d" },
    { title: "Se te hizo tarde", artist: "Nanpa Básico", img: "https://i.scdn.co/image/ab67616d0000b273e8b066f70c206551210d902b" }
];

const artistsData = [
    { name: "Bad Bunny", genre: "Reggaetón", img: "https://i.scdn.co/image/ab6761610000e5eb4a8b8e0953cc8530f6b08948" },
    { name: "Feid", genre: "Reggaetón", img: "https://i.scdn.co/image/ab6761610000e5eb8ae7f2aaa9817a704a87ea36" },
    { name: "Karol G", genre: "Reggaetón", img: "https://i.scdn.co/image/ab6761610000e5eb8ae7f2aaa9817a704a87ea36" }
];

// ===== STATE =====
let currentSongIndex = 0;
let isPlaying = false;
let currentProgress = 0;
let progressInterval = null;

// ===== INIT =====
function init() {
    if (document.getElementById('heroWaveform')) buildHeroWaveform();
    if (document.getElementById('trendingSongs')) renderTrendingSongs();
    if (document.getElementById('popularArtists')) renderArtists();
    if (document.getElementById('trackList')) renderTrackList();

    updatePlayer();
    startProgress();
    setupGenrePills();
}

function buildHeroWaveform() {
    const container = document.getElementById('heroWaveform');
    for (let i = 0; i < 80; i++) {
        const bar = document.createElement('div');
        bar.className = 'hero-bar';
        bar.style.animationDelay = `${Math.random() * 2}s`;
        bar.style.height = `${Math.random() * 60 + 10}px`;
        container.appendChild(bar);
    }
}

function renderTrendingSongs() {
    const container = document.getElementById('trendingSongs');
    container.innerHTML = trendingData.map((song, i) => `
    <a href="detalle.html" class="song-card">
      <div class="song-card-img">
        <img src="${song.img}" alt="${song.title}" loading="lazy">
        <div class="song-card-play">▶</div>
      </div>
      <div class="song-card-title">${song.title}</div>
      <div class="song-card-artist">${song.artist}</div>
    </a>
  `).join('');
}

function renderArtists() {
    const container = document.getElementById('popularArtists');
    container.innerHTML = artistsData.map(artist => `
    <a href="detalle.html" class="artist-card">
      <div class="artist-avatar">
        <img src="${artist.img}" alt="${artist.name}" loading="lazy">
      </div>
      <div class="artist-name">${artist.name}</div>
      <div class="artist-genre">${artist.genre}</div>
    </a>
  `).join('');
}

function renderTrackList() {
    const container = document.getElementById('trackList');
    container.innerHTML = songs.map((song, i) => `
    <div class="track-row ${i === currentSongIndex ? 'playing' : ''}" onclick="playTrackAt(${i})">
      <span class="track-number">${i === currentSongIndex && isPlaying ? '♪' : i + 1}</span>
      <div class="track-info">
        <div class="track-thumb"><img src="${song.img}" alt=""></div>
        <div>
          <div class="track-name">${song.title}</div>
          <div class="track-artist-name">${song.artist}</div>
        </div>
      </div>
      <div class="track-album">${song.album}</div>
      <div class="track-date">${song.date}</div>
      <div class="track-duration">${song.duration}</div>
    </div>
  `).join('');
}

// ===== PLAYER CONTROLS =====
function togglePlayPause() {
    isPlaying = !isPlaying;
    const btn = document.getElementById('playPauseBtn');
    if (btn) btn.textContent = isPlaying ? '⏸' : '▶';

    if (isPlaying) startProgress();
    else stopProgress();

    if (document.getElementById('trackList')) renderTrackList();
}

function nextTrack() {
    currentSongIndex = (currentSongIndex + 1) % songs.length;
    currentProgress = 0;
    updatePlayer();
    if (document.getElementById('trackList')) renderTrackList();
}

function prevTrack() {
    if (currentProgress > 3) {
        currentProgress = 0;
    } else {
        currentSongIndex = (currentSongIndex - 1 + songs.length) % songs.length;
    }
    updatePlayer();
    if (document.getElementById('trackList')) renderTrackList();
}

function playTrackAt(index) {
    currentSongIndex = index;
    currentProgress = 0;
    isPlaying = true;
    updatePlayer();
    togglePlayPause(); // Forzar actualización visual
}

function playPlaylist() {
    currentSongIndex = 0;
    currentProgress = 0;
    isPlaying = true;
    updatePlayer();
    if (document.getElementById('playPauseBtn')) document.getElementById('playPauseBtn').textContent = '⏸';
    startProgress();
    renderTrackList();
}

// ===== PROGRESS =====
function startProgress() {
    stopProgress();
    progressInterval = setInterval(() => {
        const song = songs[currentSongIndex];
        if (song && isPlaying) {
            currentProgress += 0.5;
            if (currentProgress >= song.durationSec) {
                nextTrack();
            } else {
                updateProgressUI();
            }
        }
    }, 500);
}

function stopProgress() {
    if (progressInterval) clearInterval(progressInterval);
}

function updateProgressUI() {
    const song = songs[currentSongIndex];
    if (!song) return;
    const pct = (currentProgress / song.durationSec) * 100;

    if (document.getElementById('progressFill')) {
        document.getElementById('progressFill').style.width = `${pct}%`;
        document.getElementById('currentTime').textContent = formatTime(currentProgress);
        document.getElementById('totalTime').textContent = song.duration;
    }
}

function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
}

function updatePlayer() {
    const song = songs[currentSongIndex];
    if (song && document.getElementById('playerTrackName')) {
        document.getElementById('playerTrackName').textContent = song.title;
        document.getElementById('playerTrackArtist').textContent = song.artist;
        document.getElementById('playerThumb').src = song.img;
        updateProgressUI();
    }
}

function setupGenrePills() {
    document.querySelectorAll('.genre-pill').forEach(pill => {
        pill.addEventListener('click', function () {
            document.querySelectorAll('.genre-pill').forEach(p => p.classList.remove('active'));
            this.classList.add('active');
        });
    });
}

window.addEventListener('DOMContentLoaded', init);