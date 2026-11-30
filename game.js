// ===== إعداداتك =====
// رقمك للواتساب بالصيغة الدولية بدون + وبدون صفر، مثل "9665XXXXXXXX".
// لو تركته فاضي يفتح واتساب ويخلّيه يختار المحادثة.
const WHATSAPP_NUMBER = "966563253823";
// قفل خفيف: اكتبي سؤال وجواب يعرفونه انتم الثنين. لو الجواب فاضي ينلغي القفل.
// (الجواب يظهر لمن يفتح الكود، فهذا حاجز بسيط مو حماية.)
// الجواب ممكن يكون نص واحد أو قائمة، مثل ["اسم الأغنية", "Song Name"].
const GATE = { question: "What song did you send me that I still love listening to?", answer: "Neon kitchen" };

const store = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch {} }
};

const dates = [
  ["ديت فود تركس", ["فود ترك", "فود تركس", "عربات اكل", "food trucks"]],
  ["ديت سيارة ", ["سيارة", "لفة بالسيارة"]],
  ["ديت النادي او نمشي ", ["نمشي", "نادي"]],
  ["ديت حديقة ", ["حديقة", "بارك"]],
  ["ديت سرير", ["سرير"]],
  ["نجرب مطاعم", ["مطاعم", "مطعم"]],
  ["عشوائية بشكل", ["عشوائية", "طلعة عشوائية"]],
  ["بحر مدري كيف", ["بحر"]],
  ["ديت شواية الخليج ", ["شواية الخليج", "شواية"]],
  ["ايكيا اح", ["ايكيا", "ikea"]],
  ["ديت مكتبة  ونقرإ كتب ونشتغل", ["مكتبة ", "نقرا ونشتغل"]],
  ["مطل ونسولف", ["مطل", "نسولف"]],
  ["ديت رسم", ["رسم"]],
  ["ديت ناكل مطعم هندي أحححح", ["مطعم هندي", "هندي"]],
  ["ديت طبخ", ["نطبخ", "طبخ"]],
  ["ديت سياكل", ["سياكل", "دراجات"]],
  ["صين", ["الصين", "صين"]],
  ["ديت نصنع فخّار", ["فخار"]],
  ["بوليفارد وورلد وناكل", ["بوليفارد وورلد", "بوليفارد"]],
  ["الدرعية ديت وغيوم ", ["الدرعية", "درعية"]],
  ["ديت نروح كرفان ورومانسيه ", ["كرفان", "كشته"]],
  ["نحجز شقة وتكون مطله على المالية او فوووق", ["المالية", "شقة", "كافد", "kafd"]]
];

const DATE_DEPTH = [2,1,1,1,2,1,1,1,3,2,1,2,2,2,2,2,3,3,2,3,3,3];

// [إجابات مقبولة (الأولى للتلميح), السطر من النوتس, دقايق تنضاف للكول]
const likes = [
  [["ضحكتي","ضحكتك","ضحكة","ضحك","أضحكك"], "انه يضحكني كثيررر", 1],
  [["أحاول أضحكك","تحاول تضحكني","تحاول تخليني اضحك","محاولتي"], "محد يفهم قد ايش أحب لما تحاول تضحكني", 5],
  [["شخصيتي","شخصيتك","شخصية"], "شخصيته بس موب مره فيه اشياء تقهر مره", 1],
  [["اسلوبي","اسلوبك","اسلوب"], "اسلوبه", 1],
  [["أفهمك","أحاول أفهمك","تفهمني","فهمي"], "انه يحاول يفهمني", 3],
  [["تيشرتاتي","تيشرتاتك","تيشرتات","تيشرت","تيشيرتاتي","تيشيرتاتك","تيشيرت","قمصان"], "عنده تيشرتات حلوه", 6],
  [["فلسفتي","أتفلسف","تتفلسف","فلسفة"], "لما يتفلسف صح ودي اجلده بس مرات اجحم", 3],
  [["ثقتي","ثقتك","ثقة"], "ثقته يعني بس", 2],
  [["جنتل","جنتلمان","gentleman"], "جنتل", 3],
  [["صوتي","صوتك","صوت"], "صوته", 2],
  [["جانبي الرياضي","جانب رياضي","رياضة","رياضي","جيم","gym"], "جانبه الرياضي يجذبني الصدق", 6],
  [["أتحمل","تحملي","صبري","أصبر عليك"], "مدري يمكن هو مايطلع بس متحمل سوالفي شويتن", 7],
  [["جانب ثاني","جانب جديد","جانب آخر"], "طلع جانب ثاني مني كنت احسب موب موجود", 7],
  [["27","٢٧"], "27🤓", 8]
];

const dateNodes = dates.map(([title, aliases], i) => [aliases, title, DATE_DEPTH[i]]);

const byId = id => document.getElementById(id);
const hasMotion = !matchMedia("(prefers-reduced-motion: reduce)").matches;

// <pure>
const stem = word => word.replace(/^(وال|بال|كال|فال|لل|ال)(?=.{2})/, "");

function normalize(text) {
  return text.toLowerCase()
    .replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/(.)\1{2,}/gu, "$1")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map(stem)
    .join(" ");
}

// الأطول أولاً، عشان «مطعم هندي» يتطابق قبل «مطعم»
const buildIndex = nodes => nodes
  .flatMap(node => node.aliases.map(alias => ({ node, alias: normalize(alias) })))
  .sort((a, b) => b.alias.length - a.alias.length);

const findNode = (index, guess) =>
  index.find(({ alias }) => ` ${guess} `.includes(` ${alias} `))?.node;

const letter = c => c.replace(/[أإآٱ]/, "ا").replace("ة", "ه").replace("ى", "ي");
const clean = text => [...text].filter(c => /[\u0621-\u063F\u0641-\u064A]/.test(c)).join("");

// حرف مكانه صح = hit، موجود بمكان ثاني = near (بحسب عدد مرات ظهوره بالحل)، غايب = miss
function score(guess, solution) {
  const g = guess.map(letter), s = solution.map(letter);
  const result = g.map(() => "miss");
  const left = {};
  g.forEach((c, i) => { if (c === s[i]) result[i] = "hit"; else left[s[i]] = (left[s[i]] || 0) + 1; });
  g.forEach((c, i) => { if (result[i] !== "hit" && left[c] > 0) { result[i] = "near"; left[c]--; } });
  return result;
}
// </pure>

// ===== اللعبة الأولى: خمن الكلمة =====
const SOLUTION = "تسلية";
const wordle = (() => {
  const board = byId("board"), input = byId("wguess"), msg = byId("wmsg");
  const rows = Array.from({ length: 6 }, () => {
    const row = document.createElement("div");
    row.className = "row";
    for (let i = 0; i < 5; i++) { const cell = document.createElement("div"); cell.className = "cell"; row.append(cell); }
    board.append(row);
    return row;
  });
  let attempt = 0;

  const preview = () => {
    if (!rows[attempt]) return;
    const letters = [...input.value];
    [...rows[attempt].children].forEach((cell, i) => {
      cell.textContent = letters[i] || "";
      cell.classList.toggle("on", Boolean(letters[i]));
    });
  };

  const finish = won => {
    byId("wform").hidden = true;
    byId("wactions").hidden = true;
    byId("wsolution").textContent = won ? "إيه، جبتها ♥" : `الكلمة كانت «${SOLUTION}»`;
    byId("wdone").hidden = false;
    byId("wsolution").focus();
  };

  input.addEventListener("input", () => { input.value = clean(input.value).slice(0, 5); preview(); });

  byId("wform").addEventListener("submit", event => {
    event.preventDefault();
    const guess = [...clean(input.value)];
    if (guess.length !== 5) { msg.textContent = "لازم ٥ حروف بالضبط."; return; }
    const result = score(guess, [...SOLUTION]);
    [...rows[attempt].children].forEach((cell, i) => {
      cell.textContent = guess[i];
      cell.className = `cell ${result[i]}`;
      cell.style.setProperty("--i", i);
    });
    attempt++;
    input.value = "";
    msg.textContent = "";
    if (result.every(r => r === "hit")) finish(true);
    else if (attempt === 6) finish(false);
  });

  byId("wreveal").addEventListener("click", () => finish(false));
  byId("wnext").addEventListener("click", () => go("call"));

  return {
    reset() {
      rows.forEach(row => [...row.children].forEach(cell => { cell.textContent = ""; cell.className = "cell"; }));
      attempt = 0;
      input.value = "";
      msg.textContent = "";
      byId("wform").hidden = false;
      byId("wactions").hidden = false;
      byId("wdone").hidden = true;
    }
  };
})();

// ===== المراحل =====
const STAGES = ["wordle", "call", "car", "end"];
let stage = STAGES.includes(store.get("stage")) ? store.get("stage") : "wordle";
let drawerOpen = store.get("drawer") === "1";
let callSeconds = ["car", "end"].includes(stage) ? Number(store.get("call")) || 0 : 0;
let heartsDone = false;

const fmt = s => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

function tween(el, from, to) {
  if (!hasMotion || from === to) { el.textContent = fmt(to); return; }
  const start = performance.now();
  const step = now => {
    const k = Math.min(1, (now - start) / 700);
    el.textContent = fmt(Math.round(from + (to - from) * k));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

const svgEl = (tag, attrs) => {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const key in attrs) el.setAttribute(key, attrs[key]);
  return el;
};

const entryForm = (id, label) => `
    <form class="${id}-form" novalidate>
      <label for="${id}-in">${label}</label>
      <div class="entry">
        <input id="${id}-in" dir="auto" autocomplete="off" placeholder="اكتب إجابة">
        <button type="submit" class="button">خمّن</button>
      </div>
    </form>
    <p class="feedback" role="status"></p>`;

// ===== المكالمة: وش تحس أحب فيك؟ =====
function createCall({ nodes, onDone }) {
  const root = byId("call");
  root.innerHTML = `
    <p class="kicker en" lang="en">Call connected</p>
    <h2>الكول ما انتهى</h2>
    <div class="caller">
      <span class="avatar" aria-hidden="true">س</span>
      <div><strong>سياف</strong><output class="timer" role="timer">00:00</output></div>
      <span class="wave" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
    </div>
    <p class="ask">وش تحس أحب فيك؟</p>
    <ol class="bubbles" aria-live="polite"></ol>
    ${entryForm("call", "اكتب اللي تتوقعه")}
    <div class="actions">
      <button type="button" class="quiet hint"><bdi lang="en">Hint</bdi></button>
      <button type="button" class="quiet all">اكشف الإجابات</button>
    </div>
    <div class="prompt" hidden>
      <p>لحظة، وش رايك نكمل السالفة بالسيارة؟</p>
      <button type="button" class="button go">يلا، اركب ←</button>
    </div>`;

  const q = sel => root.querySelector(sel);
  const [timer, bubbles, msg, input, form, actions, prompt] =
    [".timer", ".bubbles", ".feedback", "input", ".call-form", ".actions", ".prompt"].map(q);
  const list = nodes.map(([aliases, text, minutes]) => ({ aliases, text, minutes, found: false }));
  const index = buildIndex(list);
  let count = 0;

  function open(node, auto) {
    node.found = true;
    count++;
    const li = document.createElement("li");
    if (auto) li.className = "auto";
    li.textContent = node.text;
    if (!auto) {
      const tag = document.createElement("small");
      tag.lang = "en";
      tag.textContent = `+${node.minutes} min`;
      li.append(tag);
      const from = callSeconds;
      callSeconds += node.minutes * 60;
      store.set("call", callSeconds);
      tween(timer, from, callSeconds);
    }
    bubbles.append(li);
    if (count >= 3) prompt.hidden = false;
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    const guess = normalize(input.value);
    if (!guess) { msg.textContent = "اكتب شي أول."; return; }
    const node = findNode(index, guess);
    if (!node) { msg.textContent = "ما لقيت لها شي عندي. جرّب غيرها."; return; }
    if (node.found) { msg.textContent = "هذي عرفتها قبل ♥"; return; }
    open(node, false);
    msg.textContent = node.minutes >= 5 ? "هذي ما توقعتها بسهولة ♥" : "إيه، جبتها ♥";
    input.value = "";
  });

  q(".hint").addEventListener("click", () => {
    const left = list.filter(n => !n.found).sort((a, b) => a.minutes - b.minutes)[0];
    msg.textContent = left ? `تلميح: فيه شي يبدأ بـ «${left.aliases[0].slice(0, 2)}…»` : "كل شي انفتح.";
    input.focus();
  });

  q(".all").addEventListener("click", () => {
    list.filter(n => !n.found).forEach(n => open(n, true));
    form.hidden = true;
    actions.hidden = true;
    prompt.hidden = false;
    msg.textContent = "هذا كان بالكول.";
  });

  q(".go").addEventListener("click", onDone);

  return {
    reset() {
      list.forEach(n => { n.found = false; });
      count = 0;
      callSeconds = 0;
      store.set("call", 0);
      timer.textContent = fmt(0);
      bubbles.innerHTML = "";
      msg.textContent = "";
      input.value = "";
      form.hidden = false;
      actions.hidden = false;
      prompt.hidden = true;
    }
  };
}

// ===== لفّة السيارة: وين تتوقع ودي نروح؟ =====
const ROAD = "M 345 168 C 280 168, 270 108, 200 108 S 120 40, 20 40";

function createCar({ nodes, onDone }) {
  const root = byId("car");
  root.innerHTML = `
    <p class="kicker en" lang="en">Road trip</p>
    <h2>وين تتوقع ودي نروح؟</h2>
    <div class="dash">
      <span>مدة الكول <output class="call-time">00:00</output></span>
      <span>المحطات <output class="stat"></output></span>
    </div>
    <div class="road">
      <svg viewBox="0 0 360 200" aria-hidden="true">
        <path class="edge" d="${ROAD}"/><path class="asphalt" d="${ROAD}"/><path class="lane" d="${ROAD}"/>
        <g class="spurs"></g><g class="pins"></g>
      </svg>
      <span class="car" aria-hidden="true">🚗</span>
    </div>
    <ol class="stops" aria-live="polite"></ol>
    ${entryForm("car", "اكتب ديت تتوقعه")}
    <div class="actions">
      <button type="button" class="quiet hint"><bdi lang="en">Hint</bdi></button>
      <button type="button" class="quiet all">اكشف المحطات</button>
    </div>
    <div class="prompt" hidden>
      <p>٣ محطات! كمّل اللفّة وخمّن بعد، أو وقّف ونشوف باقي الديتس.</p>
      <button type="button" class="button go">وقّف هنا ←</button>
    </div>`;

  const q = sel => root.querySelector(sel);
  const [stops, msg, input, form, actions, prompt, stat, callTime, car, spurs, pins] =
    [".stops", ".feedback", "input", ".car-form", ".actions", ".prompt", ".stat", ".call-time", ".car", ".spurs", ".pins"].map(q);
  const list = nodes.map(([aliases, text, depth]) => ({ aliases, text, side: depth === 3, found: false }));
  const index = buildIndex(list);
  const positions = [];
  let count = 0, laid = false, start = { x: 345, y: 168 };

  const place = ({ x, y }) => { car.style.left = `${x / 3.6}%`; car.style.top = `${y / 2}%`; };
  const clampX = x => Math.min(350, Math.max(10, x));
  const clampY = y => Math.min(190, Math.max(10, y));
  const refresh = () => { callTime.textContent = fmt(callSeconds); stat.textContent = `${count} / ${list.length}`; };

  // الرسم يتحسب أول ما تنعرض الشاشة (المسار المخفي ما يعطي قياسات)
  function layout() {
    if (laid) return;
    laid = true;
    const lane = q(".lane"), len = lane.getTotalLength();
    const at = t => lane.getPointAtLength(len * t);
    start = at(0);
    list.forEach((node, i) => {
      const t = (i + 1) / (list.length + 1), p = at(t), p2 = at(Math.min(1, t + 0.01));
      let x = p.x, y = p.y;
      if (node.side) {
        const dx = p2.x - p.x, dy = p2.y - p.y, k = (i % 2 ? 1 : -1) * 30 / (Math.hypot(dx, dy) || 1);
        x = clampX(p.x - dy * k);
        y = clampY(p.y + dx * k);
        node.spur = svgEl("line", { x1: p.x, y1: p.y, x2: x, y2: y, class: "spur" });
        spurs.append(node.spur);
      }
      node.pin = svgEl("circle", { cx: x, cy: y, r: 4, class: "pin" });
      pins.append(node.pin);
      positions[i] = { x, y };
    });
    list.forEach((node, i) => { if (node.found) light(node, i); });
    place(start);
  }

  function light(node, i) {
    node.pin.classList.add("on");
    node.pin.setAttribute("r", 7);
    if (node.spur) node.spur.classList.add("on");
    place(positions[i]);
  }

  function open(node, auto) {
    node.found = true;
    count++;
    const li = document.createElement("li");
    li.className = `${node.side ? "side" : ""}${auto ? " auto" : ""}`.trim();
    li.append(`📍 ${node.text}`);
    if (node.side) {
      const tag = document.createElement("small");
      tag.lang = "en";
      tag.textContent = "Detour ↪";
      li.append(tag);
    }
    stops.append(li);
    if (laid) light(node, list.indexOf(node));
    refresh();
    if (count >= 3) prompt.hidden = false;
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    const guess = normalize(input.value);
    if (!guess) { msg.textContent = "اكتب شي أول."; return; }
    const node = findNode(index, guess);
    if (!node) { msg.textContent = "ما لقيت لها محطة. جرّب غيرها."; return; }
    if (node.found) { msg.textContent = "هذي عرفتها قبل ♥"; return; }
    open(node, false);
    msg.textContent = node.side ? "لفّة جانبية! ♥" : "إيه، وصلنا ♥";
    input.value = "";
  });

  q(".hint").addEventListener("click", () => {
    const left = list.find(n => !n.found);
    msg.textContent = left ? `تلميح: فيه ديت يبدأ بـ «${left.aliases[0].slice(0, 2)}…»` : "كل المحطات انفتحت.";
    input.focus();
  });

  q(".all").addEventListener("click", () => {
    list.filter(n => !n.found).forEach(n => open(n, true));
    form.hidden = true;
    actions.hidden = true;
    prompt.hidden = false;
    msg.textContent = "هذي كل المحطات.";
  });

  q(".go").addEventListener("click", onDone);

  return {
    layout,
    refresh,
    reset() {
      list.forEach(n => {
        n.found = false;
        if (n.pin) { n.pin.classList.remove("on"); n.pin.setAttribute("r", 4); }
        if (n.spur) n.spur.classList.remove("on");
      });
      count = 0;
      stops.innerHTML = "";
      msg.textContent = "";
      input.value = "";
      form.hidden = false;
      actions.hidden = false;
      prompt.hidden = true;
      if (laid) place(start);
      refresh();
    }
  };
}

const callGame = createCall({ nodes: likes, onDone: () => go("car") });
const carGame = createCar({ nodes: dateNodes, onDone: () => go("end") });

function renderStage(scroll) {
  const ending = stage === "end";
  for (const id of ["wordle", "call", "car"]) byId(id).hidden = id !== stage;
  document.querySelectorAll("[data-end]").forEach(el => { el.hidden = !ending; });
  byId("drawer").hidden = !ending || drawerOpen;
  document.querySelectorAll("[data-drawer]").forEach(el => { el.hidden = !(ending && drawerOpen); });
  byId("step").textContent = ending ? "من برق، لك أنت" : `Game ${STAGES.indexOf(stage) + 1} / 3`;
  byId("progress").value = STAGES.indexOf(stage);
  byId("play").classList.toggle("done", ending);
  if (stage === "car") { carGame.layout(); carGame.refresh(); }
  if (scroll) (ending ? byId("dates") : byId("play")).scrollIntoView({ block: "start" });
  if (!ending && scroll && stage === "wordle" && matchMedia("(pointer: fine)").matches) byId("wguess").focus({ preventScroll: true });
}

function go(next) {
  stage = next;
  store.set("stage", stage);
  renderStage(true);
}

byId("open-drawer").addEventListener("click", () => {
  drawerOpen = true;
  store.set("drawer", "1");
  renderStage(false);
  byId("notes").scrollIntoView({ block: "start" });
});

// القلوب تنزل أول ما يوصل لرسالة «بعد كل كول»
if ("IntersectionObserver" in window) {
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !heartsDone) { heartsDone = true; hearts(); }
  }, { threshold: 0.4 }).observe(byId("love"));
}

function hearts() {
  if (!hasMotion) return;
  for (let i = 0; i < 26; i++) {
    const heart = document.createElement("span");
    heart.className = "heart";
    heart.setAttribute("aria-hidden", "true");
    heart.textContent = "♥";
    heart.style.cssText = `left:${Math.random() * 100}vw;font-size:${14 + Math.random() * 22}px;` +
      `animation-duration:${3 + Math.random() * 3}s;animation-delay:${Math.random() * 1.5}s`;
    document.body.append(heart);
    setTimeout(() => heart.remove(), 7500);
  }
}

// ===== اسحب لنا Date =====
const chips = [];
let lastDate = -1;

for (const [title] of dates) {
  const item = document.createElement("li");
  item.textContent = title;
  byId("date-list").append(item);
  chips.push(item);
}

byId("draw").addEventListener("click", () => {
  const choices = dates.map((_, index) => index).filter(index => index !== lastDate);
  lastDate = choices[Math.floor(Math.random() * choices.length)];
  byId("date-pick").textContent = `طلعت لنا — ${dates[lastDate][0]}`;
  chips.forEach((chip, index) => chip.classList.toggle("picked", index === lastDate));
});

byId("restart").addEventListener("click", () => {
  wordle.reset();
  callGame.reset();
  carGame.reset();
  lastDate = -1;
  byId("date-pick").textContent = "";
  chips.forEach(chip => chip.classList.remove("picked"));
  heartsDone = false;
  drawerOpen = false;
  store.set("drawer", "0");
  stage = "wordle";
  store.set("stage", stage);
  renderStage(true);
});

// ===== الرد =====
const replyText = byId("reply-text");
const replyMsg = byId("reply-msg");

byId("send").addEventListener("click", () => {
  const text = replyText.value.trim();
  if (!text) { replyMsg.textContent = "اكتب شي أول، حتى لو كلمة."; return; }
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  replyMsg.textContent = "";
});

byId("copy").addEventListener("click", async () => {
  const text = replyText.value.trim();
  if (!text) { replyMsg.textContent = "اكتب شي أول، حتى لو كلمة."; return; }
  try {
    await navigator.clipboard.writeText(text);
    replyMsg.textContent = "اننسخ ♥";
  } catch {
    replyText.select();
    replyMsg.textContent = "حدد الكلام وانسخه من عندك.";
  }
});

// ===== القفل + سالفة تويتر =====
// مقارنة متسامحة: تتجاهل المسافات وعلامات الترقيم (Don’t = Dont)، وتقبل لو كتب معها اسم المغني.
const compact = text => normalize(text).replace(/\s/g, "");
const gateAnswers = [].concat(GATE.answer).filter(Boolean).map(compact).filter(Boolean);
const gateMatches = typed => { const t = compact(typed); return Boolean(t) && gateAnswers.some(a => t === a || t.includes(a)); };
const gate = byId("gate");
const intro = byId("intro");
const lock = on => document.body.classList.toggle("locked", on);

function showIntro() { gate.hidden = true; intro.hidden = false; lock(true); }

byId("intro-go").addEventListener("click", () => {
  store.set("intro", "done");
  intro.hidden = true;
  lock(false);
  renderStage(true);
});

const needsIntro = store.get("intro") !== "done";

if (gateAnswers.length && store.get("gate") !== "ok") {
  lock(true);
  gate.hidden = false;
  byId("gate-q").textContent = GATE.question;
  byId("gate-form").addEventListener("submit", event => {
    event.preventDefault();
    if (gateMatches(byId("gate-answer").value)) {
      store.set("gate", "ok");
      if (needsIntro) showIntro(); else { gate.hidden = true; lock(false); }
    } else {
      byId("gate-msg").textContent = "مو هذي. جرّب مرة ثانية.";
    }
  });
} else if (needsIntro) {
  showIntro();
}

renderStage(false);
