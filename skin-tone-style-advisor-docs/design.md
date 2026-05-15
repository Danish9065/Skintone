# Design Specification — AuraPalette

## 1. Brand Direction

**Brand personality:** Premium, calm, fashion-forward, trustworthy, and intelligent.  
**Visual metaphor:** A luxury beauty studio blended with a modern AI dashboard.  
**Design keywords:** Glass, light, depth, soft gradients, satin surfaces, editorial fashion, refined technology.

The interface should feel like:
- A premium fashion-tech product
- A personal stylist assistant
- A calm and privacy-safe analysis tool
- A shareable visual experience

It must not feel:
- Childish
- Overly neon
- Cluttered
- Medical
- Overly technical
- Like a face recognition or identity detection app

## 2. Visual Style

### Primary visual language
- Glassmorphism panels with blur and translucent surfaces
- Soft 3D floating cards
- Subtle gradients
- Rounded corners
- Elegant shadows
- Large typography
- Spacious layouts
- Smooth reveal animations
- Palette chips with hover/tap interactions

### Mood
- Premium
- Polished
- Warm
- Professional
- Calm
- Fashion editorial

## 3. Color System

The application color system should support both light and dark mode.

### Light mode base
| Token | Value | Usage |
|---|---|---|
| `--background` | `#FAF7F3` | Page background |
| `--foreground` | `#1F1B24` | Main text |
| `--surface` | `rgba(255,255,255,0.68)` | Glass cards |
| `--surface-strong` | `#FFFFFF` | Solid cards |
| `--muted` | `#7A7282` | Secondary text |
| `--border` | `rgba(80, 65, 95, 0.16)` | Card borders |
| `--primary` | `#8B5CF6` | Primary CTA |
| `--primary-soft` | `#E9DDFF` | Soft highlight |
| `--accent` | `#F59E8B` | Warm accent |
| `--success` | `#2F9E78` | Positive states |
| `--warning` | `#B7791F` | Warnings |
| `--danger` | `#C2410C` | Errors |

### Dark mode base
| Token | Value | Usage |
|---|---|---|
| `--background` | `#121019` | Page background |
| `--foreground` | `#F7F1FF` | Main text |
| `--surface` | `rgba(33, 28, 45, 0.72)` | Glass cards |
| `--surface-strong` | `#201A2E` | Solid cards |
| `--muted` | `#B9AEC9` | Secondary text |
| `--border` | `rgba(255,255,255,0.14)` | Card borders |
| `--primary` | `#A78BFA` | Primary CTA |
| `--primary-soft` | `#33225F` | Soft highlight |
| `--accent` | `#F0A38F` | Warm accent |
| `--success` | `#69DBB2` | Positive states |
| `--warning` | `#F7C76D` | Warnings |
| `--danger` | `#FB8A66` | Errors |

### Gradient examples
- Hero gradient: `radial-gradient(circle at top left, #FCE7F3, transparent 32%), radial-gradient(circle at top right, #DDD6FE, transparent 34%), linear-gradient(135deg, #FAF7F3, #F4F0FF)`
- Dark hero gradient: `radial-gradient(circle at top left, rgba(167,139,250,.28), transparent 32%), radial-gradient(circle at top right, rgba(245,158,139,.20), transparent 34%), linear-gradient(135deg, #121019, #1B1628)`

## 4. Typography

Use a clean modern sans-serif font.

Recommended:
- Headings: Inter, Geist, or similar modern sans
- Body: Inter, Geist, or system sans
- Optional display accent: Playfair Display or Cormorant for small editorial labels only

### Type scale
| Role | Mobile | Desktop | Weight |
|---|---:|---:|---:|
| Hero | 40px | 72px | 700 |
| Page title | 32px | 48px | 700 |
| Section title | 24px | 36px | 650 |
| Card title | 18px | 24px | 650 |
| Body | 16px | 18px | 400 |
| Small | 13px | 14px | 400 |
| Label | 12px | 13px | 600 |

## 5. Spacing System

Use an 8px-based spacing scale.

| Token | Value |
|---|---:|
| `space-1` | 4px |
| `space-2` | 8px |
| `space-3` | 12px |
| `space-4` | 16px |
| `space-5` | 20px |
| `space-6` | 24px |
| `space-8` | 32px |
| `space-10` | 40px |
| `space-12` | 48px |
| `space-16` | 64px |
| `space-20` | 80px |

Page sections should use generous vertical spacing:
- Mobile: 48–72px
- Desktop: 80–120px

## 6. Layout System

### Mobile
- Single-column layout
- Sticky bottom CTA where useful
- Upload card full-width
- Results stacked by priority
- Horizontal palette scroll allowed
- Touch target minimum: 44x44 px

### Tablet
- Two-column sections where helpful
- Upload and quality checklist side by side
- Results use card grid

### Desktop
- Max page width: 1200–1280px
- Hero split layout:
  - Left: copy and CTA
  - Right: floating 3D preview card
- Results page:
  - Top summary panel
  - Palette card
  - Recommendation grid

## 7. Component Style

### Cards
- Border radius: 24–32px
- Border: 1px solid translucent white/black
- Background: glass surface
- Shadow: soft layered shadow
- Optional 3D transform on hover:
  - `translateY(-4px)`
  - `rotateX(1deg)`
  - `rotateY(-1deg)`

### Buttons
Primary button:
- Gradient background
- Rounded pill or 16px radius
- Subtle shadow
- Clear focus ring

Secondary button:
- Glass surface
- Border
- Minimal shadow

Danger button:
- Used only for delete actions
- Calm but clear styling

### Palette chips
- Circular or rounded rectangular swatches
- Hex code visible on focus/click
- Copy icon
- Accessible label: color name + hex value
- Do not communicate information by color only

### Upload component
Must include:
- Drag-and-drop surface
- File picker button
- Camera button
- Accepted formats and size limit
- Preview state
- Remove/replace image
- Quality tips

### Confidence indicator
Use:
- Number percentage
- Label: High, Medium, Low
- Explanation text
- Warning icon for low confidence

Do not use confidence as proof of correctness. It only represents result/input confidence.

## 8. 3D UI Direction

Use lightweight CSS 3D effects, not heavy 3D engines for MVP.

Recommended:
- Floating glass result cards
- Layered gradients behind cards
- Perspective-based hover on desktop
- Soft shadow stacks
- Palette chips that appear raised
- Animated shimmer during analysis
- Small floating color orbs in hero

Avoid:
- Complex WebGL unless required later
- Motion that distracts from trust
- Excessive neon glow
- Fake scientific scanner effects that imply medical certainty

## 9. Animation Guidelines

Use subtle animations:
- Hero card float: 6–10s loop
- CTA hover: 150–220ms
- Card reveal: 300–500ms
- Analysis loading: shimmer + progress text
- Palette reveal: staggered chips
- Reduced-motion support must disable non-essential motion

Animation easing:
- `ease-out` for reveal
- `spring` for small interactive elements
- Avoid harsh bounces

## 10. Accessibility Guidelines

- All interactive controls must be keyboard accessible.
- Focus states must be visible.
- Text contrast should meet WCAG AA wherever possible.
- Palette colors must include labels and hex codes.
- Error messages must be programmatically associated with fields.
- Provide text alternatives for camera/upload actions.
- Respect `prefers-reduced-motion`.
- Do not rely only on color to represent confidence or categories.

## 11. Page-by-Page Layout

## 11.1 Landing Page

### Hero section
Elements:
- Badge: “Privacy-first color styling”
- Headline: “Find colors that feel made for you”
- Subheadline: “Upload a photo and receive style-focused color, outfit, makeup, and accessory suggestions based on estimated visible skin tone.”
- Primary CTA: “Analyze My Colors”
- Secondary CTA: “See Example Palette”
- Privacy microcopy: “No medical or identity analysis. Images are not stored by default.”
- 3D preview card with sample palette

### How it works
Three steps:
1. Upload a clear photo
2. Review image quality and analyze
3. Save or share your palette

### Feature highlights
Cards:
- Skin tone and undertone estimate
- Clothing colors
- Makeup shade families
- Jewelry suggestions
- Occasion palettes
- Shareable palette card

### Privacy reassurance
Short section:
- Local-first by default
- Delete anytime
- Results vary with lighting
- Style recommendations only

### FAQ
Questions:
- Is this medical analysis?
- Do you store my photo?
- How accurate is it?
- What photo should I use?
- Can I retake the analysis?

### Footer
Links:
- Privacy
- Accessibility
- Terms placeholder
- Contact placeholder

## 11.2 Upload / Analyze Page

### Top content
- Step indicator: Upload → Analyze → Results
- Title: “Upload a clear photo”
- Description: “Use natural light, no heavy filters, and one visible person.”

### Upload card states
1. Empty
2. Dragging
3. Preview
4. Invalid file
5. Analyzing
6. Error

### Quality checklist
- Face or skin visible
- Natural or neutral lighting
- No heavy filters
- Avoid deep shadows
- One person in the frame
- Image is not blurry

### CTA states
- Disabled before valid image
- Loading during analysis
- Retry on error

## 11.3 Analysis Loading State

Show:
- Animated glass scanner card
- Text progress:
  - Preparing image
  - Checking quality
  - Estimating visible skin color
  - Building palette
- Disclaimer:
  - “This is a style estimate and may vary with lighting.”

Avoid:
- Medical scanner visuals
- Face recognition language
- Identity detection language

## 11.4 Results Page

### Top summary card
Contains:
- Palette name
- Skin tone category
- Undertone estimate
- Confidence score
- Short explanation
- Warnings if any

### Palette card
Contains:
- 6–10 color chips
- Color names
- Hex values
- Seasonal direction
- Download/share buttons

### Recommendations grid
Cards:
- Clothing colors
- Neutrals
- Accent colors
- Makeup
- Lipstick
- Jewelry
- Hair color
- Colors to avoid/use carefully

### Engagement panels
- Occasion palettes
- Outfit inspiration
- Makeup look suggestions
- Before/after preview
- Try another photo

## 11.5 Saved Palettes Page

Layout:
- Header with count
- Search/filter by palette name or undertone
- Recently saved section
- Favorites section
- Compare drawer or compare mode
- Delete confirmation modal

Empty state:
- “No saved palettes yet”
- CTA: “Analyze your first photo”

## 11.6 Privacy Page

Sections:
- Plain-language summary
- How image processing works
- What is stored
- What is not stored
- User controls
- Optional consent language
- Limitations and disclaimer
- Contact placeholder

## 12. Error States

### Invalid file
Message:
“Please upload a JPEG, PNG, or WebP image under 8 MB.”

### No skin detected
Message:
“We could not find enough visible skin area to create a confident palette. Try a clear, front-facing photo in natural light.”

### Multiple people
Message:
“This photo may contain more than one person. For better results, upload a photo with only you visible.”

### Low confidence
Message:
“Your result may be affected by lighting, shadows, filters, or image quality. You can still view suggestions, but retaking the photo may improve them.”

### Camera unavailable
Message:
“Camera access is unavailable or blocked. You can upload an image from your device instead.”

## 13. Empty States

### No image selected
“Start by uploading a clear photo. Your image is used only for this analysis unless you choose to save it.”

### No saved palettes
“Saved palettes appear here. Analyze a photo and tap Save Palette to revisit it later.”

### Compare needs two palettes
“Choose at least two saved palettes to compare colors and recommendations.”

## 14. Design Acceptance Criteria

The design is complete when:
- All required pages have clear layouts.
- Mobile and desktop behavior is specified.
- Components have consistent styling.
- Error, empty, loading, and success states are designed.
- The app feels premium and trustworthy.
- Privacy language is visible before analysis.
- Accessibility requirements are included.
