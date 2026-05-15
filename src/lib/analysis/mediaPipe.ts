import { fetchCachedBytes } from "./cache";
import { fetchModelAsset } from "../../utils/modelCache";

export interface SegmentationMask {
  width: number;
  height: number;
  data: Float32Array | null;
}

export interface SamplingZone {
  id: "left-cheek" | "right-cheek" | "forehead" | "fallback";
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ZoneDetectionResult {
  zones: SamplingZone[];
  detectorConfidence: number;
  usedFallback: boolean;
  fallbackReason?: "no-face" | "landmark-unavailable" | "no-zones";
}

type VisionModule = typeof import("@mediapipe/tasks-vision");

const cacheName = "aurapalette-models-v1";
const wasmBase = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm";
const faceModelUrl = "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";
const segmenterModelUrl = "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite";
const localWasmBase = "/models/mediapipe/wasm";
const localFaceModelUrl = "/models/mediapipe/face_landmarker.task";
const localSegmenterModelUrl = "/models/mediapipe/selfie_segmenter.tflite";

let visionPromise: Promise<VisionModule> | null = null;
let wasmPromise: Promise<Awaited<ReturnType<VisionModule["FilesetResolver"]["forVisionTasks"]>>> | null = null;
let faceLandmarkerPromise: Promise<import("@mediapipe/tasks-vision").FaceLandmarker> | null = null;
let segmenterPromise: Promise<import("@mediapipe/tasks-vision").ImageSegmenter> | null = null;

async function loadVision(): Promise<VisionModule> {
  visionPromise ??= import("@mediapipe/tasks-vision");
  return visionPromise;
}

async function loadWasm() {
  const vision = await loadVision();
  wasmPromise ??= resolveVisionTasks(vision);
  return wasmPromise;
}

async function resolveVisionTasks(vision: VisionModule) {
  try {
    return await vision.FilesetResolver.forVisionTasks(new URL(localWasmBase, window.location.origin).toString());
  } catch (error) {
    if (import.meta.env.DEV) console.warn("[AuraPalette] Local MediaPipe wasm unavailable, using CDN fallback.", error);
    return vision.FilesetResolver.forVisionTasks(wasmBase);
  }
}

async function getFaceLandmarker() {
  const [vision, wasm, modelAssetBuffer] = await Promise.all([loadVision(), loadWasm(), loadModelBytes(localFaceModelUrl, faceModelUrl)]);
  faceLandmarkerPromise ??= vision.FaceLandmarker.createFromOptions(wasm, {
    baseOptions: { modelAssetBuffer, delegate: "CPU" },
    runningMode: "IMAGE",
    numFaces: 1,
    minFaceDetectionConfidence: 0.35,
    minFacePresenceConfidence: 0.35,
    minTrackingConfidence: 0.35
  });
  return faceLandmarkerPromise;
}

async function getSegmenter() {
  const [vision, wasm, modelAssetBuffer] = await Promise.all([loadVision(), loadWasm(), loadModelBytes(localSegmenterModelUrl, segmenterModelUrl)]);
  segmenterPromise ??= vision.ImageSegmenter.createFromOptions(wasm, {
    baseOptions: { modelAssetBuffer, delegate: "CPU" },
    runningMode: "IMAGE",
    outputConfidenceMasks: true,
    outputCategoryMask: false
  });
  return segmenterPromise;
}

async function loadModelBytes(localUrl: string, fallbackUrl: string): Promise<Uint8Array> {
  try {
    return await fetchModelAsset(new URL(localUrl, window.location.origin).toString(), cacheName);
  } catch (error) {
    if (import.meta.env.DEV) console.warn("[AuraPalette] Local MediaPipe model unavailable, using CDN fallback.", error);
    return fetchCachedBytes(fallbackUrl, cacheName);
  }
}

export async function runSelfieSegmentation(source: HTMLCanvasElement): Promise<SegmentationMask> {
  try {
    const segmenter = await getSegmenter();
    const result = segmenter.segment(source);
    const mask = result.confidenceMasks?.at(-1);
    if (!mask) return { width: source.width, height: source.height, data: null };
    const data = new Float32Array(mask.getAsFloat32Array());
    const segmentationMask = { width: mask.width, height: mask.height, data };
    result.close();
    return segmentationMask;
  } catch {
    return { width: source.width, height: source.height, data: null };
  }
}

export async function detectSamplingZones(source: HTMLCanvasElement, _mask: SegmentationMask): Promise<ZoneDetectionResult> {
  try {
    const faceLandmarker = await getFaceLandmarker();
    const result = faceLandmarker.detect(source);
    const landmarks = result.faceLandmarks[0];
    if (!landmarks?.length) return fallbackZones(source.width, source.height, "no-face");

    const zones = [
      landmarksToZone("left-cheek", [50, 101, 36, 205], landmarks, source.width, source.height),
      landmarksToZone("right-cheek", [280, 330, 266, 425], landmarks, source.width, source.height),
      landmarksToZone("forehead", [10, 67, 297], landmarks, source.width, source.height)
    ].filter((zone): zone is SamplingZone => Boolean(zone));

    return zones.length ? { zones, detectorConfidence: 0.85, usedFallback: false } : fallbackZones(source.width, source.height, "no-zones");
  } catch (error) {
    if (import.meta.env.DEV) {
      console.warn("[AuraPalette] Face landmarking unavailable, using fallback sampling.", error);
    }
    return fallbackZones(source.width, source.height, "landmark-unavailable");
  }
}

function fallbackZones(width: number, height: number, fallbackReason: ZoneDetectionResult["fallbackReason"]): ZoneDetectionResult {
  return {
    zones: [{ id: "fallback", x: 0, y: 0, width, height }],
    detectorConfidence: 0,
    usedFallback: true,
    fallbackReason
  };
}

function landmarksToZone(
  id: SamplingZone["id"],
  indexes: number[],
  landmarks: Array<{ x: number; y: number }>,
  imageWidth: number,
  imageHeight: number
): SamplingZone | null {
  const points = indexes.map((index) => landmarks[index]).filter(Boolean);
  if (!points.length) return null;
  const xs = points.map((point) => point.x * imageWidth);
  const ys = points.map((point) => point.y * imageHeight);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const paddingX = Math.max(8, (maxX - minX) * 0.35);
  const paddingY = Math.max(8, (maxY - minY) * 0.45);
  const x = clamp(Math.floor(minX - paddingX), 0, imageWidth - 1);
  const y = clamp(Math.floor(minY - paddingY), 0, imageHeight - 1);
  const right = clamp(Math.ceil(maxX + paddingX), x + 1, imageWidth);
  const bottom = clamp(Math.ceil(maxY + paddingY), y + 1, imageHeight);
  return { id, x, y, width: right - x, height: bottom - y };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
