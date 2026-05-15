import type { AnalysisResult } from "../types";

export function TimingPanel({ timings }: { timings?: AnalysisResult["meta"]["timings"] }) {
  if (!import.meta.env.DEV || !timings || Object.keys(timings).length === 0) return null;

  return (
    <details className="timing-panel glass">
      <summary>Dev timing report</summary>
      <dl>
        {Object.entries(timings).map(([label, duration]) => (
          <div key={label}>
            <dt>{label.replaceAll("_", " ")}</dt>
            <dd>{duration.toFixed(1)} ms</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
