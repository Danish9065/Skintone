import { AlertTriangle, Brain, Camera, Check, Clipboard, Download, Heart, Moon, Palette as PaletteIcon, RotateCcw, Shield, Sparkles, Sun, Trash2, Upload } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { PhotoGuidanceScreen } from "./components/PhotoGuidanceScreen";
import { TimingPanel } from "./components/TimingPanel";
import { analyzeImage } from "./lib/analysis/analyzeImage";
import { decodeImageFile, isImageDecodeError } from "./lib/analysis/decodeImage";
import { downloadPalettePng } from "./lib/export/exportPaletteCard";
import { paletteToCssVariables } from "./lib/export/cssVariables";
import { buildRecommendation } from "./lib/recommendations/recommendationEngine";
import { deletePalette, getSavedPalettes, savePalette, toggleFavorite } from "./lib/storage/savedResults";
import { safeStorage } from "./lib/storage/safeStorage";
import { maxUploadMb, validateImageFile } from "./lib/validation/schemas";
import { quickImageCheck, type QuickCheckResult } from "./ml/quality/quickImageCheck";
import { mostSevereWarnings } from "./ml/quality/warningMessages";
import { MODEL_META } from "./ml/modelMeta";
import { isModelUnavailableError } from "./ml/classifyUndertone";
import type { AnalysisResult, AppError, Recommendation, SavedPalette } from "./types";

type Page = "home" | "upload" | "results" | "saved" | "privacy" | "accuracy" | "model-card";

const privacyLine = "No image upload by default. Style suggestions only, based on this photo.";

export function App() {
  const [page, setPage] = useState<Page>("home");
  const [theme, setTheme] = useState(() => safeStorage.getItem("aurapalette.theme") ?? "light");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<AppError | null>(null);
  const [isAnalyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);
  const [saved, setSaved] = useState<SavedPalette[]>([]);
  const [actionStatus, setActionStatus] = useState<string | null>(null);
  const [quickCheck, setQuickCheck] = useState<QuickCheckResult | null>(null);
  const [quickCheckOverride, setQuickCheckOverride] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    safeStorage.setItem("aurapalette.theme", theme);
  }, [theme]);

  useEffect(() => setSaved(getSavedPalettes()), []);

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  const openPage = (next: Page) => {
    setPage(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const acceptFile = async (file: File) => {
    const validation = validateImageFile(file);
    if (validation) {
      setError(validation);
      return;
    }
    setError(null);
    setActionStatus(null);
    setSelectedFile(file);
    setAnalysis(null);
    setRecommendation(null);
    setQuickCheck(null);
    setQuickCheckOverride(false);
    try {
      const bitmap = await createQuickCheckSource(file);
      try {
        setQuickCheck(await quickImageCheck(bitmap));
      } finally {
        if ("close" in bitmap) bitmap.close();
      }
    } catch {
      setQuickCheck(null);
    }
  };

  const runAnalysis = async () => {
    if (!selectedFile) return;
    if (quickCheck && (quickCheck.tooDark || quickCheck.tooSmall) && !quickCheckOverride) {
      setError({
        code: "QUICK_CHECK_BLOCKED",
        userMessage: "This photo may be too dark or too small for a reliable estimate.",
        recoveryAction: "Retake with brighter light or continue manually if this is the best available photo."
      });
      return;
    }
    setAnalyzing(true);
    setError(null);
    try {
      const result = await analyzeImage(selectedFile);
      const nextRecommendation = buildRecommendation(result);
      setAnalysis(result);
      setRecommendation(nextRecommendation);
      openPage("results");
    } catch (error) {
      if (import.meta.env.DEV) console.error("[AuraPalette] Analysis failed", error);
      const decodeFailed = isImageDecodeError(error);
      const modelUnavailable = isModelUnavailableError(error);
      setError({
        code: decodeFailed ? "IMAGE_DECODE_FAILED" : modelUnavailable ? "MODEL_UNAVAILABLE" : "ANALYSIS_FAILED",
        userMessage: decodeFailed
          ? "We could not read this image in the browser."
          : modelUnavailable
            ? "The production undertone model is not available."
            : "We could not finish the image analysis in this browser.",
        recoveryAction: decodeFailed
          ? "Try a different JPEG, PNG, or WebP photo."
          : modelUnavailable
            ? "Add a validated undertone_classifier_v1.onnx model to public/models, or use development-only heuristic mode for private testing."
            : "Refresh the page, check your network connection, and try the photo again."
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const saveCurrent = () => {
    if (!analysis || !recommendation) return;
    const next = savePalette({ id: analysis.analysisId, createdAt: new Date().toISOString(), favorite: false, analysis, recommendation });
    setSaved(next);
    setActionStatus("Palette saved locally. The original photo was not stored.");
  };

  const resetForAnotherPhoto = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setError(null);
    setAnalysis(null);
    setRecommendation(null);
    setActionStatus(null);
    openPage("upload");
  };

  return (
    <div className="app">
      <Header page={page} onNavigate={openPage} theme={theme} setTheme={setTheme} />
      <main>
        {page === "home" && <HomePage onNavigate={openPage} />}
        {page === "upload" && (
          <UploadPage
            selectedFile={selectedFile}
            previewUrl={previewUrl}
            error={error}
            isAnalyzing={isAnalyzing}
            quickCheck={quickCheck}
            quickCheckOverride={quickCheckOverride}
            onFile={acceptFile}
            onRemove={() => {
              setSelectedFile(null);
              setError(null);
              setQuickCheck(null);
              setQuickCheckOverride(false);
            }}
            onContinueAnyway={() => {
              setQuickCheckOverride(true);
              setError(null);
            }}
            onAnalyze={runAnalysis}
          />
        )}
        {page === "results" && (
          <ResultsPage
            analysis={analysis}
            recommendation={recommendation}
            onNavigate={openPage}
            onSave={saveCurrent}
            onTryAnother={resetForAnotherPhoto}
            actionStatus={actionStatus}
            setActionStatus={setActionStatus}
          />
        )}
        {page === "saved" && (
          <SavedPage
            saved={saved}
            setSaved={setSaved}
            onNavigate={openPage}
          />
        )}
        {page === "privacy" && <PrivacyPage />}
        {page === "accuracy" && <AccuracyPage />}
        {page === "model-card" && <ModelCardPage />}
      </main>
      <Footer onNavigate={openPage} />
    </div>
  );
}

async function createQuickCheckSource(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if ("createImageBitmap" in window) {
    return window.createImageBitmap(file);
  }

  return decodeImageFile(file);
}

function Header({ page, onNavigate, theme, setTheme }: { page: Page; onNavigate: (page: Page) => void; theme: string; setTheme: (theme: string) => void }) {
  return (
    <header className="header">
      <button className="brand" onClick={() => onNavigate("home")} aria-label="Go to AuraPalette home">
        <span className="brand-mark"><PaletteIcon size={22} /></span>
        AuraPalette
      </button>
      <nav aria-label="Primary navigation">
        {(["upload", "saved", "privacy", "accuracy", "model-card"] as Page[]).map((item) => (
          <button key={item} className={page === item ? "nav-active" : ""} onClick={() => onNavigate(item)}>
            {navLabel(item)}
          </button>
        ))}
      </nav>
      <button className="icon-button" onClick={() => setTheme(theme === "light" ? "dark" : "light")} aria-label="Toggle light and dark mode">
        {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
      </button>
    </header>
  );
}

function HomePage({ onNavigate }: { onNavigate: (page: Page) => void }) {
  return (
    <section className="hero page-shell">
      <div className="hero-copy">
        <span className="eyebrow"><Shield size={16} /> Privacy-first color styling</span>
        <h1>Find colors that feel made for you</h1>
        <p>Upload a photo and receive style-focused color, outfit, makeup, and accessory suggestions based on the estimated visible color balance in that photo.</p>
        <div className="actions">
          <button className="primary" onClick={() => onNavigate("upload")}><Upload size={18} /> Analyze My Colors</button>
          <button className="secondary" onClick={() => onNavigate("saved")}><Heart size={18} /> Saved Palettes</button>
        </div>
        <p className="microcopy">{privacyLine}</p>
      </div>
      <div className="hero-card glass">
        <div className="floating-card">
          <span>Sample palette</span>
          <h2>Soft Mocha Autumn</h2>
          <div className="swatch-row">
            {["#F6E8D5", "#B98A5A", "#6F7445", "#C56F4D", "#287C78"].map((color) => <i key={color} style={{ background: color }} />)}
          </div>
          <div className="metric"><span>Confidence</span><strong>Medium</strong></div>
          <div className="metric"><span>Mode</span><strong>Local only</strong></div>
        </div>
      </div>
      <FeatureGrid />
    </section>
  );
}

function FeatureGrid() {
  const features = [
    ["Upload", "Drag, choose, or capture a photo with clear validation."],
    ["Analyze", "Local image processing estimates broad color direction."],
    ["Style", "Clothing, makeup, jewelry, hair, and seasonal palette guidance."],
    ["Save", "Keep derived palette results locally without storing photos."]
  ];
  return <div className="feature-grid">{features.map(([title, copy]) => <article className="glass" key={title}><h3>{title}</h3><p>{copy}</p></article>)}</div>;
}

function UploadPage(props: {
  selectedFile: File | null;
  previewUrl: string | null;
  error: AppError | null;
  isAnalyzing: boolean;
  onFile: (file: File) => void | Promise<void>;
  onRemove: () => void;
  onContinueAnyway: () => void;
  onAnalyze: () => void;
  quickCheck: QuickCheckResult | null;
  quickCheckOverride: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [guidanceDismissed, setGuidanceDismissed] = useState(false);
  const tips = ["Face or visible skin area", "Natural or neutral lighting", "No heavy filters", "Avoid deep shadows", "One person in frame", "Clear, steady image"];

  if (!guidanceDismissed) {
    return (
      <section className="page-shell two-column">
        <PhotoGuidanceScreen onContinue={() => setGuidanceDismissed(true)} />
        <aside className="glass checklist">
          <h2>Quality checklist</h2>
          {tips.map((tip) => (
            <p key={tip}>
              <Check size={18} /> {tip}
            </p>
          ))}
          <div className="notice">
            <Shield size={18} /> {privacyLine}
          </div>
        </aside>
      </section>
    );
  }

  return (
    <section className="page-shell two-column">
      <div>
        <span className="eyebrow"><Sparkles size={16} /> Upload · Analyze · Results</span>
        <h1 className="page-title">Upload a clear photo</h1>
        <p className="lead">Use natural light, avoid heavy filters, and keep one visible person in the image. Your photo stays in this browser.</p>
        <div
          className={`dropzone glass ${dragging ? "dragging" : ""}`}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            const file = event.dataTransfer.files[0];
            if (file) void props.onFile(file);
          }}
        >
          {props.previewUrl ? (
            <div className="preview">
              <img src={props.previewUrl} alt="Selected upload preview" />
              <div className="actions">
                <button className="secondary" onClick={() => inputRef.current?.click()}><Upload size={18} /> Replace</button>
                <button className="danger" onClick={props.onRemove}><Trash2 size={18} /> Remove</button>
              </div>
            </div>
          ) : (
            <>
              <Upload size={38} />
              <h2>Drop your image here</h2>
              <p>JPEG, PNG, or WebP under {maxUploadMb} MB.</p>
              <div className="actions">
                <button className="primary" onClick={() => inputRef.current?.click()}><Upload size={18} /> Choose Photo</button>
                <label className="secondary camera-label">
                  <Camera size={18} /> Camera
                  <input
                    hidden
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    capture="user"
                    onChange={(event) => {
                      const file = event.currentTarget.files?.[0];
                      if (file) void props.onFile(file);
                      else setCameraError("Camera capture is unavailable or blocked. You can upload a photo instead.");
                    }}
                  />
                </label>
              </div>
            </>
          )}
          <input ref={inputRef} hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => event.currentTarget.files?.[0] && void props.onFile(event.currentTarget.files[0])} />
        </div>
        {props.quickCheck && props.quickCheck.warnings.length > 0 && (
          <div className={`quick-check ${props.quickCheck.tooDark || props.quickCheck.tooSmall ? "blocking" : ""}`} role="status" aria-live="polite">
            {props.quickCheck.warnings.slice(0, 2).map((warning) => (
              <p key={warning}>
                <AlertTriangle size={16} /> {warning}
              </p>
            ))}
            {(props.quickCheck.tooDark || props.quickCheck.tooSmall) && !props.quickCheckOverride && (
              <button type="button" className="secondary" onClick={props.onContinueAnyway}>
                Continue anyway
              </button>
            )}
          </div>
        )}
        {props.error && <ErrorState error={props.error} />}
        {cameraError && <p className="error-text">{cameraError}</p>}
        <button className="primary wide" disabled={!props.selectedFile || props.isAnalyzing} onClick={props.onAnalyze}>
          <Sparkles size={18} /> {props.isAnalyzing ? "Building your palette..." : "Analyze Photo"}
        </button>
        {props.isAnalyzing && <AnalysisLoader />}
      </div>
      <aside className="glass checklist">
        <h2>Quality checklist</h2>
        {tips.map((tip) => <p key={tip}><Check size={18} /> {tip}</p>)}
        <div className="notice"><Shield size={18} /> {privacyLine}</div>
      </aside>
    </section>
  );
}

function AnalysisLoader() {
  return (
    <div className="loader glass" role="status" aria-live="polite">
      <span />
      <p>Preparing image · Checking quality · Estimating visible color · Building palette</p>
    </div>
  );
}

function ResultsPage({
  analysis,
  recommendation,
  onNavigate,
  onSave,
  onTryAnother,
  actionStatus,
  setActionStatus
}: {
  analysis: AnalysisResult | null;
  recommendation: Recommendation | null;
  onNavigate: (page: Page) => void;
  onSave: () => void;
  onTryAnother: () => void;
  actionStatus: string | null;
  setActionStatus: (status: string | null) => void;
}) {
  if (!analysis || !recommendation) return <EmptyState title="No result yet" copy="Analyze a photo first to see your palette." action={() => onNavigate("upload")} actionLabel="Upload photo" />;
  const cssText = paletteToCssVariables(recommendation.palette);
  const handleDownload = async () => {
    try {
      await downloadPalettePng(analysis, recommendation);
      setActionStatus("PNG download started.");
    } catch {
      setActionStatus("PNG export failed in this browser. Try again or use Copy Summary.");
    }
  };
  const handleCopy = async (text: string, label: string) => {
    const copied = await copyText(text);
    setActionStatus(copied ? `${label} copied.` : `${label} is selected in a temporary field. Press Ctrl/Cmd+C to copy it.`);
  };
  return (
    <section className="page-shell">
      <div className="result-top glass">
        <div>
          <span className="eyebrow"><Sparkles size={16} /> Estimated style palette</span>
          <h1 className="page-title">{recommendation.palette.name}</h1>
          <p>{recommendation.explanation}</p>
          <div className="result-status-row">
            <ConfidenceBadge label={analysis.confidence.label} />
            <span className="model-indicator"><Brain size={15} /> {analysis.usedMLModel ? "Prototype model active" : "Development heuristic mode"}</span>
          </div>
        </div>
        <Confidence score={analysis.confidence.score} label={analysis.confidence.label} />
      </div>
      {analysis.warnings.length > 0 && (
        <div className="warning-list" aria-label="Image quality warnings">
          {mostSevereWarnings(analysis.warnings).map((warning) => (
            <p className="warning-chip" key={warning.code}><AlertTriangle size={16} /> {warning.message}</p>
          ))}
          <p className="retake-suggestion">Retake suggestion: use natural light, one face in frame, and no heavy filters.</p>
        </div>
      )}
      <div className="result-grid">
        <PaletteCard analysis={analysis} recommendation={recommendation} />
        <RecommendationGrid recommendation={recommendation} />
      </div>
      <TimingPanel timings={analysis.meta.timings} />
      <div className="actions">
        <button type="button" className="primary" onClick={onSave}><Heart size={18} /> Save Palette</button>
        <button type="button" className="secondary" onClick={handleDownload}><Download size={18} /> Download PNG</button>
        <button type="button" className="secondary" onClick={() => handleCopy(summaryText(analysis, recommendation), "Summary")}><Clipboard size={18} /> Copy Summary</button>
        <button type="button" className="secondary" onClick={() => handleCopy(cssText, "CSS variables")}>Copy CSS Variables</button>
        <button type="button" className="secondary" onClick={onTryAnother}><RotateCcw size={18} /> Retake</button>
      </div>
      {actionStatus && <p className="action-status" role="status" aria-live="polite">{actionStatus}</p>}
    </section>
  );
}

function PaletteCard({ analysis, recommendation }: { analysis: AnalysisResult; recommendation: Recommendation }) {
  return (
    <article className="palette-card glass">
      <h2>{recommendation.palette.name}</h2>
      <p>Estimated visible {analysis.toneCategory.replace("-", " ")} direction · {analysis.undertoneResult.undertone} undertone estimate · {recommendation.palette.seasonalPalette}</p>
      <p className="model-indicator inline"><Brain size={15} /> {analysis.usedMLModel ? "Prototype model active" : "Development heuristic mode"}</p>
      <div className="color-grid">
        {recommendation.palette.colors.map((color) => (
          <button key={color.hex} className="color-chip" onClick={() => void copyText(color.hex)} aria-label={`Copy ${color.name} ${color.hex}`}>
            <span style={{ background: color.hex }} />
            <strong>{color.name}</strong>
            <small>{color.hex}</small>
          </button>
        ))}
      </div>
      <p className="microcopy">{analysis.disclaimers.join(" ")}</p>
    </article>
  );
}

function RecommendationGrid({ recommendation }: { recommendation: Recommendation }) {
  const groups = [
    ["Clothing", recommendation.clothing],
    ["Neutrals", recommendation.neutrals],
    ["Accents", recommendation.accents],
    ["Makeup", recommendation.makeup],
    ["Lipstick", recommendation.lipstick],
    ["Jewelry", recommendation.jewelry],
    ["Hair", recommendation.hair],
    ["Use Carefully", recommendation.carefulColors]
  ];
  return (
    <div className="recommendation-grid">
      {groups.map(([title, items]) => <article className="glass" key={title as string}><h3>{title as string}</h3><p>{(items as string[]).join(", ")}</p></article>)}
      {recommendation.occasions.map((occasion) => (
        <article className="glass occasion" key={occasion.name}>
          <h3>{occasion.name}</h3>
          <div className="mini-swatches">{occasion.colors.map((color) => <i key={color} style={{ background: color }} />)}</div>
          <p>{occasion.note}</p>
        </article>
      ))}
    </div>
  );
}

function SavedPage({ saved, setSaved, onNavigate }: { saved: SavedPalette[]; setSaved: (items: SavedPalette[]) => void; onNavigate: (page: Page) => void }) {
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const selected = saved.filter((item) => compareIds.includes(item.id));
  if (!saved.length) return <EmptyState title="No saved palettes yet" copy="Saved derived results appear here after you analyze a photo." action={() => onNavigate("upload")} actionLabel="Analyze your first photo" />;
  return (
    <section className="page-shell">
      <h1 className="page-title">Saved palettes</h1>
      <p className="lead">Only derived palette data is stored locally. Original photos are not saved.</p>
      <div className="saved-grid">
        {saved.map((item) => (
          <article className="glass saved-card" key={item.id}>
            <h2>{item.recommendation.palette.name}</h2>
            <p>{new Date(item.createdAt).toLocaleDateString()} · {item.analysis.confidence.label} confidence</p>
            <div className="swatch-row">{item.recommendation.palette.colors.slice(0, 5).map((color) => <i key={color.hex} style={{ background: color.hex }} />)}</div>
            <label className="compare"><input type="checkbox" checked={compareIds.includes(item.id)} onChange={(event) => setCompareIds(event.currentTarget.checked ? [...compareIds, item.id] : compareIds.filter((id) => id !== item.id))} /> Compare</label>
            <div className="actions">
              <button className="secondary" onClick={() => setSaved(toggleFavorite(item.id))}><Heart size={18} fill={item.favorite ? "currentColor" : "none"} /> Favorite</button>
              <button className="danger" onClick={() => setSaved(deletePalette(item.id))}><Trash2 size={18} /> Delete</button>
            </div>
          </article>
        ))}
      </div>
      <div className="glass compare-panel">
        <h2>Compare palettes</h2>
        {selected.length < 2 ? <p>Choose at least two saved palettes to compare colors and recommendations.</p> : <div className="saved-grid">{selected.map((item) => <PaletteCard key={item.id} analysis={item.analysis} recommendation={item.recommendation} />)}</div>}
      </div>
    </section>
  );
}

function PrivacyPage() {
  const points = [
    ["How images are handled", "Photos are decoded and analyzed locally in your browser by default. They are not uploaded automatically."],
    ["What is stored", "Saved palettes contain derived analysis and recommendation data only, not the original photo."],
    ["User controls", "You can remove the current image, delete saved palettes, and avoid saving anything."],
    ["Sensitive attributes", "AuraPalette does not infer race, ethnicity, gender, age, identity, health, or medical skin information."],
    ["Future data donation", "Any future data donation flow must require explicit consent before any image leaves the browser."],
    ["Limitations", "Lighting, camera quality, filters, shadows, and makeup can change results."],
    ["Scope", "AuraPalette provides style suggestions only and avoids medical, identity, or sensitive attribute claims."]
  ];
  return (
    <section className="page-shell">
      <span className="eyebrow"><Shield size={16} /> Privacy and trust</span>
      <h1 className="page-title">Your photo stays local by default</h1>
      <div className="privacy-grid">{points.map(([title, copy]) => <article className="glass" key={title}><h2>{title}</h2><p>{copy}</p></article>)}</div>
    </section>
  );
}

function AccuracyPage() {
  const points = [
    ["Photo-based estimate", "Results are based on this photo's visible color balance, not a permanent or exact skin tone measurement."],
    ["Image conditions", "Lighting, camera processing, filters, shadows, makeup, and compression can affect visible color."],
    ["Best input", "Use natural or neutral bright light, a centered face, clean lens, and no heavy filters."],
    ["Confidence", "Low confidence means the app found quality or sampling uncertainty and the result should be treated as tentative."],
    ["Style only", "Recommendations are for clothing, makeup, jewelry, and palette styling, not foundation matching or dermatology."]
  ];
  return (
    <section className="page-shell">
      <span className="eyebrow"><Sparkles size={16} /> About accuracy</span>
      <h1 className="page-title">Photo conditions shape the result</h1>
      <p className="lead">AuraPalette estimates broad visible color direction for style suggestions based on this photo. It avoids exact claims because photos can shift color dramatically.</p>
      <div className="privacy-grid">{points.map(([title, copy]) => <article className="glass" key={title}><h2>{title}</h2><p>{copy}</p></article>)}</div>
    </section>
  );
}

function ModelCardPage() {
  const readinessItems = [
    ["ONNX model present", "Not ready until public/models/undertone_classifier_v1.onnx exists and matches the five-label output contract."],
    ["Validation metrics present", "Not ready until held-out metrics are generated and reviewed."],
    ["Model card updated", "Ready only after the model card includes dataset sources, metrics, limitations, and version."],
    ["Dataset license reviewed", "Use commercial-compatible sources for future monetization; keep attribution records for CC BY data."],
    ["False-confident rate below gate", "Not ready until false confident results are measured and accepted for private beta."],
    ["Consented validation set", "Required before public accuracy claims; open data can bootstrap a prototype only."]
  ];
  const modelFacts = [
    ["Model", `${MODEL_META.undertone.name} · ${MODEL_META.undertone.version}`],
    ["Pipeline", `${MODEL_META.pipeline.version} · ${MODEL_META.pipeline.featureSchemaVersion}`],
    ["Intended use", MODEL_META.safety.intendedUse],
    ["Not intended", MODEL_META.safety.notIntendedUse.join(", ")],
    ["Input features", "Median Lab color, Lab variation, coverage, brightness, chroma/color cast, warm-cool ratio, highlight and shadow ratios, with optional zone features for future 16-feature models."],
    ["Evaluation status", "Prototype only. Real metrics require consented labeled data, held-out evaluation, and a reviewed false-confident-rate gate."],
    ["Dataset status", "No production training dataset is included in this repo. Open data may bootstrap a prototype, not public accuracy claims."],
    ["Known failure cases", "Low light, strong color casts, filters, heavy makeup, shadows, low coverage, no face detected, and unusual camera processing."]
  ];
  return (
    <section className="page-shell">
      <span className="eyebrow"><Brain size={16} /> Model card</span>
      <h1 className="page-title">Model and pipeline information</h1>
      <p className="lead">Private beta readiness depends on model evidence, not UI polish. AuraPalette should remain a style-estimate tool until a validated model and metrics are present.</p>
      <h2 className="section-heading">Readiness checklist</h2>
      <div className="privacy-grid">{readinessItems.map(([title, copy]) => <article className="glass" key={title}><h2>{title}</h2><p>{copy}</p></article>)}</div>
      <h2 className="section-heading">Model facts</h2>
      <div className="privacy-grid">{modelFacts.map(([title, copy]) => <article className="glass" key={title}><h2>{title}</h2><p>{copy}</p></article>)}</div>
    </section>
  );
}

function Confidence({ score, label }: { score: number; label: string }) {
  return <div className="confidence"><strong>{Math.round(score * 100)}%</strong><span>{label} confidence</span></div>;
}

function ConfidenceBadge({ label }: { label: AnalysisResult["confidence"]["label"] }) {
  const copy = {
    high: "Estimated with high confidence",
    medium: "Style estimate — moderate confidence",
    low: "Low confidence — try better lighting"
  };
  return <span className={`confidence-badge ${label}`}>{copy[label]}</span>;
}

function ErrorState({ error }: { error: AppError }) {
  return <div className="error-state" role="alert"><strong>{error.userMessage}</strong><span>{error.recoveryAction}</span></div>;
}

function EmptyState({ title, copy, action, actionLabel }: { title: string; copy: string; action: () => void; actionLabel: string }) {
  return <section className="page-shell empty"><div className="glass"><h1>{title}</h1><p>{copy}</p><button className="primary" onClick={action}>{actionLabel}</button></div></section>;
}

function Footer({ onNavigate }: { onNavigate: (page: Page) => void }) {
  return (
    <footer>
      <p>AuraPalette provides style suggestions only. Results may vary with image conditions.</p>
      <button onClick={() => onNavigate("privacy")}>Privacy</button>
      <button onClick={() => onNavigate("accuracy")}>Accuracy</button>
      <button onClick={() => onNavigate("model-card")}>Model Card</button>
    </footer>
  );
}

function navLabel(page: Page): string {
  if (page === "model-card") return "Model";
  if (page === "accuracy") return "Accuracy";
  return page[0].toUpperCase() + page.slice(1);
}

function summaryText(analysis: AnalysisResult, recommendation: Recommendation): string {
  return `${recommendation.palette.name}: estimated visible ${analysis.toneCategory} color direction, ${analysis.undertoneResult.undertone} undertone estimate, ${analysis.confidence.label} confidence. ${recommendation.explanation}`;
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the textarea fallback below.
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "true");
  textarea.style.position = "fixed";
  textarea.style.left = "-9999px";
  document.body.appendChild(textarea);
  textarea.select();
  try {
    return document.execCommand("copy");
  } catch {
    textarea.style.left = "16px";
    textarea.style.top = "16px";
    textarea.style.width = "min(90vw, 720px)";
    textarea.style.height = "180px";
    textarea.style.zIndex = "9999";
    textarea.focus();
    return false;
  } finally {
    if (textarea.parentElement && textarea.style.left === "-9999px") textarea.remove();
  }
}
