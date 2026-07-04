"use client";

interface PRDPreviewProps {
  markdown: string;
  json: string;
  onMarkdownChange: (value: string) => void;
  onGenerate: () => void;
}

const downloadFile = (content: string, filename: string, type: string) => {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};

export default function PRDPreview({ markdown, json, onMarkdownChange, onGenerate }: PRDPreviewProps) {
  const handleCopy = async () => {
    await navigator.clipboard.writeText(markdown);
  };

  return (
    <section className="panel editor-panel">
      <div className="panel-header">
        <div>
          <h2>最终 PRD</h2>
          <p>整合前六步内容后生成 Markdown，并保留你的手动编辑版本。</p>
        </div>
      </div>

      <div className="prd-actions">
        <button className="primary-button" type="button" onClick={onGenerate}>
          一键生成完整 PRD
        </button>
        <button className="secondary-button" type="button" onClick={handleCopy}>
          复制 Markdown
        </button>
        <button
          className="secondary-button"
          type="button"
          onClick={() => downloadFile(json, "product-flow-agent-prd.json", "application/json")}
        >
          导出 JSON
        </button>
        <button
          className="secondary-button"
          type="button"
          onClick={() => downloadFile(markdown, "product-flow-agent-prd.md", "text/markdown")}
        >
          导出 Markdown 文件
        </button>
        <button className="secondary-button" type="button" onClick={onGenerate}>
          重新生成 PRD
        </button>
      </div>

      <label className="prd-editor">
        Markdown 编辑区
        <textarea
          placeholder="生成后会在这里显示完整 PRD Markdown。你也可以手动修改，刷新后仍会保留。"
          rows={28}
          value={markdown}
          onChange={(event) => onMarkdownChange(event.target.value)}
        />
      </label>
    </section>
  );
}
