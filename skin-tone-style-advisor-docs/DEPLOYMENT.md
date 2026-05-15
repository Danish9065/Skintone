# Deployment Guide — AuraPalette

## 1. Deployment Targets

Recommended:
- Vercel
- Netlify
- Cloudflare Pages with compatible runtime
- Any Node-compatible hosting provider

For MVP, a static/edge-friendly deployment is preferred if server analysis is disabled.

## 2. Pre-Deployment Requirements

- [ ] Environment variables configured
- [ ] Lint passes
- [ ] Typecheck passes
- [ ] Unit tests pass
- [ ] E2E tests pass
- [ ] Production build passes
- [ ] Privacy page complete
- [ ] Accessibility basics checked
- [ ] No private test images committed
- [ ] No API keys in client bundle

## 3. Environment Variables

See `.env.example`.

Required for MVP:
```env
NEXT_PUBLIC_APP_NAME=AuraPalette
NEXT_PUBLIC_ENABLE_SERVER_ANALYSIS=false
```

Optional:
```env
AI_PROVIDER_API_KEY=
MAX_UPLOAD_MB=8
TEMP_IMAGE_RETENTION_SECONDS=0
```

## 4. Build Commands

```bash
npm install
npm run lint
npm run typecheck
npm run test
npm run build
```

## 5. Deployment Steps

### Vercel-style flow
1. Push repo to Git provider.
2. Import project.
3. Configure environment variables.
4. Deploy preview.
5. Test upload and export flows.
6. Test privacy page.
7. Promote to production.

### Netlify-style flow
1. Connect repo.
2. Set build command: `npm run build`.
3. Set publish/runtime according to framework adapter.
4. Configure environment variables.
5. Deploy preview.
6. Test core flows.
7. Promote to production.

## 6. Server Analysis Deployment

If server-side analysis is enabled:
- Enforce upload size limit at infrastructure and app layers.
- Use temporary storage only.
- Delete temporary files after processing.
- Do not log raw image data.
- Add rate limits.
- Monitor latency and failures.
- Document provider data handling.

## 7. Post-Deployment Checks

- [ ] Landing page loads.
- [ ] Upload route loads.
- [ ] Privacy route loads.
- [ ] Valid image upload works.
- [ ] Invalid file error works.
- [ ] Result page renders.
- [ ] PNG export works.
- [ ] Saved palettes persist locally.
- [ ] Clear saved palettes works.
- [ ] Mobile layout works.
- [ ] Dark mode works.

## 8. Monitoring

Track product metrics without storing images:
- Page views
- Upload started
- Upload validation failed
- Analysis completed
- Low confidence result
- Palette saved
- Palette exported
- Error code counts

Do not track:
- Raw images
- Face data
- Sensitive attributes
- Exact user identity unless user accounts are explicitly added with consent

## 9. Rollback Plan

If a production issue occurs:
1. Disable server analysis via environment flag if relevant.
2. Roll back to previous deployment.
3. Preserve privacy-first defaults.
4. Investigate error logs without image data.
5. Patch and redeploy.

## 10. Launch Checklist

- [ ] Domain configured
- [ ] HTTPS enabled
- [ ] Privacy page linked
- [ ] Accessibility review complete
- [ ] Error pages customized
- [ ] Open graph preview added
- [ ] Favicon added
- [ ] Analytics privacy-reviewed
- [ ] Backup rollback deployment available
- [ ] Final copy review complete
