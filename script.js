/* Ultra-fancy reveal with typewriter, confetti, hearts, and audio control
   Drop this in script.js. If you have a song, put song.mp3 next to your files.
*/

const lines = [
  "Hey Riiiiitttttssss... ✨",
  "On 19th November — today is all about YOU. 💖",
  "You have this gentle magic that turns ordinary moments into memories.",
  "Your smile is sunlight, your laugh is my favourite song.",
  "<span class='heart'>You are loved — more than words can carry.</span>",
  "May your days be soft, your dreams loud, and your heart always full.",
  "Happy Birthday, Pyaaaariiii Riiiiitttttsss! 🎂🎉",
  "<strong>Always stay the bright, beautiful soul you are.</strong> 💫"
];

// Configuration
const TYPE_SPEED = 28;       // ms per character
const LINE_DELAY = 700;      // ms between lines (after typing finishes)
const FADE_IN = 420;         // ms for fade/slide
const CONFETTI_COUNT = 60;

const messageContainer = document.getElementById('messageLines');
const skipBtn = document.getElementById('skipBtn');
const replayBtn = document.getElementById('replayBtn');
const musicBtn = document.getElementById('musicBtn');
const audio = document.getElementById('bgAudio');
const confettiCanvas = document.getElementById('confettiCanvas');

let aborted = false;
let revealTimer = null;

// Utility: wait
const wait = ms => new Promise(r => setTimeout(r, ms));

// Create a typed line element and type text into it (supports simple HTML)
async function typeLine(text, targetEl) {
  // create wrapper span so HTML tags don't get typed char-by-char incorrectly
  // We'll progressively append characters to innerHTML safely by progressively slicing the raw string.
  targetEl.innerHTML = "";
  targetEl.style.opacity = 1;
  let i = 0;
  while (i <= text.length) {
    if (aborted) return;
    targetEl.innerHTML = text.slice(0, i);
    i++;
    await wait(TYPE_SPEED);
  }
}

// Animate entrance of a DOM node
function entranceAnim(el, delay = 0) {
  el.style.transition = `transform ${FADE_IN}ms cubic-bezier(.2,.9,.2,1), opacity ${FADE_IN}ms`;
  el.style.opacity = 0;
  el.style.transform = "translateY(18px) scale(0.98)";
  requestAnimationFrame(() => {
    setTimeout(() => {
      el.style.opacity = 1;
      el.style.transform = "translateY(0) scale(1)";
    }, delay);
  });
}

// Build and reveal all lines sequentially
async function revealAll() {
  aborted = false;
  messageContainer.innerHTML = "";
  confettiCanvas.innerHTML = "";

  for (let idx = 0; idx < lines.length; idx++) {
    if (aborted) return;
    const wrapper = document.createElement('div');
    wrapper.className = 'line';
    messageContainer.appendChild(wrapper);

    // Slight entrance before typing
    entranceAnim(wrapper, 60);
    // Type (allows some HTML)
    await typeLine(lines[idx], wrapper);
    await wait(LINE_DELAY);
  }

  // After all lines, do final sparkle and confetti
  await wait(300);
  dropConfetti(CONFETTI_COUNT);
  showHearts(18);
}

// Skip / reveal instantly
function revealInstant() {
  aborted = true;
  if (revealTimer) clearTimeout(revealTimer);
  messageContainer.innerHTML = "";
  confettiCanvas.innerHTML = "";
  lines.forEach((ln) => {
    const d = document.createElement('div');
    d.className = 'line';
    d.innerHTML = ln; // raw HTML allowed (we control content)
    d.style.opacity = 1;
    d.style.transform = "translateY(0) scale(1)";
    messageContainer.appendChild(d);
  });
  dropConfetti(CONFETTI_COUNT);
  showHearts(18);
}

// Replay animation
function replay() {
  aborted = true;
  if (revealTimer) clearTimeout(revealTimer);
  setTimeout(() => { // brief pause to reset
    aborted = false;
    revealAll();
  }, 120);
}

// Confetti implementation: small DOM emojis animated
function dropConfetti(n = 40) {
  const icons = ["🎊","🎉","💖","✨","🎈","💫","🌸"];
  const w = confettiCanvas.clientWidth || window.innerWidth;
  const h = confettiCanvas.clientHeight || window.innerHeight;

  for (let i = 0; i < n; i++) {
    const el = document.createElement('div');
    el.className = 'confetti-piece';
    el.style.position = 'absolute';
    const icon = icons[Math.floor(Math.random()*icons.length)];
    el.textContent = icon;
    // random start x
    const startX = Math.random() * (w * 0.9) + (w*0.05);
    el.style.left = `${startX}px`;
    el.style.top = `${-20 - Math.random()*40}px`;
    el.style.fontSize = `${12 + Math.random()*28}px`;
    el.style.opacity = String(0.95);
    confettiCanvas.appendChild(el);

    // animate falling using requestAnimationFrame and CSS transforms
    const duration = 1600 + Math.random()*1400;
    const rotate = (Math.random() > 0.5) ? 360 : -360;
    el.animate([
      { transform: `translateY(0) rotate(0deg)`, opacity: 0.95 },
      { transform: `translateY(${h + 200}px) rotate(${rotate}deg)`, opacity: 0.95 }
    ], {
      duration: duration,
      easing: "cubic-bezier(.2,.9,.2,1)",
      iterations: 1,
      fill: "forwards",
      delay: Math.random() * 300
    });

    // cleanup
    setTimeout(()=> el.remove(), duration + 500);
  }
}

// Heart bursts
function showHearts(n=12){
  const icons = ["💖","💓","💗","💞"];
  const w = confettiCanvas.clientWidth || window.innerWidth;
  const centerX = w/2;
  for (let i=0;i<n;i++){
    const el = document.createElement('div');
    el.className = 'heart-piece';
    el.style.position = 'absolute';
    el.textContent = icons[Math.floor(Math.random()*icons.length)];
    // start near center
    el.style.left = `${centerX + (Math.random()*260 - 130)}px`;
    el.style.top = `${120 + Math.random()*40}px`;
    el.style.fontSize = `${18 + Math.random()*28}px`;
    confettiCanvas.appendChild(el);

    const dy = -60 - Math.random()*120;
    const dx = (Math.random()*220 - 110);

    el.animate([
      { transform: `translate(0,0) scale(0.8)`, opacity: 1 },
      { transform: `translate(${dx}px, ${dy}px) scale(1.15)`, opacity: 0.02 }
    ], {
      duration: 1200 + Math.random()*1000,
      easing: "cubic-bezier(.2,.9,.2,1)",
      fill: "forwards",
      delay: Math.random()*120
    });

    setTimeout(()=> el.remove(), 2200);
  }
}

/* Audio controls: browsers block autoplay — so require user gesture */
let musicPlaying = false;
function toggleMusic() {
  if (!audio.src) {
    musicBtn.textContent = "No song.mp3 found";
    return;
  }
  if (!musicPlaying) {
    audio.play().then(()=> {
      musicPlaying = true;
      musicBtn.textContent = "Pause Music";
    }).catch(err => {
      // fallback
      musicBtn.textContent = "Play (tap allowed)";
    });
  } else {
    audio.pause();
    musicPlaying = false;
    musicBtn.textContent = "Play Music";
  }
}

musicBtn.addEventListener('click', () => {
  toggleMusic();
});

// Buttons
skipBtn.addEventListener('click', () => revealInstant());
replayBtn.addEventListener('click', () => replay());

// Start automatically after a short delay (but user must interact for audio)
window.addEventListener('load', () => {
  // small entrance for heading/card via CSS transitions (already set)
  setTimeout(()=> revealAll(), 600);
});

// Optional: keyboard accessible shortcuts
window.addEventListener('keydown', (e) => {
  if (e.key === "r") replay();
  if (e.key === " ") { // space toggles music
    e.preventDefault();
    toggleMusic();
  }
});