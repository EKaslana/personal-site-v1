import { DemoInput, ProductContext } from "../types";

export const productContext: ProductContext = {
  "productName": "Product Flow Agent Demo Builder",
  "goal": "帮助独立开发者和产品设计师把一个模糊的 AI 产品想法快速压成可演示的 Demo 方案。",
  "targetUsers": [
    "独立开发者",
    "需要做作品集项目的产品设计师"
  ],
  "problemDefinition": "用户有一个模糊的产品方向，但不知道怎样快速缩小范围、做出可讲述的 AI Demo，并整理后续实施路径。",
  "mvpFeatures": [
    "输入产品想法、目标人群和限制条件",
    "使用 mock AI 生成第一版 Demo 方案",
    "结果可编辑",
    "保存历史记录并可重新载入"
  ],
  "userFlow": [
    "输入产品想法",
    "选择 Demo 边界",
    "生成 AI 输出结构",
    "编辑结果并保存历史",
    "继续进入完整工作台"
  ],
  "inputs": [
    "产品方向",
    "目标用户",
    "技术或资源限制"
  ],
  "outputs": [
    "Demo 方案摘要",
    "流程步骤与页面重点",
    "风险提示",
    "下一步执行清单"
  ],
  "constraints": [
    "先做单页前端 Demo",
    "不接入真实数据库",
    "没有 API Key 时使用 mock AI"
  ],
  "nonMvpFeatures": [
    "复杂权限系统",
    "付费能力",
    "多项目协作后台",
    "完整知识库"
  ],
  "extensionPoints": [
    "接入真实 AI 生成更细的方案结构",
    "导出 PDF",
    "增加模板市场"
  ]
};

export const exampleInput: DemoInput = {
  idea: productContext.goal,
  audience: productContext.targetUsers.join("、"),
  constraints: productContext.constraints.join("；"),
  boundaryOptionId: "mvp-loop",
  customBoundary: ""
};
