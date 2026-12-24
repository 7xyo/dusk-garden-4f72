// A world change belongs to the first thought in each chapter. No timer
// or song cue advances the reader to the next line.
// Typography grammar: Crimson Pro italic (`text`/`sub`) for narration,
// facts, and parallel lists; Ephesis cursive (`script`) strictly for 11
// short emotional anchors, lead-ins, and punchlines.
const moments = [
  { world: 'garden', scene: 'surprise', script: 'Good.', text: 'Because I wasn’t finished yet.' },

  { world: 'spring', scene: 'before', text: 'Now, before you say anything…' },
  { scene: 'tease', text: 'No, I’m not your brother.' },
  { scene: 'joke', text: 'Brothers don’t spend this much time building entire gardens for you.' },
  { scene: 'flowers', script: 'Nice try, manar.', text: 'You’re still getting flowers.' },

  { world: 'lake', scene: 'admire', text: 'You know what I love about you?' },
  { scene: 'eyes', text: 'Those eyes of yours.', flower: 5 },
  { scene: 'smile', text: 'That smile I could spend a lifetime looking at.', flower: 4 },
  { scene: 'laugh', text: 'That laugh I’d happily embarrass myself just to hear.', flower: 3 },
  { scene: 'stubborn', text: 'Your stubbornness…', sub: 'Okay, maybe not always.', flower: 6 },
  { scene: 'sweet', text: 'And that adorable way you act when you want me to spoil you.', sub: 'As if you even need to ask.', flower: 2 },

  { world: 'study', scene: 'university', text: 'It’s our last year at university.' },
  { scene: 'exams', text: 'Between exams, sleepless nights, and everything we’re working toward…' },
  { scene: 'remember', text: 'I just want you to remember something.' },
  { scene: 'proud', script: 'I’m proud of you.' },
  { scene: 'effort', text: 'Not just for what you achieve, but for how hard you try.' },
  { scene: 'beside', text: 'And whatever comes next,', script: 'you’ve got me.' },

  { world: 'home', scene: 'future', text: 'Sometimes I catch myself thinking about our future.' },
  { scene: 'house', script: 'Our little home.' },
  { scene: 'trips', text: 'Late-night conversations.', sub: 'Random trips.' },
  { scene: 'dinner', text: 'Arguing over what to have for dinner.' },
  { scene: 'wife', text: 'And me still flirting with you, even when you’re already my wife.' },
  { scene: 'especially', script: 'Especially when you’re my wife.' },

  { world: 'stars', scene: 'name', script: 'manar,' },
  { scene: 'often', text: 'I know I tell you I love you all the time.' },
  { scene: 'million', text: 'And I’ll probably tell you a million times more.' },
  { scene: 'today', text: 'But today, I wanted to say it a little differently.' },
  { scene: 'fade', text: 'These flowers in your hands will eventually fade.' },
  { scene: 'gift', text: 'So I made you a garden that never will.' },
  { scene: 'bouquet', script: 'Happy New Year, manar.' },
  { scene: 'toast', text: 'Here’s to another year of us, and a lifetime still to come.' },
  { scene: 'forever', script: 'I love you, forever.' },

  { world: 'real', scene: 'wait', script: 'Wait…', text: 'There’s one more world.' },
  { scene: 'favorite', text: 'My favorite one.' },
  { scene: 'next-to-you', text: 'The one where you’re sitting right next to me.' },
  { scene: 'look', script: 'Now look at me, manar.' },
];

const main = document.querySelector('main');
const advance = document.querySelector('#advance');
const envelope = document.querySelector('.envelope');
const front = document.querySelector('.pocket-front');
const letter = document.querySelector('article');
const message = letter.querySelector('.message');
const words = document.querySelector('#words');
const replay = document.querySelector('#replay');
const air = document.querySelector('.air');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let moment = -1;
let transitioning = false;
let replayTimer = null;
const garden = createGarden(reduced);

function fleck(type, x, y, width, height) {
  const dot = document.createElement('i');
  dot.className = type;
  Object.assign(dot.style, { left: `${x}%`, top: `${y}%`, width: `${width}px`, height: `${height}px` });
  air.append(dot);
  return dot;
}

function scatter() {
  for (let i = 0; i < 24; i++) {
    const angle = i * Math.PI / 12;
    const size = 4 + Math.random() * 9;
    const star = fleck('spark', 50, 54, size, size * 1.4);
    const x = Math.cos(angle) * (26 + Math.random() * 20);
    const y = Math.sin(angle) * (26 + Math.random() * 20);
    star.style.animation = 'none';
    star.animate([
      { opacity: 0, translate: `${x * .45}vw ${y * .4}vh`, scale: .25 },
      { opacity: 1, offset: .32, scale: 1.2 },
      { opacity: 0, translate: `${x}vw ${y}vh`, scale: .2, rotate: '120deg' },
    ], { duration: 950 + Math.random() * 700, easing: 'ease-out' }).onfinish = () => star.remove();
  }
}

if (!reduced.matches) {
  for (let i = 0; i < 55; i++) {
    const side = Math.random() * 35 + (i % 2 ? 65 : 0);
    const size = Math.random();
    const dot = i < 21 ? fleck('petal', side, 0, 7 + size * 15, 10 + size * 17)
      : i < 35 ? fleck('spark', side, Math.random() * 86, 5 + size * 12, 7 + size * 15)
        : fleck('mote', Math.random() * 100, 35 + Math.random() * 65, 2 + size * 3, 2 + size * 3);
    dot.style.animationDelay = `${-Math.random() * 24}s`;
    if (i < 21) {
      dot.style.setProperty('--breeze', `${(i % 2 ? -1 : 1) * (5 + Math.random() * 10)}vw`);
      dot.style.animationDuration = `${16 + Math.random() * 14}s`;
      dot.style.opacity = .44 + size * .52;
    }
  }

  // Gentle spring-damped pointer parallax on the floating invitation envelope.
  const envX = new Physics.Spring(0, 14, 3.2, 16);
  const envY = new Physics.Spring(0, 14, 3.2, 16);
  const envTarget = { x: 0, y: 0 };
  let envLast = performance.now();
  function tiltEnvelope(now) {
    if (main.dataset.scene === 'invitation' && !reduced.matches) {
      const dt = Physics.clamp((now - envLast) * .001, 0, .05);
      envLast = now;
      const rx = envX.step(envTarget.x, 0, dt);
      const ry = envY.step(envTarget.y, 0, dt);
      envelope.style.translate = `calc(-50% + ${rx}px) calc(-50% + ${ry * .65}px)`;
      envelope.style.rotate = `${rx * .16}deg`;
    }
    requestAnimationFrame(tiltEnvelope);
  }
  requestAnimationFrame(tiltEnvelope);
  window.addEventListener('pointermove', e => {
    if (main.dataset.scene !== 'invitation' || reduced.matches) return;
    envTarget.x = (e.clientX / Math.max(1, innerWidth) - .5) * 14;
    envTarget.y = (e.clientY / Math.max(1, innerHeight) - .5) * 10;
  }, { passive: true });
}

async function openEnvelope() {
  main.dataset.scene = 'opening';
  const ease = 'cubic-bezier(.42,0,.22,1)';
  const parked = 'translateY(24%) rotate(0deg)';
  const lift = envelope.animate([
    { transform: getComputedStyle(envelope).transform },
    { transform: 'translateY(-7%) rotate(-1deg) scale(1.045)', offset: .38 },
    { transform: parked },
  ], { duration: 1250, easing: ease, fill: 'forwards' });
  const seal = envelope.querySelector('.wax').animate([
    { transform: 'translateZ(0)', opacity: 1 },
    { transform: 'translate3d(0,-9%,65px) rotate(-12deg) scale(1.13)', opacity: 1, offset: .46 },
    { transform: 'translate3d(24%,85%,140px) rotate(24deg) scale(.85)', opacity: 0 },
  ], { duration: 740, easing: ease, fill: 'forwards' });
  const flap = envelope.querySelector('.flap').animate([
    { transform: 'rotateX(0deg)' },
    { transform: 'rotateX(88deg)', filter: 'brightness(1.16)', offset: .44 },
    { transform: 'rotateX(181deg)', filter: 'brightness(.84) sepia(.2)', offset: .87 },
    { transform: 'rotateX(176deg)', filter: 'brightness(.89) sepia(.2)' },
  ], { delay: 520, duration: 950, easing: ease, fill: 'forwards' });
  await lift.finished;

  // The pocket lip sits in front of the paper until the sheet clears it.
  front.hidden = letter.hidden = false;
  const pocket = envelope.getBoundingClientRect();
  const sheet = letter.getBoundingClientRect();
  const scale = .9 * pocket.width / sheet.width;
  const height = sheet.height * scale;
  const start = pocket.top + pocket.height * .06 + height / 2 - (sheet.top + sheet.height / 2);
  const hidden = Math.max(0, 100 - 100 * pocket.height * .91 / height);
  const slide = [
    { transform: parked, opacity: 1 },
    { transform: parked, opacity: 1, offset: .28 },
    { transform: 'translateY(185%) rotate(6deg)', opacity: 0 },
  ];
  const drop = [envelope, front].map(node => node.animate(slide, {
    duration: 1320, easing: ease, fill: 'forwards',
  }));
  const extract = letter.animate([
    { transform: `translateY(${start}px) scale(${scale})`, clipPath: `inset(0 0 ${hidden}% 0)` },
    { transform: `translateY(-9%) scale(${scale})`, clipPath: 'inset(0)', offset: .52 },
    { transform: 'translateY(-3%) rotate(-1.2deg) scale(1.015)', clipPath: 'inset(0)', offset: .82 },
    { transform: 'none', clipPath: 'inset(0)' },
  ], { duration: 1550, easing: ease });
  const ink = message.animate([
    { opacity: 0, transform: 'translateY(9px)' }, { opacity: 1, transform: 'none' },
  ], { delay: 630, duration: 870, fill: 'backwards', easing: 'ease-out' });
  await Promise.all([extract.finished, ink.finished]);
  main.dataset.scene = 'note';
  front.hidden = true;
  for (const animation of [lift, seal, flap, ...drop]) animation.cancel();
}

function drawHeart() {
  const heart = letter.querySelector('.heart path');
  const length = heart.getTotalLength();
  heart.animate({ strokeDasharray: [`0 ${length}`, `${length} ${length}`] },
    { duration: 1350, easing: 'ease-in-out' });
}

function composeLine(copy, extraClass) {
  const body = document.createElement('p');
  if (extraClass) body.className = extraClass;
  for (const word of copy.split(' ')) {
    const span = document.createElement('span');
    span.textContent = word;
    if (body.firstChild) body.append(' ');
    body.append(span);
  }
  return body;
}

function compose(beat) {
  const thought = document.createElement('div');
  thought.className = 'thought';
  thought.dataset.world = main.dataset.world;
  thought.dataset.line = beat.scene;
  if (beat.text) thought.append(composeLine(beat.text));
  if (beat.sub) thought.append(composeLine(beat.sub, 'sub'));
  if (beat.script) {
    const ink = document.createElement('p');
    ink.className = 'script';
    if (!beat.text && !beat.sub) ink.classList.add('solo');
    ink.textContent = beat.script;
    if (['surprise', 'flowers', 'wait'].includes(beat.scene)) thought.prepend(ink);
    else thought.append(ink);
  }
  if (['beside', 'especially', 'look'].includes(beat.scene)) {
    thought.append(document.querySelector('#ink-trail').content.cloneNode(true));
  }
  return thought;
}

function release(sequence, thought, duration) {
  if (thought.dataset.world !== 'real') garden.scatterInk(thought, duration);
  sequence.to(thought, {
    opacity: 0, y: '-.74em', scale: .975, filter: 'blur(3px)',
    duration: Math.max(.55, duration * .7), ease: 'sine.inOut', onComplete: () => thought.remove(),
  }, 0);
}

let reveal;

async function tell(beat) {
  const previous = words.firstElementChild;
  if (beat.world) main.dataset.world = beat.world;
  const arrival = garden.visit(beat);
  if (beat.world === 'real') quietSong();
  const next = compose(beat);
  words.hidden = false;
  if (reduced.matches) {
    words.replaceChildren(next);
    return;
  }

  const sequence = gsap.timeline();
  const playful = main.dataset.world === 'spring' || ['laugh', 'stubborn', 'dinner'].includes(beat.scene);
  const duration = arrival ? 1.1 : playful ? .8 : 1.04;
  if (previous) {
    previous.setAttribute('aria-hidden', 'true');
    release(sequence, previous, duration);
  }
  words.append(next);
  let start = arrival || (previous ? duration * .56 : 0);
  if (main.dataset.world !== 'real' && !garden.bloom) garden.guide(next, start, playful);
  for (const line of next.children) {
    if (line.classList.contains('ink-trail')) {
      const path = line.querySelector('path');
      const length = path.getTotalLength();
      sequence.fromTo(path, { strokeDasharray: length, strokeDashoffset: length },
        { strokeDashoffset: 0, ease: 'sine.inOut', duration: .78 }, start);
    } else if (line.classList.contains('script')) {
      // Keep ligatures intact as the feathered edge of the ink travels across them.
      sequence.fromTo(line, {
        maskImage: 'linear-gradient(100deg, black 40%, transparent 59%)',
        maskSize: '260% 100%', maskPosition: '100% 0%', y: 4, rotation: playful ? -1.5 : 0,
      }, {
        maskPosition: '0% 0%', y: 0, rotation: 0, ease: 'power1.inOut',
        duration: playful ? 1.08 : 1.52, clearProps: 'all',
      }, start);
    } else {
      // Carry the whole line on one slow rise. Only the ink fades word by
      // word, keeping the baseline and spacing steady throughout the reveal.
      const wave = Math.min(1.06, line.children.length * (playful ? .052 : .068));
      const fade = playful ? .72 : .9;
      sequence.from(line, {
        y: playful ? '.42em' : '.32em', duration: fade + wave, ease: 'power2.out', clearProps: 'all',
      }, start);
      sequence.from(line.children, {
        opacity: 0, duration: fade, ease: 'sine.inOut',
        stagger: { amount: wave, ease: 'sine.inOut' }, clearProps: 'all',
      }, start);
    }
    start = sequence.duration() - .38;
  }
  // Do not let an extra tap rush the ink ahead of a world transition.
  sequence.call(() => { reveal = sequence; }, [], arrival);
  await sequence;
  reveal = null;
}

advance.addEventListener('click', async () => {
  if (transitioning) {
    // A reader who taps before the ink settles can finish the thought,
    // without a double tap accidentally skipping the next one.
    if (reveal && reveal.time() > .65) reveal.timeScale(3);
    return;
  }
  transitioning = true;
  const motion = !reduced.matches;
  if (main.dataset.scene === 'invitation') {
    envelope.style.translate = '';
    envelope.style.rotate = '';
    startSong();
    if (motion) {
      scatter();
      await openEnvelope();
      drawHeart();
    } else {
      letter.hidden = false;
      main.dataset.scene = 'note';
    }
    advance.setAttribute('aria-label', 'Enter the garden');
  } else if (moment < moments.length - 1) {
    if (moment < 0) {
      // Fade static cover petals out once physics-driven canvas petals take over.
      for (const p of air.querySelectorAll('.petal')) p.style.opacity = '0';
      await garden.enter(letter);
      letter.hidden = true;
      main.dataset.scene = 'story';
    }
    const beat = moments[++moment];
    if (beat.scene === 'look') primeFinaleSong();
    await tell(beat);
    if (beat.scene === 'forever') await garden.bloom;
    if (moment === moments.length - 1) {
      main.dataset.scene = 'ending';
      advance.hidden = true;
      startFinaleSong();
      // Rest quietly on the final line without stealing focus (prevents
      // accidental Enter/Space restarts) and reveal the replay icon later.
      clearTimeout(replayTimer);
      if (reduced.matches) {
        replay.hidden = false;
      } else {
        replayTimer = setTimeout(() => {
          if (main.dataset.scene === 'ending') replay.hidden = false;
        }, 4500);
      }
    } else {
      advance.setAttribute('aria-label', moments[moment + 1].scene === 'bouquet' ? 'Reveal flowers' : 'Next line');
    }
  }
  transitioning = false;
});

replay.addEventListener('click', () => {
  clearTimeout(replayTimer);
  replayTimer = null;
  garden.reset();
  restoreSong();
  for (const p of air.querySelectorAll('.petal')) p.style.opacity = '';
  envelope.style.translate = '';
  envelope.style.rotate = '';
  words.replaceChildren();
  words.hidden = replay.hidden = true;
  delete main.dataset.world;
  moment = -1;
  main.dataset.scene = 'invitation';
  advance.setAttribute('aria-label', 'Open letter');
  advance.hidden = false;
  advance.focus({ preventScroll: true });
});
