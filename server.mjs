import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 4173);
const ZHIPU_API_BASE_URL = "https://open.bigmodel.cn/api/paas/v4";
const DEFAULT_ZHIPU_MODEL = "cogvideox-3";
const DEFAULT_VIDEO_SIZE = "1280x720";
const DEFAULT_VIDEO_DURATION = 5;
const DEFAULT_FPS = 30;
const DEFAULT_QUALITY = "quality";
const DEFAULT_POLL_AFTER_MS = 6000;
const VIDEO_SIZES = new Set(["1280x720", "720x1280", "1024x1024"]);
const VIDEO_DURATIONS = new Set([5, 10]);
const MIME_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml; charset=utf-8",
  ".webp": "image/webp"
};

async function loadEnvContent(filePath) {
  try {
    const content = await readFile(filePath, "utf8");
    content.split(/\r?\n/).forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) return;

      const separatorIndex = trimmed.indexOf("=");
      if (separatorIndex === -1) return;

      const key = trimmed.slice(0, separatorIndex).trim();
      if (!key || process.env[key]) return;

      const rawValue = trimmed.slice(separatorIndex + 1).trim();
      process.env[key] = rawValue.replace(/^['"]|['"]$/g, "");
    });
  } catch {
    // ignore missing env files
  }
}

await loadEnvContent(path.join(__dirname, ".env"));
await loadEnvContent(path.join(__dirname, ".env.local"));

function json(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8"
  });
  response.end(JSON.stringify(payload));
}

function getApiKey() {
  return process.env.ZAI_API_KEY || process.env.ZHIPU_API_KEY;
}

function getModel() {
  return process.env.ZHIPU_VIDEO_MODEL || DEFAULT_ZHIPU_MODEL;
}

function getErrorMessage(error, fallback) {
  if (typeof error === "string" && error.trim()) {
    return error;
  }

  if (error && typeof error === "object" && error.message) {
    return error.message;
  }

  return fallback;
}

function normalizeStatus(providerStatus, hasResult = false) {
  if (providerStatus === "SUCCESS" || hasResult) return "SUCCEEDED";
  if (providerStatus === "FAIL") return "FAILED";
  if (providerStatus === "CANCELED") return "CANCELED";
  return "RUNNING";
}

function buildTaskPayload(payload) {
  if (!payload?.id) {
    return null;
  }

  const results = Array.isArray(payload.video_result) ? payload.video_result : [];
  const firstResult = results[0];
  const providerStatus = payload.task_status || (firstResult?.url ? "SUCCESS" : "PROCESSING");

  return {
    taskId: payload.id,
    status: normalizeStatus(providerStatus, Boolean(firstResult?.url)),
    model: payload.model || getModel(),
    provider: "Zhipu AI",
    providerStatus,
    createdAt: payload.created ? new Date(payload.created * 1000).toISOString() : undefined,
    failureCode: typeof payload.error === "object" ? payload.error?.code : undefined,
    failureMessage: getErrorMessage(payload.error, payload.message),
    videoUrl: firstResult?.url,
    coverImageUrl: firstResult?.cover_image_url,
    output: results.map((item) => item?.url).filter(Boolean),
    note: "CogVideoX-3 结果由智谱异步接口返回；如果成片可用，建议下载并转存到你自己的存储。",
    pollAfterMs: DEFAULT_POLL_AFTER_MS
  };
}

async function parseJsonBody(request) {
  const chunks = [];

  for await (const chunk of request) {
    chunks.push(chunk);
  }

  const text = Buffer.concat(chunks).toString("utf8");
  if (!text) return {};
  return JSON.parse(text);
}

async function parseJsonResponse(upstreamResponse) {
  const text = await upstreamResponse.text();
  if (!text) return {};

  try {
    return JSON.parse(text);
  } catch {
    return {
      error: text.slice(0, 500)
    };
  }
}

async function handleCreateVideo(request, response) {
  const apiKey = getApiKey();
  if (!apiKey) {
    json(response, 500, { error: "ZAI_API_KEY or ZHIPU_API_KEY is not configured." });
    return;
  }

  let body = {};
  try {
    body = await parseJsonBody(request);
  } catch {
    json(response, 400, { error: "Request body must be valid JSON." });
    return;
  }

  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
  const size = typeof body.size === "string" ? body.size : DEFAULT_VIDEO_SIZE;
  const duration = Number(body.duration ?? DEFAULT_VIDEO_DURATION);

  if (!prompt) {
    json(response, 400, { error: "Prompt is required." });
    return;
  }

  if (!VIDEO_SIZES.has(size)) {
    json(response, 400, { error: "Unsupported size." });
    return;
  }

  if (!VIDEO_DURATIONS.has(duration)) {
    json(response, 400, { error: "Unsupported duration." });
    return;
  }

  const upstreamResponse = await fetch(`${ZHIPU_API_BASE_URL}/videos/generations`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: getModel(),
      prompt,
      quality: DEFAULT_QUALITY,
      with_audio: false,
      size,
      fps: DEFAULT_FPS,
      duration
    })
  });

  const payload = await parseJsonResponse(upstreamResponse);
  if (!upstreamResponse.ok) {
    json(response, 502, {
      error: "CogVideoX-3 video task creation failed.",
      detail: getErrorMessage(payload.error, payload.message || "Unknown Zhipu API error.")
    });
    return;
  }

  const task = buildTaskPayload(payload);
  if (!task) {
    json(response, 502, { error: "CogVideoX-3 task payload is invalid." });
    return;
  }

  json(response, 200, { task });
}

async function handleGetVideoStatus(requestUrl, response) {
  const apiKey = getApiKey();
  if (!apiKey) {
    json(response, 500, { error: "ZAI_API_KEY or ZHIPU_API_KEY is not configured." });
    return;
  }

  const taskId = requestUrl.searchParams.get("taskId")?.trim();
  if (!taskId) {
    json(response, 400, { error: "taskId is required." });
    return;
  }

  const upstreamResponse = await fetch(`${ZHIPU_API_BASE_URL}/async-result/${taskId}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    }
  });

  const payload = await parseJsonResponse(upstreamResponse);
  if (!upstreamResponse.ok) {
    json(response, 502, {
      error: "CogVideoX-3 task status fetch failed.",
      detail: getErrorMessage(payload.error, payload.message || "Unknown Zhipu API error.")
    });
    return;
  }

  const task = buildTaskPayload(payload);
  if (!task) {
    json(response, 502, { error: "CogVideoX-3 task payload is invalid." });
    return;
  }

  json(response, 200, { task });
}

async function serveStatic(requestUrl, response) {
  const requestedPath = decodeURIComponent(requestUrl.pathname === "/" ? "/index.html" : requestUrl.pathname);
  const safePath = path.normalize(requestedPath).replace(/^(\.\.[/\\])+/, "");
  const filePath = path.join(__dirname, safePath);

  if (!filePath.startsWith(__dirname)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  try {
    const fileStat = await stat(filePath);
    const resolvedFilePath = fileStat.isDirectory() ? path.join(filePath, "index.html") : filePath;
    const data = await readFile(resolvedFilePath);
    const extension = path.extname(resolvedFilePath).toLowerCase();

    response.writeHead(200, {
      "Content-Type": MIME_TYPES[extension] || "application/octet-stream",
      "Cache-Control": "no-cache"
    });
    response.end(data);
  } catch {
    response.writeHead(404, {
      "Content-Type": "text/plain; charset=utf-8"
    });
    response.end("Not Found");
  }
}

const server = createServer(async (request, response) => {
  try {
    const requestUrl = new URL(request.url || "/", `http://${request.headers.host || "localhost"}`);

    if (requestUrl.pathname === "/api/generate-video" && request.method === "POST") {
      await handleCreateVideo(request, response);
      return;
    }

    if (requestUrl.pathname === "/api/generate-video" && request.method === "GET") {
      await handleGetVideoStatus(requestUrl, response);
      return;
    }

    await serveStatic(requestUrl, response);
  } catch (error) {
    json(response, 500, {
      error: "Server error.",
      detail: error instanceof Error ? error.message : "Unknown server error."
    });
  }
});

server.listen(PORT, () => {
  console.log(`personal-intro-site running at http://localhost:${PORT}`);
});
