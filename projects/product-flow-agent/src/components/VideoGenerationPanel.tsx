"use client";

import { useEffect, useState } from "react";
import { Project } from "@/lib/types";
import {
  CreateVideoRequest,
  DEFAULT_VIDEO_DURATION,
  DEFAULT_VIDEO_SIZE,
  VideoDuration,
  VideoGenerationTask,
  VideoSize,
  VIDEO_DURATIONS,
  VIDEO_SIZES,
  buildVideoPromptSuggestion
} from "@/lib/video";

interface VideoGenerationPanelProps {
  project: Project;
}

type PanelState = "idle" | "submitting" | "polling" | "succeeded" | "failed";

const isPollingStatus = (status?: string) => status === "PENDING" || status === "RUNNING";

export default function VideoGenerationPanel({ project }: VideoGenerationPanelProps) {
  const [prompt, setPrompt] = useState("");
  const [size, setSize] = useState<VideoSize>(DEFAULT_VIDEO_SIZE);
  const [duration, setDuration] = useState<VideoDuration>(DEFAULT_VIDEO_DURATION);
  const [panelState, setPanelState] = useState<PanelState>("idle");
  const [task, setTask] = useState<VideoGenerationTask | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (prompt.trim()) {
      return;
    }

    setPrompt(buildVideoPromptSuggestion(project));
  }, [project, prompt]);

  useEffect(() => {
    if (!task?.taskId || !isPollingStatus(task.status)) {
      return;
    }

    const timeoutId = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/generate-video?taskId=${encodeURIComponent(task.taskId)}`, {
          method: "GET"
        });
        const payload = (await response.json()) as { task?: VideoGenerationTask; error?: string; detail?: string };

        if (!response.ok || !payload.task) {
          throw new Error([payload.error || "视频任务状态获取失败。", payload.detail].filter(Boolean).join(" "));
        }

        setTask(payload.task);
        if (payload.task.status === "SUCCEEDED") {
          setPanelState("succeeded");
          setErrorMessage("");
          return;
        }

        if (payload.task.status === "FAILED" || payload.task.status === "CANCELED") {
          setPanelState("failed");
          setErrorMessage(payload.task.failureMessage || "视频生成没有成功完成。");
          return;
        }

        setPanelState("polling");
      } catch (error) {
        setPanelState("failed");
        setErrorMessage(error instanceof Error ? error.message : "视频任务状态获取失败。");
      }
    }, task.pollAfterMs || 6000);

    return () => window.clearTimeout(timeoutId);
  }, [task]);

  const handleFillSuggestion = () => {
    setPrompt(buildVideoPromptSuggestion(project));
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setPanelState("failed");
      setErrorMessage("请先填写视频提示词。");
      return;
    }

    setPanelState("submitting");
    setErrorMessage("");
    setTask(null);

    try {
      const requestBody: CreateVideoRequest = {
        prompt: prompt.trim(),
        size,
        duration
      };

      const response = await fetch("/api/generate-video", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(requestBody)
      });
      const payload = (await response.json()) as { task?: VideoGenerationTask; error?: string; detail?: string };

      if (!response.ok || !payload.task) {
        throw new Error([payload.error || "视频生成任务创建失败。", payload.detail].filter(Boolean).join(" "));
      }

      setTask(payload.task);
      setPanelState(isPollingStatus(payload.task.status) ? "polling" : payload.task.status === "SUCCEEDED" ? "succeeded" : "failed");
      if (payload.task.status === "FAILED" || payload.task.status === "CANCELED") {
        setErrorMessage(payload.task.failureMessage || "视频生成没有成功完成。");
      }
    } catch (error) {
      setPanelState("failed");
      setErrorMessage(error instanceof Error ? error.message : "视频生成任务创建失败。");
    }
  };

  const statusLabel =
    panelState === "submitting"
      ? "正在提交任务"
      : panelState === "polling"
        ? `正在生成 ${task?.status ? `(${task.status})` : ""}`
        : panelState === "succeeded"
          ? "已生成完成"
          : panelState === "failed"
            ? "生成失败"
            : "等待开始";

  return (
    <section className="video-panel panel">
      <div className="panel-header video-panel-header">
        <div>
          <div className="eyebrow">CogVideoX-3 Video MVP</div>
          <h2>真实视频生成</h2>
          <p>当前接入智谱 `CogVideoX-3` 文生视频。适合为你的产品概念生成 5-10 秒的短片级演示素材。</p>
        </div>
        <div className={`video-status-chip video-status-${panelState}`}>
          <span>{statusLabel}</span>
          {task?.taskId ? <strong>Task {task.taskId.slice(0, 8)}</strong> : null}
        </div>
      </div>

      <div className="video-panel-grid">
        <div className="video-form-card">
          <label>
            视频提示词
            <textarea
              rows={7}
              placeholder="例如：一支电影感产品短片，清晨光线穿过极简工作台，一块悬浮屏幕上展示 AI 生成的产品流程..."
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
            />
          </label>

          <div className="video-field-row">
            <label>
              输出尺寸
              <select value={size} onChange={(event) => setSize(event.target.value as VideoSize)}>
                {VIDEO_SIZES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label>
              时长
              <select value={duration} onChange={(event) => setDuration(Number(event.target.value) as VideoDuration)}>
                {VIDEO_DURATIONS.map((item) => (
                  <option key={item} value={item}>
                    {item} 秒
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="video-action-row">
            <button className="primary-button" type="button" onClick={handleGenerate} disabled={panelState === "submitting" || panelState === "polling"}>
              {panelState === "submitting" || panelState === "polling" ? "生成中..." : "生成视频"}
            </button>
            <button className="secondary-button" type="button" onClick={handleFillSuggestion}>
              用当前项目重写提示词
            </button>
          </div>

          <div className="video-note-list">
            <p>首版范围：只做文生视频，不接图片首帧、音频、下载归档和持久化存储。</p>
            <p>当前通过智谱官方异步视频接口生成，默认使用 `CogVideoX-3`、`quality` 模式与 30fps。</p>
            <p>真实生成会消耗智谱视频调用额度；当前面板提供 16:9、9:16、1:1 三种常用输出尺寸。</p>
          </div>
        </div>

        <div className="video-result-card">
          <div className="video-result-meta">
            <div>
              <span className="video-meta-label">模型</span>
              <strong>{task?.model || "cogvideox-3"}</strong>
            </div>
            <div>
              <span className="video-meta-label">提供方</span>
              <strong>{task?.provider || "Zhipu AI"}</strong>
            </div>
            <div>
              <span className="video-meta-label">创建时间</span>
              <strong>{task?.createdAt ? new Date(task.createdAt).toLocaleString("zh-CN") : "尚未提交"}</strong>
            </div>
          </div>

          {task?.videoUrl ? (
            <div className="video-preview-shell">
              <video className="video-preview" src={task.videoUrl} controls playsInline preload="metadata" />
              <a className="secondary-button video-link-button" href={task.videoUrl} target="_blank" rel="noreferrer">
                打开结果视频
              </a>
            </div>
          ) : (
            <div className="video-empty-state">
              <p>这里会显示生成结果预览。</p>
              <p>建议先从单主体、单镜头、清晰动作的提示词开始，更容易得到稳定结果。</p>
            </div>
          )}

          <div className="video-task-detail">
            <h3>任务状态</h3>
            <pre>
              {JSON.stringify(
                {
                  taskId: task?.taskId || "",
                  status: task?.status || "IDLE",
                  providerStatus: task?.providerStatus || "",
                  failureCode: task?.failureCode || "",
                  failureMessage: errorMessage || task?.failureMessage || "",
                  output: task?.output || []
                },
                null,
                2
              )}
            </pre>
          </div>

          {errorMessage ? <div className="video-error-banner">{errorMessage}</div> : null}
        </div>
      </div>
    </section>
  );
}
