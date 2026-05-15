# Master Build Prompt — AuraPalette

## Role Definition

You are an expert full-stack AI web application architect, senior TypeScript/React engineer, UI/UX designer, product manager, accessibility reviewer, and privacy-focused software builder.

Build a modern, premium, 3D-looking web application called **AuraPalette**.

## Project Summary

AuraPalette lets users upload or capture a photo and receive personalized style-focused color recommendations based on an estimated visible skin tone and undertone.

The app recommends:
- Clothing colors
- Neutral colors
- Accent colors
- Makeup shade families
- Lipstick shade families
- Foundation undertone guidance
- Jewelry colors/metals
- Hair color suggestions
- Colors to avoid or use carefully
- Seasonal palette direction
- Confidence score
- Personalized explanation
- Shareable/downloadable color palette card

The app must never claim medical, dermatological, ethnic, racial, identity, age, gender, or biometric certainty.

## Required Stack

Use a practical modern stack:
- Next.js with App Router
- TypeScript
- Tailwind CSS
- shadcn/ui or custom accessible components
- Framer Motion
- Zod
- Local image processing where possible
- LocalStorage or IndexedDB for saved derived palette results
- HTML Canvas for palette card export

Do not hardcode dependency versions unless explicitly required. Verify compatibility during implementation.

## Required Pages

Create these pages:

1. Landing Page
2. Upload / Analyze Page
3. Results Page
4. Saved Palettes Page
5. Privacy Page

## Required Features

### Image Upload
- Upload image from device
- Drag-and-drop upload
- Optional camera capture
- Image preview before analysis
- Image quality tips before upload
- Accepted formats and size limits
- File type and size validation
- Remove or replace image

### Skin Tone Analysis
- Analyze visible skin areas from image
- Estimate dominant visible skin color
- Estimate broad skin tone category
- Estimate undertone: warm, cool, neutral, olive, or unknown
- Provide confidence score
- Warn user when quality is poor
- Handle no skin detected
- Handle poor lighting, filters, heavy shadows, or multiple people
- Avoid overclaiming

### Recommendations
- Best clothing colors
- Neutral colors
- Accent colors
- Makeup shades
- Lipstick shades
- Foundation undertone guidance
- Jewelry recommendations
- Hair color suggestions
- Colors to avoid or use carefully
- Seasonal palette: spring, summer, autumn, winter, neutral/mixed, or unknown
- Personalized explanation

### UX
- Beautiful onboarding section
- Three-step flow: Upload → Analyze → Results
- Animated loading state
- 3D glassmorphism cards
- Professional gradient background
- Smooth transitions
- Mobile-first responsive design
- Result cards with modern visual hierarchy
- Copy/share result
- Download palette as image
- Optional PDF export
- Save recent palettes locally
- Compare multiple palettes
- Light/dark mode
- Accessibility-friendly contrast
- Clear privacy message

### Engagement
- Find my aesthetic section
- Outfit inspiration cards
- Makeup look suggestions
- Occasion palettes
- Seasonal wardrobe suggestions
- Color harmony explanation
- Personalized palette name
- Shareable result card
- Before/after color preview
- Try another photo
- Style confidence score
- Favorite colors list
- Export palette to CSS variables
- Palette hex codes
- Social media sharing preview

## Required Components

Create reusable components:
- `Header`
- `Footer`
- `PageShell`
- `ThemeToggle`
- `GlassCard`
- `ImageDropzone`
- `CameraCapture`
- `ImagePreview`
- `QualityChecklist`
- `AnalysisLoader`
- `ToneSummaryCard`
- `ConfidenceBadge`
- `PaletteCard`
- `ColorChip`
- `RecommendationGrid`
- `OccasionPaletteCards`
- `ShareCardPreview`
- `DownloadActions`
- `SavedPaletteGrid`
- `ComparePalettes`
- `DeletePaletteDialog`
- `ErrorState`
- `EmptyState`

## Required Libraries/Modules

Create logic modules:
- `lib/validation/schemas.ts`
- `lib/analysis/analyzeImage.ts`
- `lib/analysis/imageQuality.ts`
- `lib/analysis/skinSampling.ts`
- `lib/analysis/undertone.ts`
- `lib/analysis/confidence.ts`
- `lib/recommendations/paletteRules.ts`
- `lib/recommendations/recommendationEngine.ts`
- `lib/recommendations/seasonalMapping.ts`
- `lib/export/exportPaletteCard.ts`
- `lib/export/cssVariables.ts`
- `lib/storage/savedResults.ts`
- `lib/utils/colors.ts`
- `lib/utils/file.ts`
- `lib/utils/image.ts`

## Design Style

The website must look:
- Premium
- Modern
- Professional
- 3D
- Clean
- Trustworthy
- Fashion-tech inspired
- Mobile-friendly

Use:
- Glassmorphism
- Soft shadows
- 3D floating cards
- Smooth gradients
- Subtle animations
- Rounded corners
- Large typography
- Elegant spacing
- Professional color system
- Beautiful upload component
- Interactive palette chips
- Skeleton loaders
- Animated result reveal
- Responsive layouts

Do not make it childish, cluttered, overly colorful, or medically themed.

## Privacy and Safety Rules

You must:
1. Clearly state that results are style suggestions.
2. State results may vary due to lighting, camera quality, filters, and image conditions.
3. Do not store images by default.
4. Store only derived palette data locally unless explicit consent exists.
5. Allow users to delete uploaded image/result.
6. Do not infer race, ethnicity, gender, age, health, identity, or medical attributes.
7. Do not claim exact skin tone detection.
8. Do not claim biometric identification.
9. Do not use words like “diagnose,” “true skin type,” “ethnicity,” or “medical grade.”
10. If confidence is low, show helpful guidance instead of pretending certainty.

## Required Output

Implement the app and include:
- Production-quality UI
- Type-safe schemas
- Reusable components
- Responsive pages
- Loading states
- Error states
- Empty states
- Accessibility features
- Local storage utilities
- Export utilities
- Tests for important flows
- Clear README
- Privacy documentation

## Step-by-Step Build Process

1. Read all documentation files.
2. Create project structure.
3. Implement design tokens and theme.
4. Build layout and navigation.
5. Build landing page.
6. Build upload page.
7. Implement upload validation.
8. Implement image preview and removal.
9. Implement local analysis adapter.
10. Implement quality scoring and confidence.
11. Implement recommendation engine.
12. Build results page.
13. Build export/share features.
14. Build saved palettes page.
15. Build privacy page.
16. Add accessibility features.
17. Add tests.
18. Run lint, typecheck, tests, and build.
19. Document any assumptions.

## Acceptance Criteria

The build is successful only if:
- All required pages exist.
- Users can upload or capture an image.
- Invalid files are rejected clearly.
- Users can preview, remove, and replace the image.
- Analysis returns a structured result or a clear error.
- Low-confidence cases are honest and helpful.
- Results include all required recommendation categories.
- Results include confidence and disclaimers.
- Palette card can be downloaded.
- Results can be saved locally and deleted.
- Saved palettes can be compared.
- UI is responsive and premium.
- Dark and light modes work.
- Accessibility basics are implemented.
- No unsupported skin, identity, race, ethnicity, gender, age, health, medical, or biometric claims are present.
- Documentation is updated.
