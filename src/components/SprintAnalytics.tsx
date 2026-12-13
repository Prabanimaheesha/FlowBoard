import { useState } from 'react';
import {
  Activity,
  AlertOctagon,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Layers,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { SprintMetadata, ThemeMode } from '../types/flowboard';
import { SprintMetrics } from '../utils/metrics';

interface SprintAnalyticsProps {
  metrics: SprintMetrics;
  sprint: SprintMetadata;
  theme: ThemeMode;
}

const STATUS_BAR_COLORS = ['#64748B', '#3B82F6', '#F59E0B', '#10B981'];

export function SprintAnalytics({ metrics, sprint, theme }: SprintAnalyticsProps) {
  const [collapsed, setCollapsed] = useState(false);

  const isDark = theme === 'dark';
  const gridColor = isDark ? '#262A36' : '#E2E8F0';
  const axisColor = isDark ? '#94A3B8' : '#64748B';
  const tooltipStyle = {
    backgroundColor: isDark ? '#181B23' : '#FFFFFF',
    borderColor: isDark ? '#262A36' : '#E2E8F0',
    borderRadius: '0.5rem',
    fontSize: '12px',
    color: isDark ? '#F1F5F9' : '#0F172A',
  };

  const hasCriticalBugs = metrics.criticalOpenBugsCount > 0;

  return (
    <section
      aria-label="Sprint Analytics"
      className="rounded-xl border border-slate-200 bg-white shadow-xs dark:border-[#262A36] dark:bg-[#181B23]"
    >
      {/* Panel Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <Activity className="h-4 w-4 text-indigo-500" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Sprint Velocity &amp; QA Telemetry
          </h2>
          <span className="hidden rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] text-slate-500 dark:border-[#262A36] dark:bg-[#0F1117] dark:text-slate-400 sm:inline-block">
            {sprint.startDate} → {sprint.endDate}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-[#222633] dark:hover:text-slate-200"
        >
          <span>{collapsed ? 'Show Analytics' : 'Collapse'}</span>
          {collapsed ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
        </button>
      </div>

      {!collapsed && (
        <div className="border-t border-slate-200 p-4 dark:border-[#262A36]">
          {/* KPI Summary Row */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {/* Sprint Completion % */}
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 dark:border-[#262A36] dark:bg-[#0F1117]/70">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Sprint Completion
                </span>
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              </div>
              <div className="mt-1.5 flex items-baseline gap-2">
                <span className="font-mono text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {metrics.completionPercentage}%
                </span>
                <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  {metrics.completedPoints}/{metrics.totalPoints} pts
                </span>
              </div>
              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#262A36]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-500 ease-out"
                  style={{ width: `${metrics.completionPercentage}%` }}
                />
              </div>
            </div>

            {/* Active Bugs Counter */}
            <div
              className={`rounded-lg border p-3.5 transition ${
                hasCriticalBugs
                  ? 'border-red-500/40 bg-red-500/8 dark:border-red-500/40 dark:bg-red-500/10'
                  : 'border-slate-200 bg-slate-50/70 dark:border-[#262A36] dark:bg-[#0F1117]/70'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`text-xs font-medium ${
                    hasCriticalBugs
                      ? 'text-red-600 dark:text-red-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  Active Open Bugs
                </span>
                <AlertOctagon
                  className={`h-4 w-4 ${
                    hasCriticalBugs ? 'text-red-500' : 'text-slate-400 dark:text-slate-500'
                  }`}
                />
              </div>
              <div className="mt-1.5 flex items-baseline gap-2">
                <span
                  className={`font-mono text-2xl font-bold ${
                    hasCriticalBugs
                      ? 'text-red-600 dark:text-red-400'
                      : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {metrics.activeBugsCount}
                </span>
                {hasCriticalBugs ? (
                  <span className="rounded-full border border-red-500/35 bg-red-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-red-600 dark:text-red-300">
                    {metrics.criticalOpenBugsCount} Critical
                  </span>
                ) : (
                  <span className="text-xs text-emerald-600 dark:text-emerald-400">
                    0 Critical blockers
                  </span>
                )}
              </div>
              <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                Bugs not yet verified in Done
              </p>
            </div>

            {/* QA Review Queue */}
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 dark:border-[#262A36] dark:bg-[#0F1117]/70">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  QA Review Queue
                </span>
                <ClipboardCheck className="h-4 w-4 text-amber-500" />
              </div>
              <div className="mt-1.5 flex items-baseline gap-2">
                <span className="font-mono text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {metrics.qaReviewCount}
                </span>
                <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  {metrics.qaReviewPoints} pts pending
                </span>
              </div>
              <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                Issues awaiting QA sign-off
              </p>
            </div>

            {/* Sprint Scope */}
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 dark:border-[#262A36] dark:bg-[#0F1117]/70">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Sprint Scope
                </span>
                <Layers className="h-4 w-4 text-indigo-500" />
              </div>
              <div className="mt-1.5 flex items-baseline gap-2">
                <span className="font-mono text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {metrics.totalTasks}
                </span>
                <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  issues · {metrics.totalPoints} pts
                </span>
              </div>
              <p className="mt-2 truncate text-[11px] text-slate-500 dark:text-slate-400" title={sprint.goal}>
                {sprint.goal}
              </p>
            </div>
          </div>

          {/* Recharts Visualizations */}
          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* Workload by Status */}
            <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3.5 dark:border-[#262A36] dark:bg-[#0F1117]/50">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Workload by Status (Story Points)
                </h3>
                <span className="font-mono text-[11px] text-slate-400">Live</span>
              </div>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <BarChart
                    data={metrics.statusBreakdown}
                    margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: axisColor, fontSize: 11 }}
                      axisLine={{ stroke: gridColor }}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: axisColor, fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={tooltipStyle}
                      cursor={{ fill: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(15,23,42,0.04)' }}
                      formatter={(value, _name, item) => [
                        `${value} pts (${item?.payload?.count ?? 0} issues)`,
                        'Workload',
                      ]}
                    />
                    <Bar dataKey="points" radius={[5, 5, 0, 0]} maxBarSize={44}>
                      {metrics.statusBreakdown.map((entry, idx) => (
                        <Cell
                          key={entry.status}
                          fill={STATUS_BAR_COLORS[idx % STATUS_BAR_COLORS.length]}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Issues by Priority & Type */}
            <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3.5 dark:border-[#262A36] dark:bg-[#0F1117]/50">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Issues by Priority &amp; Type
                </h3>
                <span className="font-mono text-[11px] text-slate-400">Stacked</span>
              </div>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <BarChart
                    data={metrics.priorityTypeBreakdown}
                    margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis
                      dataKey="priority"
                      tick={{ fill: axisColor, fontSize: 11 }}
                      axisLine={{ stroke: gridColor }}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: axisColor, fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={tooltipStyle}
                      cursor={{ fill: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(15,23,42,0.04)' }}
                    />
                    <Legend
                      wrapperStyle={{ fontSize: '11px', paddingTop: '4px' }}
                      iconType="circle"
                      iconSize={8}
                    />
                    <Bar dataKey="Feature" stackId="a" fill="#3B82F6" radius={[0, 0, 0, 0]} maxBarSize={40} />
                    <Bar dataKey="Bug" stackId="a" fill="#EF4444" radius={[0, 0, 0, 0]} maxBarSize={40} />
                    <Bar dataKey="QA Test" stackId="a" fill="#10B981" radius={[4, 4, 0, 0]} maxBarSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
