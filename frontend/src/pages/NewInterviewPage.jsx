import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Input, Select, Textarea, Chip } from "../atoms";
import { GenerationProgress, GEN_STEPS } from "../molecules";
import { tokens, OPTIONS } from "../utils/tokens";

const t = tokens;
const f = t.fontFamily;

export default function NewInterviewPage({ onAddInterview, onNotify }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ company: "", website: "", location: "", industry: "", size: "", contact: "", contactEmail: "", purpose: "", tone: "Professional", context: "", questionCount: 8 });
  const [focuses, setFocuses] = useState([]);
  const [files, setFiles] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [genStep, setGenStep] = useState(0);
  const [genDone, setGenDone] = useState(false);
  const cancelledRef = useRef(false);

  const set = (key) => (e) => setForm((p) => ({ ...p, [key]: e.target.value }));
  const toggleFocus = (f) => setFocuses((p) => p.includes(f) ? p.filter((x) => x !== f) : [...p, f]);

  const makeInterview = () => {
    const newId = `int-${Date.now()}`;
    onAddInterview({
      id: newId,
      company: form.company,
      location: form.location || "Texas",
      contact: form.contact?.split(",")[0]?.trim() || "",
      title: form.contact?.split(",")[1]?.trim() || "",
      contactEmail: form.contactEmail,
      industry: form.industry || "Other",
      date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      questions: form.questionCount,
    });
    onNotify?.({
      title: `${form.company} materials ready`,
      time: "Just now",
      link: `/interview/${newId}`,
    });
    return newId;
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setGenDone(false);
    cancelledRef.current = false;

    for (let i = 0; i < GEN_STEPS.length; i++) {
      if (cancelledRef.current) return; // user went to dashboard, stop
      setGenStep(i);
      await new Promise((r) => setTimeout(r, 700 + Math.random() * 1000));
    }

    if (cancelledRef.current) return; // check again after last step
    makeInterview();
    setGenDone(true);
  };

  const handleGoToDashboard = () => {
    // Cancel the in-progress generation loop
    cancelledRef.current = true;

    // Add interview after a short delay to simulate background processing
    setTimeout(() => {
      makeInterview();
    }, 4000);

    navigate("/");
  };

  // ── Generating screen ──
  if (generating && !genDone) {
    return (
      <div className="animate-fadeIn">
        <GenerationProgress companyName={form.company} step={genStep} />
        <div style={{ textAlign: "center", marginTop: 24 }}>
          <p style={{ fontSize: 14, color: t.dark3, fontFamily: f, marginBottom: 16 }}>This may take a few minutes.</p>
          <Button variant="secondary" onClick={handleGoToDashboard}>
            Go to Dashboard — we'll notify you when ready
          </Button>
        </div>
      </div>
    );
  }

  // ── Generation complete screen ──
  if (generating && genDone) {
    return (
      <div className="animate-fadeIn" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
        <div style={{ textAlign: "center", maxWidth: 440 }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>✓</div>
          <h2 style={{ fontSize: 24, fontWeight: 800, color: t.dark1, fontFamily: f, margin: "0 0 8px" }}>Materials Ready</h2>
          <p style={{ fontSize: 15, color: t.dark3, fontFamily: f, lineHeight: 1.6, marginBottom: 28 }}>
            Interview materials for <strong>{form.company}</strong> have been generated successfully.
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
            <Button variant="secondary" onClick={() => navigate("/")}>Go to Dashboard</Button>
            <Button onClick={() => navigate(`/interview/int-${Date.now() - 100}`)}>View Interview</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <section aria-labelledby="new-heading" className="animate-fadeIn" style={{ maxWidth: 640 }}>
      <nav aria-label="Breadcrumb">
        <button onClick={() => navigate("/")} style={{ fontFamily: f, fontSize: 14, color: t.dark3, background: "none", border: "none", cursor: "pointer", marginBottom: 16 }}>
          ‹ Back to Dashboard
        </button>
      </nav>

      <h1 id="new-heading" style={{ fontSize: 30, fontWeight: 800, color: t.dark1, fontFamily: f, letterSpacing: -0.5, margin: "0 0 4px" }}>
        New Interview
      </h1>
      <p style={{ fontSize: 14, color: t.dark3, fontFamily: f, margin: "0 0 32px" }}>
        Enter company details and the AI will prepare your materials.
      </p>

      {/* Card: Company Info */}
      <fieldset style={{ background: t.surface, borderRadius: 14, border: "1px solid rgba(0,0,0,0.06)", padding: 28, marginBottom: 16 }}>
        <legend style={{ fontSize: 11, fontWeight: 700, color: t.dark3, fontFamily: f, letterSpacing: 1.2, textTransform: "uppercase", padding: "0 4px" }}>
          Company Information
        </legend>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginTop: 8 }}>
          <div style={{ gridColumn: "1/-1" }}>
            <Input label="Company Name" required value={form.company} onChange={set("company")} placeholder="e.g. Petrolia Energy Corp" />
          </div>
          <Input label="Website" value={form.website} onChange={set("website")} placeholder="e.g. petrolia-energy.com" />
          <Input label="Location" value={form.location} onChange={set("location")} placeholder="e.g. Houston, TX" />
          <Select label="Industry" options={OPTIONS.industries} placeholder="Select industry" value={form.industry} onChange={set("industry")} />
          <Select label="Company Size" options={OPTIONS.sizes} placeholder="Select size" value={form.size} onChange={set("size")} />
          <div style={{ gridColumn: "1/-1" }}>
            <Input label="Key Contact" value={form.contact} onChange={set("contact")} placeholder="e.g. Sarah Mitchell, VP Operations" />
          </div>
          <div style={{ gridColumn: "1/-1" }}>
            <Input label="Interviewee Email" type="email" value={form.contactEmail} onChange={set("contactEmail")} placeholder="e.g. sarah.mitchell@petrolia.com" hint="We'll send the interviewee packet to this address" />
          </div>
        </div>

        {/* File Upload */}
        <div style={{ marginTop: 18 }}>
          <label style={{ fontSize: 13, fontWeight: 600, color: t.dark2, fontFamily: f, display: "block", marginBottom: 10 }}>Upload Documents</label>
          <p style={{ fontSize: 12, color: t.dark3, fontFamily: f, marginBottom: 10 }}>Add any relevant files — annual reports, press releases, company briefs, LinkedIn profiles, etc.</p>
          <div
            style={{
              border: "2px dashed rgba(0,0,0,0.12)", borderRadius: t.radius.lg,
              padding: files.length > 0 ? "16px 20px" : "32px 20px",
              textAlign: "center", cursor: "pointer", transition: t.transition.fast,
              background: t.bg,
            }}
            onClick={() => document.getElementById("file-upload").click()}
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.style.borderColor = t.maroon; e.currentTarget.style.background = t.maroonLight; }}
            onDragLeave={(e) => { e.currentTarget.style.borderColor = "rgba(0,0,0,0.12)"; e.currentTarget.style.background = t.bg; }}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.style.borderColor = "rgba(0,0,0,0.12)";
              e.currentTarget.style.background = t.bg;
              const dropped = Array.from(e.dataTransfer.files);
              setFiles(prev => [...prev, ...dropped]);
            }}
          >
            <input
              id="file-upload" type="file" multiple
              accept=".pdf,.doc,.docx,.txt,.csv,.xlsx,.png,.jpg,.jpeg"
              style={{ display: "none" }}
              onChange={(e) => setFiles(prev => [...prev, ...Array.from(e.target.files)])}
            />
            {files.length === 0 ? (
              <>
                <div style={{ fontSize: 28, marginBottom: 8, opacity: 0.4 }}>📎</div>
                <div style={{ fontSize: 14, fontWeight: 600, color: t.dark2, fontFamily: f }}>
                  Drop files here or <span style={{ color: t.maroon }}>browse</span>
                </div>
                <div style={{ fontSize: 12, color: t.dark3, fontFamily: f, marginTop: 4 }}>
                  PDF, DOC, XLSX, images · Max 10MB each
                </div>
              </>
            ) : (
              <div style={{ textAlign: "left" }}>
                {files.map((file, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0", borderBottom: i < files.length - 1 ? "1px solid rgba(0,0,0,0.06)" : "none" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ fontSize: 16 }}>📄</span>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: t.dark1, fontFamily: f }}>{file.name}</div>
                        <div style={{ fontSize: 11, color: t.dark3, fontFamily: f }}>{(file.size / 1024).toFixed(0)} KB</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setFiles(prev => prev.filter((_, j) => j !== i)); }}
                      aria-label={`Remove ${file.name}`}
                      style={{ background: "none", border: "none", cursor: "pointer", fontSize: 16, color: t.dark3, padding: 4 }}
                    >✕</button>
                  </div>
                ))}
                <div style={{ marginTop: 10, fontSize: 12, color: t.maroon, fontWeight: 600, fontFamily: f, cursor: "pointer" }}>+ Add more files</div>
              </div>
            )}
          </div>
        </div>
      </fieldset>

      {/* Card: Context */}
      <fieldset style={{ background: t.surface, borderRadius: 14, border: "1px solid rgba(0,0,0,0.06)", padding: 28, marginBottom: 16 }}>
        <legend style={{ fontSize: 11, fontWeight: 700, color: t.dark3, fontFamily: f, letterSpacing: 1.2, textTransform: "uppercase", padding: "0 4px" }}>
          Context & Preferences
        </legend>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginTop: 8 }}>
          <Select label="Purpose" options={OPTIONS.purposes} placeholder="Select purpose" value={form.purpose} onChange={set("purpose")} />
          <Select label="Tone" options={OPTIONS.tones} value={form.tone} onChange={set("tone")} />
          <div style={{ gridColumn: "1/-1" }}>
            <Textarea label="Additional Context" value={form.context} onChange={set("context")} placeholder="Anything the AI should focus on..." />
          </div>
        </div>

        {/* Focus Areas */}
        <div role="group" aria-label="Focus areas" style={{ marginTop: 18 }}>
          <label style={{ fontSize: 13, fontWeight: 600, color: t.dark2, fontFamily: f, display: "block", marginBottom: 10 }}>Focus Areas</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {OPTIONS.focuses.map((fc) => (
              <Chip key={fc} label={fc} selected={focuses.includes(fc)} onClick={() => toggleFocus(fc)} />
            ))}
          </div>
        </div>

        {/* Question Count */}
        <div style={{ marginTop: 18 }}>
          <label htmlFor="q-count" style={{ fontSize: 13, fontWeight: 600, color: t.dark2, fontFamily: f, display: "block", marginBottom: 8 }}>
            Number of Questions: <strong style={{ color: t.maroon }}>{form.questionCount}</strong>
          </label>
          <input
            id="q-count" type="range" min={6} max={12} value={form.questionCount}
            onChange={(e) => setForm((p) => ({ ...p, questionCount: +e.target.value }))}
            aria-valuemin={6} aria-valuemax={12} aria-valuenow={form.questionCount}
            style={{ width: "100%", accentColor: t.maroon }}
          />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: t.gray1, fontFamily: f, marginTop: 2 }}>
            <span>6</span><span>12</span>
          </div>
        </div>
      </fieldset>

      {/* Actions */}
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, marginTop: 24 }}>
        <Button variant="secondary" onClick={() => navigate("/")}>Cancel</Button>
        <Button onClick={handleGenerate} disabled={!form.company.trim()}>✦ Generate Interview Materials</Button>
      </div>
    </section>
  );
}
