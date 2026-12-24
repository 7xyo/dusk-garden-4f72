const music = document.querySelector('#music');

// iOS Safari treats HTMLMediaElement.volume as read-only (always 1.0), so
// feature-detect writability and fall back to a Web Audio GainNode per track.
const canSetVolume = (() => {
  const probe = document.createElement('audio');
  probe.volume = 0.5;
  return Math.abs(probe.volume - 0.5) < 0.01;
})();
let audioCtx = null;

function unavailable(el) {
  return !!el.error || el.networkState === HTMLMediaElement.NETWORK_NO_SOURCE;
}

function createTrack(el) {
  return { el, gainNode: null, state: { level: 1 } };
}

const primary = createTrack(document.querySelector('#song'));
const secondary = createTrack(document.querySelector('#song2'));
const tracks = [primary, secondary];
let active = primary;
let attempted = false;
let userPaused = false;
let secondaryFailed = false;
let inReal = false;
let inFinale = false;
let crossfadeToken = 0;
let sessionToken = 0;

function ensureGain(track) {
  if (canSetVolume || location.protocol === 'file:' || unavailable(track.el)) return null;
  if (!track.gainNode) {
    const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextCtor) return null;
    try {
      audioCtx ??= new AudioContextCtor();
      const source = audioCtx.createMediaElementSource(track.el);
      track.gainNode = audioCtx.createGain();
      source.connect(track.gainNode);
      track.gainNode.connect(audioCtx.destination);
    } catch {
      track.gainNode = null;
      return null;
    }
  }
  if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return track.gainNode;
}

function getLevel(track) {
  if (canSetVolume) return track.el.volume;
  return track.gainNode ? track.gainNode.gain.value : track.state.level;
}

function setLevel(track, level, rampSeconds = 0) {
  gsap.killTweensOf(track.el);
  gsap.killTweensOf(track.state);
  track.state.level = level;
  if (canSetVolume) {
    track.el.volume = level;
    return;
  }
  const gain = track.gainNode || ensureGain(track);
  if (!gain || !audioCtx) return;
  const now = audioCtx.currentTime;
  gain.gain.cancelScheduledValues(now);
  if (rampSeconds > 0) {
    gain.gain.setValueAtTime(gain.gain.value, now);
    gain.gain.linearRampToValueAtTime(level, now + rampSeconds);
  } else {
    gain.gain.setValueAtTime(level, now);
  }
}

function fadeTrack(track, target, duration, onComplete) {
  if (unavailable(track.el)) {
    onComplete?.();
    return;
  }
  if (canSetVolume) {
    gsap.killTweensOf(track.el);
    gsap.to(track.el, { volume: target, duration, ease: 'sine.inOut', onComplete });
    return;
  }
  const gain = ensureGain(track);
  if (!gain || !audioCtx) {
    onComplete?.();
    return;
  }
  gsap.killTweensOf(track.state);
  gain.gain.cancelScheduledValues(audioCtx.currentTime);
  track.state.level = gain.gain.value;
  gsap.to(track.state, {
    level: target,
    duration,
    ease: 'sine.inOut',
    onUpdate() {
      gain.gain.setValueAtTime(track.state.level, audioCtx.currentTime);
    },
    onComplete,
  });
}

function updateMusic() {
  const ready = tracks.some(t => !unavailable(t.el) && t.el.readyState >= HTMLMediaElement.HAVE_METADATA);
  const playing = tracks.some(t => !t.el.paused);
  music.hidden = !ready;
  music.setAttribute('aria-pressed', String(playing));
  music.title = playing ? 'Pause music' : 'Play music';
  music.setAttribute('aria-label', music.title);
}

for (const track of tracks) {
  for (const event of ['loadedmetadata', 'playing', 'pause', 'error', 'abort', 'emptied']) {
    track.el.addEventListener(event, updateMusic);
  }
  for (const src of track.el.querySelectorAll('source')) {
    src.addEventListener('error', updateMusic);
  }
}

async function playTrack(track) {
  ensureGain(track);
  try {
    await track.el.play();
    return true;
  } catch (error) {
    // Work cleanly when an audio file is missing or autoplay is blocked.
    if (!unavailable(track.el) && !['NotAllowedError', 'NotSupportedError', 'AbortError'].includes(error.name)) {
      throw error;
    }
    updateMusic();
    return false;
  }
}

function startSong() {
  // Start in the opening gesture, but respect an earlier pause on replay.
  if (attempted && !unavailable(primary.el)) return;
  attempted = true;
  userPaused = false;
  inReal = false;
  inFinale = false;
  active = primary;
  setLevel(primary, 1);
  if (unavailable(primary.el)) primary.el.load();
  playTrack(primary);
}

// Gently lower track 1 while reading the quiet final lines of Chapter 7.
function quietSong() {
  inReal = true;
  if (userPaused || inFinale || unavailable(primary.el)) return;
  fadeTrack(primary, .14, 3.6);
}

// Call synchronously inside the tap gesture that reveals the very last line
// so iOS Safari unlocks track 2 even if the crossfade begins after the text lands.
function primeFinaleSong() {
  if (userPaused || secondaryFailed || active === secondary) return;
  const session = sessionToken;
  setLevel(secondary, 0);
  if (secondary.el.readyState > 0) secondary.el.currentTime = 0;
  playTrack(secondary).then(started => {
    if (!started && unavailable(secondary.el)) secondaryFailed = true;
    if (started && (session !== sessionToken || !inFinale || userPaused)) secondary.el.pause();
  });
}

// Stop track 1 softly and bloom into track 2 when the last line finishes.
async function startFinaleSong() {
  inReal = true;
  inFinale = true;
  const token = ++crossfadeToken;
  if (userPaused || active === secondary) return;
  if (secondaryFailed) {
    if (!unavailable(primary.el)) fadeTrack(primary, .14, 2.4);
    return;
  }
  setLevel(secondary, 0);
  const started = await playTrack(secondary);
  if (token !== crossfadeToken || userPaused) {
    if (started) secondary.el.pause();
    return;
  }
  if (!started) {
    if (unavailable(secondary.el)) secondaryFailed = true;
    if (!unavailable(primary.el)) fadeTrack(primary, .14, 2.4);
    return;
  }
  active = secondary;
  fadeTrack(secondary, 1, 3.8);
  if (!unavailable(primary.el)) {
    fadeTrack(primary, 0, 2.6, () => {
      if (token === crossfadeToken) primary.el.pause();
    });
  }
}

function restoreSong() {
  const token = ++crossfadeToken;
  sessionToken++;
  inReal = false;
  inFinale = false;
  secondary.el.pause();
  if (secondary.el.readyState > 0) secondary.el.currentTime = 0;
  setLevel(secondary, 0);
  setLevel(primary, 1, .06);
  active = primary;
  if (!unavailable(primary.el)) {
    if (primary.el.readyState > 0) primary.el.currentTime = 0;
    if (!userPaused && primary.el.paused && token === crossfadeToken) playTrack(primary);
  }
}

music.addEventListener('click', () => {
  const playing = tracks.some(t => !t.el.paused);
  if (playing) {
    crossfadeToken++;
    userPaused = true;
    for (const track of tracks) {
      gsap.killTweensOf(track.el);
      gsap.killTweensOf(track.state);
      track.el.pause();
    }
    updateMusic();
    return;
  }
  userPaused = false;
  const targetLevel = active === primary && inReal ? .14 : 1;
  if (getLevel(active) < targetLevel) fadeTrack(active, targetLevel, .6);
  playTrack(active);
});
