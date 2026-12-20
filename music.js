const song = document.querySelector('#song');
const music = document.querySelector('#music');

function updateMusic() {
  music.hidden = !!song.error || song.readyState < HTMLMediaElement.HAVE_METADATA;
  music.setAttribute('aria-pressed', String(!song.paused));
  music.title = song.paused ? 'Play music' : 'Pause music';
  music.setAttribute('aria-label', music.title);
}

for (const event of ['loadedmetadata', 'playing', 'pause', 'error']) {
  song.addEventListener(event, updateMusic);
}

async function playSong() {
  try {
    await song.play();
  } catch (error) {
    // The letter also works before song.mp3 is supplied, or with autoplay blocked.
    if (!song.error && !['NotAllowedError', 'NotSupportedError', 'AbortError'].includes(error.name)) throw error;
    updateMusic();
  }
}

let attempted = false;
function startSong() {
  // Start in the opening gesture, but respect an earlier pause on replay.
  if (attempted && !song.error) return;
  attempted = true;
  if (song.error) song.load();
  playSong();
}

function quietSong() {
  if (!song.error) gsap.to(song, { volume: .14, duration: 3.6, ease: 'sine.inOut' });
}

function restoreSong() {
  gsap.killTweensOf(song);
  song.volume = 1;
}

music.addEventListener('click', () => song.paused ? playSong() : song.pause());
