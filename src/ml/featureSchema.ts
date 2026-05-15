export const FEATURE_SCHEMA_V1_12 = [
  "mean_L",
  "mean_a",
  "mean_b",
  "std_L",
  "std_a",
  "std_b",
  "coverage_ratio",
  "brightness_score",
  "color_cast_score",
  "warm_cool_ratio",
  "highlight_ratio",
  "shadow_ratio"
] as const;

export const FEATURE_SCHEMA_V2_16 = [
  ...FEATURE_SCHEMA_V1_12,
  "inter_zone_delta_L",
  "inter_zone_delta_b",
  "chroma_normalized",
  "zone_count"
] as const;

export type FeatureSchemaVersion = "feature_schema_v1_12" | "feature_schema_v2_16";
export type ZoneName = "left_cheek" | "right_cheek" | "forehead";

export type ZoneSample = {
  zone: ZoneName;
  medianLab: [number, number, number];
  pixelCount: number;
  coverageRatio: number;
};

export function getFeatureSchemaVersion(featureCount: number): FeatureSchemaVersion {
  return featureCount === FEATURE_SCHEMA_V2_16.length ? "feature_schema_v2_16" : "feature_schema_v1_12";
}
