import { NextResponse } from "next/server";
import {
  DEFAULT_VIDEO_DURATION,
  DEFAULT_VIDEO_SIZE,
  isVideoDuration,
  isVideoSize,
  VideoGenerationTask
} from "@/lib/video";

export const runtime = "nodejs";

const ZHIPU_API_BASE_URL = "https://open.bigmodel.cn/api/paas/v4";
const DEFAULT_ZHIPU_MODEL = "cogvideox-3";
const DEFAULT_FPS = 30;
const DEFAULT_QUALITY = "quality";
const TASK_NOTE = "CogVideoX-3 结果由智谱异步接口返回；如果成片可用，建议下载并转存到你自己的存储。";
const DEFAULT_POLL_AFTER_MS = 6000;

type ZhipuApiError = {
  code?: string;
  message?: string;
};

type ZhipuCreateTaskResponse = {
  id?: string;
  request_id?: string;
  model?: string;
  task_status?: string;
  error?: ZhipuApiError | string;
  message?: string;
};

type ZhipuVideoResultItem = {
  url?: string;
  cover_image_url?: string;
};

type ZhipuTaskResultResponse = {
  id?: string;
  request_id?: string;
  created?: number;
  model?: string;
  task_status?: string;
  video_result?: ZhipuVideoResultItem[];
  error?: ZhipuApiError | string;
  message?: string;
};

const getApiKey = () => process.env.ZAI_API_KEY || process.env.ZHIPU_API_KEY;
const getModel = () => process.env.ZHIPU_VIDEO_MODEL || DEFAULT_ZHIPU_MODEL;

const buildHeaders = (apiKey: string) => ({
  Authorization: `Bearer ${apiKey}`,
  "Content-Type": "application/json"
});

const getErrorMessage = (error?: ZhipuApiError | string, fallback?: string) => {
  if (typeof error === "string" && error.trim()) {
    return error;
  }

  if (error && typeof error === "object" && error.message) {
    return error.message;
  }

  return fallback;
};

const normalizeStatus = (providerStatus?: string, hasResult = false): VideoGenerationTask["status"] => {
  if (providerStatus === "SUCCESS" || hasResult) {
    return "SUCCEEDED";
  }

  if (providerStatus === "FAIL") {
    return "FAILED";
  }

  if (providerStatus === "CANCELED") {
    return "CANCELED";
  }

  return "RUNNING";
};

const buildTaskPayload = (payload: ZhipuCreateTaskResponse | ZhipuTaskResultResponse): VideoGenerationTask | null => {
  if (!payload.id) {
    return null;
  }

  const results = "video_result" in payload ? payload.video_result : undefined;
  const firstResult = results?.[0];
  const providerStatus = payload.task_status || (firstResult?.url ? "SUCCESS" : "PROCESSING");

  return {
    taskId: payload.id,
    status: normalizeStatus(providerStatus, Boolean(firstResult?.url)),
    model: payload.model || getModel(),
    provider: "Zhipu AI",
    providerStatus,
    createdAt: "created" in payload && payload.created ? new Date(payload.created * 1000).toISOString() : undefined,
    failureCode: typeof payload.error === "object" ? payload.error?.code : undefined,
    failureMessage: getErrorMessage(payload.error, payload.message),
    videoUrl: firstResult?.url,
    coverImageUrl: firstResult?.cover_image_url,
    output: results?.map((item) => item.url).filter((value): value is string => Boolean(value)) ?? [],
    note: TASK_NOTE,
    pollAfterMs: DEFAULT_POLL_AFTER_MS
  };
};

const parseJsonSafely = async (response: Response) => {
  const text = await response.text();
  if (!text) {
    return {};
  }

  try {
    return JSON.parse(text) as ZhipuCreateTaskResponse | ZhipuTaskResultResponse;
  } catch {
    return {
      error: text.slice(0, 500)
    } satisfies ZhipuCreateTaskResponse;
  }
};

export async function POST(request: Request) {
  const apiKey = getApiKey();
  if (!apiKey) {
    return NextResponse.json({ error: "ZAI_API_KEY or ZHIPU_API_KEY is not configured." }, { status: 500 });
  }

  const body = (await request.json()) as {
    prompt?: string;
    size?: string;
    duration?: number;
  };

  const prompt = body.prompt?.trim();
  const size = body.size ?? DEFAULT_VIDEO_SIZE;
  const duration = body.duration ?? DEFAULT_VIDEO_DURATION;

  if (!prompt) {
    return NextResponse.json({ error: "Prompt is required." }, { status: 400 });
  }

  if (!isVideoSize(size)) {
    return NextResponse.json({ error: "Unsupported size." }, { status: 400 });
  }

  if (!isVideoDuration(duration)) {
    return NextResponse.json({ error: "Unsupported duration." }, { status: 400 });
  }

  const response = await fetch(`${ZHIPU_API_BASE_URL}/videos/generations`, {
    method: "POST",
    headers: buildHeaders(apiKey),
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

  const payload = await parseJsonSafely(response);
  if (!response.ok) {
    return NextResponse.json(
      {
        error: "CogVideoX-3 video task creation failed.",
        detail: getErrorMessage(payload.error, payload.message || "Unknown Zhipu API error.")
      },
      { status: 502 }
    );
  }

  const task = buildTaskPayload(payload);
  if (!task) {
    return NextResponse.json({ error: "CogVideoX-3 task payload is invalid." }, { status: 502 });
  }

  return NextResponse.json({ task });
}

export async function GET(request: Request) {
  const apiKey = getApiKey();
  if (!apiKey) {
    return NextResponse.json({ error: "ZAI_API_KEY or ZHIPU_API_KEY is not configured." }, { status: 500 });
  }

  const { searchParams } = new URL(request.url);
  const taskId = searchParams.get("taskId")?.trim();

  if (!taskId) {
    return NextResponse.json({ error: "taskId is required." }, { status: 400 });
  }

  const response = await fetch(`${ZHIPU_API_BASE_URL}/async-result/${taskId}`, {
    method: "GET",
    headers: buildHeaders(apiKey)
  });

  const payload = await parseJsonSafely(response);
  if (!response.ok) {
    return NextResponse.json(
      {
        error: "CogVideoX-3 task status fetch failed.",
        detail: getErrorMessage(payload.error, payload.message || "Unknown Zhipu API error.")
      },
      { status: 502 }
    );
  }

  const task = buildTaskPayload(payload);
  if (!task) {
    return NextResponse.json({ error: "CogVideoX-3 task payload is invalid." }, { status: 502 });
  }

  return NextResponse.json({ task });
}
