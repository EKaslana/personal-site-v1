"use client";

import { GlobalMemory } from "@/lib/types";

interface MemoryPanelProps {
  value: GlobalMemory;
  onChange: (value: GlobalMemory) => void;
  onSave: () => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
}

export default function MemoryPanel({ value, onChange, onSave, collapsed, onToggleCollapsed }: MemoryPanelProps) {
  const updateField = (field: keyof GlobalMemory, fieldValue: string) => {
    onChange({
      ...value,
      [field]: fieldValue
    });
  };

  return (
    <aside className={`panel memory-panel ${collapsed ? "collapsed" : ""}`} aria-hidden={collapsed}>
      <div className="panel-header memory-panel-header">
        <div>
          <h2>全局记忆</h2>
          <p>这里的内容会影响后续所有步骤生成。</p>
        </div>
        <button
          className="icon-button"
          type="button"
          onClick={onToggleCollapsed}
          aria-label="向右隐藏全局记忆"
          title="向右隐藏全局记忆"
        >
          →
        </button>
      </div>

      <div className="memory-form">
        <label>
          项目长期目标
          <textarea
            placeholder="例如：先完成可展示的 PRD Demo，再决定是否接入真实模型。"
            rows={3}
            value={value.longTermGoal}
            onChange={(event) => updateField("longTermGoal", event.target.value)}
          />
        </label>

        <label>
          用户偏好
          <textarea
            placeholder="例如：界面要简单，小白也能看懂。"
            rows={3}
            value={value.userPreference}
            onChange={(event) => updateField("userPreference", event.target.value)}
          />
        </label>

        <label>
          技术限制
          <textarea
            placeholder="例如：只做前端，使用 localStorage，不接数据库。"
            rows={3}
            value={value.technicalConstraints}
            onChange={(event) => updateField("technicalConstraints", event.target.value)}
          />
        </label>

        <label>
          已确认决策
          <textarea
            placeholder="例如：第一版使用 mockAgentGenerate()。"
            rows={3}
            value={value.confirmedDecisions}
            onChange={(event) => updateField("confirmedDecisions", event.target.value)}
          />
        </label>

        <label>
          暂不做事项
          <textarea
            placeholder="例如：不做登录系统，不做多人协作。"
            rows={3}
            value={value.excludedScope}
            onChange={(event) => updateField("excludedScope", event.target.value)}
          />
        </label>

        <label>
          后续扩展想法
          <textarea
            placeholder="例如：未来接入真实 LLM 和模板市场。"
            rows={3}
            value={value.futureIdeas}
            onChange={(event) => updateField("futureIdeas", event.target.value)}
          />
        </label>

        <label>
          风险记录
          <textarea
            placeholder="例如：用户输入过于宽泛时，步骤结果需要更多人工修正。"
            rows={3}
            value={value.risks}
            onChange={(event) => updateField("risks", event.target.value)}
          />
        </label>

        <button className="secondary-button" type="button" onClick={onSave}>
          保存全局记忆
        </button>
      </div>
    </aside>
  );
}
