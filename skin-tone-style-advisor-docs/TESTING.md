# Testing Strategy — AuraPalette

## 1. Testing Goals

Testing must verify:
- Upload flow reliability
- Validation correctness
- Analysis output safety
- Recommendation consistency
- Privacy behavior
- Accessibility
- Export features
- Saved palette behavior

## 2. Test Types

### Unit tests
Use for pure logic:
- File validation
- Color conversions
- Image quality scoring
- Confidence scoring
- Undertone mapping
- Recommendation rules
- Seasonal mapping
- Local storage utilities
- CSS variable export

### Component tests
Use for UI components:
- ImageDropzone
- ImagePreview
- QualityChecklist
- AnalysisLoader
- PaletteCard
- ColorChip
- RecommendationGrid
- SavedPaletteGrid
- DeletePaletteDialog

### Integration tests
Use for combined flows:
- Upload → preview → analyze
- Invalid upload → error
- Low confidence → warning
- Save result → saved page
- Delete result → empty state
- Theme toggle

### E2E tests
Use Playwright:
- Landing CTA navigation
- Upload valid image fixture
- Analyze and view results
- Download palette card
- Save and compare palettes
- Privacy page visible from upload
- Keyboard navigation

## 3. Required Test Cases

### Upload validation
- [ ] Reject unsupported MIME type.
- [ ] Reject file over max size.
- [ ] Reject broken image.
- [ ] Accept JPEG.
- [ ] Accept PNG.
- [ ] Accept WebP.
- [ ] Show preview after valid upload.
- [ ] Revoke preview URL after removal.

### Camera
- [ ] Show camera button only if supported.
- [ ] Handle permission denied.
- [ ] Allow fallback to file upload.
- [ ] Stop camera stream when closed.

### Analysis
- [ ] Return valid result for fixture.
- [ ] Return `unknown` when undertone is uncertain.
- [ ] Return error when no usable skin sample exists.
- [ ] Return warning for low light.
- [ ] Return warning for blur.
- [ ] Do not output sensitive attributes.
- [ ] Do not output medical claims.

### Recommendations
- [ ] Warm undertone generates warm suggestions.
- [ ] Cool undertone generates cool suggestions.
- [ ] Neutral undertone generates balanced suggestions.
- [ ] Olive undertone generates appropriate olive-friendly suggestions.
- [ ] Unknown undertone shows cautious general suggestions.
- [ ] Low confidence reduces specificity.

### Saved palettes
- [ ] Save derived result only.
- [ ] Do not save original image.
- [ ] Favorite/unfavorite works.
- [ ] Delete one palette works.
- [ ] Clear all works.
- [ ] Compare requires at least two palettes.

### Export
- [ ] PNG export succeeds.
- [ ] Export contains palette name.
- [ ] Export contains disclaimer.
- [ ] Export handles long text.
- [ ] Export failure shows recovery message.

### Privacy
- [ ] Upload page shows privacy message.
- [ ] Results page shows disclaimer.
- [ ] No server call occurs in local-only mode.
- [ ] Server mode requires consent if enabled.
- [ ] Saved result does not include image data.

### Accessibility
- [ ] Keyboard-only main flow works.
- [ ] Focus indicators visible.
- [ ] Error messages announced.
- [ ] Color chips have accessible names.
- [ ] Reduced motion disables decorative animation.

## 4. Fixture Guidance

Use:
- Synthetic or licensed images only.
- Multiple lighting conditions.
- Low-light sample.
- Blurry sample.
- No-person sample.
- Multiple-person sample if detector feature is implemented.

Do not commit private user photos.

## 5. Quality Gates

Before launch:
```bash
npm run lint
npm run typecheck
npm run test
npm run test:e2e
npm run build
```

Also run:
- Accessibility audit
- Mobile responsive QA
- Dark mode QA
- Privacy copy review

## 6. Manual QA Checklist

- [ ] Landing page looks polished on mobile.
- [ ] Upload CTA is clear.
- [ ] Drag-and-drop works on desktop.
- [ ] File picker works on mobile.
- [ ] Camera fallback works or fails gracefully.
- [ ] Loading state feels premium.
- [ ] Results are readable.
- [ ] Palette card exports correctly.
- [ ] Saved palettes persist after refresh.
- [ ] Delete actions require confirmation.
- [ ] Privacy page is easy to understand.

## 7. Acceptance Criteria

Testing is acceptable when:
- Core flows have automated coverage.
- No known privacy-breaking behavior exists.
- No sensitive-attribute output exists.
- Build passes.
- E2E happy path passes.
- Low-confidence and error paths are tested.
