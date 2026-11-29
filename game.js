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

// [إجابات مقبولة (الأولى للتلميح), السطر من النوتس, العمق]
const likes = [
  [["ضحكتي","ضحكتك","ضحكة","ضحك","أضحكك"], "انه يضحكني كثيررر", 1],
  [["أحاول أضحكك","تحاول تضحكني","تحاول تخليني اضحك","محاولتي"], "محد يفهم قد ايش أحب لما تحاول تضحكني", 2],
  [["شخصيتي","شخصيتك","شخصية"], "شخصيته بس موب مره فيه اشياء تقهر مره", 1],
  [["اسلوبي","اسلوبك","اسلوب"], "اسلوبه", 1],
  [["أفهمك","أحاول أفهمك","تفهمني","فهمي"], "انه يحاول يفهمني", 2],
  [["تيشرتاتي","تيشرتاتك","تيشرتات","تيشرت","تيشيرتاتي","تيشيرتاتك","تيشيرت","قمصان"], "عنده تيشرتات حلوه", 3],
  [["فلسفتي","أتفلسف","تتفلسف","فلسفة"], "لما يتفلسف صح ودي اجلده بس مرات اجحم", 2],
  [["ثقتي","ثقتك","ثقة"], "ثقته يعني بس", 2],
  [["جنتل","جنتلمان","gentleman"], "جنتل", 2],
  [["صوتي","صوتك","صوت"], "صوته", 2],
  [["جانبي الرياضي","جانب رياضي","رياضة","رياضي","جيم","gym"], "جانبه الرياضي يجذبني الصدق", 3],
  [["أتحمل","تحملي","صبري","أصبر عليك"], "مدري يمكن هو مايطلع بس متحمل سوالفي شويتن", 3],
  [["جانب ثاني","جانب جديد","جانب آخر"], "طلع جانب ثاني مني كنت احسب موب موجود", 3],
  [["27","٢٧"], "27🤓", 3]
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
  byId("wnext").addEventListener("click", () => go("dig1"));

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

// ===== احفر أعمق =====
function createDig(id, { title, nodes, onDone, autoAt = 0, note = "" }) {
  const root = byId(id);
  root.innerHTML = `
    <p class="kicker en" lang="en">Dig deeper ↓</p>
    <h2>${title}</h2>
    ${note ? `<p class="hint">${note}</p>` : ""}
    <div class="burrow">
      <div class="track" aria-hidden="true"><span class="bunny">🐇</span></div>
      <div class="shaft"><p class="depth" dir="auto"></p><ol class="finds"></ol></div>
    </div>
    <form class="dig-form" novalidate>
      <label for="${id}-in">وش تتوقع؟</label>
      <div class="entry">
        <input id="${id}-in" dir="auto" autocomplete="off" placeholder="اكتب إجابة">
        <button type="submit" class="button">احفر</button>
      </div>
    </form>
    <p class="feedback" role="status"></p>
    <div class="actions">
      <button type="button" class="quiet hint"><bdi lang="en">Hint</bdi></button>
      <button type="button" class="quiet all">اكشف الباقي</button>
    </div>
    <button type="button" class="button next" hidden>كمّل ←</button>`;

  const q = sel => root.querySelector(sel);
  const [finds, burrow, msg, next, input, form, actions] =
    [".finds", ".burrow", ".feedback", ".next", "input", ".dig-form", ".actions"].map(q);
  const list = nodes.map(([aliases, text, depth]) => ({ aliases, text, depth, found: false }));
  const index = buildIndex(list);
  const total = list.reduce((sum, n) => sum + n.depth, 0);
  let points = 0, count = 0;

  const update = () => {
    burrow.style.setProperty("--p", points / total);
    q(".depth").textContent = `العمق: ${points} م · ${count} / ${list.length}`;
    if (count >= 3) next.hidden = false;
  };

  function open(node, auto) {
    node.found = true;
    points += node.depth;
    count++;
    const li = document.createElement("li");
    li.className = `d${node.depth}${auto ? " auto" : ""}`;
    li.textContent = node.text;
    finds.append(li);
    update();
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    const guess = normalize(input.value);
    if (!guess) { msg.textContent = "اكتب شي أول."; return; }
    const node = findNode(index, guess);
    if (!node) { msg.textContent = "ما لقيت لها شي عندي. جرّب غيرها."; return; }
    if (node.found) { msg.textContent = "هذي انفتحت قبل ♥ جرّب شي ثاني."; return; }
    open(node, false);
    msg.textContent = node.depth === 3 ? "حفرت أعمق بكثير ♥" : "إيه، جبتها ♥";
    input.value = "";
    if (autoAt && count >= autoAt) revealRest(`${autoAt} وبس. والباقي من قائمتي ♥`);
  });

  q(".hint").addEventListener("click", () => {
    const left = list.filter(n => !n.found).sort((a, b) => a.depth - b.depth)[0];
    msg.textContent = left ? `تلميح: فيه شي يبدأ بـ «${left.aliases[0].slice(0, 2)}…»` : "كل شي انفتح.";
    input.focus();
  });

  function revealRest(text) {
    list.filter(n => !n.found).forEach(n => open(n, true));
    form.hidden = true;
    actions.hidden = true;
    msg.textContent = text;
    next.hidden = false;
  }

  q(".all").addEventListener("click", () => revealRest("هذا كان تحت."));

  next.addEventListener("click", onDone);
  update();

  return {
    reset() {
      list.forEach(n => { n.found = false; });
      points = count = 0;
      finds.innerHTML = "";
      msg.textContent = "";
      input.value = "";
      form.hidden = false;
      actions.hidden = false;
      next.hidden = true;
      update();
      next.hidden = true;
    }
  };
}

const digs = [
  createDig("dig1", { title: "وش الأشياء اللي أحبها فيك؟", nodes: likes, onDone: () => go("dig2") }),
  createDig("dig2", { title: "وش ديت ودي نطلعه سوا؟", note: "خمّن ٣ بس، والباقي أطلعه لك أنا ♥", nodes: dateNodes, autoAt: 3, onDone: () => go("end") })
];

// ===== المراحل =====
const STAGES = ["wordle", "dig1", "dig2", "end"];
let stage = STAGES.includes(store.get("stage")) ? store.get("stage") : "wordle";

function renderStage(scroll) {
  const ending = stage === "end";
  for (const id of ["wordle", "dig1", "dig2"]) byId(id).hidden = id !== stage;
  document.querySelectorAll("[data-end]").forEach(el => { el.hidden = !ending; });
  byId("step").textContent = ending ? "من برق، لك أنت" : `Game ${STAGES.indexOf(stage) + 1} / 3`;
  byId("progress").value = STAGES.indexOf(stage);
  byId("play").classList.toggle("done", ending);
  if (scroll) (ending ? byId("dates") : byId("play")).scrollIntoView({ block: "start" });
  if (!ending && scroll && matchMedia("(pointer: fine)").matches && stage === "wordle") byId("wguess").focus({ preventScroll: true });
}

function go(next) {
  stage = next;
  store.set("stage", stage);
  renderStage(true);
  if (stage === "end") hearts();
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
  digs.forEach(dig => dig.reset());
  lastDate = -1;
  byId("date-pick").textContent = "";
  chips.forEach(chip => chip.classList.remove("picked"));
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
