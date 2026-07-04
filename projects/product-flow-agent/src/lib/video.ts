import { Project } from "@/lib/types";

export const VIDEO_SIZES = ["1280x720", "720x1280", "1024x1024"] as const;
export const VIDEO_DURATIONS = [5, 10] as const;
export const DEFAULT_VIDEO_SIZE = "1280x720";
export const DEFAULT_VIDEO_DURATION = 5;

export type VideoSize = (typeof VIDEO_SIZES)[number];
export type VideoDuration = (typeof VIDEO_DURATIONS)[number];

export type VideoTaskStatus = "PENDING" | "RUNNING" | "SUCCEEDED" | "FAILED" | "CANCELED";

export interface VideoGenerationTask {
  taskId: string;
  status: VideoTaskStatus;
  model: string;
  provider: string;
  providerStatus?: string;
  createdAt?: string;
  failureCode?: string;
  failureMessage?: string;
  videoUrl?: string;
  coverImageUrl?: string;
  output?: string[];
  note: string;
  pollAfterMs: number;
}

export interface CreateVideoRequest {
  prompt: string;
  size: VideoSize;
  duration: VideoDuration;
}

export const isVideoSize = (value: string): value is VideoSize => {
  return VIDEO_SIZES.includes(value as VideoSize);
};

export const isVideoDuration = (value: number): value is VideoDuration => {
  return VIDEO_DURATIONS.includes(value as VideoDuration);
};

export const buildVideoPromptSuggestion = (project: Project): string => {
  const currentStep = project.steps.find((step) => step.status === "in_progress") ?? project.steps[0];
  const currentFocus = currentStep?.generatedContent?.summary || currentStep?.description || "核心产品价值演示";
  const goal = project.globalMemory.longTermGoal || "网页 Demo 展示";

  return [
    `为产品概念「${project.name}」生成一条 5 秒短视频。`,
    `主题：${project.initialIdea || "一个面向真实用户问题的 AI 产品演示"}`,
    `重点：${currentFocus}`,
    `目标：突出 ${goal}`,
    "风格：高级产品宣传片，电影级镜头语言，主体明确，光影干净，运动自然，构图简洁。",
    "镜头：单镜头或轻微运镜，避免复杂多主体混战。",
    "输出：适合放在产品首页 Hero 区或作品集封面背景。"
  ].join(" ");
};
