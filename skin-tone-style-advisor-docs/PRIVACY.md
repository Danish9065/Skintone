# Privacy Documentation — AuraPalette

## 1. Plain-Language Summary

AuraPalette is designed to be privacy-first. The app should process images locally where possible and should not store uploaded images by default.

The app creates style recommendations from visible color information in the image. It does not identify users, diagnose skin conditions, or infer race, ethnicity, gender, age, health, or identity.

## 2. What the App Uses

The app may use:
- The uploaded or captured image during the active analysis session
- Derived color information, such as estimated dominant visible skin color
- Derived palette and recommendation data
- Saved palette metadata if the user chooses to save a result locally

## 3. What the App Must Not Do by Default

The app must not:
- Store original images
- Upload images to a server without explicit consent
- Use images for training
- Sell or share image data
- Identify the user
- Infer sensitive personal attributes
- Claim medical or biometric analysis

## 4. Local Processing

Preferred MVP behavior:
1. User selects or captures image.
2. Browser validates the image.
3. Browser processes a resized version.
4. Browser generates style recommendations.
5. Original image is removed from active memory when user deletes/replaces it or leaves the flow.
6. Saved palettes contain derived data only, not the original image.

## 5. Server-Side Processing, If Added

If server-side or AI analysis is added:
- The app must ask for explicit consent before upload.
- The app must explain why server processing is needed.
- The app must state retention duration.
- Temporary images should be deleted after processing.
- Raw image data must not be logged.
- Users must be able to delete stored data if storage exists.
- The privacy page must be updated before release.

Suggested consent text:
> I agree to send this image for temporary analysis. I understand it will be used only to generate style recommendations and will not be stored unless I explicitly choose to save it.

## 6. Stored Data

### Local-only saved result
Stored locally:
- Palette name
- Estimated tone category
- Estimated undertone
- Confidence score
- Color recommendations
- Timestamp
- Favorite status
- Optional user note

Not stored:
- Original uploaded image
- Face image
- Camera stream
- Identity information

## 7. User Controls

Users must be able to:
- Remove selected image
- Replace selected image
- Delete current result
- Delete saved palettes
- Clear all local saved results
- Decline server processing if optional AI mode exists

## 8. Privacy Copy for Upload Page

Use copy similar to:
> Your photo is used to generate style suggestions. By default, AuraPalette does not store your image. Results are estimates and may vary based on lighting, camera quality, filters, and shadows.

## 9. Privacy Copy for Results Page

Use copy similar to:
> This result is a styling estimate based on this image. It is not medical, dermatological, biometric, or identity analysis.

## 10. Data Retention

MVP:
- Images: not retained
- Derived palette results: retained locally only if user saves them
- Local saved results: retained until user deletes them or clears browser storage

Optional server:
- Temporary upload retention should be as short as possible.
- A retention value of 0 seconds after response is preferred.
- Any longer retention must be justified and visible to users.

## 11. Sensitive Attributes

The app must not infer or output:
- Race
- Ethnicity
- Gender
- Age
- Health status
- Skin disease
- Identity
- Biometric identifiers

## 12. Privacy Acceptance Criteria

Privacy implementation is acceptable when:
- Image storage is off by default.
- Upload does not happen without user action.
- Server analysis requires consent if enabled.
- Users can delete local saved results.
- No original images are saved in localStorage.
- Disclaimers appear before and after analysis.
- No sensitive attribute claims appear anywhere in the UI.
