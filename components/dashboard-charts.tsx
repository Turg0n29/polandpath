"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { PieLabelRenderProps } from "recharts";

const ink = "#1d1d1f";
const muted = "#6e6e73";
const accent = "#0066cc";
const grid = "#e8e8ed";

type TipRow = { name?: string; value?: string | number; color?: string; payload?: unknown };

function asTips(payload: unknown): TipRow[] {
  return Array.isArray(payload) ? (payload as TipRow[]) : [];
}

export type DashboardChartsProps = {
  paths: { name: string; newcomers: number }[];
  passports: { name: string; newcomers: number; shareLabel: string | null; color: string }[];
  daily: { label: string; tick: string; signups: number; completed: number }[];
  phases: { name: string; rate: number | null; rateLabel: string; settled: number; total: number }[];
  labels: {
    newcomers: string;
    signups: string;
    completed: string;
    completion: string;
    noRate: string;
    settledOf: string;
    pathInsight: string;
    passportInsight: string;
    dailyInsight: string;
    phaseInsight: string;
    pathTitle: string;
    passportTitle: string;
    dailyTitle: string;
    phaseTitle: string;
    noNewcomers: string;
  };
};

export function DashboardCharts({ paths, passports, daily, phases, labels }: DashboardChartsProps) {
  const passportTotal = passports.reduce((sum, item) => sum + item.newcomers, 0);
  return (
    <div className="mt-10 space-y-10">
      <ChartBlock title={labels.pathTitle} insight={labels.pathInsight}>
        <ChartFrame height={Math.max(220, paths.length * 48)}>
          <BarChart data={paths} layout="vertical" margin={{ top: 8, right: 36, left: 0, bottom: 8 }}>
            <CartesianGrid stroke={grid} horizontal={false} />
            <XAxis type="number" allowDecimals={false} tick={{ fill: muted, fontSize: 12 }} />
            <YAxis type="category" dataKey="name" width={100} tick={AxisName} interval={0} />
            <Tooltip content={(props) => (props.active ? <CountTip label={props.label} rows={asTips(props.payload)} /> : null)} />
            <Legend />
            <Bar dataKey="newcomers" name={labels.newcomers} fill={accent} radius={[0, 6, 6, 0]} minPointSize={2}>
              <LabelList dataKey="newcomers" position="right" offset={8} fill={ink} fontSize={12} />
            </Bar>
          </BarChart>
        </ChartFrame>
      </ChartBlock>

      <ChartBlock title={labels.passportTitle} insight={labels.passportInsight}>
        {passportTotal === 0 ? (
          <p className="text-sm text-[#6e6e73]">{labels.noNewcomers}</p>
        ) : (
          <ChartFrame height={280}>
            <PieChart>
              <Pie
                data={passports.filter((item) => item.newcomers > 0)}
                dataKey="newcomers"
                nameKey="name"
                innerRadius={48}
                outerRadius={80}
                stroke="#ffffff"
                labelLine={false}
                label={SliceShare}
              >
                {passports
                  .filter((item) => item.newcomers > 0)
                  .map((item) => (
                    <Cell key={item.name} fill={item.color} />
                  ))}
              </Pie>
              <Tooltip content={(props) => (props.active ? <CountTip rows={asTips(props.payload)} /> : null)} />
            </PieChart>
          </ChartFrame>
        )}
        <ul className="mt-3 space-y-2 text-sm text-[#6e6e73]">
          {passports.map((item) => (
            <li key={item.name} className="flex items-center justify-between gap-3">
              <span className="flex min-w-0 items-center gap-2">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: item.color }} />
                <span className="truncate">{item.name}</span>
              </span>
              <span className="shrink-0 text-[#1d1d1f]">
                {item.newcomers}
                {item.shareLabel ? ` · ${item.shareLabel}` : ""}
              </span>
            </li>
          ))}
        </ul>
      </ChartBlock>

      <ChartBlock title={labels.dailyTitle} insight={labels.dailyInsight}>
        <ChartFrame height={260}>
          <LineChart data={daily} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke={grid} />
            <XAxis dataKey="tick" tick={{ fill: muted, fontSize: 12 }} minTickGap={24} />
            <YAxis allowDecimals={false} width={32} tick={{ fill: muted, fontSize: 12 }} />
            <Tooltip
              content={(props) =>
                props.active ? (
                  <CountTip
                    label={String((props.payload?.[0]?.payload as { label?: string } | undefined)?.label ?? props.label ?? "")}
                    rows={asTips(props.payload)}
                  />
                ) : null
              }
            />
            <Legend />
            <Line type="linear" dataKey="signups" name={labels.signups} stroke={accent} strokeWidth={2} dot={false} />
            <Line type="linear" dataKey="completed" name={labels.completed} stroke={ink} strokeWidth={2} dot={false} />
          </LineChart>
        </ChartFrame>
      </ChartBlock>

      <ChartBlock title={labels.phaseTitle} insight={labels.phaseInsight}>
        <ChartFrame height={Math.max(240, phases.length * 56)}>
          <BarChart data={phases} layout="vertical" margin={{ top: 8, right: 48, left: 0, bottom: 8 }}>
            <CartesianGrid stroke={grid} horizontal={false} />
            <XAxis type="number" domain={[0, 100]} allowDecimals={false} tick={{ fill: muted, fontSize: 12 }} unit="%" />
            <YAxis type="category" dataKey="name" width={100} tick={AxisName} interval={0} />
            <Tooltip
              content={(props) =>
                props.active ? <PhaseTip rows={asTips(props.payload)} noRate={labels.noRate} settledOf={labels.settledOf} /> : null
              }
            />
            <Legend />
            <Bar dataKey="rate" name={labels.completion} fill={accent} radius={[0, 6, 6, 0]} minPointSize={2}>
              <LabelList dataKey="rateLabel" position="right" offset={8} fill={ink} fontSize={12} />
            </Bar>
          </BarChart>
        </ChartFrame>
      </ChartBlock>
    </div>
  );
}

function AxisName(props: { x?: string | number; y?: string | number; payload?: { value?: string } }) {
  const x = Number(props.x ?? 0);
  const y = Number(props.y ?? 0);
  const words = String(props.payload?.value ?? "").split(" ");
  const lines = words.length > 2 ? [words.slice(0, 2).join(" "), words.slice(2).join(" ")] : [String(props.payload?.value ?? "")];
  return (
    <text x={x} y={y} textAnchor="end" fill={ink} fontSize={11}>
      {lines.map((line, index) => (
        <tspan key={`${line}-${index}`} x={x} dy={index === 0 ? (lines.length === 1 ? 4 : -6) : 14}>
          {line}
        </tspan>
      ))}
    </text>
  );
}

function SliceShare(props: PieLabelRenderProps) {
  const percent = props.percent ?? 0;
  const payload = props.payload as { shareLabel?: string | null; color?: string } | undefined;
  const inner = Number(props.innerRadius);
  const outer = Number(props.outerRadius);
  const cx = Number(props.cx);
  const cy = Number(props.cy);
  if (percent < 0.12 || !payload?.shareLabel || !Number.isFinite(inner) || !Number.isFinite(outer) || !Number.isFinite(cx) || !Number.isFinite(cy)) {
    return null;
  }
  const radius = inner + (outer - inner) / 2;
  const angle = (-(props.midAngle ?? 0) * Math.PI) / 180;
  return (
    <text
      x={cx + radius * Math.cos(angle)}
      y={cy + radius * Math.sin(angle)}
      textAnchor="middle"
      dominantBaseline="central"
      fill={payload.color === "#aeaeb2" ? ink : "#ffffff"}
      fontSize={12}
    >
      {payload.shareLabel}
    </text>
  );
}

function ChartBlock({ title, insight, children }: { title: string; insight: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      <div className="mt-4">{children}</div>
      <p className="mt-3 text-sm leading-6 text-[#6e6e73]">{insight}</p>
    </section>
  );
}

function ChartFrame({ height, children }: { height: number; children: React.ReactElement }) {
  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 320, height }}>
        {children}
      </ResponsiveContainer>
    </div>
  );
}

function CountTip({ label, rows }: { label?: string | number; rows: TipRow[] | undefined }) {
  if (!rows?.length) return null;
  return (
    <div className="rounded-2xl border border-black/10 bg-white px-3 py-2 text-sm">
      {label ? <p className="font-medium">{label}</p> : null}
      {rows.map((row) => (
        <p key={String(row.name)} className="text-[#6e6e73]">
          {row.name}: {row.value}
        </p>
      ))}
    </div>
  );
}

function PhaseTip({ rows, noRate, settledOf }: { rows: TipRow[] | undefined; noRate: string; settledOf: string }) {
  const row = rows?.[0]?.payload as { name?: string; rate?: number | null; settled?: number; total?: number } | undefined;
  if (!row) return null;
  const rate = row.total ? (row.rate == null ? noRate : `${row.rate}%`) : noRate;
  return (
    <div className="rounded-2xl border border-black/10 bg-white px-3 py-2 text-sm">
      <p className="font-medium">{row.name}</p>
      <p className="text-[#6e6e73]">{rate}</p>
      <p className="text-[#6e6e73]">{settledOf.replace("{settled}", String(row.settled ?? "")).replace("{total}", String(row.total ?? ""))}</p>
    </div>
  );
}
