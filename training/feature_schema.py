FEATURE_SCHEMA_V1_12 = [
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
    "shadow_ratio",
]

FEATURE_SCHEMA_V2_16 = [
    *FEATURE_SCHEMA_V1_12,
    "inter_zone_delta_L",
    "inter_zone_delta_b",
    "chroma_normalized",
    "zone_count",
]

LABELS = ["warm", "cool", "neutral", "olive", "unknown"]
