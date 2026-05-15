import { useRef, useState } from "react";
import type { AnalysisResult } from "../types";
import { AnalysisStage, type WorkerOutput } from "../workers/analysisProtocol";

export function useAnalysisWorker() {
  const workerRef = useRef<Worker | null>(null);
  const [stage, setStage] = useState<AnalysisStage | null>(null);
  const [error, setError] = useState<string | null>(null);

  const getWorker = () => {
    workerRef.current ??= new Worker(new URL("../workers/analysisWorker.ts", import.meta.url), { type: "module" });
    return workerRef.current;
  };

  const analyze = (bitmap: ImageBitmap, width: number, height: number): Promise<AnalysisResult> => {
    setError(null);
    setStage(AnalysisStage.IMAGE_PREP);

    return new Promise((resolve, reject) => {
      const worker = getWorker();
      const cleanup = () => {
        worker.removeEventListener("message", onMessage);
        worker.removeEventListener("error", onError);
      };
      const onError = () => {
        cleanup();
        setError("Worker analysis failed.");
        reject(new Error("Worker analysis failed."));
      };
      const onMessage = (event: MessageEvent<WorkerOutput>) => {
        if (event.data.type === "PROGRESS") {
          setStage(event.data.stage);
          return;
        }
        cleanup();
        if (event.data.type === "RESULT") {
          setStage(AnalysisStage.DONE);
          resolve(event.data.result);
          return;
        }
        setError(event.data.message);
        reject(new Error(event.data.message));
      };

      worker.addEventListener("message", onMessage);
      worker.addEventListener("error", onError);
      worker.postMessage({ type: "ANALYZE", bitmap, width, height }, [bitmap]);
    });
  };

  return { analyze, stage, error };
}
