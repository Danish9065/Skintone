import { afterEach, describe, expect, it, vi } from "vitest";

const sampleFeatures = [50, 4, 12, 4, 2, 3, 0.35, 0.5, 13, 2.4, 0.04, 0.05];

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
  vi.restoreAllMocks();
});

describe("classifyUndertone production model behavior", () => {
  it("blocks production-style analysis when the ONNX model is missing", async () => {
    vi.stubEnv("VITE_REQUIRE_MODEL", "true");
    vi.doMock("../ml/modelLoader", () => ({ loadUndertoneModel: vi.fn(async () => null) }));
    const { classifyUndertone, ModelUnavailableError } = await import("../ml/classifyUndertone");

    await expect(classifyUndertone(sampleFeatures)).rejects.toBeInstanceOf(ModelUnavailableError);
  });

  it("returns ONNX probabilities from a valid five-output model", async () => {
    vi.stubEnv("VITE_REQUIRE_MODEL", "true");
    vi.doMock("../ml/modelLoader", () => ({ loadUndertoneModel: vi.fn(async () => fakeModel([0.82, 0.05, 0.06, 0.02, 0.05])) }));
    const { classifyUndertone } = await import("../ml/classifyUndertone");

    const result = await classifyUndertone(sampleFeatures, { coverageRatio: 0.4, zoneCount: 3 });

    expect(result.source).toBe("onnx");
    expect(result.label).toBe("warm");
    expect(result.probabilities.warm).toBeCloseTo(0.82);
  });

  it("blocks invalid model output shape when a production model is required", async () => {
    vi.stubEnv("VITE_REQUIRE_MODEL", "true");
    vi.doMock("../ml/modelLoader", () => ({ loadUndertoneModel: vi.fn(async () => fakeModel([0.7, 0.2, 0.1])) }));
    const { classifyUndertone, ModelUnavailableError } = await import("../ml/classifyUndertone");

    await expect(classifyUndertone(sampleFeatures)).rejects.toBeInstanceOf(ModelUnavailableError);
  });

  it("maps low-confidence model output to unknown", async () => {
    vi.stubEnv("VITE_REQUIRE_MODEL", "true");
    vi.doMock("../ml/modelLoader", () => ({ loadUndertoneModel: vi.fn(async () => fakeModel([0.31, 0.28, 0.24, 0.09, 0.08])) }));
    const { classifyUndertone } = await import("../ml/classifyUndertone");

    const result = await classifyUndertone(sampleFeatures, { coverageRatio: 0.05, zoneCount: 0 });

    expect(result.source).toBe("onnx");
    expect(result.label).toBe("unknown");
    expect(result.confidence).toBeCloseTo(0.31);
  });
});

function fakeModel(probabilities: number[]) {
  return {
    ort: {
      Tensor: class Tensor {
        constructor(
          readonly type: string,
          readonly data: Float32Array,
          readonly dims: number[]
        ) {}
      }
    },
    session: {
      outputNames: ["probabilities"],
      run: vi.fn(async () => ({ probabilities: { data: Float32Array.from(probabilities) } }))
    },
    inputName: "input",
    featureCount: 12,
    modelVersion: "test-model"
  };
}
