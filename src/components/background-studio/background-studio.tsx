"use client";

import Link from "next/link";
import {
  type ReadonlyURLSearchParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import { startTransition, type ReactNode, useEffect, useMemo, useState } from "react";

import { LiquidEther } from "@/components/liquid-ether";
import {
  type LiquidEtherStudioSettings,
  inkBackgroundLiquidSettings,
} from "@/lib/background-studio-config";

type NumericKey =
  | "mouseForce"
  | "cursorSize"
  | "viscous"
  | "trailStrength"
  | "trailLength"
  | "ringIntensity"
  | "inkDarkness"
  | "inkOpacity"
  | "autoSpeed"
  | "autoIntensity"
  | "resolution";

const numberControls: Array<{
  key: NumericKey;
  label: string;
  min: number;
  max: number;
  step: number;
}> = [
  { key: "mouseForce", label: "Mouse force（鼠标力度）", min: 0, max: 12, step: 0.1 },
  { key: "cursorSize", label: "Cursor size（光标范围）", min: 20, max: 180, step: 1 },
  { key: "viscous", label: "Viscous（黏滞程度）", min: 1, max: 30, step: 1 },
  { key: "trailStrength", label: "Trail strength（拖尾强度）", min: 0, max: 1.8, step: 0.05 },
  { key: "trailLength", label: "Trail length（拖尾长度）", min: 0.2, max: 2.2, step: 0.05 },
  { key: "ringIntensity", label: "Ring intensity（外圈强度）", min: 0, max: 0.3, step: 0.01 },
  { key: "inkDarkness", label: "Ink darkness（墨色深度）", min: 0.7, max: 1.8, step: 0.05 },
  { key: "inkOpacity", label: "Ink opacity（墨渍浓度）", min: 0.2, max: 1, step: 0.05 },
  { key: "autoSpeed", label: "Auto speed（自动速度）", min: 0.1, max: 2, step: 0.05 },
  { key: "autoIntensity", label: "Auto intensity（自动强度）", min: 0, max: 3, step: 0.05 },
  { key: "resolution", label: "Resolution（渲染精度）", min: 0.25, max: 1, step: 0.05 },
];

const toggleControls: Array<{
  key: keyof Pick<LiquidEtherStudioSettings, "isViscous" | "autoDemo" | "isBounce">;
  label: string;
  description: string;
}> = [
  { key: "isViscous", label: "Viscous drag（黏滞拖拽）", description: "让墨渍跟手更黏、更有拖拽感。" },
  { key: "autoDemo", label: "Auto demo（自动演示）", description: "无人操作时自动移动，方便观察全局流动。" },
  { key: "isBounce", label: "Bounce pulse（脉冲波动）", description: "增加轻微周期波动，测试更活跃的动势。" },
];

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function formatNumber(value: number) {
  return Number(value.toFixed(2)).toString();
}

function normalizeHex(value: string, fallback: string) {
  const stripped = value.trim().replace(/^#/, "").slice(0, 6);
  if (!/^[0-9a-fA-F]{6}$/.test(stripped)) return fallback;
  return `#${stripped.toLowerCase()}`;
}

function parseBoolean(value: string | null, fallback: boolean) {
  if (value === "true") return true;
  if (value === "false") return false;
  return fallback;
}

function parseNumber(
  value: string | null,
  fallback: number,
  min: number,
  max: number,
) {
  if (!value) return fallback;
  const numeric = Number(value);
  if (Number.isNaN(numeric)) return fallback;
  return clamp(numeric, min, max);
}

function parseSettings(searchParams: URLSearchParams | ReadonlyURLSearchParams) {
  const defaults = inkBackgroundLiquidSettings;
  const colorsParam = searchParams.get("colors");
  const nextColors = colorsParam
    ? colorsParam.split(",").slice(0, 3)
    : defaults.colors;

  const colorTuple: [string, string, string] = [
    normalizeHex(nextColors[0] ?? defaults.colors[0], defaults.colors[0]),
    normalizeHex(nextColors[1] ?? defaults.colors[1], defaults.colors[1]),
    normalizeHex(nextColors[2] ?? defaults.colors[2], defaults.colors[2]),
  ];

  return {
    mouseForce: parseNumber(searchParams.get("mouseForce"), defaults.mouseForce, 0, 12),
    cursorSize: parseNumber(searchParams.get("cursorSize"), defaults.cursorSize, 20, 180),
    isViscous: parseBoolean(searchParams.get("isViscous"), defaults.isViscous),
    viscous: parseNumber(searchParams.get("viscous"), defaults.viscous, 1, 30),
    trailStrength: parseNumber(
      searchParams.get("trailStrength"),
      defaults.trailStrength,
      0,
      1.8,
    ),
    trailLength: parseNumber(
      searchParams.get("trailLength"),
      defaults.trailLength,
      0.2,
      2.2,
    ),
    ringIntensity: parseNumber(
      searchParams.get("ringIntensity"),
      defaults.ringIntensity,
      0,
      0.3,
    ),
    inkDarkness: parseNumber(
      searchParams.get("inkDarkness"),
      defaults.inkDarkness,
      0.7,
      1.8,
    ),
    inkOpacity: parseNumber(searchParams.get("inkOpacity"), defaults.inkOpacity, 0.2, 1),
    colors: colorTuple,
    autoDemo: parseBoolean(searchParams.get("autoDemo"), defaults.autoDemo),
    autoSpeed: parseNumber(searchParams.get("autoSpeed"), defaults.autoSpeed, 0.1, 2),
    autoIntensity: parseNumber(
      searchParams.get("autoIntensity"),
      defaults.autoIntensity,
      0,
      3,
    ),
    isBounce: parseBoolean(searchParams.get("isBounce"), defaults.isBounce),
    resolution: parseNumber(searchParams.get("resolution"), defaults.resolution, 0.25, 1),
  } satisfies LiquidEtherStudioSettings;
}

function buildQuery(settings: LiquidEtherStudioSettings) {
  const params = new URLSearchParams();
  params.set("bg", "liquid-ether");
  params.set("mouseForce", formatNumber(settings.mouseForce));
  params.set("cursorSize", formatNumber(settings.cursorSize));
  params.set("isViscous", String(settings.isViscous));
  params.set("viscous", formatNumber(settings.viscous));
  params.set("trailStrength", formatNumber(settings.trailStrength));
  params.set("trailLength", formatNumber(settings.trailLength));
  params.set("ringIntensity", formatNumber(settings.ringIntensity));
  params.set("inkDarkness", formatNumber(settings.inkDarkness));
  params.set("inkOpacity", formatNumber(settings.inkOpacity));
  params.set("colors", settings.colors.map((color) => color.replace("#", "")).join(","));
  params.set("autoDemo", String(settings.autoDemo));
  params.set("autoSpeed", formatNumber(settings.autoSpeed));
  params.set("autoIntensity", formatNumber(settings.autoIntensity));
  params.set("isBounce", String(settings.isBounce));
  params.set("resolution", formatNumber(settings.resolution));
  return params.toString();
}

function createSnippet(settings: LiquidEtherStudioSettings) {
  return `<LiquidEther
  mouseForce={${formatNumber(settings.mouseForce)}}
  cursorSize={${formatNumber(settings.cursorSize)}}
  isViscous={${settings.isViscous}}
  viscous={${formatNumber(settings.viscous)}}
  trailStrength={${formatNumber(settings.trailStrength)}}
  trailLength={${formatNumber(settings.trailLength)}}
  ringIntensity={${formatNumber(settings.ringIntensity)}}
  inkDarkness={${formatNumber(settings.inkDarkness)}}
  inkOpacity={${formatNumber(settings.inkOpacity)}}
  colors={[\"${settings.colors[0]}\", \"${settings.colors[1]}\", \"${settings.colors[2]}\" ]}
  autoDemo={${settings.autoDemo}}
  autoSpeed={${formatNumber(settings.autoSpeed)}}
  autoIntensity={${formatNumber(settings.autoIntensity)}}
  isBounce={${settings.isBounce}}
  resolution={${formatNumber(settings.resolution)}}
/>`;
}

export function BackgroundStudio() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchKey = searchParams.toString();
  const [settings, setSettings] = useState<LiquidEtherStudioSettings>(() =>
    parseSettings(searchParams),
  );
  const [copyLabel, setCopyLabel] = useState("复制调参链接");
  const [copySnippetLabel, setCopySnippetLabel] = useState("复制 LiquidEther 参数");

  const query = useMemo(() => buildQuery(settings), [settings]);
  const snippet = useMemo(() => createSnippet(settings), [settings]);

  useEffect(() => {
    if (searchKey === query) return;
    startTransition(() => {
      router.replace(`${pathname}?${query}`, { scroll: false });
    });
  }, [pathname, query, router, searchKey]);

  useEffect(() => {
    if (copyLabel === "复制调参链接") return;
    const timer = window.setTimeout(() => setCopyLabel("复制调参链接"), 1400);
    return () => window.clearTimeout(timer);
  }, [copyLabel]);

  useEffect(() => {
    if (copySnippetLabel === "复制 LiquidEther 参数") return;
    const timer = window.setTimeout(() => setCopySnippetLabel("复制 LiquidEther 参数"), 1400);
    return () => window.clearTimeout(timer);
  }, [copySnippetLabel]);

  const updateNumber = (key: NumericKey, rawValue: string) => {
    const config = numberControls.find((item) => item.key === key);
    if (!config) return;
    setSettings((current) => ({
      ...current,
      [key]: clamp(Number(rawValue), config.min, config.max),
    }));
  };

  const updateToggle = (
    key: keyof Pick<LiquidEtherStudioSettings, "isViscous" | "autoDemo" | "isBounce">,
  ) => {
    setSettings((current) => ({
      ...current,
      [key]: !current[key],
    }));
  };

  const updateColor = (index: 0 | 1 | 2, value: string) => {
    setSettings((current) => {
      const nextColors = [...current.colors] as [string, string, string];
      nextColors[index] = normalizeHex(value, current.colors[index]);
      return {
        ...current,
        colors: nextColors,
      };
    });
  };

  const resetSettings = () => {
    setSettings(inkBackgroundLiquidSettings);
  };

  const copyLink = async () => {
    const url = `${window.location.origin}${pathname}?${query}`;
    await navigator.clipboard.writeText(url);
    setCopyLabel("已复制");
  };

  const copySnippet = async () => {
    await navigator.clipboard.writeText(snippet);
    setCopySnippetLabel("已复制");
  };

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[color:var(--background)] text-[color:var(--ink-900)]">
      <div className="relative z-10 mx-auto max-w-[1680px] px-5 py-6 sm:px-9 lg:px-14 lg:py-10">
        <header className="border-b border-[color:var(--line-strong)] pb-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/#works"
              className="border-b border-transparent pb-1 text-xs tracking-[0.24em] text-[color:var(--ink-700)] uppercase hover:border-[color:var(--gold)]"
            >
              ← 返回首页
            </Link>
            <p className="text-[0.62rem] tracking-[0.36em] text-[color:var(--gold-deep)] uppercase">
              Studio / Background tuning
            </p>
          </div>
          <div className="mt-14 grid gap-8 lg:grid-cols-[1fr_0.48fr] lg:items-end">
            <div>
              <p className="text-xs tracking-[0.36em] text-[color:var(--gold-deep)] uppercase">
                Internal debug page
              </p>
              <h1 className="mt-5 font-heading text-[clamp(3.2rem,7vw,7.2rem)] leading-[0.98] tracking-[-0.045em] text-[color:var(--ink-950)]">
                墨渍背景工作室
              </h1>
            </div>
            <p className="border-l border-[color:var(--line-strong)] pl-6 text-sm leading-8 text-[color:var(--ink-700)]">
              这个页面只服务当前个人网站的背景调参。左边预览会尽量贴近首页真实底图和雾层，
              右边调整 `LiquidEther` 参数，URL 会实时同步，方便你直接保存或回放某一版效果。
            </p>
          </div>
        </header>

        <section className="grid gap-8 py-10 xl:grid-cols-[minmax(0,1.18fr)_420px] xl:items-start">
          <div className="space-y-6">
            <div className="overflow-hidden rounded-[2rem] border border-[color:var(--line)] bg-[rgba(247,248,244,0.54)] shadow-[var(--shadow-soft)]">
              <div className="flex items-center justify-between border-b border-[color:var(--line)] px-6 py-4">
                <div>
                  <p className="text-[0.6rem] tracking-[0.28em] text-[color:var(--gold-deep)] uppercase">
                    Preview / Homepage composite
                  </p>
                  <h2 className="mt-2 font-heading text-2xl text-[color:var(--ink-950)]">
                    接近真实首页的背景预览
                  </h2>
                </div>
                <p className="max-w-52 text-right text-[0.72rem] leading-6 text-[color:var(--ink-600)]">
                  把鼠标移入画面中央，观察墨渍跟手、扩散和留白关系。
                </p>
              </div>

              <BackgroundPreview settings={settings} />
            </div>

            <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
              <PanelCard title="调参链接" eyebrow="Shareable state">
                <div className="rounded-2xl border border-[color:var(--line)] bg-white/65 px-4 py-4">
                  <p className="break-all text-xs leading-6 text-[color:var(--ink-700)]">
                    {`${pathname}?${query}`}
                  </p>
                </div>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={copyLink}
                    className="border border-[color:var(--ink-800)] bg-[color:var(--ink-900)] px-5 py-3 text-xs tracking-[0.2em] text-white uppercase hover:bg-[color:var(--ink-700)]"
                  >
                    {copyLabel}
                  </button>
                  <button
                    type="button"
                    onClick={resetSettings}
                    className="border-b border-[color:var(--ink-700)] px-4 py-3 text-xs tracking-[0.2em] text-[color:var(--ink-800)] uppercase hover:border-[color:var(--gold)]"
                  >
                    重置为首页当前值
                  </button>
                </div>
              </PanelCard>

              <PanelCard title="落地参数" eyebrow="Paste back">
                <pre className="overflow-x-auto rounded-2xl border border-[color:var(--line)] bg-[rgba(18,29,38,0.94)] px-4 py-4 text-xs leading-6 text-[rgba(244,240,232,0.92)]">
                  <code>{snippet}</code>
                </pre>
                <button
                  type="button"
                  onClick={copySnippet}
                  className="mt-4 border-b border-[color:var(--ink-700)] px-1 py-2 text-xs tracking-[0.2em] text-[color:var(--ink-800)] uppercase hover:border-[color:var(--gold)]"
                >
                  {copySnippetLabel}
                </button>
              </PanelCard>
            </div>
          </div>

          <aside className="xl:sticky xl:top-6">
            <div className="space-y-6 rounded-[2rem] border border-[color:var(--line)] bg-[rgba(248,248,244,0.82)] p-6 shadow-[var(--shadow-soft)] backdrop-blur-xl">
              <div>
                <p className="text-[0.6rem] tracking-[0.28em] text-[color:var(--gold-deep)] uppercase">
                  Liquid Ether controls
                </p>
                <h2 className="mt-3 font-heading text-3xl text-[color:var(--ink-950)]">
                  实时调参数
                </h2>
              </div>

              <div className="space-y-5">
                {numberControls.map((control) => (
                  <div key={control.key} className="space-y-2">
                    <div className="flex items-center justify-between gap-4">
                      <label
                        htmlFor={control.key}
                        className="text-sm tracking-[0.16em] text-[color:var(--ink-800)] uppercase"
                      >
                        {control.label}
                      </label>
                      <span className="font-heading text-xl text-[color:var(--ink-950)]">
                        {formatNumber(settings[control.key])}
                      </span>
                    </div>
                    <input
                      id={control.key}
                      type="range"
                      min={control.min}
                      max={control.max}
                      step={control.step}
                      value={settings[control.key]}
                      disabled={control.key === "viscous" && !settings.isViscous}
                      onChange={(event) => updateNumber(control.key, event.target.value)}
                      className="h-1 w-full accent-[color:var(--gold-deep)] disabled:opacity-40"
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-3 border-t border-[color:var(--line)] pt-5">
                {toggleControls.map((control) => (
                  <label
                    key={control.key}
                    className="flex items-start gap-3 rounded-2xl border border-[color:var(--line)] bg-white/58 px-4 py-4"
                  >
                    <input
                      type="checkbox"
                      checked={settings[control.key]}
                      onChange={() => updateToggle(control.key)}
                      className="mt-1 h-4 w-4 accent-[color:var(--gold-deep)]"
                    />
                    <span>
                      <span className="block text-sm tracking-[0.16em] text-[color:var(--ink-900)] uppercase">
                        {control.label}
                      </span>
                      <span className="mt-1 block text-xs leading-6 text-[color:var(--ink-700)]">
                        {control.description}
                      </span>
                    </span>
                  </label>
                ))}
              </div>

              <div className="space-y-4 border-t border-[color:var(--line)] pt-5">
                <div>
                  <p className="text-sm tracking-[0.16em] text-[color:var(--ink-800)] uppercase">
                    Colors
                  </p>
                  <p className="mt-1 text-xs leading-6 text-[color:var(--ink-700)]">
                    三个颜色会映射到墨渍深浅层次，建议优先保持同一水墨体系里的明暗关系。
                  </p>
                </div>
                {settings.colors.map((color, index) => (
                  <div key={`${index}-${color}`} className="grid grid-cols-[52px_minmax(0,1fr)] gap-3">
                    <input
                      aria-label={`颜色 ${index + 1}`}
                      type="color"
                      value={color}
                      onChange={(event) => updateColor(index as 0 | 1 | 2, event.target.value)}
                      className="h-12 w-12 rounded-full border border-[color:var(--line)] bg-transparent"
                    />
                    <input
                      type="text"
                      value={color}
                      onChange={(event) => updateColor(index as 0 | 1 | 2, event.target.value)}
                      className="rounded-full border border-[color:var(--line)] bg-white/72 px-4 py-3 text-sm text-[color:var(--ink-900)] outline-none focus:border-[color:var(--gold)]"
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-3 rounded-2xl border border-[color:var(--line)] bg-[rgba(255,255,255,0.56)] px-4 py-4">
                <p className="text-sm tracking-[0.16em] text-[color:var(--ink-900)] uppercase">
                  新增可调项
                </p>
                <p className="text-xs leading-6 text-[color:var(--ink-700)]">
                  `Trail strength` 决定拖尾显不明显，`Trail length` 决定尾巴跟当前光标拉开的距离；
                  `Ring intensity` 控制鼠标外围那圈浅色边缘；`Ink darkness` 和 `Ink opacity`
                  则分别控制墨色深度与整体显色。
                </p>
              </div>
            </div>
          </aside>
        </section>
      </div>
    </main>
  );
}

function PanelCard({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-[1.6rem] border border-[color:var(--line)] bg-[rgba(248,248,244,0.82)] p-5 shadow-[var(--shadow-soft)]">
      <p className="text-[0.58rem] tracking-[0.28em] text-[color:var(--gold-deep)] uppercase">
        {eyebrow}
      </p>
      <h3 className="mt-3 font-heading text-2xl text-[color:var(--ink-950)]">{title}</h3>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function BackgroundPreview({ settings }: { settings: LiquidEtherStudioSettings }) {
  return (
    <div className="relative h-[720px] overflow-hidden bg-[color:var(--background)]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_52%_4%,rgba(255,255,255,0.42),transparent_32%),linear-gradient(180deg,rgba(229,235,232,0.78),rgba(237,240,237,0.88))]" />
      <div className="absolute inset-0 bg-[url('/site-assets/ink-landscape.jpg')] bg-cover bg-center opacity-66" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(244,245,241,0.12),rgba(237,240,237,0.22))]" />
      <div className="absolute inset-0 opacity-34 mix-blend-multiply">
        <LiquidEther {...settings} />
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_52%_12%,rgba(255,255,255,0.24),transparent_30%)]" />
      <div className="absolute inset-x-[7%] top-[10%] rounded-[2rem] border border-white/30 bg-[rgba(249,248,244,0.22)] px-5 py-4 backdrop-blur-sm">
        <p className="text-[0.6rem] tracking-[0.28em] text-[color:var(--gold-deep)] uppercase">
          Background test frame
        </p>
        <p className="mt-2 text-sm leading-7 text-[color:var(--ink-700)]">
          这一块复用了个人站首页的底图、白雾和 `LiquidEther` 结构，只是把预览区域收进了当前工作室页面里。
        </p>
      </div>
      <div className="absolute left-[7%] right-[7%] bottom-[9%] grid gap-6 lg:grid-cols-[1fr_320px] lg:items-end">
        <div className="max-w-[720px]">
          <p className="text-xs tracking-[0.42em] text-[color:var(--gold-deep)] uppercase">
            Ink atmosphere / Live tuning
          </p>
          <h3 className="mt-5 font-heading text-[clamp(3rem,6vw,5.8rem)] leading-[0.95] tracking-[-0.05em] text-[color:var(--ink-950)]">
            水墨底色
            <br />
            与鼠标墨渍
          </h3>
          <p className="mt-5 max-w-[36rem] text-sm leading-8 text-[color:var(--ink-700)]">
            观察鼠标经过时，墨色是否太重、太散、太白，或者是否会遮掉后面的山景与版面文字。
          </p>
        </div>
        <div className="rounded-[1.8rem] border border-white/36 bg-[rgba(249,248,244,0.52)] p-5 shadow-[var(--shadow-soft)] backdrop-blur-md">
          <p className="text-[0.58rem] tracking-[0.28em] text-[color:var(--gold-deep)] uppercase">
            Readability checkpoint
          </p>
          <p className="mt-3 font-heading text-2xl text-[color:var(--ink-950)]">
            文字可读性测试
          </p>
          <p className="mt-3 text-sm leading-7 text-[color:var(--ink-700)]">
            如果墨渍拖尾压住这块卡片，说明颜色、透明度或跟手力度已经开始影响正式页面阅读。
          </p>
        </div>
      </div>
    </div>
  );
}
