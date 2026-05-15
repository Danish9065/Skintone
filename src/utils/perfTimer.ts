export class PerfTimer {
  private marks: Record<string, number> = {};
  private measures: Record<string, number> = {};

  mark(name: string) {
    if (!import.meta.env.DEV) return;
    this.marks[name] = performance.now();
    try {
      performance.mark(`aura:${name}`);
    } catch {
      // ignore unsupported performance mark errors
    }
  }

  measure(label: string, from: string, to: string): number {
    if (!import.meta.env.DEV) return 0;

    const start = this.marks[from];
    const end = this.marks[to];

    if (typeof start !== "number" || typeof end !== "number") {
      return 0;
    }

    const duration = end - start;
    this.measures[label] = duration;

    try {
      performance.measure(`aura:${label}`, `aura:${from}`, `aura:${to}`);
    } catch {
      // ignore unsupported performance measure errors
    }

    return duration;
  }

  getReport(): Record<string, number> {
    return { ...this.measures };
  }
}
