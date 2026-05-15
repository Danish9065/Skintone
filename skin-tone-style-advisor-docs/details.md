# Technical Details — AuraPalette

## 1. Recommended Tech Stack

### Recommended MVP stack
- **Framework:** Next.js with App Router
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **UI components:** shadcn/ui or custom accessible components
- **Animation:** Framer Motion
- **Validation:** Zod
- **State:** React state + lightweight store if needed
- **Persistence:** LocalStorage or IndexedDB for saved palette metadata
- **Export:** HTML Canvas-based PNG export; optional PDF export after MVP
- **Testing:** Vitest, React Testing Library, Playwright
- **Deployment:** Vercel, Netlify, or any Node-compatible host

### Why this stack
- Next.js supports modern React app architecture, route handlers, and server/client component separation.
- TypeScript improves correctness for analysis results, recommendations, and schemas.
- Tailwind CSS enables a consistent design system and responsive UI.
- shadcn/ui provides accessible, customizable component foundations.
- Zod validates files, API payloads, saved results, and analysis outputs.
- Framer Motion supports polished transitions while respecting reduced motion.

### Versioning note
Do not hardcode package versions in this documentation. Verify current stable versions, compatibility, and browser support during implementation.

## 2. Architecture Overview

### MVP architecture
```text
Browser
  ├── User uploads/captures image
  ├── Client validates file type and size
  ├── Client previews image
  ├── Client resizes image for safe processing
  ├── Client performs local analysis adapter
  ├── Rule engine generates recommendations
  ├── Result shown in UI
  ├── Palette saved locally if user chooses
  └── Palette card exported as PNG/PDF
```

### Optional server architecture
```text
Browser
  ├── User consents to server analysis
  ├── Image is resized/compressed
  ├── POST /api/analyze receives temporary image
  ├── Server validates and processes image
  ├── Server returns style-only analysis
  └── Server deletes temporary image unless explicit consent exists
```

Use server-side analysis only if required by the selected vision model or quality goals.

## 3. High-Level App Structure

```text
src/
  app/
    page.tsx
    upload/page.tsx
    results/page.tsx
    saved/page.tsx
    privacy/page.tsx
    layout.tsx
    globals.css
    api/
      analyze/route.ts
      export/route.ts
  components/
    layout/
      Header.tsx
      Footer.tsx
      PageShell.tsx
    upload/
      ImageDropzone.tsx
      CameraCapture.tsx
      ImagePreview.tsx
      QualityChecklist.tsx
      UploadError.tsx
    analysis/
      AnalysisLoader.tsx
      ConfidenceBadge.tsx
      ToneSummaryCard.tsx
    results/
      PaletteCard.tsx
      ColorChip.tsx
      RecommendationGrid.tsx
      OccasionPaletteCards.tsx
      ShareCardPreview.tsx
      DownloadActions.tsx
    saved/
      SavedPaletteGrid.tsx
      ComparePalettes.tsx
      DeletePaletteDialog.tsx
    common/
      GlassCard.tsx
      ThemeToggle.tsx
      MotionSection.tsx
      EmptyState.tsx
      ErrorState.tsx
  lib/
    analysis/
      analyzeImage.ts
      imageQuality.ts
      skinSampling.ts
      undertone.ts
      confidence.ts
    recommendations/
      paletteRules.ts
      recommendationEngine.ts
      seasonalMapping.ts
      colorHarmony.ts
    export/
      exportPaletteCard.ts
      cssVariables.ts
    storage/
      savedResults.ts
    validation/
      schemas.ts
    privacy/
      consent.ts
    utils/
      colors.ts
      file.ts
      image.ts
  types/
    analysis.ts
    recommendation.ts
    palette.ts
    saved.ts
  tests/
    unit/
    integration/
    e2e/
```

## 4. Image Processing Flow

### Step 1: File validation
Validate:
- File exists
- MIME type is JPEG, PNG, or WebP
- File size is below configured limit
- Image can be decoded
- Image dimensions are reasonable

### Step 2: Preview generation
- Create object URL for preview.
- Revoke object URL when image is removed or component unmounts.
- Never upload image automatically.

### Step 3: Image resizing
- Resize client-side before processing.
- Keep aspect ratio.
- Suggested max long edge: 1600 px.
- Use canvas to normalize image orientation if needed.

### Step 4: Quality checks
Estimate:
- Brightness
- Contrast
- Blur
- Dominant color cast
- Shadow severity
- Skin sample coverage
- Number of detected people/faces if detector is available

### Step 5: Skin sampling
MVP options:
1. **Basic local ROI sampling:** Use face/skin regions if detected; otherwise ask user to crop/select visible skin area.
2. **Manual assist mode:** Let user tap/select a skin region when automatic confidence is low.
3. **Optional vision model:** Use a verified face/segmentation model, documented with privacy implications.

Recommended MVP approach:
- Start with local processing and a manual correction fallback.
- If no reliable skin region is found, do not fabricate a result.

## 5. Skin Tone Analysis Flow

```text
Input image
  ↓
Validate file
  ↓
Decode and resize
  ↓
Quality scoring
  ↓
Find candidate visible skin samples
  ↓
Remove outliers and highlights/shadows
  ↓
Estimate representative color
  ↓
Estimate tone category
  ↓
Estimate undertone or mark unknown
  ↓
Compute confidence
  ↓
Generate recommendations
  ↓
Return result with warnings and disclaimers
```

## 6. Skin Tone Categories

Use broad categories only:
- Very light
- Light
- Medium
- Tan
- Deep
- Very deep
- Unknown

Do not use categories tied to race, ethnicity, or identity.

## 7. Undertone Categories

Allowed undertones:
- Warm
- Cool
- Neutral
- Olive
- Unknown

If the algorithm cannot confidently estimate undertone, return `unknown`.

## 8. Confidence Score

Confidence should combine:
- Image quality
- Skin sample coverage
- Lighting consistency
- Blur score
- Shadow score
- Detection certainty
- Whether manual selection was used
- Internal consistency of sampled colors

Example scoring:
```text
confidence = weighted average of:
  imageQualityScore 25%
  skinCoverageScore 25%
  lightingScore 20%
  sampleConsistencyScore 20%
  detectorConfidence 10%
```

Confidence labels:
- `high`: 0.78–1.0
- `medium`: 0.55–0.77
- `low`: 0.0–0.54

Important: Confidence is not a guarantee of correctness.

## 9. Recommendation Logic

### Inputs
- Tone category
- Undertone
- Confidence
- Seasonal direction
- User preferences if available
- Occasion selected if available

### Outputs
- Palette
- Clothing colors
- Neutral colors
- Accent colors
- Makeup shade families
- Lipstick shade families
- Jewelry recommendations
- Hair color suggestions
- Colors to avoid/use carefully
- Explanation

### Rule-based engine example
```text
IF undertone = warm AND tone = medium/tan:
  seasonal direction: autumn or spring
  clothing: terracotta, olive, cream, warm teal, camel
  jewelry: gold, bronze, rose gold
  makeup: peach blush, coral lipstick, warm brown eyeshadow

IF undertone = cool AND tone = light/medium:
  seasonal direction: summer or winter
  clothing: navy, berry, lavender, emerald, cool gray
  jewelry: silver, platinum, white gold
  makeup: rose blush, berry lip, taupe eyeshadow

IF undertone = neutral:
  seasonal direction: neutral/mixed
  clothing: balanced colors, soft neutrals, controlled accents
  jewelry: mixed metals
```

### Low-confidence behavior
If confidence is low:
- Show recommendations as tentative.
- Show warnings.
- Offer retake tips.
- Offer manual skin region selection.
- Do not show overly specific shade guidance.

## 10. API Routes

### `POST /api/analyze`
Only required if server-side analysis is enabled.

Request:
```json
{
  "image": "multipart/form-data image file",
  "consentToServerProcessing": true,
  "analysisMode": "server-ai"
}
```

Response:
```json
{
  "success": true,
  "result": {
    "analysisId": "local-or-server-id",
    "toneCategory": "medium",
    "undertone": "warm",
    "confidence": 0.74,
    "warnings": ["Lighting appears warm; results may vary."],
    "palette": {}
  }
}
```

Security:
- Reject missing consent.
- Validate MIME and extension.
- Enforce file size.
- Strip metadata if storing is ever enabled.
- Do not retain image unless explicit consent exists.

### `POST /api/export`
Optional. Prefer client-side export for MVP.

### `GET /api/health`
Optional basic health route.

## 11. State Management

Use simple state for MVP:
- `selectedImage`
- `imagePreviewUrl`
- `validationError`
- `analysisStatus`
- `analysisResult`
- `savedResults`
- `theme`

For larger app:
- Use Zustand or React Context for saved palettes and UI state.
- Keep analysis pure and testable in `lib/analysis`.

## 12. Error Handling

Create typed error objects:
- `INVALID_FILE_TYPE`
- `FILE_TOO_LARGE`
- `IMAGE_DECODE_FAILED`
- `NO_SKIN_DETECTED`
- `MULTIPLE_PEOPLE_DETECTED`
- `LOW_LIGHTING`
- `HEAVY_SHADOW`
- `CAMERA_PERMISSION_DENIED`
- `ANALYSIS_TIMEOUT`
- `SERVER_ERROR`
- `EXPORT_FAILED`

Every error must include:
- User-friendly message
- Developer message
- Severity
- Recovery action

## 13. Security Considerations

### Client
- Validate file type and size before processing.
- Revoke object URLs.
- Avoid storing images in localStorage.
- Do not expose API keys in client code.
- Sanitize user-generated names if palette naming is editable.

### Server, if used
- Validate content type and magic bytes.
- Enforce upload size limit.
- Store temporary files outside public directory.
- Delete temporary files after processing.
- Add rate limiting.
- Add CSRF protection if using cookies.
- Add CORS restrictions.
- Remove image metadata if persisting any derived assets.
- Avoid logging raw image contents or personally sensitive data.

## 14. Privacy Handling

Default:
- Process locally where possible.
- Save only derived palette data locally.
- Do not save uploaded images.
- Provide delete controls.

If server processing is added:
- Ask for explicit consent before upload.
- Explain retention.
- Delete temporary image after response.
- Provide configurable retention policy.
- Update Privacy page.

## 15. Performance Optimization

- Lazy-load heavy analysis modules.
- Resize images before analysis.
- Use Web Workers if analysis blocks the UI.
- Use skeleton loading and progressive feedback.
- Use optimized images for marketing sections.
- Split routes.
- Avoid shipping server-only model code to the client.
- Cache static recommendation data.
- Debounce manual color selection.

## 16. Testing Strategy

### Unit tests
- File validation
- Color conversion utilities
- Undertone mapping
- Confidence scoring
- Recommendation rules
- Local storage helpers
- Export helpers

### Integration tests
- Upload → preview → analyze flow
- Low-confidence flow
- Save/delete result
- Theme toggle
- Error recovery

### E2E tests
- Landing CTA to upload
- Successful analysis with fixture image
- Invalid file upload
- Saved palettes compare flow
- Download card generation
- Privacy page visibility

### Manual QA
- Mobile Safari
- Chrome Android
- Desktop Chrome
- Desktop Safari
- Keyboard-only navigation
- Screen reader spot check
- Reduced motion
- Dark mode contrast

## 17. Deployment Plan

### MVP deployment
1. Create Next.js app.
2. Add Tailwind, shadcn/ui, Zod, Framer Motion.
3. Implement static pages.
4. Implement upload and preview.
5. Implement local analysis adapter.
6. Implement recommendations.
7. Implement result page and export.
8. Implement saved palettes.
9. Add tests.
10. Run accessibility and performance checks.
11. Deploy to Vercel/Netlify.
12. Configure analytics without tracking uploaded images.

### Environment variables
Only required for optional server/AI features:
```env
NEXT_PUBLIC_APP_NAME=AuraPalette
MAX_UPLOAD_MB=8
ENABLE_SERVER_ANALYSIS=false
AI_PROVIDER_API_KEY=
TEMP_IMAGE_RETENTION_SECONDS=0
```

## 18. Implementation Checklist

### Foundation
- [ ] Create app shell and routing.
- [ ] Add theme tokens.
- [ ] Add responsive layout.
- [ ] Add reusable card/button/chip components.

### Upload
- [ ] Upload validation.
- [ ] Drag-and-drop.
- [ ] Camera capture fallback.
- [ ] Image preview.
- [ ] Remove/replace action.
- [ ] Quality tips.

### Analysis
- [ ] Image resizing.
- [ ] Quality scoring.
- [ ] Skin sample estimation or manual selection.
- [ ] Confidence scoring.
- [ ] Undertone fallback to unknown.
- [ ] Error handling.

### Recommendations
- [ ] Rule engine.
- [ ] Seasonal palette mapping.
- [ ] Makeup and styling suggestions.
- [ ] Low-confidence language.

### Results
- [ ] Summary card.
- [ ] Palette card.
- [ ] Recommendation grid.
- [ ] Download PNG.
- [ ] Save locally.
- [ ] Share text.

### Saved Palettes
- [ ] Saved grid.
- [ ] Favorites.
- [ ] Compare mode.
- [ ] Delete confirmation.

### Trust
- [ ] Privacy copy near upload.
- [ ] Full privacy page.
- [ ] No unsupported claims.
- [ ] Delete controls.

### Quality
- [ ] Unit tests.
- [ ] E2E tests.
- [ ] Accessibility testing.
- [ ] Performance testing.
