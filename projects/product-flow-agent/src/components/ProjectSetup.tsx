"use client";

import { FormEvent, useState } from "react";
import { ProjectSetupInput } from "@/lib/types";

interface ProjectSetupProps {
  onCreate: (input: ProjectSetupInput) => void;
}

const initialForm: ProjectSetupInput = {
  name: "",
  initialIdea: "",
  projectGoal: "",
  technicalConstraints: ""
};

export default function ProjectSetup({ onCreate }: ProjectSetupProps) {
  const [form, setForm] = useState<ProjectSetupInput>(initialForm);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.name.trim() || !form.initialIdea.trim()) {
      return;
    }

    onCreate(form);
  };

  return (
    <section className="setup-shell">
      <div className="setup-card">
        <div className="eyebrow">Product Flow Agent</div>
        <h1>把一个模糊想法，逐步整理成可执行 PRD</h1>
        <p className="setup-copy">
          先填写项目基础信息。创建后，你可以逐步完成 7 个步骤，并在每一步保存、锁定和重新生成内容。
        </p>

        <form className="setup-form" onSubmit={handleSubmit}>
          <label>
            项目名称
            <input
              placeholder="例如：AI 视频编辑助手"
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
            />
          </label>

          <label>
            初始想法
            <textarea
              placeholder="例如：我想做一个 AI 视频编辑工具，可以方便快捷地编辑视频，根据要求进行 AI 补全。"
              rows={5}
              value={form.initialIdea}
              onChange={(event) => setForm((prev) => ({ ...prev, initialIdea: event.target.value }))}
            />
          </label>

          <label>
            项目目标
            <textarea
              placeholder="例如：先做一个能展示 AI 视频补全价值的网页 Demo。"
              rows={3}
              value={form.projectGoal}
              onChange={(event) => setForm((prev) => ({ ...prev, projectGoal: event.target.value }))}
            />
          </label>

          <label>
            技术限制
            <textarea
              placeholder="例如：首版只做前端，不接真实模型，不用数据库。"
              rows={3}
              value={form.technicalConstraints}
              onChange={(event) => setForm((prev) => ({ ...prev, technicalConstraints: event.target.value }))}
            />
          </label>

          <button className="primary-button" type="submit">
            新建项目
          </button>
        </form>
      </div>
    </section>
  );
}
