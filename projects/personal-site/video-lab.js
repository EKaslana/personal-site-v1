const { loadSiteData } = window.YiranSiteData;

const VIDEO_SIZES = ["1280x720", "720x1280", "1024x1024"];
const VIDEO_DURATIONS = [5, 10];
const POLLING_STATUSES = new Set(["PENDING", "RUNNING"]);
const DEFAULT_SIZE = "1280x720";
const DEFAULT_DURATION = 5;

const promptInput = document.getElementById("video-prompt");
const sizeSelect = document.getElementById("video-size");
const durationSelect = document.getElementById("video-duration");
const generateButton = document.getElementById("video-generate-button");
const suggestButton = document.getElementById("video-suggest-button");
const statusChip = document.getElementById("video-status-chip");
const modelNode = document.getElementById("video-model");
const providerNode = document.getElementById("video-provider");
const createdAtNode = document.getElementById("video-created-at");
const previewShell = document.getElementById("video-preview-shell");
const previewVideo = document.getElementById("video-preview");
const previewLink = document.getElementById("video-link-button");
const emptyState = document.getElementById("video-empty-state");
const taskJson = document.getElementById("video-task-json");
const errorBanner = document.getElementById("video-error-banner");

let task = null;
let pollTimer = null;
let panelState = "idle";

function buildPromptSuggestion() {
  const data = loadSiteData();
  const featured = data.home.featuredWorks[0];
  const firstProject = data.works.projects[0];

  return [
    `为个人品牌「${data.meta.brandScript}」生成一条 ${DEFAULT_DURATION} 秒短视频。`,
    `人物定位：${data.home.role}`,
    `核心气质：${data.home.lead}`,
    `作品重点：${featured?.title || firstProject?.title || "个人作品与创作过程"}`,
    `场景描述：东方山海意境、晨雾、柔和光线、半透明数字界面、作品画面与人物状态交错出现。`,
    "风格：高级个人品牌片，电影感构图，镜头流畅，主体明确，留白克制，适合作品集首页 Hero 背景。",
    "镜头：单镜头或轻运镜，避免复杂多主体。"
  ].join(" ");
}

function setError(message = "") {
  if (!errorBanner) return;

  errorBanner.hidden = !message;
  errorBanner.textContent = message;
}

function setButtonsDisabled(disabled) {
  if (generateButton instanceof HTMLButtonElement) {
    generateButton.disabled = disabled;
    generateButton.textContent = disabled ? "生成中..." : "生成视频";
  }

  if (suggestButton instanceof HTMLButtonElement) {
    suggestButton.disabled = disabled;
  }
}

function getStatusLabel() {
  if (panelState === "submitting") return "正在提交任务";
  if (panelState === "polling") return `正在生成${task?.status ? ` (${task.status})` : ""}`;
  if (panelState === "succeeded") return "已生成完成";
  if (panelState === "failed") return "生成失败";
  return "等待开始";
}

function updateTaskDetail() {
  if (!taskJson) return;

  taskJson.textContent = JSON.stringify(
    {
      taskId: task?.taskId || "",
      status: task?.status || "IDLE",
      providerStatus: task?.providerStatus || "",
      failureCode: task?.failureCode || "",
      failureMessage: task?.failureMessage || errorBanner?.textContent || "",
      output: task?.output || []
    },
    null,
    2
  );
}

function updateResultView() {
  if (statusChip) {
    statusChip.textContent = getStatusLabel();
    statusChip.dataset.state = panelState;
  }

  if (modelNode) {
    modelNode.textContent = task?.model || "cogvideox-3";
  }

  if (providerNode) {
    providerNode.textContent = task?.provider || "Zhipu AI";
  }

  if (createdAtNode) {
    createdAtNode.textContent = task?.createdAt ? new Date(task.createdAt).toLocaleString("zh-CN") : "尚未提交";
  }

  const hasVideo = Boolean(task?.videoUrl);
  if (previewShell) {
    previewShell.hidden = !hasVideo;
  }
  if (emptyState) {
    emptyState.hidden = hasVideo;
  }

  if (hasVideo && previewVideo instanceof HTMLVideoElement && previewLink instanceof HTMLAnchorElement) {
    previewVideo.src = task.videoUrl;
    previewLink.href = task.videoUrl;
  }

  updateTaskDetail();
}

function clearPollTimer() {
  if (pollTimer) {
    window.clearTimeout(pollTimer);
    pollTimer = null;
  }
}

async function pollTaskStatus() {
  if (!task?.taskId) return;

  try {
    const response = await fetch(`/api/generate-video?taskId=${encodeURIComponent(task.taskId)}`);
    const payload = await response.json();

    if (!response.ok || !payload.task) {
      throw new Error([payload.error || "视频任务状态获取失败。", payload.detail].filter(Boolean).join(" "));
    }

    task = payload.task;
    if (task.status === "SUCCEEDED") {
      panelState = "succeeded";
      setButtonsDisabled(false);
      setError("");
      updateResultView();
      return;
    }

    if (task.status === "FAILED" || task.status === "CANCELED") {
      panelState = "failed";
      setButtonsDisabled(false);
      setError(task.failureMessage || "视频生成没有成功完成。");
      updateResultView();
      return;
    }

    panelState = "polling";
    updateResultView();
    pollTimer = window.setTimeout(pollTaskStatus, task.pollAfterMs || 6000);
  } catch (error) {
    panelState = "failed";
    setButtonsDisabled(false);
    setError(error instanceof Error ? error.message : "视频任务状态获取失败。");
    updateResultView();
  }
}

async function handleGenerate() {
  if (!(promptInput instanceof HTMLTextAreaElement) || !(sizeSelect instanceof HTMLSelectElement) || !(durationSelect instanceof HTMLSelectElement)) {
    return;
  }

  const prompt = promptInput.value.trim();
  const size = sizeSelect.value;
  const duration = Number(durationSelect.value);

  if (!prompt) {
    panelState = "failed";
    setError("请先填写视频提示词。");
    updateResultView();
    return;
  }

  if (!VIDEO_SIZES.includes(size)) {
    panelState = "failed";
    setError("输出尺寸不受支持。");
    updateResultView();
    return;
  }

  if (!VIDEO_DURATIONS.includes(duration)) {
    panelState = "failed";
    setError("视频时长不受支持。");
    updateResultView();
    return;
  }

  clearPollTimer();
  task = null;
  panelState = "submitting";
  setError("");
  setButtonsDisabled(true);
  updateResultView();

  try {
    const response = await fetch("/api/generate-video", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        prompt,
        size,
        duration
      })
    });
    const payload = await response.json();

    if (!response.ok || !payload.task) {
      throw new Error([payload.error || "视频生成任务创建失败。", payload.detail].filter(Boolean).join(" "));
    }

    task = payload.task;
    if (POLLING_STATUSES.has(task.status)) {
      panelState = "polling";
      updateResultView();
      pollTimer = window.setTimeout(pollTaskStatus, task.pollAfterMs || 6000);
      return;
    }

    panelState = task.status === "SUCCEEDED" ? "succeeded" : "failed";
    setButtonsDisabled(false);
    setError(task.status === "FAILED" || task.status === "CANCELED" ? task.failureMessage || "视频生成没有成功完成。" : "");
    updateResultView();
  } catch (error) {
    panelState = "failed";
    setButtonsDisabled(false);
    setError(error instanceof Error ? error.message : "视频生成任务创建失败。");
    updateResultView();
  }
}

function init() {
  if (!(promptInput instanceof HTMLTextAreaElement)) return;

  promptInput.value = buildPromptSuggestion();

  if (sizeSelect instanceof HTMLSelectElement) {
    sizeSelect.value = DEFAULT_SIZE;
  }

  if (durationSelect instanceof HTMLSelectElement) {
    durationSelect.value = String(DEFAULT_DURATION);
  }

  if (generateButton instanceof HTMLButtonElement) {
    generateButton.addEventListener("click", handleGenerate);
  }

  if (suggestButton instanceof HTMLButtonElement) {
    suggestButton.addEventListener("click", () => {
      promptInput.value = buildPromptSuggestion();
    });
  }

  updateResultView();
}

init();
