import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Funnel,
  FunnelChart,
  Legend,
  LabelList,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatTile } from "@/components/StatTile";
import { fetchAnalytics } from "@/api/client";
import { CHART_TEXT, DOMAIN_COLOR, IMPACT_COLOR, STAGE_COLOR } from "@/lib/palette";
import { DOMAINS, IMPACT_SCORES, READING_STAGES, type AnalyticsData } from "@/types";

const axisTick = { fill: CHART_TEXT.muted, fontSize: 12 };

// Recharts doesn't reliably resolve a shared categorical y-axis across multiple
// <Scatter> series (each series' points end up placed by index-within-series
// rather than by the actual impactScore value). Assign an explicit numeric y
// per category instead, and label the axis ticks manually.
const IMPACT_Y: Record<(typeof IMPACT_SCORES)[number], number> = {
  Unknown: 0,
  "Low Impact": 1,
  "Medium Impact": 2,
  "High Impact": 3,
};
const IMPACT_Y_TICKS = IMPACT_SCORES.map((impact) => IMPACT_Y[impact]);

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAnalytics().then(setData).catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="text-sm text-destructive">{error}</p>;
  if (!data) return <p className="text-sm text-muted-foreground">Loading analytics...</p>;

  const { funnel, scatter, stackedByDomain, summary } = data;
  const hasPapers = summary.totalPapers > 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile label="Total Papers" value={String(summary.totalPapers)} />
        <StatTile
          label="Completion Rate"
          value={`${summary.completionRate}%`}
          hint={`${summary.fullyReadCount} of ${summary.totalPapers} fully read`}
        />
        <StatTile
          label="Reading Stages In Progress"
          value={String(READING_STAGES.filter((s) => summary.papersByStage[s] > 0).length)}
          hint="stages with at least one paper"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Reading Funnel</CardTitle>
        </CardHeader>
        <CardContent>
          {hasPapers ? (
            <ResponsiveContainer width="100%" height={340}>
              <FunnelChart>
                <Tooltip
                  contentStyle={{ background: CHART_TEXT.surface, border: `1px solid ${CHART_TEXT.grid}`, fontSize: 13 }}
                  formatter={(value) => [`${value} paper${value === 1 ? "" : "s"}`, "Count"]}
                />
                <Funnel dataKey="count" data={funnel} nameKey="stage" isAnimationActive={false}>
                  <LabelList
                    position="right"
                    dataKey="stage"
                    fill={CHART_TEXT.primary}
                    stroke="none"
                    fontSize={13}
                  />
                  <LabelList
                    position="center"
                    dataKey="count"
                    fill="#ffffff"
                    stroke="none"
                    fontSize={13}
                    fontWeight={600}
                  />
                  {funnel.map((entry) => (
                    <Cell key={entry.stage} fill={STAGE_COLOR[entry.stage]} />
                  ))}
                </Funnel>
              </FunnelChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState />
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Citations vs. Impact Score</CardTitle>
          </CardHeader>
          <CardContent>
            {hasPapers ? (
              <ResponsiveContainer width="100%" height={340}>
                <ScatterChart margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
                  <CartesianGrid stroke={CHART_TEXT.grid} strokeDasharray="3 3" />
                  <XAxis
                    type="number"
                    dataKey="citationCount"
                    name="Citation Count"
                    tick={axisTick}
                    stroke={CHART_TEXT.axis}
                    label={{ value: "Citation Count", position: "insideBottom", offset: -4, fill: CHART_TEXT.secondary, fontSize: 12 }}
                  />
                  <YAxis
                    type="number"
                    dataKey="y"
                    name="Impact Score"
                    domain={[-0.5, 3.5]}
                    ticks={IMPACT_Y_TICKS}
                    tickFormatter={(v) => IMPACT_SCORES.find((impact) => IMPACT_Y[impact] === v) ?? ""}
                    tick={axisTick}
                    stroke={CHART_TEXT.axis}
                    width={90}
                  />
                  <Tooltip
                    cursor={{ stroke: CHART_TEXT.axis, strokeDasharray: "3 3" }}
                    contentStyle={{ background: CHART_TEXT.surface, border: `1px solid ${CHART_TEXT.grid}`, fontSize: 13 }}
                    labelFormatter={() => ""}
                    formatter={(value, name) =>
                      name === "Impact Score"
                        ? [IMPACT_SCORES.find((impact) => IMPACT_Y[impact] === value) ?? value, name]
                        : [value, name]
                    }
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  {IMPACT_SCORES.map((impact) => (
                    <Scatter
                      key={impact}
                      name={impact}
                      data={scatter
                        .filter((p) => p.impactScore === impact)
                        .map((p) => ({ ...p, y: IMPACT_Y[impact] }))}
                      fill={IMPACT_COLOR[impact]}
                    />
                  ))}
                </ScatterChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Papers by Domain &amp; Reading Stage</CardTitle>
          </CardHeader>
          <CardContent>
            {hasPapers ? (
              <ResponsiveContainer width="100%" height={340}>
                <BarChart data={stackedByDomain} margin={{ top: 8, right: 16, bottom: 24, left: 0 }}>
                  <CartesianGrid stroke={CHART_TEXT.grid} strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="domain"
                    tick={axisTick}
                    stroke={CHART_TEXT.axis}
                    angle={-20}
                    textAnchor="end"
                    height={56}
                  />
                  <YAxis tick={axisTick} stroke={CHART_TEXT.axis} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ background: CHART_TEXT.surface, border: `1px solid ${CHART_TEXT.grid}`, fontSize: 13 }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  {READING_STAGES.map((stage) => (
                    <Bar key={stage} dataKey={stage} stackId="stage" fill={STAGE_COLOR[stage]} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState />
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Papers by Reading Stage</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {READING_STAGES.map((stage) => (
              <div key={stage} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2">
                  <span className="size-2.5 rounded-full" style={{ backgroundColor: STAGE_COLOR[stage] }} />
                  {stage}
                </span>
                <span className="tabular-nums font-medium">{summary.papersByStage[stage]}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Average Citations per Domain</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {DOMAINS.map((domain) => {
              const entry = summary.avgCitationsPerDomain.find((d) => d.domain === domain);
              return (
                <div key={domain} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <span className="size-2.5 rounded-full" style={{ backgroundColor: DOMAIN_COLOR[domain] }} />
                    {domain}
                  </span>
                  <span className="tabular-nums font-medium">{entry?.avgCitations ?? 0}</span>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
      Add some papers to see analytics.
    </div>
  );
}
