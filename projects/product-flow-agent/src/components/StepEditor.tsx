"use client";

import { AgentStepOutput, ConstraintSuggestion, ProjectStep, StepInputOption } from "@/lib/types";
import { getStepInputFieldsForStep } from "@/lib/stepInputs";

interface StepEditorProps {
  step: ProjectStep;
  constraintSuggestions: ConstraintSuggestion[];
  generating: boolean;
  onUpdate: (updates: Partial<ProjectStep>) => void;
  onGenerate: () => void;
  onGenerateNextQuestion: (targetIndex: number) => void;
  onSave: () => void;
  onToggleLock: () => void;
  onNext: () => void;
  questionGenerating: boolean;
}

const renderValue = (value: string | string[]) => {
  if (Array.isArray(value)) {
    return (
      <ul className="content-list">
        {value.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    );
  }

  return <p>{value}</p>;
};

const renderGeneratedContent = (content: AgentStepOutput | null) => {
  if (!content) {
    return <p className="placeholder-text">当前步骤还没有生成内容。</p>;
  }

  return (
    <div className="generated-shell">
      <section className="generated-card generated-capability-card">
        <h3>AI 能力</h3>
        <p>{content.aiCapability?.description || "当前结果未记录 AI 能力来源，请重新生成本步骤。"}</p>
      </section>

      <section className="generated-card">
        <h3>AI 概括</h3>
        <p>{content.summary}</p>
      </section>

      <section className="generated-card">
        <h3>关键追问</h3>
        <ul className="content-list">
          {content.keyQuestions.map((question) => (
            <li key={question}>{question}</li>
          ))}
        </ul>
      </section>

      <section className="generated-card">
        <h3>AI 分析依据</h3>
        <pre>{content.analysis}</pre>
      </section>

      <section className="generated-card generated-suggestion-card">
        <h3>建议输出</h3>
        <div className="structured-grid">
          {Object.entries(content.suggestedOutput).map(([key, value]) => (
            <div className="structured-item" key={key}>
              <h4>{key}</h4>
              {renderValue(value)}
            </div>
          ))}
        </div>
      </section>

      <section className="generated-card generated-risk-card">
        <h3>风险提醒</h3>
        <ul className="content-list">
          {content.risks.map((risk) => (
            <li key={risk}>{risk}</li>
          ))}
        </ul>
      </section>

      <section className="generated-card">
        <h3>已形成决策</h3>
        <ul className="content-list">
          {content.decisions.map((decision) => (
            <li key={decision}>{decision}</li>
          ))}
        </ul>
      </section>

      <section className="generated-card">
        <h3>可扩展方向</h3>
        <ul className="content-list">
          {content.extensionSpace.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className="generated-card">
        <h3>下一步建议</h3>
        <p>{content.nextStepHint}</p>
      </section>

      <section className="generated-card generated-codex-card">
        <h3>本地 Codex 执行提示</h3>
        <pre>{content.localCodexPrompt || "重新生成本步骤后，这里会出现可交给本地 Codex 使用的执行提示。"}</pre>
      </section>
    </div>
  );
};

export default function StepEditor({
  step,
  constraintSuggestions,
  generating,
  onUpdate,
  onGenerate,
  onGenerateNextQuestion,
  onSave,
  onToggleLock,
  onNext,
  questionGenerating
}: StepEditorProps) {
  const stepInputFields = getStepInputFieldsForStep(step);
  const currentStepInputIndex = Math.min(step.currentStepInputIndex ?? 0, Math.max(stepInputFields.length - 1, 0));
  const currentField = stepInputFields[currentStepInputIndex];

  const getAnsweredSelectedIds = (fieldId: string) => {
    const selectedIds = step.selectedStepInputOptionIds?.[fieldId] ?? [];
    const customValue = step.customStepInputValues?.[fieldId]?.trim() ?? "";

    return selectedIds.filter((id) => id !== "custom" || customValue);
  };

  const isFieldAnswered = (fieldId: string) => getAnsweredSelectedIds(fieldId).length > 0;

  const answeredQuestionCount = stepInputFields.filter((field) => isFieldAnswered(field.id)).length;
  const allQuestionsAnswered = stepInputFields.length === 0 || answeredQuestionCount === stepInputFields.length;

  const getSelectedStepInputValues = (fieldId: string, nextSelectedIds: string[], nextCustomValue = step.customStepInputValues?.[fieldId] ?? "") => {
    const field = stepInputFields.find((item) => item.id === fieldId);
    const optionValues = field?.options.filter((optionItem) => nextSelectedIds.includes(optionItem.id)).map((optionItem) => optionItem.value) ?? [];
    const customValue = nextSelectedIds.includes("custom") && nextCustomValue.trim() ? [nextCustomValue.trim()] : [];

    return [...optionValues, ...customValue].join("\n");
  };

  const getSelectedAnswerProfiles = (fieldId: string) => {
    const field = stepInputFields.find((item) => item.id === fieldId);
    const selectedIds = step.selectedStepInputOptionIds?.[fieldId] ?? [];
    const systemProfiles =
      field?.options
        .map((optionItem, index) => ({
          id: optionItem.id,
          label: optionItem.label,
          value: optionItem.value,
          focus: optionItem.focus,
          narrowHint: optionItem.narrowHint,
          priority: optionItem.priority - index
        }))
        .filter((optionItem) => selectedIds.includes(optionItem.id)) ?? [];
    const customValue = step.customStepInputValues?.[fieldId]?.trim();

    if (selectedIds.includes("custom") && customValue) {
      return [
        ...systemProfiles,
        {
          id: "custom",
          label: "自己补充",
          value: customValue,
          focus: customValue,
          narrowHint: "下一题优先遵守用户自由输入，因为它比系统选项更贴近当前项目的真实边界。",
          priority: 100
        }
      ];
    }

    return systemProfiles;
  };

  const getQuestionNarrowingNotice = () => {
    if (currentStepInputIndex === 0) {
      return {
        title: "起始问题",
        body: "先确定第一个关键切口。回答后，下一题会根据这个答案继续缩小范围。",
        conflict: ""
      };
    }

    const previousField = stepInputFields[currentStepInputIndex - 1];
    const previousAnswers = getSelectedAnswerProfiles(previousField.id);

    if (previousAnswers.length === 0) {
      return {
        title: `承接上一题：${previousField.label}`,
        body: "上一题还没有有效答案。请先回到上一题选择一个方向，再继续当前问题。",
        conflict: ""
      };
    }

    const priorityAnswer = [...previousAnswers].sort((a, b) => b.priority - a.priority)[0];
    const selectedLabels = previousAnswers.map((answer) => answer.label).join("、");
    const hasConflict = previousAnswers.length > 1;

    return {
      title: `承接上一题：${previousField.label}`,
      body: hasConflict
        ? `上一题同时选择了「${selectedLabels}」，这些方向会让范围发散。本题优先按「${priorityAnswer.label}」继续收束：${priorityAnswer.narrowHint}`
        : `上一题选择了「${priorityAnswer.label}」。本题将按这个方向继续收束：${priorityAnswer.narrowHint}`,
      conflict: hasConflict
        ? `优先级说明：自由输入优先级最高；系统选项之间按题内顺序决定优先级，因此当前优先采用「${priorityAnswer.label}」。`
        : ""
    };
  };

  const toggleId = (ids: string[], id: string): string[] => {
    return ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];
  };

  const buildFutureClearingUpdates = (fieldId: string) => {
    const currentIndex = stepInputFields.findIndex((field) => field.id === fieldId);
    const futureFieldIds = currentIndex >= 0 ? stepInputFields.slice(currentIndex + 1).map((field) => field.id) : [];
    const nextStepInputs = { ...(step.stepInputs ?? {}) };
    const nextSelectedIds = { ...(step.selectedStepInputOptionIds ?? {}) };
    const nextCustomValues = { ...(step.customStepInputValues ?? {}) };
    const nextGeneratedFields = { ...(step.generatedStepInputFields ?? {}) };
    const nextPriorityNotes = { ...(step.stepInputPriorityNotes ?? {}) };

    futureFieldIds.forEach((futureFieldId) => {
      nextStepInputs[futureFieldId] = "";
      nextSelectedIds[futureFieldId] = [];
      nextCustomValues[futureFieldId] = "";
      delete nextGeneratedFields[futureFieldId];
      delete nextPriorityNotes[futureFieldId];
    });

    return {
      stepInputs: nextStepInputs,
      selectedStepInputOptionIds: nextSelectedIds,
      customStepInputValues: nextCustomValues,
      generatedStepInputFields: nextGeneratedFields,
      stepInputPriorityNotes: nextPriorityNotes,
      stepQuestionGenerationError: ""
    };
  };

  const handleSelectStepInputOption = (fieldId: string, option: StepInputOption) => {
    const nextSelectedIds = toggleId(step.selectedStepInputOptionIds?.[fieldId] ?? [], option.id);
    const clearedFuture = buildFutureClearingUpdates(fieldId);

    onUpdate({
      ...clearedFuture,
      stepInputs: {
        ...clearedFuture.stepInputs,
        [fieldId]: getSelectedStepInputValues(fieldId, nextSelectedIds)
      },
      selectedStepInputOptionIds: {
        ...clearedFuture.selectedStepInputOptionIds,
        [fieldId]: nextSelectedIds
      }
    });
  };

  const handleCustomStepInputChange = (fieldId: string, value: string) => {
    const currentIds = step.selectedStepInputOptionIds?.[fieldId] ?? [];
    const nextSelectedIds = currentIds.includes("custom") ? currentIds : [...currentIds, "custom"];
    const clearedFuture = buildFutureClearingUpdates(fieldId);

    onUpdate({
      ...clearedFuture,
      stepInputs: {
        ...clearedFuture.stepInputs,
        [fieldId]: getSelectedStepInputValues(fieldId, nextSelectedIds, value)
      },
      selectedStepInputOptionIds: {
        ...clearedFuture.selectedStepInputOptionIds,
        [fieldId]: nextSelectedIds
      },
      customStepInputValues: {
        ...clearedFuture.customStepInputValues,
        [fieldId]: value
      }
    });
  };

  const buildConstraintValue = (nextSelectedIds: string[], nextCustomValue = step.customConstraintInput) => {
    const selectedValues = constraintSuggestions
      .filter((suggestion) => nextSelectedIds.includes(suggestion.id))
      .map((suggestion) => suggestion.value);
    const customValue = nextSelectedIds.includes("custom") && nextCustomValue.trim() ? [nextCustomValue.trim()] : [];

    return [...selectedValues, ...customValue].join("\n");
  };

  const handleSelectSuggestion = (suggestion: ConstraintSuggestion) => {
    const nextSelectedIds = toggleId(step.selectedConstraintOptionIds ?? [], suggestion.id);

    onUpdate({
      selectedConstraintOptionIds: nextSelectedIds,
      constraints: buildConstraintValue(nextSelectedIds)
    });
  };

  const handleCustomConstraintChange = (value: string) => {
    const currentIds = step.selectedConstraintOptionIds ?? [];
    const nextSelectedIds = currentIds.includes("custom") ? currentIds : [...currentIds, "custom"];

    onUpdate({
      selectedConstraintOptionIds: nextSelectedIds,
      customConstraintInput: value,
      constraints: buildConstraintValue(nextSelectedIds, value)
    });
  };

  const handleConstraintTextareaChange = (value: string) => {
    onUpdate({
      constraints: value,
      selectedConstraintOptionIds: ["custom"],
      customConstraintInput: value
    });
  };

  const goToStepInputIndex = (index: number) => {
    onUpdate({
      currentStepInputIndex: Math.min(Math.max(index, 0), Math.max(stepInputFields.length - 1, 0))
    });
  };

  const narrowingNotice = getQuestionNarrowingNotice();

  return (
    <section className="panel editor-panel">
      <div className="panel-header">
        <div>
          <h2>{step.name}</h2>
          <p>{step.description}</p>
        </div>
        {step.locked && <span className="tag tag-lock">当前步骤已锁定</span>}
      </div>

      <div className="editor-grid">
        <div className="form-card">
          <h3>步骤输入</h3>

          <div className="step-specific-inputs">
            {currentField && (
              <div className="step-input-option-field" key={currentField.id}>
                <div className="question-progress">
                  <span>
                    问题 {currentStepInputIndex + 1} / {stepInputFields.length}
                  </span>
                  <strong>{answeredQuestionCount} 个已回答</strong>
                </div>

                <div className={`narrowing-notice ${narrowingNotice.conflict ? "has-conflict" : ""}`}>
                  <strong>{narrowingNotice.title}</strong>
                  <p>{narrowingNotice.body}</p>
                  {narrowingNotice.conflict && <p>{narrowingNotice.conflict}</p>}
                  {step.stepInputPriorityNotes?.[currentField.id] && <p>{step.stepInputPriorityNotes[currentField.id]}</p>}
                </div>

                <div className="step-input-option-heading">
                  <h4>{currentField.label}</h4>
                  <p>{currentField.placeholder}</p>
                </div>

                <div className="step-input-option-grid">
                  {currentField.options.map((optionItem) => {
                    const isSelected = step.selectedStepInputOptionIds?.[currentField.id]?.includes(optionItem.id);

                    return (
                      <button
                        className={`step-input-option-card ${isSelected ? "selected" : ""}`}
                        key={optionItem.id}
                        type="button"
                        onClick={() => handleSelectStepInputOption(currentField.id, optionItem)}
                      >
                        <span className="constraint-suggestion-index">系统选项</span>
                        <strong>{optionItem.label}</strong>
                        <p>{optionItem.value}</p>
                      </button>
                    );
                  })}

                  <div className={`step-input-option-card custom ${step.selectedStepInputOptionIds?.[currentField.id]?.includes("custom") ? "selected" : ""}`}>
                    <span className="constraint-suggestion-index">自由输入</span>
                    <strong>自己补充</strong>
                    <input
                      placeholder={currentField.placeholder}
                      value={step.customStepInputValues?.[currentField.id] ?? ""}
                      onFocus={() =>
                        onUpdate({
                          selectedStepInputOptionIds: {
                            ...(step.selectedStepInputOptionIds ?? {}),
                            [currentField.id]: (step.selectedStepInputOptionIds?.[currentField.id] ?? []).includes("custom")
                              ? (step.selectedStepInputOptionIds?.[currentField.id] ?? [])
                              : [...(step.selectedStepInputOptionIds?.[currentField.id] ?? []), "custom"]
                          }
                        })
                      }
                      onChange={(event) => handleCustomStepInputChange(currentField.id, event.target.value)}
                    />
                  </div>
                </div>

                <div className="question-nav-row">
                  <button
                    className="secondary-button"
                    disabled={currentStepInputIndex === 0}
                    onClick={() => goToStepInputIndex(currentStepInputIndex - 1)}
                    type="button"
                  >
                    上一题
                  </button>
                  <button
                    className="secondary-button"
                    disabled={!isFieldAnswered(currentField.id) || currentStepInputIndex === stepInputFields.length - 1 || questionGenerating}
                    onClick={() => onGenerateNextQuestion(currentStepInputIndex + 1)}
                    type="button"
                  >
                    {questionGenerating ? "生成下一题中..." : "生成下一题"}
                  </button>
                  {allQuestionsAnswered && <span className="question-complete-tip">当前步骤问题已全部回答，可以生成本步骤。</span>}
                  {!allQuestionsAnswered && <span className="question-complete-tip muted">请按顺序回答完本步骤问题后再生成。</span>}
                </div>
                {step.stepQuestionGenerationError && <p className="question-error-tip">{step.stepQuestionGenerationError}</p>}
              </div>
            )}
          </div>

          <div className="form-section-title">
            <h4>限制范围</h4>
          </div>

          <div className="constraint-option-field">
            <div className="step-input-option-heading">
              <h4>限制范围建议</h4>
              <p>选择一个限制方向，帮助当前步骤主动收窄范围。</p>
            </div>

            <div className="constraint-suggestion-grid">
              {constraintSuggestions.map((suggestion) => {
                const isSelected = step.selectedConstraintOptionIds?.includes(suggestion.id);

                return (
                  <button
                    key={suggestion.id}
                    className={`constraint-suggestion-card ${isSelected ? "selected" : ""}`}
                    onClick={() => handleSelectSuggestion(suggestion)}
                    type="button"
                  >
                    <span className="constraint-suggestion-index">系统推荐</span>
                    <strong>{suggestion.title}</strong>
                    <p>{suggestion.value}</p>
                  </button>
                );
              })}

              <div className={`constraint-suggestion-card custom ${step.selectedConstraintOptionIds?.includes("custom") ? "selected" : ""}`}>
                <span className="constraint-suggestion-index">自由输入</span>
                <strong>自己补充</strong>
                <input
                  placeholder="例如：这一阶段只服务新手内容创作者，只做网页端单次生成。"
                  value={step.customConstraintInput}
                  onFocus={() =>
                    onUpdate({
                      selectedConstraintOptionIds: (step.selectedConstraintOptionIds ?? []).includes("custom")
                        ? step.selectedConstraintOptionIds
                        : [...(step.selectedConstraintOptionIds ?? []), "custom"]
                    })
                  }
                  onChange={(event) => handleCustomConstraintChange(event.target.value)}
                />
              </div>
            </div>
          </div>

          <label>
            我的限制条件
            <textarea
              placeholder="填写本步骤必须遵守的限制，例如不接模型、只做网页端。"
              rows={4}
              value={step.constraints}
              onChange={(event) => handleConstraintTextareaChange(event.target.value)}
            />
          </label>

          {(step.selectedConstraintOptionIds?.length ?? 0) > 0 && (
            <p className="constraint-tip">
              当前已应用限制范围：
              {step.selectedConstraintOptionIds?.includes("custom") ? "包含自由输入限制" : "系统推荐限制"}。你仍然可以继续修改下方文本内容。
            </p>
          )}

          <div className="form-section-title">
            <h4>后续扩展</h4>
          </div>

          <label>
            扩展方向
            <textarea
              placeholder="填写你未来希望增加的能力，首版不会强制实现。"
              rows={4}
              value={step.extensionSpace}
              onChange={(event) => onUpdate({ extensionSpace: event.target.value })}
            />
          </label>

          <div className="form-section-title">
            <h4>阶段记忆</h4>
          </div>

          <div className="ai-memory-box">
            <div>
              <h4>AI 阶段记忆</h4>
              <p>{step.memory || "生成本步骤后，AI 会在这里补充后续需要记住的信息。"}</p>
            </div>
          </div>

          <div className="button-row">
            <button className="primary-button" disabled={generating || !allQuestionsAnswered} onClick={onGenerate} type="button">
              {generating ? "生成中..." : "生成 / 重新生成本步骤"}
            </button>
            <button className="secondary-button" onClick={onSave} type="button">
              保存本步骤
            </button>
            <button className="secondary-button" onClick={onToggleLock} type="button">
              {step.locked ? "解锁本步骤" : "锁定本步骤"}
            </button>
            <button className="secondary-button" disabled={!allQuestionsAnswered} onClick={onNext} type="button">
              进入下一步
            </button>
          </div>
        </div>

        <div className="result-card">
          <h3>Agent 生成结果</h3>
          {renderGeneratedContent(step.generatedContent)}
        </div>
      </div>
    </section>
  );
}
