// Giveaway Hunter Comment Generator
// Pure JS, runs entirely in the browser.

(() => {
  const $ = (sel) => document.querySelector(sel);

  const els = {
    brand: $("#brand"),
    prize: $("#prize"),
    me: $("#me"),
    tags: $("#tags"),
    tone: $("#tone"),
    count: $("#count"),
    useEmoji: $("#useEmoji"),
    useHashtag: $("#useHashtag"),
    includeRules: $("#includeRules"),
    generate: $("#generate"),
    copyAll: $("#copyAll"),
    clear: $("#clear"),
    results: $("#results"),
    empty: $("#empty"),
    countInfo: $("#count-info"),
    toast: $("#toast"),
  };

  // ---------- Vocab pools ----------

  const emojis = {
    fire:    ["🔥", "🚀", "⚡", "💥"],
    heart:   ["❤️", "💖", "💕", "🤍"],
    cross:   ["🤞", "🙏", "🍀", "✨"],
    happy:   ["😍", "🤩", "😎", "🥳"],
    laugh:   ["😂", "🤣", "😅", "😆"],
    star:    ["🌟", "⭐", "✨", "💫"],
    point:   ["👇", "👀", "📌", "🎯"],
    gift:    ["🎁", "🎉", "🎊", "🛍️"],
  };

  const hashtagPool = [
    "#giveaway", "#giveawayalert", "#giveawaytime", "#contest",
    "#giveawayhunter", "#sweepstakes", "#winit", "#fingerscrossed",
    "#luckyme", "#pickme", "#freebie", "#giveawayentry"
  ];

  const openersHyped = [
    "Counted me IN!",
    "Okay this giveaway is unreal —",
    "Yesss, dropping my entry right here:",
    "No way I'm scrolling past this one!",
    "Stop the scroll — I'm entering!",
    "This one has my name on it!",
  ];

  const openersChill = [
    "Hey, just leaving my entry here.",
    "Throwing my name in for this one.",
    "Counting myself in, thanks for hosting!",
    "Dropping a quiet entry for this one.",
    "Cool giveaway — entering now.",
  ];

  const openersHeartfelt = [
    "This would honestly mean a lot to me.",
    "Hoping the universe lets this one find me.",
    "Crossing every finger for this one.",
    "Sending a hopeful entry into the void!",
    "Wishing on every star for this drop.",
  ];

  const openersFunny = [
    "If I don't win I'm filing a complaint with the universe.",
    "My wallet says no but my soul says YES — entering!",
    "Manifesting harder than my morning coffee right now.",
    "Telling my bank account it can rest easy — I'm entering this giveaway.",
    "Pretending I'm cool while internally screaming — entering!",
  ];

  const reasonsWhy = [
    "I'd genuinely use it every single day.",
    "It would be such a perfect upgrade for me right now.",
    "I've been eyeing something like this for ages.",
    "I'd put it to such good use, promise!",
    "It would honestly make my month.",
    "Been saving up for one of these — this would be a dream.",
    "It's exactly what I've been needing lately.",
  ];

  const compliments = [
    "Love what {brand} is doing lately!",
    "Big fan of {brand}'s drops 🔥",
    "{brand} always cooks with these collabs.",
    "{brand} never misses, honestly.",
    "Always keeping an eye on {brand}'s feed.",
  ];

  const ruleAcks = [
    "Followed all the rules, of course.",
    "Following, liked, saved, and tagging below 👇",
    "All steps done — following both accounts and tagging friends.",
    "Rules followed to the letter.",
    "Done with everything: follow ✓ like ✓ save ✓ tag ✓",
  ];

  const tagsLines = [
    "Tagging {tags} so they don't miss this!",
    "Bringing {tags} along for the ride!",
    "{tags} you NEED to enter this one.",
    "Sliding {tags} into this giveaway too.",
    "{tags} this has your name on it!",
  ];

  const closersHyped = [
    "Pick me, pick me!",
    "Fingers, toes, everything crossed!",
    "Let's gooo!",
    "Manifesting the win!",
  ];

  const closersChill = [
    "Thanks for the chance!",
    "Appreciate the giveaway, either way.",
    "Cheers for hosting!",
    "Good luck to everyone entering.",
  ];

  const closersHeartfelt = [
    "Win or not, thanks for the chance.",
    "Sending good vibes to whoever wins!",
    "Whatever happens, this made my day.",
  ];

  const closersFunny = [
    "If I lose, I expect a participation trophy.",
    "Will accept the prize in any color, any size, any time.",
    "Pretty please with extra sprinkles?",
  ];

  // ---------- Helpers ----------

  const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];

  const sample = (arr, n) => {
    const copy = [...arr];
    const out = [];
    n = Math.min(n, copy.length);
    while (out.length < n) {
      const i = Math.floor(Math.random() * copy.length);
      out.push(copy.splice(i, 1)[0]);
    }
    return out;
  };

  const mix = (...pools) => pools.flat();

  const cleanHandle = (s) => {
    s = (s || "").trim();
    if (!s) return "";
    return s.startsWith("@") ? s : "@" + s;
  };

  const parseTags = (s) =>
    (s || "")
      .split(/[,\s]+/)
      .map((t) => t.trim())
      .filter(Boolean)
      .map(cleanHandle);

  const showToast = (msg) => {
    els.toast.textContent = msg;
    els.toast.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => els.toast.classList.remove("show"), 1600);
  };

  // ---------- Generation ----------

  function pickPools(tone) {
    if (tone === "hyped")     return { open: openersHyped,     close: closersHyped };
    if (tone === "chill")     return { open: openersChill,     close: closersChill };
    if (tone === "heartfelt") return { open: openersHeartfelt, close: closersHeartfelt };
    if (tone === "funny")     return { open: openersFunny,     close: closersFunny };
    return {
      open:  mix(openersHyped, openersChill, openersHeartfelt, openersFunny),
      close: mix(closersHyped, closersChill, closersHeartfelt, closersFunny),
    };
  }

  function buildEmojiBurst() {
    const groups = Object.values(emojis);
    const g1 = rand(groups);
    const g2 = rand(groups);
    return rand(g1) + rand(g2);
  }

  function buildHashtags() {
    const n = 2 + Math.floor(Math.random() * 3); // 2–4 tags
    return sample(hashtagPool, n).join(" ");
  }

  function generateOne(opts) {
    const { brand, prize, tags, tone, useEmoji, useHashtag, includeRules } = opts;

    const pools = pickPools(tone);
    const opener = rand(pools.open);
    const closer = rand(pools.close);
    const reason = rand(reasonsWhy);
    const compliment = rand(compliments).replace("{brand}", brand);
    const tagLine = tags.length ? rand(tagsLines).replace("{tags}", tags.join(" ")) : "";
    const ruleLine = includeRules ? rand(ruleAcks) : "";

    // Prize-aware sentence
    const prizeLine =
      prize && prize.trim()
        ? `Would absolutely love to win the ${prize.trim()} from ${brand}!`
        : `Would absolutely love to win this from ${brand}!`;

    // Sentence assembly with light shuffling so outputs feel different
    const middle = [prizeLine, reason, compliment];
    // shuffle middle
    for (let i = middle.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [middle[i], middle[j]] = [middle[j], middle[i]];
    }

    const parts = [opener, ...middle];
    if (ruleLine) parts.push(ruleLine);
    if (tagLine) parts.push(tagLine);
    parts.push(closer);

    let text = parts.filter(Boolean).join(" ");

    if (useEmoji) {
      // Sprinkle 1–2 emoji bursts
      text = text + " " + buildEmojiBurst();
      if (Math.random() < 0.5) {
        // Insert a small emoji after opener for flair
        text = text.replace(opener, opener + " " + rand(emojis.fire));
      }
    }

    if (useHashtag) {
      text = text + "\n" + buildHashtags();
    }

    return text;
  }

  function generate() {
    const brand = cleanHandle(els.brand.value) || "@thebrand";
    const prize = els.prize.value;
    const me = cleanHandle(els.me.value);
    const tags = parseTags(els.tags.value);
    const tone = els.tone.value;
    const useEmoji = els.useEmoji.checked;
    const useHashtag = els.useHashtag.checked;
    const includeRules = els.includeRules.checked;
    let count = parseInt(els.count.value, 10);
    if (!Number.isFinite(count) || count < 1) count = 1;
    if (count > 20) count = 20;

    const items = [];
    const seen = new Set();
    let attempts = 0;
    while (items.length < count && attempts < count * 6) {
      const text = generateOne({ brand, prize, tags, tone, useEmoji, useHashtag, includeRules });
      const key = text.slice(0, 40); // dedupe by prefix
      if (!seen.has(key)) {
        seen.add(key);
        items.push(text);
      }
      attempts++;
    }

    render(items, { me });
  }

  // ---------- Rendering ----------

  function render(items, ctx) {
    els.results.innerHTML = "";

    if (!items.length) {
      els.empty.style.display = "";
      els.countInfo.textContent = "";
      return;
    }

    els.empty.style.display = "none";
    els.countInfo.textContent = `${items.length} comment${items.length === 1 ? "" : "s"} generated`;

    items.forEach((text, idx) => {
      const li = document.createElement("li");
      li.className = "result";

      const p = document.createElement("p");
      p.textContent = ctx.me ? text + ` — ${ctx.me}` : text;

      const actions = document.createElement("div");
      actions.className = "result-actions";

      const copyBtn = document.createElement("button");
      copyBtn.className = "icon-btn";
      copyBtn.type = "button";
      copyBtn.textContent = "Copy";
      copyBtn.addEventListener("click", () => copyText(p.textContent, "Copied!"));

      const regenBtn = document.createElement("button");
      regenBtn.className = "icon-btn";
      regenBtn.type = "button";
      regenBtn.textContent = "Re-roll";
      regenBtn.addEventListener("click", () => {
        const next = generateOne(currentOpts());
        p.textContent = ctx.me ? next + ` — ${ctx.me}` : next;
      });

      actions.appendChild(copyBtn);
      actions.appendChild(regenBtn);

      li.appendChild(p);
      li.appendChild(actions);
      els.results.appendChild(li);
    });
  }

  function currentOpts() {
    return {
      brand: cleanHandle(els.brand.value) || "@thebrand",
      prize: els.prize.value,
      tags: parseTags(els.tags.value),
      tone: els.tone.value,
      useEmoji: els.useEmoji.checked,
      useHashtag: els.useHashtag.checked,
      includeRules: els.includeRules.checked,
    };
  }

  // ---------- Clipboard ----------

  function copyText(text, msg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(msg || "Copied"),
        () => fallbackCopy(text, msg)
      );
    } else {
      fallbackCopy(text, msg);
    }
  }

  function fallbackCopy(text, msg) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "absolute";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); showToast(msg || "Copied"); }
    catch { showToast("Copy failed"); }
    document.body.removeChild(ta);
  }

  // ---------- Wire up ----------

  els.generate.addEventListener("click", generate);

  els.copyAll.addEventListener("click", () => {
    const all = [...els.results.querySelectorAll(".result p")]
      .map((p) => p.textContent)
      .join("\n\n---\n\n");
    if (!all) return showToast("Nothing to copy yet");
    copyText(all, "All copied!");
  });

  els.clear.addEventListener("click", () => {
    els.results.innerHTML = "";
    els.empty.style.display = "";
    els.countInfo.textContent = "";
  });

  // Submit on Enter from any text input
  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && (e.target.tagName === "INPUT" || e.target.tagName === "SELECT")) {
      e.preventDefault();
      generate();
    }
  });

  // First render
  generate();
})();
