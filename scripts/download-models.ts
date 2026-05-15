import { mkdir, readdir, copyFile, access, writeFile } from "node:fs/promises";
import { constants } from "node:fs";
import path from "node:path";

const root = process.cwd();
const modelDir = path.join(root, "public/models/mediapipe");
const wasmDir = path.join(modelDir, "wasm");
const tasksVisionWasmDir = path.join(root, "node_modules/@mediapipe/tasks-vision/wasm");

const downloads = [
  {
    url: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
    file: path.join(modelDir, "face_landmarker.task")
  },
  {
    url: "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite",
    file: path.join(modelDir, "selfie_segmenter.tflite")
  }
];

await mkdir(wasmDir, { recursive: true });
await Promise.all(downloads.map(downloadIfMissing));
await copyWasmAssets();
await writeFile(
  path.join(modelDir, "README.md"),
  "# Local MediaPipe Assets\n\nThis folder is populated by `npm run models:download`.\n\n",
  "utf8"
);

async function downloadIfMissing(asset: { url: string; file: string }) {
  if (await exists(asset.file)) return;

  try {
    const response = await fetch(asset.url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const bytes = new Uint8Array(await response.arrayBuffer());
    await writeFile(asset.file, bytes);
    console.log(`[AuraPalette] Downloaded ${path.basename(asset.file)}`);
  } catch (error) {
    console.warn(`[AuraPalette] Could not download ${asset.url}:`, error);
    if (!(await exists(asset.file))) {
      console.warn(`[AuraPalette] Missing ${asset.file}. MediaPipe will use CDN fallback until this asset is available.`);
    }
  }
}

async function copyWasmAssets() {
  try {
    const files = await readdir(tasksVisionWasmDir);
    await Promise.all(
      files
        .filter((file) => file.endsWith(".wasm") || file.endsWith(".js") || file.endsWith(".data"))
        .map((file) => copyFile(path.join(tasksVisionWasmDir, file), path.join(wasmDir, file)))
    );
  } catch (error) {
    console.warn("[AuraPalette] Could not copy MediaPipe WASM assets. CDN fallback remains available.", error);
  }
}

async function exists(file: string): Promise<boolean> {
  try {
    await access(file, constants.F_OK);
    return true;
  } catch {
    return false;
  }
}
