import type * as Ort from "onnxruntime-web";
import { MODEL_META } from "./modelMeta";

const cacheName = "aurapalette-models-v1";
const modelUrl = "/models/undertone_classifier_v1.onnx";

export interface LoadedUndertoneModel {
  ort: typeof Ort;
  session: Ort.InferenceSession;
  inputName: string;
  featureCount: number;
  modelVersion: string;
}

let modelPromise: Promise<LoadedUndertoneModel | null> | null = null;

export async function loadUndertoneModel(): Promise<LoadedUndertoneModel | null> {
  modelPromise ??= createModel();
  return modelPromise;
}

async function createModel(): Promise<LoadedUndertoneModel | null> {
  const bytes = await fetchModelBytes();
  if (!bytes) return null;
  const ort = await import("onnxruntime-web");

  try {
    const session = await ort.InferenceSession.create(bytes, {
      executionProviders: ["webgpu", "webgl", "wasm"],
      graphOptimizationLevel: "all"
    });
    return finalizeModel(ort, session);
  } catch {
    try {
      const session = await ort.InferenceSession.create(bytes, {
        executionProviders: ["wasm"],
        graphOptimizationLevel: "all"
      });
      return finalizeModel(ort, session);
    } catch {
      return null;
    }
  }
}

async function finalizeModel(ort: typeof Ort, session: Ort.InferenceSession): Promise<LoadedUndertoneModel> {
  const inputName = session.inputNames?.[0] ?? "input";
  const featureCount = detectFeatureCount(session, inputName);
  await warmUpModel(ort, session, inputName, featureCount);
  return {
    ort,
    session,
    inputName,
    featureCount,
    modelVersion: MODEL_META.undertone.version
  };
}

function detectFeatureCount(session: Ort.InferenceSession, inputName: string): number {
  const fallback = MODEL_META.pipeline.featureCount;
  const metadata = (session as unknown as { inputMetadata?: Record<string, { dimensions?: readonly unknown[] }> }).inputMetadata;
  const dimensions = metadata?.[inputName]?.dimensions;
  const lastDim = dimensions?.at(-1);
  return typeof lastDim === "number" && Number.isFinite(lastDim) && lastDim > 0 ? lastDim : fallback;
}

async function warmUpModel(ort: typeof Ort, session: Ort.InferenceSession, inputName: string, featureCount: number): Promise<void> {
  try {
    const dummyInput = new Float32Array(featureCount).fill(0.5);
    const tensor = new ort.Tensor("float32", dummyInput, [1, featureCount]);
    await session.run({ [inputName]: tensor });
  } catch (error) {
    if (import.meta.env.DEV) {
      console.warn("[AuraPalette] ONNX warm-up failed, continuing without warm-up:", error);
    }
  }
}

async function fetchModelBytes(): Promise<Uint8Array | null> {
  const request = new Request(modelUrl);
  const cache = "caches" in window ? await caches.open(cacheName) : null;
  const cached = await cache?.match(request);
  if (cached?.ok) return new Uint8Array(await cached.arrayBuffer());

  const response = await fetch(request);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Unable to load ONNX model: ${response.status}`);
  if (cache) await cache.put(request, response.clone());
  return new Uint8Array(await response.arrayBuffer());
}
