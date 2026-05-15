# API Documentation — AuraPalette

## 1. API Philosophy

AuraPalette should work locally by default. API routes are optional and should only be used for:
- Server-side AI/vision analysis
- Export generation if client export is insufficient
- Health checks
- Future authenticated cloud sync

Do not upload user images unless the user explicitly consents.

## 2. Routes

## `POST /api/analyze`

### Purpose
Analyze an uploaded image on the server only when server analysis is enabled and the user has consented.

### Request
Content type:
```text
multipart/form-data
```

Fields:
| Field | Type | Required | Notes |
|---|---|---:|---|
| `image` | File | Yes | JPEG, PNG, WebP |
| `consentToServerProcessing` | boolean | Yes | Must be true |
| `analysisMode` | string | Yes | `server-ai` |

### Successful Response
```json
{
  "success": true,
  "result": {
    "analysisId": "analysis_01HYXA2V9N0",
    "imageId": "temp_img_01HYX9V7Y5Z0",
    "mode": "server-ai",
    "createdAt": "2026-05-12T10:31:00.000Z",
    "toneCategory": "medium",
    "dominantSkinColorHex": "#B98268",
    "undertoneResult": {
      "undertone": "warm",
      "confidence": 0.71,
      "evidence": {
        "sampledColorHex": "#B98268",
        "notes": ["Visible samples lean warm under current lighting."]
      }
    },
    "confidence": {
      "score": 0.74,
      "label": "medium",
      "explanation": "Usable image with mild lighting uncertainty."
    },
    "seasonalPalette": "autumn",
    "warnings": [],
    "disclaimers": [
      "This is a style recommendation, not medical or biometric analysis."
    ]
  }
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "code": "NO_SKIN_DETECTED",
    "severity": "error",
    "userMessage": "We could not find enough visible skin area to create a confident palette. Try a clear photo in natural light.",
    "developerMessage": "Skin sample coverage below threshold.",
    "recoveryAction": {
      "label": "Try another photo",
      "action": "replace-image"
    }
  }
}
```

### Validation Rules
- Reject if consent is missing or false.
- Reject unsupported MIME types.
- Reject files over configured max size.
- Verify image can be decoded.
- Strip metadata if stored temporarily.
- Delete temporary file after response.

## `POST /api/export`

Optional. Prefer client-side export for MVP.

### Purpose
Generate a PDF or image report on the server if client export is insufficient.

### Request
```json
{
  "shareCard": {
    "title": "My AuraPalette",
    "paletteName": "Soft Mocha Autumn",
    "colors": [],
    "disclaimer": "Style suggestions only."
  },
  "format": "pdf"
}
```

### Response
```json
{
  "success": true,
  "downloadUrl": "/temporary/export/share_01HYXC9GNJ1.pdf",
  "expiresAt": "2026-05-12T11:00:00.000Z"
}
```

### Privacy
The export route should not require original image data.

## `GET /api/health`

### Response
```json
{
  "status": "ok",
  "app": "AuraPalette",
  "serverAnalysisEnabled": false
}
```

## 3. Rate Limiting

If server routes are enabled:
- Limit image analysis requests per IP/session.
- Return friendly error on rate limit.
- Never expose internal rate limit implementation details.

## 4. Security Requirements

- Validate all input with Zod or equivalent.
- Do not trust client MIME type alone.
- Avoid logging request bodies.
- Do not place uploads in public directories.
- Disable server analysis by default.
- Use explicit consent gate.
- Return typed errors.

## 5. API Acceptance Criteria

The API is acceptable when:
- Local MVP does not require server API.
- Server analysis rejects missing consent.
- Server analysis validates file type and size.
- Server never returns sensitive identity attributes.
- Errors are structured and user-friendly.
