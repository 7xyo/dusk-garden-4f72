// Each tap advances one thought, never a timer or the soundtrack.
const moments = [
  { scene: 'still', script: 'Before this year ends…' },
  { scene: 'university', text: 'It’s our last year at university, and I know how hard these exams have been on you.' },
  { scene: 'sorry', text: 'Some days, instead of making things a little easier for you, I made them harder.', script: 'I’m sorry, my love.' },
  { scene: 'regret', text: 'When I hurt you, I keep wishing I could go back just a minute and choose my words more carefully.' },
  { scene: 'promise', text: 'I can’t go back. But I can listen before I answer, admit when I’m wrong, and make it right.' },
  { scene: 'beside', text: 'If you want me to quiz you, I will. If you just want quiet while you study, I’ll sit beside you.' },
  { scene: 'always', text: 'Through every exam, and long after the last one…', script: 'I’m always with you, manar.' },
  { scene: 'tease', text: 'Even when you look at me with that little smile and go…', script: '“You’re my brotherrr.”' },
  { scene: 'smile', text: 'It stings a tiny bit. But here I am, smiling just thinking about the way you say it.' },
  { scene: 'eyes', text: 'I can always tell when you’re about to smile.', script: 'Your eyes give you away.', flower: 5 },
  { scene: 'laugh', script: 'And that laugh…', text: 'I’d tease you right back just to hear it again.', flower: 4 },
  { scene: 'stubborn', text: 'I even love how stubborn you can be.', script: 'Yes, even then.', flower: 3 },
  { scene: 'sweet', text: 'And how sweet you get when you want me to spoil you a little.', flower: 6 },
  { scene: 'pause', text: 'But even if I couldn’t name a single reason…' },
  { scene: 'choose', text: 'I’d still choose you,', script: 'manar', flower: 2 },
  { scene: 'midnight', text: 'A new year is almost here. And I have just one wish.' },
  { scene: 'wish', text: 'To see that smile of yours every day for the rest of my life.' },
  { scene: 'forever', script: 'I love you, forever.' },
];

const main = document.querySelector('main');
const advance = document.querySelector('#advance');
const envelope = document.querySelector('.envelope');
const front = document.querySelector('.pocket-front');
const letter = document.querySelector('article');
const message = letter.querySelector('.message');
const words = document.querySelector('#words');
const ending = document.querySelector('.ending');
const replay = document.querySelector('#replay');
const air = document.querySelector('.air');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let moment = -1;
let transitioning = false;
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

function compose(beat) {
  const thought = document.createElement('div');
  thought.className = 'thought';
  if (['midnight', 'wish', 'forever'].includes(beat.scene)) thought.classList.add('night');
  if (beat.text) {
    const body = document.createElement('p');
    for (const word of beat.text.split(' ')) {
      const span = document.createElement('span');
      span.textContent = word;
      if (body.firstChild) body.append(' ');
      body.append(span);
    }
    thought.append(body);
  }
  if (beat.script) {
    const ink = document.createElement('p');
    ink.className = 'script';
    if (!beat.text) ink.classList.add('solo');
    if (beat.scene === 'choose') ink.classList.add('name');
    if (beat.scene === 'tease') ink.classList.add('quote');
    if (beat.scene === 'always') ink.classList.add('assurance');
    ink.textContent = beat.script;
    if (beat.scene === 'laugh') thought.prepend(ink);
    else thought.append(ink);
  }
  if (['sorry', 'choose', 'forever'].includes(beat.scene)) {
    thought.append(document.querySelector('#ink-trail').content.cloneNode(true));
  }
  return thought;
}

function release(sequence, thought, duration) {
  garden.scatterInk(thought, duration);
  sequence.fromTo(thought, { filter: 'blur(0px)' }, {
    opacity: 0, y: '-.74em', scale: .975, filter: 'blur(3px)',
    duration, ease: 'sine.inOut', onComplete: () => thought.remove(),
  }, 0);
}

let reveal;

async function tell(beat) {
  const previous = words.firstElementChild;
  const next = compose(beat);
  garden.visit(beat);
  words.hidden = false;
  if (reduced.matches) {
    words.replaceChildren(next);
    return;
  }

  // Both thoughts share a center while the breeze carries the old words away.
  const sequence = gsap.timeline();
  const playful = ['tease', 'smile', 'laugh', 'stubborn', 'sweet'].includes(beat.scene);
  const midnight = beat.scene === 'midnight';
  const duration = midnight ? 1.76 : playful ? .8 : 1.04;
  if (previous) {
    previous.setAttribute('aria-hidden', 'true');
    release(sequence, previous, duration);
  }
  words.append(next);
  let start = previous ? duration * (midnight ? .74 : .56) : 0;
  garden.guide(next, start, playful);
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
  reveal = sequence;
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
      await garden.enter(letter);
      letter.hidden = true;
      main.dataset.scene = 'story';
    }
    await tell(moments[++moment]);
    advance.setAttribute('aria-label', moment === moments.length - 1 ? 'Reveal flowers' : 'Next line');
  } else {
    if (motion) {
      const farewell = gsap.timeline();
      release(farewell, words.firstElementChild, 1.15);
      await farewell;
    } else {
      words.replaceChildren();
    }
    main.dataset.scene = 'ending';
    advance.hidden = words.hidden = true;
    ending.hidden = false;
    garden.finish();
    if (motion) gsap.from(ending.querySelector('h2'), { opacity: 0, duration: 2.5, y: 20, delay: .35 });
    replay.hidden = false;
    replay.focus({ preventScroll: true });
  }
  transitioning = false;
});

replay.addEventListener('click', () => {
  garden.reset();
  gsap.killTweensOf(ending.querySelector('h2'));
  gsap.set(ending.querySelector('h2'), { clearProps: 'all' });
  ending.hidden = replay.hidden = true;
  moment = -1;
  main.dataset.scene = 'invitation';
  advance.setAttribute('aria-label', 'Open letter');
  advance.hidden = false;
  advance.focus({ preventScroll: true });
});
