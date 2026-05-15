# Data Schema — AuraPalette

This document defines practical TypeScript-style interfaces and JSON examples for implementation.

## 1. Shared Types

```ts
export type ToneCategory =
  | "very-light"
  | "light"
  | "medium"
  | "tan"
  | "deep"
  | "very-deep"
  | "unknown";

export type Undertone =
  | "warm"
  | "cool"
  | "neutral"
  | "olive"
  | "unknown";

export type SeasonalPalette =
  | "spring"
  | "summer"
  | "autumn"
  | "winter"
  | "neutral-mixed"
  | "unknown";

export type ConfidenceLabel = "low" | "medium" | "high";

export type AnalysisMode =
  | "local-basic"
  | "local-assisted"
  | "server-ai";

export type Severity = "info" | "warning" | "error";
```

## 2. User Image Metadata

```ts
export interface UserImageMetadata {
  id: string;
  originalFileName: string;
  mimeType: "image/jpeg" | "image/png" | "image/webp";
  sizeBytes: number;
  width: number;
  height: number;
  source: "upload" | "camera";
  createdAt: string;
  localPreviewUrl?: string;
  wasStored: boolean;
  storageConsentGiven: boolean;
}
```

Example:
```json
{
  "id": "img_01HYX9V7Y5Z0",
  "originalFileName": "portrait.jpg",
  "mimeType": "image/jpeg",
  "sizeBytes": 2439120,
  "width": 1280,
  "height": 1600,
  "source": "upload",
  "createdAt": "2026-05-12T10:30:00.000Z",
  "localPreviewUrl": "blob:local-preview-url",
  "wasStored": false,
  "storageConsentGiven": false
}
```

## 3. Image Quality Result

```ts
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

export interface QualityWarning {
  code:
    | "LOW_LIGHT"
    | "OVEREXPOSED"
    | "HEAVY_SHADOW"
    | "BLURRY_IMAGE"
    | "STRONG_COLOR_CAST"
    | "LOW_RESOLUTION"
    | "FILTER_SUSPECTED"
    | "MULTIPLE_PEOPLE_POSSIBLE";
  message: string;
  severity: Severity;
}
```

Example:
```json
{
  "brightnessScore": 0.72,
  "contrastScore": 0.66,
  "blurScore": 0.81,
  "lightingScore": 0.68,
  "shadowScore": 0.58,
  "colorCastScore": 0.61,
  "overallScore": 0.68,
  "warnings": [
    {
      "code": "STRONG_COLOR_CAST",
      "message": "The image appears slightly warm. Results may vary in neutral lighting.",
      "severity": "warning"
    }
  ]
}
```

## 4. Undertone Result

```ts
export interface UndertoneResult {
  undertone: Undertone;
  confidence: number;
  evidence: {
    sampledColorHex: string;
    colorTemperatureHint?: "warm-biased" | "cool-biased" | "balanced" | "unclear";
    notes: string[];
  };
}
```

Example:
```json
{
  "undertone": "warm",
  "confidence": 0.71,
  "evidence": {
    "sampledColorHex": "#B98268",
    "colorTemperatureHint": "warm-biased",
    "notes": [
      "Visible skin samples lean slightly golden/peach.",
      "Lighting may be warm, so recommendations are style estimates."
    ]
  }
}
```

## 5. Skin Tone Analysis Result

```ts
export interface SkinToneAnalysisResult {
  analysisId: string;
  imageId: string;
  mode: AnalysisMode;
  createdAt: string;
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
    faceDetected?: boolean;
    multiplePeoplePossible?: boolean;
    sampleCoverage: number;
    manuallySelectedRegionUsed: boolean;
  };
  disclaimers: string[];
  warnings: QualityWarning[];
}
```

Example:
```json
{
  "analysisId": "analysis_01HYXA2V9N0",
  "imageId": "img_01HYX9V7Y5Z0",
  "mode": "local-basic",
  "createdAt": "2026-05-12T10:31:00.000Z",
  "toneCategory": "medium",
  "undertoneResult": {
    "undertone": "warm",
    "confidence": 0.71,
    "evidence": {
      "sampledColorHex": "#B98268",
      "colorTemperatureHint": "warm-biased",
      "notes": ["Visible samples lean golden/peach."]
    }
  },
  "dominantSkinColorHex": "#B98268",
  "confidence": {
    "score": 0.74,
    "label": "medium",
    "explanation": "The photo has usable visible skin areas, but lighting may be slightly warm."
  },
  "seasonalPalette": "autumn",
  "quality": {
    "brightnessScore": 0.72,
    "contrastScore": 0.66,
    "blurScore": 0.81,
    "lightingScore": 0.68,
    "shadowScore": 0.58,
    "colorCastScore": 0.61,
    "overallScore": 0.68,
    "warnings": []
  },
  "detection": {
    "skinDetected": true,
    "faceDetected": true,
    "multiplePeoplePossible": false,
    "sampleCoverage": 0.62,
    "manuallySelectedRegionUsed": false
  },
  "disclaimers": [
    "This is a style recommendation, not a medical or biometric analysis.",
    "Results may vary with lighting, camera quality, filters, and image conditions."
  ],
  "warnings": []
}
```

## 6. Color Object

```ts
export interface ColorToken {
  name: string;
  hex: string;
  role:
    | "primary"
    | "neutral"
    | "accent"
    | "makeup"
    | "lipstick"
    | "jewelry"
    | "avoid"
    | "hair";
  contrastTextHex?: string;
  usageNote?: string;
}
```

Example:
```json
{
  "name": "Soft Terracotta",
  "hex": "#C56F4D",
  "role": "accent",
  "contrastTextHex": "#FFFFFF",
  "usageNote": "Use for tops, scarves, lipstick accents, or statement accessories."
}
```

## 7. Palette

```ts
export interface Palette {
  id: string;
  name: string;
  seasonalPalette: SeasonalPalette;
  description: string;
  colors: ColorToken[];
  cssVariables: Record<string, string>;
}
```

Example:
```json
{
  "id": "pal_warm_autumn_01",
  "name": "Soft Mocha Autumn",
  "seasonalPalette": "autumn",
  "description": "A warm, grounded palette with earthy neutrals and rich accents.",
  "colors": [
    {
      "name": "Cream",
      "hex": "#F6E8D5",
      "role": "neutral"
    },
    {
      "name": "Camel",
      "hex": "#B98A5A",
      "role": "neutral"
    },
    {
      "name": "Olive",
      "hex": "#6F7445",
      "role": "primary"
    },
    {
      "name": "Terracotta",
      "hex": "#C56F4D",
      "role": "accent"
    }
  ],
  "cssVariables": {
    "--palette-cream": "#F6E8D5",
    "--palette-camel": "#B98A5A",
    "--palette-olive": "#6F7445",
    "--palette-terracotta": "#C56F4D"
  }
}
```

## 8. Color Recommendation

```ts
export interface ColorRecommendation {
  category:
    | "clothing"
    | "neutral"
    | "accent"
    | "avoid"
    | "occasion"
    | "hair"
    | "jewelry";
  title: string;
  summary: string;
  colors: ColorToken[];
  confidenceNote?: string;
}
```

Example:
```json
{
  "category": "clothing",
  "title": "Best Clothing Colors",
  "summary": "Warm earthy shades and soft rich tones may create a balanced look.",
  "colors": [
    {
      "name": "Olive",
      "hex": "#6F7445",
      "role": "primary"
    },
    {
      "name": "Warm Teal",
      "hex": "#2F7770",
      "role": "accent"
    }
  ],
  "confidenceNote": "These are style suggestions based on a medium-confidence estimate."
}
```

## 9. Makeup Recommendation

```ts
export interface MakeupRecommendation {
  foundationUndertoneGuidance: string;
  blushFamilies: ColorToken[];
  lipstickFamilies: ColorToken[];
  eyeshadowFamilies: ColorToken[];
  cautionNotes: string[];
}
```

Example:
```json
{
  "foundationUndertoneGuidance": "Consider testing warm or neutral-warm foundation undertone families in natural light. This app does not provide exact shade matching.",
  "blushFamilies": [
    {
      "name": "Peach",
      "hex": "#E89A7A",
      "role": "makeup"
    },
    {
      "name": "Warm Rose",
      "hex": "#C9797B",
      "role": "makeup"
    }
  ],
  "lipstickFamilies": [
    {
      "name": "Coral",
      "hex": "#D95E4F",
      "role": "lipstick"
    },
    {
      "name": "Brick Rose",
      "hex": "#A94E46",
      "role": "lipstick"
    }
  ],
  "eyeshadowFamilies": [
    {
      "name": "Bronze",
      "hex": "#A97142",
      "role": "makeup"
    }
  ],
  "cautionNotes": [
    "Always swatch makeup in natural light.",
    "Camera-based color estimates cannot replace in-person shade matching."
  ]
}
```

## 10. Outfit Recommendation

```ts
export interface OutfitRecommendation {
  id: string;
  occasion: "office" | "casual" | "party" | "wedding" | "date-night" | "custom";
  title: string;
  description: string;
  colorFormula: {
    base: ColorToken[];
    accent: ColorToken[];
    accessory: ColorToken[];
  };
  stylingTips: string[];
}
```

Example:
```json
{
  "id": "outfit_office_warm_01",
  "occasion": "office",
  "title": "Warm Minimal Office",
  "description": "A polished office palette with warm neutrals and controlled contrast.",
  "colorFormula": {
    "base": [
      {
        "name": "Cream",
        "hex": "#F6E8D5",
        "role": "neutral"
      }
    ],
    "accent": [
      {
        "name": "Olive",
        "hex": "#6F7445",
        "role": "accent"
      }
    ],
    "accessory": [
      {
        "name": "Gold",
        "hex": "#D4AF37",
        "role": "jewelry"
      }
    ]
  },
  "stylingTips": [
    "Use cream as the base and olive as the structured accent.",
    "Keep accessories warm-toned for a cohesive look."
  ]
}
```

## 11. Full Recommendation Result

```ts
export interface RecommendationResult {
  analysisId: string;
  palette: Palette;
  colorRecommendations: ColorRecommendation[];
  makeupRecommendation: MakeupRecommendation;
  outfitRecommendations: OutfitRecommendation[];
  jewelryRecommendation: {
    bestMetals: string[];
    useCarefully: string[];
    explanation: string;
  };
  hairColorSuggestions: {
    recommendedFamilies: ColorToken[];
    cautionNotes: string[];
  };
  personalizedExplanation: string;
}
```

## 12. Saved Result

```ts
export interface SavedResult {
  id: string;
  savedAt: string;
  title: string;
  analysis: SkinToneAnalysisResult;
  recommendations: RecommendationResult;
  isFavorite: boolean;
  notes?: string;
  imageStored: false;
}
```

Example:
```json
{
  "id": "saved_01HYXB8P9X3",
  "savedAt": "2026-05-12T10:35:00.000Z",
  "title": "Soft Mocha Autumn",
  "analysis": {
    "analysisId": "analysis_01HYXA2V9N0",
    "imageId": "img_01HYX9V7Y5Z0",
    "mode": "local-basic",
    "createdAt": "2026-05-12T10:31:00.000Z",
    "toneCategory": "medium",
    "undertoneResult": {
      "undertone": "warm",
      "confidence": 0.71,
      "evidence": {
        "sampledColorHex": "#B98268",
        "notes": []
      }
    },
    "dominantSkinColorHex": "#B98268",
    "confidence": {
      "score": 0.74,
      "label": "medium",
      "explanation": "Usable photo with mild lighting warning."
    },
    "seasonalPalette": "autumn",
    "quality": {
      "brightnessScore": 0.72,
      "contrastScore": 0.66,
      "blurScore": 0.81,
      "lightingScore": 0.68,
      "shadowScore": 0.58,
      "colorCastScore": 0.61,
      "overallScore": 0.68,
      "warnings": []
    },
    "detection": {
      "skinDetected": true,
      "sampleCoverage": 0.62,
      "manuallySelectedRegionUsed": false
    },
    "disclaimers": [],
    "warnings": []
  },
  "recommendations": {
    "analysisId": "analysis_01HYXA2V9N0",
    "palette": {
      "id": "pal_warm_autumn_01",
      "name": "Soft Mocha Autumn",
      "seasonalPalette": "autumn",
      "description": "Warm earthy palette.",
      "colors": [],
      "cssVariables": {}
    },
    "colorRecommendations": [],
    "makeupRecommendation": {
      "foundationUndertoneGuidance": "Test warm or neutral-warm shade families in natural light.",
      "blushFamilies": [],
      "lipstickFamilies": [],
      "eyeshadowFamilies": [],
      "cautionNotes": []
    },
    "outfitRecommendations": [],
    "jewelryRecommendation": {
      "bestMetals": ["Gold", "Bronze", "Rose gold"],
      "useCarefully": ["Very icy silver"],
      "explanation": "Warm metals may harmonize with the estimated warm undertone."
    },
    "hairColorSuggestions": {
      "recommendedFamilies": [],
      "cautionNotes": []
    },
    "personalizedExplanation": "Your estimated palette leans warm and earthy."
  },
  "isFavorite": true,
  "notes": "Good palette for office clothes.",
  "imageStored": false
}
```

## 13. Share Card

```ts
export interface ShareCard {
  id: string;
  savedResultId?: string;
  title: string;
  subtitle: string;
  paletteName: string;
  toneSummary: string;
  undertoneSummary: string;
  confidenceLabel: ConfidenceLabel;
  colors: ColorToken[];
  disclaimer: string;
  createdAt: string;
  exportFormat: "png" | "pdf";
}
```

Example:
```json
{
  "id": "share_01HYXC9GNJ1",
  "title": "My AuraPalette",
  "subtitle": "Style-based color suggestions",
  "paletteName": "Soft Mocha Autumn",
  "toneSummary": "Estimated visible skin tone: medium",
  "undertoneSummary": "Estimated undertone: warm",
  "confidenceLabel": "medium",
  "colors": [
    {
      "name": "Cream",
      "hex": "#F6E8D5",
      "role": "neutral"
    }
  ],
  "disclaimer": "Style suggestions only. Results may vary with lighting and camera conditions.",
  "createdAt": "2026-05-12T10:40:00.000Z",
  "exportFormat": "png"
}
```

## 14. Error Object

```ts
export interface AppError {
  code:
    | "INVALID_FILE_TYPE"
    | "FILE_TOO_LARGE"
    | "IMAGE_DECODE_FAILED"
    | "NO_SKIN_DETECTED"
    | "MULTIPLE_PEOPLE_DETECTED"
    | "LOW_CONFIDENCE"
    | "CAMERA_PERMISSION_DENIED"
    | "ANALYSIS_TIMEOUT"
    | "SERVER_ERROR"
    | "EXPORT_FAILED"
    | "UNKNOWN_ERROR";
  severity: Severity;
  userMessage: string;
  developerMessage?: string;
  recoveryAction?: {
    label: string;
    action: "retry" | "replace-image" | "open-settings" | "manual-select" | "contact-support";
  };
  details?: Record<string, unknown>;
}
```

Example:
```json
{
  "code": "NO_SKIN_DETECTED",
  "severity": "error",
  "userMessage": "We could not find enough visible skin area to create a confident palette. Try a clear photo in natural light.",
  "developerMessage": "Skin sample coverage below configured threshold.",
  "recoveryAction": {
    "label": "Try another photo",
    "action": "replace-image"
  },
  "details": {
    "sampleCoverage": 0.08,
    "requiredCoverage": 0.25
  }
}
```

## 15. Local Storage Shape

```ts
export interface LocalStorageState {
  version: number;
  savedResults: SavedResult[];
  favorites: string[];
  lastUpdatedAt: string;
}
```

Recommended storage key:
```text
aurapalette.savedResults.v1
```

Do not store original image data in localStorage.
