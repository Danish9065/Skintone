# Style Guide — AuraPalette

## 1. Design Principles

1. Premium, not flashy.
2. Trustworthy, not clinical.
3. Helpful, not overconfident.
4. Personalized, not invasive.
5. Beautiful, not cluttered.

## 2. Voice and Tone

Use:
- Clear
- Warm
- Honest
- Fashion-focused
- Privacy-aware

Avoid:
- Medical language
- Identity language
- Overconfident language
- Fear-based language

Good:
> These warm earthy tones may complement the visible color balance in this photo.

Bad:
> These are your true perfect colors.

## 3. UI Copy Rules

Always say:
- “estimated”
- “style suggestions”
- “may vary”
- “based on this photo”
- “try another photo for better confidence”

Never say:
- “diagnosis”
- “biometric”
- “ethnicity”
- “race”
- “medical grade”
- “guaranteed match”

## 4. Border Radius

| Element | Radius |
|---|---:|
| Small controls | 12px |
| Buttons | 16px or pill |
| Cards | 24px |
| Hero/result cards | 28–32px |
| Modals | 28px |

## 5. Shadows

Use layered soft shadows:
```css
box-shadow:
  0 24px 70px rgba(31, 27, 36, 0.14),
  inset 0 1px 0 rgba(255,255,255,0.35);
```

Dark mode:
```css
box-shadow:
  0 24px 80px rgba(0,0,0,0.35),
  inset 0 1px 0 rgba(255,255,255,0.08);
```

## 6. Glass Surface

```css
.glass-card {
  background: rgba(255, 255, 255, 0.68);
  backdrop-filter: blur(22px);
  border: 1px solid rgba(80, 65, 95, 0.16);
}
```

Dark:
```css
.glass-card {
  background: rgba(33, 28, 45, 0.72);
  border: 1px solid rgba(255,255,255,0.14);
}
```

## 7. Button Styles

Primary:
- Gradient
- Strong contrast
- Shadow
- Rounded

Secondary:
- Glass background
- Border
- Minimal shadow

Danger:
- Used for delete
- Clear text
- Confirm destructive actions

## 8. Motion

- Keep transitions under 500ms unless decorative.
- Avoid constant motion in content-heavy areas.
- Respect reduced motion.
- Use staggered reveals sparingly.

## 9. Palette Display

Each swatch:
- Show color name
- Show hex code
- Include copy action
- Use accessible labels

## 10. Content Hierarchy

Results page order:
1. Palette name
2. Confidence and disclaimer
3. Tone and undertone summary
4. Main palette
5. Clothing recommendations
6. Makeup and jewelry
7. Occasion suggestions
8. Export/save/share actions
