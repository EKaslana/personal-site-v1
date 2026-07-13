const rows = [
  ["卷轴方向", "竖向卷轴，重心在上下轴头与中间纸面", "横向卷曲，重心在纸张弯曲与展开动画"],
  ["主体来源", "参考图先抠出主体，再叠回展开原型里校准比例", "直接使用站内作品封面，重心在交互与实时渲染"],
  ["内容承载", "更适合定义卷轴语言，信息层可以后续再加", "已能承载真实作品封面，并继续叠加说明文字"],
  ["动态能力", "展开路径更接近参考语义，但动画仍偏 CSS 原型", "可继续扩展卷曲半径、惯性与光影变化"],
  ["落地意义", "帮助决定站点应该向哪种卷轴主体与展开方式靠近", "帮助判断现有实现哪些部分值得保留或重做"],
];

export function ScrollComparison() {
  return (
    <section className="border-t border-[color:var(--line-strong)] py-14 lg:py-20" aria-labelledby="comparison-title">
      <div className="grid gap-8 lg:grid-cols-[0.38fr_1fr]">
        <div>
          <p className="text-[0.62rem] tracking-[0.36em] text-[color:var(--gold-deep)] uppercase">Decision notes</p>
          <h2 id="comparison-title" className="mt-4 font-heading text-4xl text-[color:var(--ink-950)]">怎么判断</h2>
          <p className="mt-5 max-w-sm text-sm leading-7 text-[color:var(--ink-700)]">
            先看左侧抠图后的主体到底定义了哪些不可丢的卷轴特征，再看右侧原型哪些动态表现真的服务这个方向，而不是只看它是不是更炫。
          </p>
        </div>
        <div className="border-t border-[color:var(--line-strong)]">
          {rows.map(([label, layered, webgl]) => (
            <div key={label} className="grid gap-3 border-b border-[color:var(--line)] py-5 sm:grid-cols-[7rem_1fr_1fr] sm:gap-6">
              <p className="font-heading text-lg text-[color:var(--ink-950)]">{label}</p>
              <p className="text-sm leading-7 text-[color:var(--ink-700)]"><span className="mr-2 text-[color:var(--gold-deep)]">A</span>{layered}</p>
              <p className="text-sm leading-7 text-[color:var(--ink-700)]"><span className="mr-2 text-[color:var(--gold-deep)]">B</span>{webgl}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
