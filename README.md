# AuraPalette

AuraPalette is a Vite + React + TypeScript implementation of the documentation in `skin-tone-style-advisor-docs/`.

The MVP is privacy-first and free to deploy: image validation, preview, basic local color analysis, recommendations, saving, comparison, and PNG export all happen in the browser. Original images are not uploaded or stored by default.

## Scripts

```bash
npm install
npm run dev
npm run typecheck
npm run test
npm run build
```

## Deployment

Use any free static host such as Netlify, Cloudflare Pages, or Vercel.

- Build command: `npm run build`
- Publish directory: `dist`
- Required paid services: none

## Important Limitations

AuraPalette provides style suggestions only. Results may vary with lighting, camera quality, filters, shadows, makeup, and image conditions. It does not perform medical, identity, ethnic, racial, age, gender, or biometric analysis.

For production undertone results, add a trained and evaluated `public/models/undertone_classifier_v1.onnx` model that matches the contract in `public/models/README.md`. Development can use heuristic mode, but production builds block model-based results when the ONNX model is missing unless `VITE_ALLOW_HEURISTIC=true` is explicitly set.

## Private Beta Readiness

AuraPalette is suitable for private beta only when it is presented as a style-estimate tool. Before public accuracy claims, complete the model-readiness checklist:

- ONNX model present
- validation metrics present
- model card updated
- dataset license reviewed
- false-confident-rate reviewed
- consented validation set created

Open datasets can bootstrap a prototype model, but they do not replace consented validation data.
