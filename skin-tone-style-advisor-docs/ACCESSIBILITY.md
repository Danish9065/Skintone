# Accessibility Requirements — AuraPalette

## 1. Goal

AuraPalette must be usable by people with different abilities, devices, input methods, and visual preferences.

## 2. Minimum Standard

Aim for WCAG 2.2 AA where practical.

## 3. Keyboard Navigation

Required:
- All buttons and links keyboard reachable.
- Upload control operable by keyboard.
- Camera and remove image controls keyboard reachable.
- Modal dialogs trap focus only while open.
- Escape closes dialogs where appropriate.
- Focus returns to the triggering element after dialog close.

## 4. Focus States

- Use visible focus rings.
- Do not remove outlines without replacement.
- Focus ring should contrast against light and dark surfaces.

## 5. Screen Reader Support

Required labels:
- Upload input
- Drag-and-drop area
- Camera capture button
- Remove image button
- Analyze button
- Palette color chips
- Confidence score
- Download/share controls
- Delete saved palette controls

Use live regions for:
- Upload errors
- Analysis progress
- Analysis completion
- Save/delete confirmation

## 6. Color and Contrast

- Text should meet AA contrast where possible.
- Do not place small text directly on busy gradients.
- Palette chips must include text labels and hex codes.
- Do not use color alone for warnings, success, confidence, or categories.

## 7. Motion

Respect reduced motion:
```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
    scroll-behavior: auto !important;
  }
}
```

Disable or simplify:
- Floating hero cards
- 3D hover transforms
- Staggered reveals
- Continuous shimmer effects

## 8. Touch Accessibility

- Minimum touch target: 44x44 px.
- Keep enough spacing between controls.
- Avoid hover-only interactions.
- Allow tap to reveal hex codes.

## 9. Error Accessibility

Errors must:
- Be visible near the source.
- Be announced to screen readers.
- Include recovery actions.
- Avoid vague language.

Example:
> Please upload a JPEG, PNG, or WebP image under 8 MB.

## 10. Form Accessibility

- Inputs must have labels.
- Descriptions should be connected with `aria-describedby`.
- Disabled buttons should explain why if not obvious.
- Required fields should be indicated textually, not only by color.

## 11. Palette Accessibility

Each color chip should provide:
- Color name
- Hex value
- Usage role
- Copy action label

Example accessible label:
> Copy Soft Terracotta, hex C56F4D, recommended accent color.

## 12. Testing Checklist

- [ ] Navigate app using only keyboard.
- [ ] Run automated accessibility checks.
- [ ] Check light and dark contrast.
- [ ] Test screen reader announcements for errors.
- [ ] Test reduced motion.
- [ ] Test upload and delete controls with keyboard.
- [ ] Test mobile touch targets.
- [ ] Confirm palette chips are understandable without color vision.

## 13. Accessibility Acceptance Criteria

The app passes when:
- Core flows work with keyboard only.
- Upload and results are screen-reader understandable.
- Color chips have labels.
- Errors are clear and announced.
- Motion can be reduced.
- Text contrast is readable.
