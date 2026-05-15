import { Camera, Check, Shield, Sparkles } from "lucide-react";

export function PhotoGuidanceScreen({ onContinue }: { onContinue: () => void }) {
  const checklist = [
    "Natural light or bright indoor light",
    "Face fully visible and centered",
    "No heavy filters or beauty mode",
    "No sunglasses",
    "Clean camera lens"
  ];

  return (
    <section className="photo-guidance glass" aria-labelledby="photo-guidance-title">
      <span className="eyebrow">
        <Camera size={16} /> Photo setup
      </span>
      <h2 id="photo-guidance-title">Start with a clear, neutral photo</h2>
      <div className="guidance-list">
        {checklist.map((item) => (
          <p key={item}>
            <Check size={18} /> {item}
          </p>
        ))}
      </div>
      <p className="notice guidance-notice">
        <Shield size={18} /> Your photo stays in this browser by default.
      </p>
      <button type="button" className="primary wide" onClick={onContinue}>
        <Sparkles size={18} /> Got it, continue
      </button>
    </section>
  );
}
