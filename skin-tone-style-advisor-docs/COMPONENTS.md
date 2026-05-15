# Component Specification — AuraPalette

## 1. Layout Components

### `Header`
Purpose:
- Navigation between pages
- Theme toggle
- Primary CTA

Props:
```ts
interface HeaderProps {
  transparent?: boolean;
}
```

### `Footer`
Purpose:
- Footer links
- Privacy link
- Disclaimer microcopy

### `PageShell`
Purpose:
- Consistent page max-width
- Background gradients
- Responsive spacing

## 2. Common Components

### `GlassCard`
Purpose:
- Reusable premium glass surface

Props:
```ts
interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  interactive?: boolean;
}
```

### `ThemeToggle`
Purpose:
- Light/dark mode switch

### `MotionSection`
Purpose:
- Reusable reveal animation with reduced-motion support

### `ErrorState`
Purpose:
- Display typed errors with recovery action

### `EmptyState`
Purpose:
- Display empty saved palettes, missing image, or compare guidance

## 3. Upload Components

### `ImageDropzone`
Purpose:
- Drag-and-drop upload
- File picker
- Validation feedback

Props:
```ts
interface ImageDropzoneProps {
  onImageAccepted: (file: File) => void;
  onError: (error: AppError) => void;
  maxSizeMb: number;
  acceptedTypes: string[];
}
```

### `CameraCapture`
Purpose:
- Optional camera capture if supported
- Permission handling
- Stream cleanup

### `ImagePreview`
Purpose:
- Show selected image
- Remove/replace controls

### `QualityChecklist`
Purpose:
- Show photo tips before analysis
- Show quality warnings after validation

## 4. Analysis Components

### `AnalysisLoader`
Purpose:
- Premium animated loading state
- Show progress messages

Messages:
- Preparing image
- Checking quality
- Estimating visible skin color
- Building palette

### `ConfidenceBadge`
Purpose:
- Show confidence label and score
- Explain confidence meaning

### `ToneSummaryCard`
Purpose:
- Show estimated tone category
- Show undertone estimate
- Show warnings and disclaimer

## 5. Results Components

### `PaletteCard`
Purpose:
- Visual shareable result card
- Color chips
- Palette name
- Seasonal direction
- Disclaimer

### `ColorChip`
Purpose:
- Show swatch, name, hex, copy action

Props:
```ts
interface ColorChipProps {
  color: ColorToken;
  showHex?: boolean;
  onCopy?: (hex: string) => void;
}
```

### `RecommendationGrid`
Purpose:
- Cards for clothing, makeup, jewelry, hair, avoid colors

### `OccasionPaletteCards`
Purpose:
- Office, casual, party, wedding, date-night suggestions

### `ShareCardPreview`
Purpose:
- Preview social-shareable visual card

### `DownloadActions`
Purpose:
- Download PNG
- Optional PDF
- Copy summary
- Native share if available

## 6. Saved Components

### `SavedPaletteGrid`
Purpose:
- Show saved palettes

### `ComparePalettes`
Purpose:
- Compare two or more saved palettes

### `DeletePaletteDialog`
Purpose:
- Confirm deletion

## 7. Component Acceptance Criteria

Every component must:
- Be typed.
- Be responsive.
- Handle empty/loading/error states if relevant.
- Have accessible labels.
- Use design tokens.
- Avoid direct business logic unless it is a simple presentational decision.
