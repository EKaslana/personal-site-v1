"use client";

import { ProjectStep, StepId } from "@/lib/types";

interface StepNavProps {
  steps: ProjectStep[];
  currentStepId: StepId;
  onSelect: (stepId: StepId) => void;
}

export default function StepNav({ steps, currentStepId, onSelect }: StepNavProps) {
  return (
    <aside className="panel nav-panel">
      <div className="panel-header">
        <h2>流程导航</h2>
      </div>

      <div className="step-list">
        {steps.map((step, index) => (
          <button
            key={step.id}
            className={`step-item ${currentStepId === step.id ? "active" : ""}`}
            onClick={() => onSelect(step.id)}
            type="button"
          >
            <div className="step-index">{index + 1}</div>
            <div className="step-meta">
              <div className="step-title-row">
                <span className="step-title">{step.name}</span>
                {step.locked && <span className="tag tag-lock">已锁定</span>}
                {step.status === "completed" && <span className="tag tag-done">已完成</span>}
                {step.status === "in_progress" && <span className="tag tag-progress">进行中</span>}
              </div>
            </div>
          </button>
        ))}
      </div>
    </aside>
  );
}
