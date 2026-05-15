export const MODEL_META = {
  undertone: {
    name: "undertone_classifier",
    version: "baseline_v0.1",
    inputShape: [1, 12],
    outputLabels: ["warm", "cool", "neutral", "olive", "unknown"],
    trainingNote: "Existing baseline model or heuristic path. Replace only after validation.",
    calibrated: false
  },
  pipeline: {
    version: "baseline_v0.1",
    featureSchemaVersion: "feature_schema_v1_12",
    featureCount: 12,
    mediapipeVersion: "@mediapipe/tasks-vision"
  },
  safety: {
    intendedUse: "Style palette suggestions based on an uploaded or captured photo.",
    notIntendedUse: [
      "Exact skin tone detection",
      "Foundation shade matching",
      "Race or ethnicity inference",
      "Gender or age detection",
      "Medical or dermatology analysis",
      "Identity recognition"
    ]
  }
} as const;
