const body = document.body;
const enterButton = document.getElementById("enter-button");
const resetButton = document.getElementById("reset-button");
const restartButton = document.getElementById("restart-button");
const statePill = document.getElementById("state-pill");
const leadCopy = document.getElementById("lead-copy");
const mediaStatusCopy = document.getElementById("media-status-copy");
const openingMedia = document.getElementById("opening-media");
const storyboardItems = Array.from(document.querySelectorAll(".storyboard-item"));

const FRAME_CONTENT = {
  idle: {
    pill: "Idle",
    lead: "山门未启，法阵仍在沉睡。点击后将唤醒结界，进入主页世界。",
  },
  "activating-web": {
    pill: "Activating Web",
    lead: "网页前摇正在推向峰值：法阵升亮、粒子上升、镜头轻推。",
  },
  "opening-media": {
    pill: "Opening Media",
    lead: "开门视频层已接管这里。后续会由 1 秒转场资产负责门真正打开。",
  },
  "hero-reveal": {
    pill: "Hero Reveal",
    lead: "首页 Hero 正在接管场景：旧 UI 退场，真实首页内容开始显现。",
  },
  "home-ready": {
    pill: "Home Ready",
    lead: "首页首屏已准备就绪。现在的状态将由真实导航、标题和 CTA 接管。",
  },
};

const timeline = {
  activatingWeb: 1450,
  openingMediaFallback: 960,
  heroReveal: 540,
};

let runToken = 0;
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const OPENING_MEDIA_SOURCES = [
  { src: "./opening-gate-transition.webm", type: "video/webm" },
  { src: "./opening-gate-transition.mp4", type: "video/mp4" },
];

function getTimeline() {
  if (reducedMotionQuery.matches) {
    return {
      activatingWeb: 120,
      openingMediaFallback: 180,
      heroReveal: 120,
    };
  }

  return timeline;
}

function setMediaReady(isReady) {
  body.dataset.mediaReady = isReady ? "true" : "false";
}

function syncMediaStatus() {
  if (!mediaStatusCopy) return;

  mediaStatusCopy.textContent =
    body.dataset.mediaReady === "true"
      ? "真实开门视频资产已就位。当前阶段会先交给 opening-media 层，再由 Hero 承接层自然接管。"
      : "真实开门视频资产尚未落盘。当前原型会在 opening-media 阶段走网页兜底过渡，但结构和状态机已经预留。";
}

function setState(nextState) {
  body.dataset.state = nextState;
  statePill.textContent = FRAME_CONTENT[nextState].pill;
  leadCopy.textContent = FRAME_CONTENT[nextState].lead;

  storyboardItems.forEach((item) => {
    item.classList.toggle("is-active", item.dataset.frame === nextState);
  });

  enterButton.disabled = nextState !== "idle";
  enterButton.textContent =
    nextState === "idle"
      ? "开启山门"
      : nextState === "activating-web"
        ? "仪式进行中"
        : nextState === "opening-media"
          ? "转场切换中"
          : "已进入首页";

  syncMediaStatus();
}

function wait(ms) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

async function prepareOpeningMedia() {
  if (!openingMedia) {
    setMediaReady(false);
    return;
  }

  openingMedia.pause();
  openingMedia.removeAttribute("src");
  openingMedia.load();

  for (const source of OPENING_MEDIA_SOURCES) {
    try {
      const response = await fetch(source.src, { method: "HEAD" });
      if (!response.ok) continue;
      openingMedia.src = source.src;
      openingMedia.dataset.type = source.type;
      openingMedia.load();
      setMediaReady(true);
      syncMediaStatus();
      return;
    } catch {
      // Continue trying candidate sources.
    }
  }

  setMediaReady(false);
  syncMediaStatus();
}

async function playOpeningMedia(currentRun, activeTimeline) {
  if (!openingMedia || body.dataset.mediaReady !== "true" || !openingMedia.src) {
    await wait(activeTimeline.openingMediaFallback);
    return;
  }

  try {
    openingMedia.currentTime = 0;
    const playPromise = openingMedia.play();
    if (playPromise) {
      await playPromise;
    }

    await Promise.race([
      new Promise((resolve) => {
        const onEnded = () => {
          openingMedia.removeEventListener("ended", onEnded);
          resolve();
        };
        openingMedia.addEventListener("ended", onEnded, { once: true });
      }),
      wait(Math.max(openingMedia.duration * 1000 || 0, activeTimeline.openingMediaFallback + 220)),
    ]);
  } catch {
    if (currentRun === runToken) {
      setMediaReady(false);
      syncMediaStatus();
    }
    await wait(activeTimeline.openingMediaFallback);
  } finally {
    openingMedia.pause();
    openingMedia.currentTime = 0;
  }
}

async function startSequence() {
  if (body.dataset.state !== "idle") return;
  runToken += 1;
  const currentRun = runToken;
  const activeTimeline = getTimeline();

  setState("activating-web");
  await wait(activeTimeline.activatingWeb);
  if (currentRun !== runToken) return;

  setState("opening-media");
  await playOpeningMedia(currentRun, activeTimeline);
  if (currentRun !== runToken) return;

  body.classList.add("is-flashing");
  setState("hero-reveal");
  await wait(Math.min(220, activeTimeline.heroReveal));
  body.classList.remove("is-flashing");
  await wait(Math.max(0, activeTimeline.heroReveal - Math.min(220, activeTimeline.heroReveal)));
  if (currentRun !== runToken) return;

  setState("home-ready");
}

function resetSequence() {
  runToken += 1;
  body.classList.remove("is-flashing");
  if (openingMedia) {
    openingMedia.pause();
    openingMedia.currentTime = 0;
  }
  window.scrollTo({ top: 0, behavior: reducedMotionQuery.matches ? "auto" : "smooth" });
  setState("idle");
}

enterButton?.addEventListener("click", startSequence);
resetButton?.addEventListener("click", resetSequence);
restartButton?.addEventListener("click", resetSequence);

setMediaReady(false);
prepareOpeningMedia().finally(resetSequence);
