// ---------------------------------------------------------------
// The Internet Remembers: script.js
// Answers become glowing, colourful particles. The system then guesses
// who you are. Rejecting a guess removes its particles from the network.
// Nothing is stored: all data lives in these variables until refresh.
// ---------------------------------------------------------------
 
// 1. DATA: questions, answers, emoji, and the preset rule each answer triggers.
// "hue" is a colour on the HSL wheel (0 red, 60 yellow, 120 green, 180 cyan, 240 blue, 300 pink).
var QUESTIONS = [
  { text: "When do you feel most awake?", options: [
    { label: "Morning",   emoji: "🌅", guess: "You probably plan everything",     hue: 40 },
    { label: "Afternoon", emoji: "☕", guess: "You seem easily distracted",       hue: 170 },
    { label: "Night",     emoji: "🌙", guess: "You might be introverted",         hue: 265 } ] },
  { text: "How do you spend a free evening?", options: [
    { label: "Out with friends", emoji: "🎉", guess: "You are probably extroverted",        hue: 320 },
    { label: "Online at home",   emoji: "📱", guess: "You likely scroll too much",          hue: 195 },
    { label: "Making something", emoji: "🎨", guess: "You might be a hidden perfectionist", hue: 90 } ] },
  { text: "What do you reach for first?", options: [
    { label: "Music",  emoji: "🎧", guess: "Your mood depends on your playlist",     hue: 340 },
    { label: "Videos", emoji: "🎬", guess: "You may have a short attention span",    hue: 20 },
    { label: "News",   emoji: "📰", guess: "You are likely anxious about the world", hue: 210 } ] },
  { text: "How do you shop?", options: [
    { label: "Impulse buy",       emoji: "🛍️", guess: "You are easy to advertise to",              hue: 55 },
    { label: "Compare for hours", emoji: "🔍", guess: "You might never be satisfied",              hue: 280 },
    { label: "Rarely",            emoji: "🐷", guess: "You are probably saving for something big", hue: 130 } ] },
  { text: "Pick a place.", options: [
    { label: "City",   emoji: "🌃", guess: "You likely crave excitement",                  hue: 300 },
    { label: "Forest", emoji: "🌲", guess: "You may want to disappear for a while",        hue: 120 },
    { label: "Ocean",  emoji: "🌊", guess: "You are probably calm, or avoiding something", hue: 185 } ] },
  { text: "How do you feel about being tracked?", options: [
    { label: "I don't care",           emoji: "🍪", guess: "You will accept every cookie",         hue: 10 },
    { label: "Uneasy",                 emoji: "👀", guess: "You are likely privacy-conscious",     hue: 235 },
    { label: "Never thought about it", emoji: "🤔", guess: "You have not been paying attention",   hue: 330 } ] }
];
 
// Little words that pop up for fun
var QUIPS = ["Noted!", "Interesting...", "Hmm.", "Logged!", "Got it!", "Saved. (not really)"];
var NOPES = ["Nope!", "Wrong!", "Not me!", "Try again, algorithm", "Delete!", "Who, me?"];
var CLICKS = ["Boop!", "Pop!", "Hi!", "Wheee!", "Sparkle!", "✨"];
 
// 2. STATE
var canvas = document.getElementById("net");
var ctx = canvas.getContext("2d");
var W = 0;                 // canvas width in CSS pixels
var H = 0;                 // canvas height in CSS pixels
var particles = [];        // the network dots (they connect with lines)
var sparks = [];           // short-lived confetti and fireworks (no lines)
var pops = [];             // short-lived rising words like "Nope!"
var floaters = [];         // the emoji + word that belong to each answer
var answers = [];          // the user's answers
var current = 0;           // index of the current question
var locked = false;        // stops double-clicking an answer
var pointer = { x: -9999, y: -9999 };
var lastTrail = { x: 0, y: 0 };
var partyOn = false;       // party mode cycles every colour
var partyShift = 0;        // how far colours are rotated around the wheel
var auroraBase = 280;      // current mood hue of the page glow
var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 
// 3. REFERENCES to page elements
var statusEl = document.getElementById("status");
var progressEl = document.getElementById("progress");
var barFill = document.getElementById("barfill");
var questionEl = document.getElementById("question");
var optionsEl = document.getElementById("options");
var labelsEl = document.getElementById("labels");
var finishBtn = document.getElementById("finish");
var reflectCountEl = document.getElementById("reflectCount");
var keptListEl = document.getElementById("keptList");
var partyBtn = document.getElementById("party");
 
// 4. SMALL HELPERS
function rand(min, max) {
  return min + Math.random() * (max - min);
}
 
function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}
 
function say(message) {
  statusEl.textContent = message;   // read aloud by screen readers
}
 
// Slide the whole page glow toward a new hue (taking the short way round the wheel)
function setAurora(hue) {
  var delta = ((hue - auroraBase) % 360 + 540) % 360 - 180;
  auroraBase = auroraBase + delta;
  document.body.style.setProperty("--h1", auroraBase.toFixed(1));
}
 
// 5. CANVAS SIZE (sharp on high-density screens)
function resize() {
  var dpr = window.devicePixelRatio || 1;
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
 
// 6. WHERE THE NETWORK LIVES: right side on desktop, top on mobile.
// Each question gets an "anchor" point on a ring around the centre.
function center() {
  if (W < 700) { return { x: W / 2, y: H * 0.26 }; }
  return { x: W * 0.66, y: H / 2 };
}
 
function anchor(group) {
  var c = center();
  var radius = (W < 700) ? Math.min(W * 0.28, H * 0.12) : Math.min(W * 0.22, H * 0.3);
  var angle = (group / QUESTIONS.length) * Math.PI * 2 - Math.PI / 2;
  return { x: c.x + Math.cos(angle) * radius, y: c.y + Math.sin(angle) * radius };
}
 
// 7. CREATE THINGS
// group = which question a particle belongs to (-1 means background particle)
function addParticle(x, y, hue, group, burst) {
  var angle = rand(0, Math.PI * 2);
  var speed = burst ? rand(1, 3.5) : rand(0.1, 0.4);
  particles.push({
    x: x, y: y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    r: rand(1.8, 4.5),
    hue: hue,
    group: group,
    alpha: 0,
    max: group < 0 ? 0.5 : 1,
    dying: false
  });
}
 
function addBackground() {
  var count = Math.min(60, Math.max(24, Math.round((W * H) / 22000)));
  for (var i = 0; i < count; i++) {
    addParticle(rand(0, W), rand(0, H), rand(0, 360), -1, false);
  }
}
 
// A firework: a burst of coloured sparks. hue = null means a full rainbow.
function burst(x, y, hue, count) {
  if (reduce) { return; }              // no flying sparks for people who prefer less motion
  if (sparks.length > 400) { return; } // keep the page fast
  for (var i = 0; i < count; i++) {
    var angle = rand(0, Math.PI * 2);
    var speed = rand(1.5, 6.5);
    var life = rand(40, 85);
    sparks.push({
      x: x, y: y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      hue: (hue === null) ? rand(0, 360) : hue + rand(-30, 30),
      ttl: life, max: life,
      size: rand(9, 17),
      star: Math.random() < 0.5
    });
  }
}
 
// A rising word that fades out
function addPop(text, x, y, hue) {
  pops.push({ text: text, x: x, y: y, hue: hue, life: 80, max: 80 });
}
 
// An answer adds a burst of particles, a firework, a word, and one floating emoji
function spawnAnswer(index, option) {
  var c = center();
  var a = anchor(index);
  for (var i = 0; i < 14; i++) {
    if (reduce) {
      addParticle(a.x + rand(-50, 50), a.y + rand(-50, 50), option.hue, index, false);
    } else {
      addParticle(c.x, c.y, option.hue, index, true);
    }
  }
  floaters.push({ text: option.label, emoji: option.emoji, group: index, hue: option.hue, alpha: 0, dying: false, seed: rand(0, 1000) });
  burst(c.x, c.y, option.hue, 26);
  addPop(pick(QUIPS), a.x, a.y + 30, option.hue);
  setAurora(option.hue);
}
 
// Rejecting a guess makes its particles, emoji and word fade away
function fadeGroup(group) {
  for (var i = 0; i < particles.length; i++) {
    if (particles[i].group === group) { particles[i].dying = true; }
  }
  for (var j = 0; j < floaters.length; j++) {
    if (floaters[j].group === group) { floaters[j].dying = true; }
  }
}
 
// 8. ANIMATION: update positions, then draw
function update() {
  var anchors = [];
  for (var g = 0; g < QUESTIONS.length; g++) { anchors.push(anchor(g)); }
 
  // network particles
  for (var i = particles.length - 1; i >= 0; i--) {
    var p = particles[i];
 
    if (p.dying) {
      p.alpha -= 0.02;
      if (p.alpha <= 0) { particles.splice(i, 1); continue; }
    } else if (p.alpha < p.max) {
      p.alpha = Math.min(p.max, p.alpha + 0.03);
    }
 
    if (reduce) { continue; }   // a still network for people who prefer less motion
 
    p.vx += (Math.random() - 0.5) * 0.05;
    p.vy += (Math.random() - 0.5) * 0.05;
 
    // answer particles are gently pulled toward their anchor
    if (p.group >= 0) {
      p.vx += (anchors[p.group].x - p.x) * 0.0006;
      p.vy += (anchors[p.group].y - p.y) * 0.0006;
    }
 
    // the pointer (mouse or finger) pulls particles toward it
    var dx = pointer.x - p.x;
    var dy = pointer.y - p.y;
    var d = Math.sqrt(dx * dx + dy * dy);
    if (d < 160 && d > 1) {
      var pull = (1 - d / 160) * 0.08;
      p.vx += (dx / d) * pull;
      p.vy += (dy / d) * pull;
    }
 
    p.vx *= 0.975;
    p.vy *= 0.975;
    p.x += p.vx;
    p.y += p.vy;
 
    if (p.x < 0) { p.x = 0; p.vx = Math.abs(p.vx); }
    if (p.x > W) { p.x = W; p.vx = -Math.abs(p.vx); }
    if (p.y < 0) { p.y = 0; p.vy = Math.abs(p.vy); }
    if (p.y > H) { p.y = H; p.vy = -Math.abs(p.vy); }
  }
 
  // fireworks: gravity pulls sparks down while they fade
  for (var s = sparks.length - 1; s >= 0; s--) {
    var sp = sparks[s];
    sp.vy += 0.07;
    sp.vx *= 0.985;
    sp.x += sp.vx;
    sp.y += sp.vy;
    sp.ttl -= 1;
    if (sp.ttl <= 0) { sparks.splice(s, 1); }
  }
 
  // rising words
  for (var q = pops.length - 1; q >= 0; q--) {
    var pop = pops[q];
    if (!reduce) { pop.y -= 0.7; }
    pop.life -= 1;
    if (pop.life <= 0) { pops.splice(q, 1); }
  }
 
  // floating emoji + word
  for (var k = floaters.length - 1; k >= 0; k--) {
    var f = floaters[k];
    if (f.dying) {
      f.alpha -= 0.03;
      if (f.alpha <= 0) { floaters.splice(k, 1); }
    } else if (f.alpha < 1) {
      f.alpha = Math.min(1, f.alpha + 0.02);
    }
  }
}
 
function draw(time) {
  ctx.clearRect(0, 0, W, H);
 
  // Party mode slowly rotates every colour around the wheel
  if (partyOn && !reduce) { partyShift = (time * 0.06) % 360; }
  var shift = partyOn ? partyShift : 0;
 
  var link = (W < 700) ? 90 : 120;   // how close particles must be to connect
 
  // connecting lines (glow by blending light colours together)
  ctx.globalCompositeOperation = "lighter";
  for (var i = 0; i < particles.length; i++) {
    for (var j = i + 1; j < particles.length; j++) {
      var a = particles[i];
      var b = particles[j];
      var dx = a.x - b.x;
      var dy = a.y - b.y;
      var dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < link) {
        var same = (a.group === b.group && a.group >= 0);
        var strength = (1 - dist / link) * Math.min(a.alpha, b.alpha) * (same ? 0.8 : 0.28);
        if (a.group < 0 && b.group < 0) { strength = strength * 0.5; }
        ctx.strokeStyle = "hsla(" + (a.hue + shift) + ",95%,68%," + strength + ")";
        ctx.lineWidth = same ? 1.3 : 0.7;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
  }
 
  // glowing particles
  for (var n = 0; n < particles.length; n++) {
    var p = particles[n];
    ctx.shadowBlur = 16;
    ctx.shadowColor = "hsla(" + (p.hue + shift) + ",100%,62%," + p.alpha + ")";
    ctx.fillStyle = "hsla(" + (p.hue + shift) + ",95%,72%," + p.alpha + ")";
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
 
  // fireworks: stars and dots that fade out
  ctx.textAlign = "center";
  for (var m = 0; m < sparks.length; m++) {
    var sp = sparks[m];
    var fade = sp.ttl / sp.max;
    ctx.shadowBlur = 12;
    ctx.shadowColor = "hsla(" + (sp.hue + shift) + ",100%,60%," + fade + ")";
    ctx.fillStyle = "hsla(" + (sp.hue + shift) + ",100%,72%," + fade + ")";
    if (sp.star) {
      ctx.font = sp.size + "px sans-serif";
      ctx.fillText("✦", sp.x, sp.y);
    } else {
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.size / 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.shadowBlur = 0;
 
  // words and emoji
  ctx.globalCompositeOperation = "source-over";
 
  for (var w = 0; w < floaters.length; w++) {
    var fl = floaters[w];
    var an = anchor(fl.group);
    var wx = an.x + (reduce ? 0 : Math.cos(time * 0.0006 + fl.seed) * 18);
    var wy = an.y - 34 + (reduce ? 0 : Math.sin(time * 0.0008 + fl.seed) * 10);
    ctx.globalAlpha = fl.alpha;
    ctx.font = ((W < 700) ? 24 : 32) + "px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif";
    ctx.fillText(fl.emoji, wx, wy - 22);
    ctx.font = "600 " + ((W < 700) ? 15 : 18) + "px system-ui, sans-serif";
    ctx.fillStyle = "hsla(" + (fl.hue + shift) + ",100%,88%,1)";
    ctx.fillText(fl.text, wx, wy);
    ctx.globalAlpha = 1;
  }
 
  for (var r = 0; r < pops.length; r++) {
    var pp = pops[r];
    ctx.font = "700 " + ((W < 700) ? 18 : 22) + "px system-ui, sans-serif";
    ctx.fillStyle = "hsla(" + (pp.hue + shift) + ",100%,85%," + (pp.life / pp.max) + ")";
    ctx.fillText(pp.text, pp.x, pp.y);
  }
}
 
function loop(time) {
  update();
  draw(time);
  requestAnimationFrame(loop);
}
 
// 9. SHOWING ONE SECTION AT A TIME
var SECTION_IDS = ["intro", "quiz", "results", "reflection"];
 
function showSection(id, moveFocus) {
  for (var i = 0; i < SECTION_IDS.length; i++) {
    document.getElementById(SECTION_IDS[i]).hidden = (SECTION_IDS[i] !== id);
  }
  var section = document.getElementById(id);
  section.scrollTop = 0;
  if (moveFocus) {
    var heading = section.querySelector("h1, h2");
    if (heading) { heading.focus({ preventScroll: true }); }
  }
}
 
// 10. THE QUESTIONS
function makeOption(index, option) {
  var btn = document.createElement("button");
  btn.type = "button";
  btn.className = "option";
  btn.style.setProperty("--hue", option.hue);   // each answer has its own colour
 
  var emoji = document.createElement("span");
  emoji.className = "emoji";
  emoji.setAttribute("aria-hidden", "true");
  emoji.textContent = option.emoji;
 
  var text = document.createElement("span");
  text.textContent = option.label;
 
  var num = document.createElement("span");
  num.className = "num";
  num.setAttribute("aria-hidden", "true");
  num.textContent = index + 1;
 
  btn.appendChild(emoji);
  btn.appendChild(text);
  btn.appendChild(num);
  btn.addEventListener("click", function () { chooseOption(index); });
  return btn;
}
 
function showQuestion() {
  var q = QUESTIONS[current];
  progressEl.textContent = "Question " + (current + 1) + " of " + QUESTIONS.length;
  barFill.style.width = ((current / QUESTIONS.length) * 100) + "%";
  questionEl.textContent = q.text;
 
  optionsEl.textContent = "";
  for (var i = 0; i < q.options.length; i++) {
    optionsEl.appendChild(makeOption(i, q.options[i]));
  }
  locked = false;
  questionEl.focus({ preventScroll: true });
}
 
function chooseOption(index) {
  if (locked) { return; }
  locked = true;
 
  var option = QUESTIONS[current].options[index];
  answers.push({ label: option.label, guess: option.guess, hue: option.hue, group: current, rejected: false });
  spawnAnswer(current, option);
  say("Added " + option.label + " to your network.");
 
  current = current + 1;
  setTimeout(function () {
    if (current < QUESTIONS.length) { showQuestion(); } else { showResults(); }
  }, reduce ? 0 : 600);
}
 
// 11. THE ASSUMPTIONS (labels the user can reject)
function makeLabel(index) {
  var a = answers[index];
 
  var li = document.createElement("li");
  li.style.setProperty("--d", (index * 0.35) + "s");
 
  var btn = document.createElement("button");
  btn.type = "button";
  btn.className = "label";
  btn.style.setProperty("--hue", a.hue);
  btn.setAttribute("aria-label", "Reject assumption: " + a.guess);
 
  var text = document.createElement("span");
  text.className = "text";
  text.textContent = a.guess;
 
  var x = document.createElement("span");
  x.className = "x";
  x.setAttribute("aria-hidden", "true");
  x.textContent = "✕";
 
  btn.appendChild(text);
  btn.appendChild(x);
  btn.addEventListener("click", function () { rejectGuess(index, li); });
 
  li.appendChild(btn);
  return li;
}
 
function showResults() {
  barFill.style.width = "100%";
  labelsEl.textContent = "";
  for (var i = 0; i < answers.length; i++) {
    labelsEl.appendChild(makeLabel(i));
  }
  showSection("results", true);
  say("The system made " + answers.length + " assumptions about you. Press an assumption to reject it.");
}
 
function countKept() {
  var kept = 0;
  for (var i = 0; i < answers.length; i++) {
    if (!answers[i].rejected) { kept++; }
  }
  return kept;
}
 
function rejectGuess(index, li) {
  var a = answers[index];
  a.rejected = true;
  fadeGroup(a.group);
 
  // a firework and a "Nope!" where the answer's cluster lives
  var spot = anchor(a.group);
  burst(spot.x, spot.y, a.hue, 24);
  addPop(pick(NOPES), spot.x, spot.y, a.hue);
 
  // decide where keyboard focus goes next
  var next = li.nextElementSibling || li.previousElementSibling;
  labelsEl.removeChild(li);
  if (next) { next.querySelector("button").focus(); } else { finishBtn.focus(); }
 
  say("Rejected: " + a.guess + ". " + countKept() + " assumptions left.");
}
 
// 12. THE REFLECTION
function showReflection() {
  var total = answers.length;
  var kept = countKept();
  var rejected = total - kept;
 
  reflectCountEl.textContent = "You rejected " + rejected + " of " + total + " assumptions.";
 
  keptListEl.textContent = "";
  if (kept > 0) {
    for (var i = 0; i < answers.length; i++) {
      if (!answers[i].rejected) {
        var li = document.createElement("li");
        li.textContent = answers[i].guess;
        keptListEl.appendChild(li);
      }
    }
    reflectCountEl.textContent += " These are still standing. Maybe they felt true, or maybe it was easier not to argue with a machine:";
  }
 
  burst(center().x, center().y, null, 40);
  showSection("reflection", true);
  say(reflectCountEl.textContent);
}
 
// 13. START OVER (clears answers and answer particles; background stays)
function startQuiz() {
  answers = [];
  floaters = [];
  var background = [];
  for (var i = 0; i < particles.length; i++) {
    if (particles[i].group < 0) { background.push(particles[i]); }
  }
  particles = background;
 
  current = 0;
  showSection("quiz", false);
  showQuestion();
}
 
// 14. SCATTER: shake the network (also a keyboard and touch alternative to the pointer)
function scatter() {
  for (var i = 0; i < particles.length; i++) {
    var p = particles[i];
    if (reduce) {
      if (p.group >= 0) {
        var a = anchor(p.group);
        p.x = a.x + rand(-70, 70);
        p.y = a.y + rand(-70, 70);
      } else {
        p.x = rand(0, W);
        p.y = rand(0, H);
      }
    } else {
      p.vx += rand(-9, 9);
      p.vy += rand(-9, 9);
    }
  }
  burst(center().x, center().y, null, 36);
  say("The network scattered.");
}
 
// 15. PARTY MODE: turns every colour into a slow rainbow
function toggleParty() {
  partyOn = !partyOn;
  partyBtn.setAttribute("aria-pressed", String(partyOn));
  document.body.classList.toggle("party", partyOn);
  if (reduce) { partyShift = partyOn ? rand(0, 360) : 0; }   // a fixed new palette, no motion
  burst(center().x, center().y, null, 30);
  say(partyOn ? "Party mode on." : "Party mode off.");
}
 
// 16. EVENTS
window.addEventListener("resize", resize);
 
window.addEventListener("pointermove", function (e) {
  pointer.x = e.clientX;
  pointer.y = e.clientY;
 
  // leave a short rainbow trail behind the pointer
  if (reduce) { return; }
  var dx = e.clientX - lastTrail.x;
  var dy = e.clientY - lastTrail.y;
  if (dx * dx + dy * dy > 500 && sparks.length < 400) {
    lastTrail.x = e.clientX;
    lastTrail.y = e.clientY;
    sparks.push({
      x: e.clientX, y: e.clientY,
      vx: rand(-0.6, 0.6), vy: rand(-0.6, 0.2),
      hue: (performance.now() * 0.15) % 360,
      ttl: 32, max: 32, size: rand(8, 14), star: false
    });
  }
});
 
function clearPointer() {
  pointer.x = -9999;
  pointer.y = -9999;
}
window.addEventListener("pointerup", function (e) {
  if (e.pointerType === "touch") { clearPointer(); }
});
window.addEventListener("pointercancel", clearPointer);
document.documentElement.addEventListener("mouseleave", clearPointer);
 
// click or tap on empty space: fireworks
canvas.addEventListener("pointerdown", function (e) {
  burst(e.clientX, e.clientY, null, 22);
  addPop(pick(CLICKS), e.clientX, e.clientY - 10, rand(0, 360));
});
 
// number keys 1 to 3 answer the current question
document.addEventListener("keydown", function (e) {
  if (e.ctrlKey || e.metaKey || e.altKey) { return; }
  if (document.getElementById("quiz").hidden) { return; }
  var n = Number(e.key);
  if (n >= 1 && n <= optionsEl.children.length) { chooseOption(n - 1); }
});
 
document.getElementById("begin").addEventListener("click", startQuiz);
document.getElementById("finish").addEventListener("click", showReflection);
document.getElementById("restart").addEventListener("click", startQuiz);
document.getElementById("scatter").addEventListener("click", scatter);
partyBtn.addEventListener("click", toggleParty);
 
// 17. GO
resize();
addBackground();
requestAnimationFrame(loop);