# Security Requirements — AuraPalette

## 1. Security Goals

Protect users from:
- Unwanted image storage
- Accidental upload
- Unsafe file handling
- Sensitive data leakage
- API abuse
- Client-side key exposure

## 2. File Upload Security

Required:
- Validate MIME type.
- Validate file extension as secondary signal.
- Decode image before processing.
- Enforce max file size.
- Resize before heavy processing.
- Reject SVG for MVP to reduce script risk.
- Revoke object URLs after use.
- Never place uploaded files in public server folders.

## 3. Client-Side Security

- Do not expose private API keys in client code.
- Do not store original images in localStorage.
- Sanitize user-editable palette names/notes.
- Avoid injecting unsanitized HTML.
- Use safe download generation.
- Use Content Security Policy where practical.

## 4. Server-Side Security, If Used

- Require explicit consent for image upload.
- Use multipart parser with size limits.
- Validate file magic bytes.
- Store temporary files in non-public location.
- Delete temporary files after processing.
- Do not log raw images.
- Rate-limit analysis endpoint.
- Protect against repeated large uploads.
- Return generic server errors to users.

## 5. API Keys

- Store keys only in server environment variables.
- Never prefix private keys with `NEXT_PUBLIC_`.
- Rotate keys if exposed.
- Use least-privilege provider permissions.

## 6. Logging

Allowed logs:
- Error code
- Timestamp
- Route
- Duration
- Request size range
- Anonymous session ID if privacy-reviewed

Not allowed:
- Raw image
- Base64 image
- Face data
- Sensitive inferred attributes
- Exact personal identifiers unless user account system is explicitly implemented

## 7. Content Security Policy

Suggested starting point:
```text
default-src 'self';
img-src 'self' blob: data:;
media-src 'self' blob:;
script-src 'self';
style-src 'self' 'unsafe-inline';
connect-src 'self';
```

Adjust carefully for analytics, hosting, or AI provider needs.

## 8. Security Acceptance Criteria

Security is acceptable when:
- Invalid uploads are rejected.
- Original images are not stored by default.
- Server image analysis requires consent if enabled.
- No private keys are exposed.
- Temporary server files are deleted.
- Logs do not contain image data.
