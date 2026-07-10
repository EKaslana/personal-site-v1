import type { TemplateKind } from "./types.js";

export type EntryTemplate = {
  kind: TemplateKind;
  label: string;
  titlePrefix: string;
  placeholder: string;
  suggestedTags: string[];
  scaffold: string;
};

export const entryTemplates: EntryTemplate[] = [
  {
    kind: "meeting",
    label: "开会",
    titlePrefix: "会议记录",
    placeholder: "今天和谁开了什么会？结论、阻塞点、下一步分别是什么？",
    suggestedTags: ["会议", "沟通", "推进"],
    scaffold: "会议主题：\n参与人：\n结论：\n待跟进："
  },
  {
    kind: "coding",
    label: "写代码",
    titlePrefix: "开发记录",
    placeholder: "今天改了什么、卡在哪里、下一步准备怎么做？",
    suggestedTags: ["开发", "代码", "排查"],
    scaffold: "改动内容：\n遇到的问题：\n下一步："
  },
  {
    kind: "interview",
    label: "面试",
    titlePrefix: "面试记录",
    placeholder: "面试问了什么、你答得如何、后续需要补什么？",
    suggestedTags: ["面试", "复盘", "表达"],
    scaffold: "公司 / 岗位：\n重点问题：\n表现复盘：\n后续补强："
  },
  {
    kind: "freeform",
    label: "自由记录",
    titlePrefix: "随手记录",
    placeholder: "今天最想先记下来的那句话是什么？",
    suggestedTags: ["随记"],
    scaffold: "我现在想先记住的是："
  }
];

export function getTemplateByKind(kind: TemplateKind): EntryTemplate {
  return entryTemplates.find((template) => template.kind === kind) ?? entryTemplates[3];
}
