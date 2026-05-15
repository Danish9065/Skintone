export type ToneCategory =
  | "very-light"
  | "light"
  | "medium"
  | "tan"
  | "deep"
  | "very-deep"
  | "unknown";

export type Undertone = "warm" | "cool" | "neutral" | "olive" | "unknown";
export type SeasonalPalette = "spring" | "summer" | "autumn" | "winter" | "neutral-mixed" | "unknown";
export type ConfidenceLabel = "low" | "medium" | "high";
export type Severity = "info" | "warning" | "error";

export interface QualityWarning {
  code:
    | "LOW_LIGHT"
    | "OVEREXPOSED"
    | "HEAVY_SHADOW"
    | "BLURRY_IMAGE"
    | "BLUR_SUSPECTED"
    | "STRONG_COLOR_CAST"
    | "COLOR_CAST"
    | "LOW_RESOLUTION"
    | "FILTER_SUSPECTED"
    | "NO_SKIN_DETECTED"
    | "NO_FACE_DETECTED"
    | "FACE_LANDMARK_UNAVAILABLE"
    | "LOW_COVERAGE";
  message: string;
  severity: Severity;
}

export interface ImageQualityResult {
  brightnessScore: number;
  contrastScore: number;
  blurScore: number;
  lightingScore: number;
  shadowScore: number;
  colorCastScore: number;
  overallScore: number;
  warnings: QualityWarning[];
}

export interface UndertoneResult {
  undertone: Undertone;
  confidence: number;
  probabilities?: Record<Undertone, number>;
  source?: "onnx" | "heuristic";
  evidence: {
    sampledColorHex: string;
    colorTemperatureHint?: "warm-biased" | "cool-biased" | "balanced" | "unclear";
    notes: string[];
  };
}

export interface AnalysisResult {
  analysisId: string;
  imageId: string;
  mode: "local-basic";
  createdAt: string;
  medianLab?: [number, number, number];
  usedMLModel?: boolean;
  toneCategory: ToneCategory;
  undertoneResult: UndertoneResult;
  dominantSkinColorHex: string | null;
  confidence: {
    score: number;
    label: ConfidenceLabel;
    explanation: string;
  };
  seasonalPalette: SeasonalPalette;
  quality: ImageQualityResult;
  detection: {
    skinDetected: boolean;
    sampleCoverage: number;
    manuallySelectedRegionUsed: boolean;
  };
  disclaimers: string[];
  warnings: QualityWarning[];
  meta: {
    pipelineVersion: string;
    modelVersion: string;
    modelSource: "onnx" | "heuristic" | "fallback";
    featureSchemaVersion: string;
    featureCount: number;
    analysisTimestamp: number;
    timings?: Record<string, number>;
  };
}

export interface ColorToken {
  name: string;
  hex: string;
  role: "primary" | "neutral" | "accent" | "makeup" | "lipstick" | "jewelry" | "avoid" | "hair";
  usageNote?: string;
}

export interface Palette {
  id: string;
  name: string;
  seasonalPalette: SeasonalPalette;
  description: string;
  colors: ColorToken[];
  cssVariables: Record<string, string>;
}

export interface Recommendation {
  palette: Palette;
  clothing: string[];
  neutrals: string[];
  accents: string[];
  makeup: string[];
  lipstick: string[];
  foundation: string;
  jewelry: string[];
  hair: string[];
  carefulColors: string[];
  occasions: Array<{ name: string; colors: string[]; note: string }>;
  explanation: string;
}

export interface SavedPalette {
  id: string;
  createdAt: string;
  favorite: boolean;
  analysis: AnalysisResult;
  recommendation: Recommendation;
}

export interface AppError {
  code: string;
  userMessage: string;
  recoveryAction: string;
}
