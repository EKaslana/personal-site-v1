import type { CSSProperties } from "react";

interface ReferenceScrollDemoProps {
  progress: number;
  title: string;
  summary: string;
}

function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

function easeOutCubic(value: number) {
  return 1 - (1 - value) ** 3;
}

export function ReferenceScrollDemo({ progress, title, summary }: ReferenceScrollDemoProps) {
  const safeProgress = clamp(progress);
  const unfold = easeOutCubic(safeProgress);
  const closedOpacity = clamp(1 - safeProgress / 0.12);
  const openedOpacity = clamp((safeProgress - 0.04) / 0.14);
  const bodyOpacity = clamp((safeProgress - 0.38) / 0.2);
  const textOpacity = clamp((safeProgress - 0.52) / 0.2);

  const topRoll = 50 - unfold * 35.5;
  const bottomRoll = 50 + unfold * 35.5;
  const paperTop = 50 - unfold * 30.5;
  const paperBottom = 50 - unfold * 30.5;
  const readingLineTop = 16 + safeProgress * 62;

  const paperStyle = {
    top: `${paperTop}%`,
    bottom: `${paperBottom}%`,
    opacity: openedOpacity,
  } as CSSProperties;

  const sideRailStyle = {
    top: `${paperTop + 1.5}%`,
    bottom: `${paperBottom + 1.5}%`,
    opacity: openedOpacity,
  } as CSSProperties;

  const topRollStyle = {
    top: `${topRoll}%`,
    opacity: 1 - closedOpacity * 0.82,
  } as CSSProperties;

  const bottomRollStyle = {
    top: `${bottomRoll}%`,
    opacity: 1 - closedOpacity * 0.82,
  } as CSSProperties;

  const closedRollStyle = {
    opacity: closedOpacity,
    transform: `translateY(${safeProgress * -4}px) scale(${1 - safeProgress * 0.08})`,
  } as CSSProperties;

  return (
    <div
      className="relative h-[22rem] overflow-hidden border-y border-[color:var(--line-strong)] bg-[rgba(221,226,222,0.54)] sm:h-[27rem]"
      role="img"
      aria-label={`参考卷轴展开演示：初始闭合，展开后正文显现，当前进度 ${Math.round(safeProgress * 100)}%`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_44%,rgba(255,255,255,0.96),rgba(228,232,228,0.42)_56%,rgba(45,62,71,0.14))]" />

      <div className="absolute inset-x-5 inset-y-5 flex items-center justify-center sm:inset-x-8 sm:inset-y-6">
        <figure className="relative h-full aspect-[0.76] max-w-[18rem] sm:max-w-[21rem] md:max-w-[24rem]">
          <div className="absolute inset-[7%_6%] rounded-[2rem] bg-[radial-gradient(circle_at_50%_40%,rgba(255,255,255,0.92),transparent_58%)] blur-2xl" />

          <div className="absolute inset-[11%_14%_12%_14%]">
            <div className="absolute inset-x-[7%] top-1/2 z-30 h-[9%] -translate-y-1/2" style={closedRollStyle}>
              <RollerShell compact />
            </div>

            <div className="absolute inset-x-[12%] z-10 rounded-[1.35rem] border border-[rgba(149,125,76,0.22)] bg-[#f4efe2] shadow-[0_16px_32px_rgba(35,44,48,0.16)]" style={paperStyle}>
              <div className="absolute inset-0 rounded-[1.35rem] bg-[linear-gradient(180deg,rgba(255,255,255,0.68),rgba(241,233,213,0.7)_38%,rgba(230,216,185,0.88)_100%),repeating-linear-gradient(90deg,rgba(126,102,63,0.03)_0_1px,transparent_1px_8px)]" />
              <div
                className="absolute inset-0 rounded-[1.35rem] bg-cover bg-center mix-blend-multiply transition-opacity duration-150"
                style={{
                  backgroundImage: "url('/site-assets/reference-scroll-body.png')",
                  opacity: 0.22 + bodyOpacity * 0.48,
                }}
              />
              <div className="absolute left-[7%] top-[10%] h-[16%] w-[30%] bg-[radial-gradient(circle_at_68%_40%,rgba(78,87,86,0.2),transparent_54%)] blur-md" style={{ opacity: bodyOpacity }} />
              <div className="absolute right-[7%] bottom-[9%] h-[20%] w-[34%] bg-[radial-gradient(circle_at_35%_50%,rgba(84,83,76,0.18),transparent_58%)] blur-md" style={{ opacity: bodyOpacity }} />

              <div
                className="absolute left-[8%] right-[8%] h-px bg-[linear-gradient(90deg,transparent,rgba(180,154,99,0.88),transparent)] transition-[top] duration-100"
                style={{ top: `${readingLineTop}%`, opacity: bodyOpacity * 0.9 }}
              />
              <div
                className="absolute right-[10%] h-2.5 w-2.5 -translate-y-1/2 rounded-full border border-[#e8d9ad] bg-[#b49a63] shadow-[0_0_18px_rgba(180,154,99,0.46)] transition-[top] duration-100"
                style={{ top: `${readingLineTop}%`, opacity: bodyOpacity * 0.92 }}
              />

              <div
                className="absolute inset-x-[10%] top-[14%] bottom-[14%] flex flex-col justify-between transition-all duration-200"
                style={{
                  opacity: textOpacity,
                  transform: `translateY(${(1 - textOpacity) * 12}px)`,
                }}
              >
                <div>
                  <p className="text-[0.54rem] tracking-[0.34em] text-[color:var(--gold-deep)] uppercase">Reference body appears</p>
                  <h4 className="mt-3 font-heading text-[1.1rem] leading-6 text-[color:var(--ink-950)] sm:text-[1.4rem] sm:leading-8">
                    {title}
                  </h4>
                  <p className="mt-4 max-w-[18rem] text-[0.78rem] leading-6 text-[color:var(--ink-800)]/84 sm:text-[0.9rem] sm:leading-7">
                    {summary}
                  </p>
                </div>

                <div className="flex items-center justify-between text-[0.52rem] tracking-[0.26em] text-[color:var(--ink-600)] uppercase">
                  <span>Paper content</span>
                  <span>Ink detail / reveal</span>
                </div>
              </div>
            </div>

            <div className="absolute left-[12.4%] z-20 w-[3.4%] rounded-full bg-[linear-gradient(180deg,rgba(91,78,52,0.72),rgba(197,181,141,0.88)_18%,rgba(120,98,66,0.82)_82%,rgba(85,68,43,0.82))] shadow-[0_8px_18px_rgba(34,26,17,0.18)]" style={sideRailStyle} />
            <div className="absolute right-[12.4%] z-20 w-[3.4%] rounded-full bg-[linear-gradient(180deg,rgba(91,78,52,0.72),rgba(197,181,141,0.88)_18%,rgba(120,98,66,0.82)_82%,rgba(85,68,43,0.82))] shadow-[0_8px_18px_rgba(34,26,17,0.18)]" style={sideRailStyle} />

            <div className="absolute inset-x-[7%] z-30 h-[9%] -translate-y-1/2" style={topRollStyle}>
              <RollerShell />
            </div>
            <div className="absolute inset-x-[7%] z-30 h-[9%] -translate-y-1/2" style={bottomRollStyle}>
              <RollerShell />
            </div>
          </div>
        </figure>
      </div>

      <div className="pointer-events-none absolute bottom-5 left-5 max-w-[13rem] sm:bottom-6 sm:left-7">
        <p className="text-[0.58rem] tracking-[0.28em] text-[color:var(--gold-deep)] uppercase">Closed first, then body reveals</p>
        <p className="mt-2 font-heading text-lg leading-6 text-[color:var(--ink-950)] sm:text-2xl">
          先闭合成卷，
          <br />
          再把正文慢慢展开
        </p>
      </div>

      <p className="absolute right-5 bottom-4 text-[0.58rem] tracking-[0.28em] text-[color:var(--ink-700)] uppercase">
        Single scroll / Body reveal
      </p>
    </div>
  );
}

function RollerShell({ compact = false }: { compact?: boolean }) {
  return (
    <div className="absolute inset-0">
      <div className={`absolute inset-y-[18%] left-0 ${compact ? "w-[7%]" : "w-[8%]"} rounded-full bg-[linear-gradient(180deg,#2d3135,#7a7f80)] shadow-[0_8px_14px_rgba(21,24,27,0.22)]`} />
      <div className={`absolute inset-y-[18%] right-0 ${compact ? "w-[7%]" : "w-[8%]"} rounded-full bg-[linear-gradient(180deg,#2d3135,#7a7f80)] shadow-[0_8px_14px_rgba(21,24,27,0.22)]`} />
      <div className="absolute left-[4%] right-[4%] top-0 bottom-0 rounded-[999px] bg-[linear-gradient(180deg,#ece5d8_2%,#c6baaa_26%,#f0e8dc_52%,#c0b19d_78%,#e4dccd_100%)] shadow-[0_14px_20px_rgba(31,31,24,0.22)]" />
      <div className="absolute left-[7%] right-[7%] top-[18%] bottom-[18%] rounded-[999px] bg-[repeating-linear-gradient(135deg,rgba(255,255,255,0.34)_0_6px,rgba(143,125,97,0.2)_6px_12px)] mix-blend-overlay opacity-75" />
    </div>
  );
}
