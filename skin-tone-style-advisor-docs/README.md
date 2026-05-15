# AuraPalette

AuraPalette is a modern, privacy-first fashion-tech web application that helps users upload or capture a photo and receive style-focused color recommendations based on an estimated visible skin tone and undertone.

The app provides:
- Clothing color suggestions
- Makeup and lipstick shade families
- Jewelry recommendations
- Hair color suggestions
- Seasonal palette direction
- Confidence score
- Shareable/downloadable palette card
- Local saved palettes

## Important Disclaimer

AuraPalette provides **style recommendations only**. It does not perform medical, dermatological, ethnic, racial, identity, age, gender, health, or biometric analysis. Results can vary depending on lighting, camera quality, filters, shadows, makeup, and image conditions.

## Recommended Stack

- Next.js with App Router
- TypeScript
- Tailwind CSS
- shadcn/ui or custom accessible components
- Framer Motion
- Zod
- Local image processing where possible
- LocalStorage or IndexedDB
- HTML Canvas for export
- Vitest, React Testing Library, Playwright

## Core Pages

```text
/
  Landing page

/upload
  Upload and analyze image

/results
  Results and recommendations

/saved
  Saved palettes and comparison

/privacy
  Privacy details and consent language
```

## Suggested Folder Structure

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
  components/
    layout/
    upload/
    analysis/
    results/
    saved/
    common/
  lib/
    analysis/
    recommendations/
    export/
    storage/
    validation/
    privacy/
    utils/
  types/
  tests/
```

## Setup

```bash
npx create-next-app@latest aurapalette --typescript --eslint --app
cd aurapalette
npm install framer-motion zod
```

Install and configure Tailwind/shadcn according to the current official setup instructions for your selected package manager.

## Environment Variables

Copy `.env.example` to `.env.local`.

```bash
cp .env.example .env.local
```

Server-side analysis is disabled by default.

## MVP Build Checklist

- [ ] Create layout and theme tokens
- [ ] Build landing page
- [ ] Build privacy page
- [ ] Build upload UI
- [ ] Add file validation
- [ ] Add camera capture fallback
- [ ] Add image preview
- [ ] Add local image analysis adapter
- [ ] Add recommendation engine
- [ ] Build results page
- [ ] Add downloadable palette card
- [ ] Add saved palettes
- [ ] Add compare palettes
- [ ] Add tests
- [ ] Run accessibility check
- [ ] Deploy

## Acceptance Criteria

The MVP is ready when:
- Users can upload/capture a valid image.
- The app previews and validates the image.
- The app generates style recommendations or clear errors.
- Low-confidence cases are handled honestly.
- Privacy disclaimers are visible.
- Results can be saved locally.
- Palette card can be exported.
- The UI is responsive, accessible, and polished.

## Documentation Map

- `prd.md` — Product requirements
- `design.md` — Design system and page layouts
- `details.md` — Technical architecture
- `schema.md` — Data models and examples
- `agent.md` — AI development agent rules
- `prompt.md` — Master prompt for app generation
- `API.md` — API route contracts
- `COMPONENTS.md` — Component inventory
- `SECURITY.md` — Security requirements
- `PRIVACY.md` — Privacy policy guidance
- `ACCESSIBILITY.md` — Accessibility requirements
- `TESTING.md` — Testing strategy
- `DEPLOYMENT.md` — Deployment plan
- `STYLE_GUIDE.md` — UI tokens and styling rules
- `ROADMAP.md` — Product roadmap
- `FEATURES.md` — Feature list
- `.env.example` — Environment template
- `CHANGELOG.md` — Change history
