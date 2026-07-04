"use client";

import { useEffect, useMemo, useState } from "react";
import MemoryPanel from "@/components/MemoryPanel";
import PRDPreview from "@/components/PRDPreview";
import ProjectSetup from "@/components/ProjectSetup";
import StepEditor from "@/components/StepEditor";
import StepNav from "@/components/StepNav";
import VideoGenerationPanel from "@/components/VideoGenerationPanel";
import { buildConstraintSuggestions, generateNextStepQuestion, generateStepContent } from "@/lib/agent";
import { buildPRDJson, buildPRDMarkdown } from "@/lib/prd";
import { createProject, loadProject, markStepInProgress, saveProject, updateStepInProject } from "@/lib/storage";
import { getStepInputFieldsForStep } from "@/lib/stepInputs";
import { GlobalMemory, Project, ProjectStep, StepId } from "@/lib/types";

const STEP_ORDER: StepId[] = [
  "problem-discovery",
  "problem-definition",
  "solution-design",
  "mvp-design",
  "build-plan",
  "ship-iterate",
  "final-prd"
];

export default function WorkspaceApp() {
  const [project, setProject] = useState<Project | null>(null);
  const [currentStepId, setCurrentStepId] = useState<StepId>("problem-discovery");
  const [draftMemory, setDraftMemory] = useState<GlobalMemory | null>(null);
  const [generatingStepId, setGeneratingStepId] = useState<StepId | null>(null);
  const [generatingQuestionStepId, setGeneratingQuestionStepId] = useState<StepId | null>(null);
  const [memoryCollapsed, setMemoryCollapsed] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const existingProject = loadProject();
    if (!existingProject) {
      return;
    }

    setProject(existingProject);
    setDraftMemory(existingProject.globalMemory);
  }, []);

  const currentStep = useMemo(() => {
    if (!project) {
      return null;
    }

    return project.steps.find((step) => step.id === currentStepId) ?? null;
  }, [currentStepId, project]);

  const constraintSuggestions = useMemo(() => {
    if (!project || !currentStep || currentStep.id === "final-prd") {
      return [];
    }

    return buildConstraintSuggestions(project, currentStep);
  }, [currentStep, project]);

  const persistProject = (nextProject: Project) => {
    setProject(nextProject);
    setDraftMemory(nextProject.globalMemory);
    saveProject(nextProject);
  };

  const handleCreateProject = (input: { name: string; initialIdea: string; projectGoal: string; technicalConstraints: string }) => {
    const nextProject = createProject(input);
    persistProject(nextProject);
    setCurrentStepId("problem-discovery");
    setMessage("项目已创建，可以开始第 1 步。");
  };

  const handleStepFieldUpdate = (updates: Partial<ProjectStep>) => {
    if (!project || !currentStep) {
      return;
    }

    const nextProject = updateStepInProject(project, currentStep.id, (step) => ({
      ...step,
      ...updates,
      updatedAt: new Date().toISOString()
    }));

    persistProject(nextProject);
  };

  const handleGenerateStep = async () => {
    if (!project || !currentStep) {
      return;
    }

    if (currentStep.locked) {
      setMessage("当前步骤已锁定，先解锁后才能重新生成。");
      return;
    }

    setGeneratingStepId(currentStep.id);
    setMessage("");

    try {
      const generatedContent = await generateStepContent(project, currentStep);
      const generatedMemory = generatedContent.suggestedOutput["本步骤记忆"];
      const nextMemory = Array.isArray(generatedMemory) ? generatedMemory.join("\n") : generatedMemory || currentStep.memory;
      const nextProject = updateStepInProject(project, currentStep.id, (step) => ({
        ...step,
        generatedContent,
        memory: nextMemory,
        risks: generatedContent.risks,
        decisions: generatedContent.decisions,
        status: "completed",
        updatedAt: new Date().toISOString()
      }));

      persistProject(nextProject);
      setMessage(`${currentStep.name} 已生成并保存到本地。AI 能力：${generatedContent.aiCapability.description}`);
    } finally {
      setGeneratingStepId(null);
    }
  };

  const handleGenerateNextQuestion = async (targetIndex: number) => {
    if (!project || !currentStep || currentStep.id === "final-prd") {
      return;
    }

    const fields = getStepInputFieldsForStep(currentStep);
    const targetField = fields[targetIndex];
    if (!targetField) {
      return;
    }

    if (currentStep.generatedStepInputFields?.[targetField.id]) {
      handleStepFieldUpdate({
        currentStepInputIndex: targetIndex,
        stepQuestionGenerationError: ""
      });
      return;
    }

    setGeneratingQuestionStepId(currentStep.id);
    setMessage("");

    try {
      const generatedQuestion = await generateNextStepQuestion(project, currentStep, targetIndex);
      const nextProject = updateStepInProject(project, currentStep.id, (step) => ({
        ...step,
        generatedStepInputFields: {
          ...(step.generatedStepInputFields ?? {}),
          [generatedQuestion.field.id]: generatedQuestion.field
        },
        stepInputPriorityNotes: {
          ...(step.stepInputPriorityNotes ?? {}),
          [generatedQuestion.field.id]: generatedQuestion.priorityNote
        },
        stepQuestionGenerationError: "",
        currentStepInputIndex: targetIndex,
        updatedAt: new Date().toISOString()
      }));

      persistProject(nextProject);
      setMessage(generatedQuestion.aiCapability.description);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "生成下一题失败。";
      const nextProject = updateStepInProject(project, currentStep.id, (step) => ({
        ...step,
        stepQuestionGenerationError: errorMessage,
        updatedAt: new Date().toISOString()
      }));

      persistProject(nextProject);
      setMessage(errorMessage);
    } finally {
      setGeneratingQuestionStepId(null);
    }
  };

  const handleSaveStep = () => {
    if (!project || !currentStep) {
      return;
    }

    const nextProject = updateStepInProject(project, currentStep.id, (step) => ({
      ...step,
      status: step.generatedContent ? "completed" : step.status,
      updatedAt: new Date().toISOString()
    }));

    persistProject(nextProject);
    setMessage(`${currentStep.name} 已保存。`);
  };

  const handleToggleLock = () => {
    if (!project || !currentStep) {
      return;
    }

    const nextProject = updateStepInProject(project, currentStep.id, (step) => ({
      ...step,
      locked: !step.locked,
      updatedAt: new Date().toISOString()
    }));

    persistProject(nextProject);
    setMessage(currentStep.locked ? `${currentStep.name} 已解锁。` : `${currentStep.name} 已锁定。`);
  };

  const handleSelectStep = (stepId: StepId) => {
    if (!project) {
      return;
    }

    const nextProject = markStepInProgress(project, stepId);
    persistProject(nextProject);
    setCurrentStepId(stepId);
    setMessage("");
  };

  const handleNextStep = () => {
    const currentIndex = STEP_ORDER.indexOf(currentStepId);
    const nextStepId = STEP_ORDER[currentIndex + 1];
    if (!project || !nextStepId) {
      return;
    }

    handleSelectStep(nextStepId);
  };

  const handleSaveMemory = () => {
    if (!project || !draftMemory) {
      return;
    }

    const nextProject: Project = {
      ...project,
      globalMemory: draftMemory,
      updatedAt: new Date().toISOString()
    };

    persistProject(nextProject);
    setMessage("全局记忆已保存。");
  };

  const handleGeneratePRD = () => {
    if (!project) {
      return;
    }

    const markdown = buildPRDMarkdown(project);
    const json = buildPRDJson(project);
    const nextProject: Project = {
      ...project,
      finalPRD: {
        markdown,
        json,
        userEditedMarkdown: project.finalPRD.userEditedMarkdown || markdown,
        updatedAt: new Date().toISOString()
      },
      updatedAt: new Date().toISOString()
    };

    persistProject(nextProject);
    setMessage("最终 PRD 已生成。");
  };

  const handlePRDMarkdownChange = (value: string) => {
    if (!project) {
      return;
    }

    const nextProject: Project = {
      ...project,
      finalPRD: {
        ...project.finalPRD,
        userEditedMarkdown: value,
        updatedAt: new Date().toISOString()
      },
      updatedAt: new Date().toISOString()
    };

    persistProject(nextProject);
  };

  if (!project || !draftMemory) {
    return <ProjectSetup onCreate={handleCreateProject} />;
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <div className="eyebrow">Product Flow Agent</div>
          <h1>{project.name}</h1>
          <p>{project.initialIdea}</p>
        </div>
        <div className="status-box">
          <span>当前步骤：{currentStep?.name || "未选择"}</span>
          <span>最近更新：{new Date(project.updatedAt).toLocaleString("zh-CN")}</span>
        </div>
      </header>

      {message && <div className="message-banner">{message}</div>}

      <VideoGenerationPanel project={project} />

      <section className={`workspace ${memoryCollapsed ? "memory-hidden" : ""}`}>
        <StepNav steps={project.steps} currentStepId={currentStepId} onSelect={handleSelectStep} />

        {currentStepId === "final-prd" ? (
          <PRDPreview
            markdown={project.finalPRD.userEditedMarkdown || project.finalPRD.markdown}
            json={project.finalPRD.json || buildPRDJson(project)}
            onMarkdownChange={handlePRDMarkdownChange}
            onGenerate={handleGeneratePRD}
          />
        ) : currentStep ? (
          <StepEditor
            step={currentStep}
            constraintSuggestions={constraintSuggestions}
            generating={generatingStepId === currentStep.id}
            onUpdate={handleStepFieldUpdate}
            onGenerate={handleGenerateStep}
            onGenerateNextQuestion={handleGenerateNextQuestion}
            onSave={handleSaveStep}
            onToggleLock={handleToggleLock}
            onNext={handleNextStep}
            questionGenerating={generatingQuestionStepId === currentStep.id}
          />
        ) : null}

        <MemoryPanel
          value={draftMemory}
          onChange={setDraftMemory}
          onSave={handleSaveMemory}
          collapsed={memoryCollapsed}
          onToggleCollapsed={() => setMemoryCollapsed((prev) => !prev)}
        />
      </section>

      {memoryCollapsed && (
        <button
          className="memory-open-tab"
          type="button"
          onClick={() => setMemoryCollapsed(false)}
          aria-label="展开全局记忆"
          title="展开全局记忆"
        >
          ← 全局记忆
        </button>
      )}
    </main>
  );
}
