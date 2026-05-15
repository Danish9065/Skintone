import type { AnalysisResult } from "../types";

export enum AnalysisStage {
  IMAGE_PREP = "image_prep",
  PIXEL_SAMPLING = "pixel_sampling",
  FEATURE_EXTRACTION = "feature_extraction",
  INFERENCE = "inference",
  DONE = "done"
}

export type WorkerInput = {
  type: "ANALYZE";
  bitmap: ImageBitmap;
  width: number;
  height: number;
  config?: {
    featureSchemaVersion?: string;
  };
};

export type WorkerOutput =
  | { type: "PROGRESS"; stage: AnalysisStage; progress: number }
  | { type: "RESULT"; result: AnalysisResult }
  | { type: "ERROR"; code: string; message: string };
