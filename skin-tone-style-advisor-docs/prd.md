# Product Requirements Document — Skin Tone Style Advisor

## 1. Product Overview

**Working name:** AuraPalette  
**Product type:** Privacy-first fashion-tech web application  
**Primary purpose:** Help users upload or capture a photo and receive styling-oriented color recommendations based on an estimated visible skin tone and undertone.

The product provides personalized recommendations for:
- Clothing colors
- Neutral and accent colors
- Makeup shades
- Lipstick shades
- Jewelry tones
- Hair color suggestions
- Colors to use carefully
- Seasonal palette direction
- Shareable/downloadable palette card

The app must frame results as **style guidance**, not medical, dermatological, racial, ethnic, biometric, or identity analysis.

## 2. Problem Statement

Many people struggle to choose flattering clothing, makeup, accessories, and color palettes. Existing advice is often generic, manual, or confusing. Users want a simple, visually attractive tool that provides a clear, personalized starting point.

The challenge is that photo-based color analysis can be affected by:
- Lighting temperature
- Shadows
- Camera quality
- Filters or beauty modes
- Background colors
- Makeup
- Multiple people in the image
- Low resolution or blur

The app must be useful while being honest about these limitations.

## 3. Target Users

### Primary users
- Fashion-conscious users who want outfit and color inspiration
- Makeup beginners choosing lipstick, blush, and foundation undertone guidance
- Online shoppers who want color confidence before buying
- Content creators who want shareable aesthetic/palette cards
- Professionals who want wardrobe suggestions for office or events

### Secondary users
- Stylists and beauty consultants using the app as a lightweight assistant
- E-commerce fashion or beauty platforms exploring personalization
- Designers testing color harmony ideas

## 4. User Personas

### Persona 1: The Everyday Style Explorer
- Wants easy outfit color suggestions
- Does not understand color theory
- Needs simple explanations and visual examples
- Values fast results and shareable cards

### Persona 2: The Makeup Beginner
- Wants lipstick, blush, and foundation undertone guidance
- Needs warnings that results are not skin diagnosis
- Wants shade families, not exact product matches

### Persona 3: The Fashion Content Creator
- Wants aesthetic palette names and social-media-ready output
- Likes premium visuals and downloadable cards
- May compare multiple looks/photos

### Persona 4: The Privacy-Conscious User
- Wants to know whether images are stored
- Prefers local processing
- Needs delete controls and clear consent language

## 5. Goals

### Product goals
1. Make color recommendation simple, visual, and trustworthy.
2. Deliver a premium, polished, mobile-first experience.
3. Provide useful styling suggestions without overclaiming accuracy.
4. Protect user privacy by default.
5. Allow users to save, compare, share, and revisit palettes.

### Business goals
1. Increase user engagement through shareable visual results.
2. Support future monetization through premium styling packs, shopping integrations, or stylist consultations.
3. Build a trustworthy brand in fashion-tech personalization.

### User goals
1. Upload a photo quickly.
2. Understand whether the image is suitable.
3. Receive clear styling recommendations.
4. Save or share a polished palette card.
5. Try another photo without friction.

## 6. Non-Goals

The product must not:
- Diagnose skin health or dermatological conditions.
- Identify race, ethnicity, gender, age, identity, or medical traits.
- Claim exact skin tone certainty.
- Claim professional makeup shade matching accuracy.
- Store user images without explicit consent.
- Replace professional stylist, dermatologist, or makeup artist advice.
- Recommend specific commercial products in MVP unless a verified product catalog is added later.

## 7. Key Assumptions

1. MVP uses browser-side image validation and may use local image processing where possible.
2. Any AI or computer vision model used must be verified during implementation for licensing, browser/server compatibility, and privacy implications.
3. Recommendations are generated from rule-based color families and palette mappings, not from guaranteed scientific or dermatological measurement.
4. Confidence score represents internal input/result quality, not absolute truth.
5. Saved palettes are stored locally by default using browser storage, not server storage.
6. Camera capture depends on browser and device support.
7. PDF/image export uses HTML Canvas or a client-side export library verified during implementation.

## 8. Main User Journeys

### Journey A: First-time user gets a palette
1. User lands on homepage.
2. User reads value proposition and privacy reassurance.
3. User clicks “Analyze My Colors.”
4. User uploads or captures a photo.
5. App shows image preview and quality checklist.
6. User starts analysis.
7. App validates image and performs analysis.
8. App shows confidence, undertone estimate, and recommendations.
9. User downloads or shares palette card.

### Journey B: Poor image quality
1. User uploads a dark or filtered photo.
2. App detects low quality signals or low confidence.
3. App explains likely issue: lighting, blur, shadows, filters, no visible skin, or multiple faces.
4. App gives photo retake tips.
5. User replaces image and tries again.

### Journey C: Saved palettes
1. User analyzes multiple photos.
2. User saves selected results locally.
3. User opens Saved Palettes page.
4. User compares palette cards.
5. User deletes old results.

### Journey D: Privacy-focused user
1. User opens Privacy page.
2. User sees how image processing works.
3. User sees storage choices.
4. User can delete current image/result.
5. User proceeds only after understanding the limitations.

## 9. Core Features

### 9.1 Image Upload
- Upload from device
- Drag-and-drop upload
- Optional camera capture
- Image preview
- Remove/replace image
- File type validation
- File size validation
- Image quality tips
- Clear accepted formats and limits

Recommended MVP limits:
- Accepted formats: JPEG, PNG, WebP
- Max size: 8 MB
- Min recommended resolution: 720 px on the shortest side
- Max processing dimension: resize long edge to 1600 px client-side

### 9.2 Skin Tone Analysis
The app should estimate:
- Dominant visible skin color
- Skin tone category
- Undertone: warm, cool, neutral, olive, or unknown
- Confidence score
- Image quality warnings

Required error handling:
- No usable image
- Unsupported file type
- File too large
- No visible skin detected
- Multiple people detected
- Poor lighting
- Heavy shadows
- Filters or strong color casts
- Image too blurry or too small

### 9.3 Color Recommendations
The result should include:
- Best clothing colors
- Neutral colors
- Accent colors
- Makeup shade families
- Lipstick shade families
- Foundation undertone guidance
- Jewelry suggestions
- Hair color suggestions
- Colors to avoid or use carefully
- Seasonal palette: Spring, Summer, Autumn, Winter, or neutral/mixed
- Personalized explanation

### 9.4 UX Features
- Three-step flow: Upload → Analyze → Results
- Premium landing page
- Animated loading state
- 3D glassmorphism cards
- Result reveal animation
- Skeleton loaders
- Responsive mobile-first layout
- Light/dark mode
- Save recent palettes locally
- Compare multiple palettes
- Copy result summary
- Download palette as PNG or PDF
- Export palette hex codes and CSS variables

### 9.5 Trust and Privacy
- Clear privacy message near upload
- No image storage by default
- Explicit consent for any optional storage
- Delete uploaded image action
- Style-only disclaimer
- No medical or biometric claims
- Low-confidence guidance instead of false certainty

## 10. Nice-to-Have Features

- “Find my aesthetic” quiz
- Outfit inspiration cards
- Makeup look suggestions
- Occasion-based palettes:
  - Office
  - Party
  - Casual
  - Wedding
  - Date night
- Seasonal wardrobe suggestions
- Before/after color preview
- Social media sharing preview
- Palette naming, for example “Soft Mocha Autumn”
- Favorites list
- Palette comparison
- Premium PDF report
- Optional stylist notes

## 11. Page Requirements

### Landing Page
Must include:
- Hero section
- Upload CTA
- How it works
- Feature highlights
- Privacy reassurance
- Example palette preview
- Testimonials placeholder
- FAQ
- Footer

### Upload / Analyze Page
Must include:
- Upload card
- Drag-and-drop zone
- Camera option
- Image preview
- Quality checklist
- Analyze button
- Privacy note
- Error messages

### Results Page
Must include:
- Skin tone summary
- Undertone result
- Confidence score
- Recommended palette
- Clothing colors
- Makeup shades
- Jewelry suggestions
- Colors to avoid
- Seasonal palette
- Share/download options
- Try another image button

### Saved Palettes Page
Must include:
- Recently analyzed palettes
- Favorite palettes
- Compare palettes
- Delete saved results

### Privacy Page
Must include:
- How images are handled
- What data is stored
- User controls
- Style-only disclaimer
- Consent language

## 12. Success Metrics

### Activation
- Upload started rate
- Upload completed rate
- Analysis completed rate
- Result viewed rate

### Engagement
- Palette saved rate
- Palette downloaded rate
- Palette shared rate
- Try another photo rate
- Saved Palettes return rate

### Quality
- Low-confidence result rate
- Error recovery rate
- User feedback score
- “Helpful recommendation” rating

### Performance
- Landing page load time
- Image validation time
- Analysis time
- Export generation time

### Trust
- Privacy page visits
- Delete image/result usage
- Consent completion rate if optional storage exists

## 13. Privacy Requirements

1. Default mode must avoid server image storage.
2. Images must not be stored without explicit consent.
3. Locally saved palettes should not include the original image by default.
4. If server-side AI analysis is used, the app must disclose:
   - What is uploaded
   - Where it is processed
   - Whether it is stored
   - How long it is retained
   - How users can delete it
5. Privacy language must be shown before upload/analyze.
6. The app must not infer sensitive identity attributes.

## 14. Accessibility Requirements

- WCAG-aware color contrast
- Keyboard-accessible upload and buttons
- Visible focus states
- Alt text for meaningful images
- ARIA labels for upload/camera controls
- Screen-reader friendly error messages
- Do not rely only on color to communicate meaning
- Respect reduced-motion preferences
- Touch targets at least 44x44 px

## 15. Performance Requirements

Recommended targets:
- Landing page interactive under 3 seconds on average modern mobile connection
- Image preview under 1 second after file selection for normal images
- Analysis response:
  - Local MVP: under 5 seconds after image decoding
  - Server/AI mode: show progress and timeout handling
- Export card generation under 3 seconds
- Avoid processing original full-size images when resized versions are sufficient

## 16. Risks and Limitations

| Risk | Impact | Mitigation |
|---|---:|---|
| Poor lighting causes inaccurate results | High | Confidence score, warnings, retake tips |
| Filters change skin color | High | Filter warning and disclaimers |
| Multiple people in photo | Medium | Ask user to upload one-person image |
| No visible skin | High | Show actionable error |
| Overclaiming accuracy | High | Use style-only language |
| Privacy concerns | High | Local-first, clear consent |
| Color advice feels generic | Medium | Use personalized explanations and occasion cards |
| Accessibility issues with low contrast | Medium | Test contrast and dark mode |

## 17. MVP Scope

### MVP must include
- Landing page
- Upload/analyze page
- Results page
- Privacy page
- Image upload and preview
- Client-side validation
- Basic local image processing or placeholder analysis adapter
- Rule-based recommendations
- Confidence scoring based on image quality and analysis quality
- Palette card download as PNG
- Local saved palettes
- Light/dark mode
- Accessibility baseline
- Robust error states

### MVP should not include
- User accounts
- Payment
- Product shopping recommendations
- Medical or dermatological claims
- Long-term cloud image storage
- Exact foundation shade matching
- Social login

## 18. Future Roadmap

### Phase 1 — MVP
- Upload, analyze, results
- Local saved palettes
- Export PNG
- Rule-based recommendations

### Phase 2 — Polished personalization
- Aesthetic quiz
- Occasion-based styling
- Palette comparison
- PDF export
- Improved image quality scoring

### Phase 3 — Optional AI enhancement
- Optional server-side AI analysis with explicit consent
- Better skin-region segmentation
- Better lighting warnings
- Human-readable explanation generation with guardrails

### Phase 4 — Commercial expansion
- User accounts
- Cloud sync with explicit consent
- Stylist marketplace
- Product catalog integration
- Affiliate-safe shopping links
- Premium detailed styling reports

## 19. Acceptance Criteria

The product is acceptable when:
- Users can upload or capture an image.
- The app validates file type, size, and image preview.
- The app returns style recommendations with confidence and disclaimers.
- Low-confidence cases are handled honestly.
- No identity, medical, or biometric claims are made.
- Results can be saved locally and exported.
- The UI feels premium, modern, 3D, and responsive.
- Privacy and accessibility requirements are implemented.
- Documentation clearly explains assumptions and limitations.
