import { useState, useMemo } from "react";
import {
  PDFViewer,
  PDFDownloadLink
} from "@react-pdf/renderer";

import {
  Download,
  X,
  LayoutTemplate,
  FileText,
  ShieldCheck
} from "lucide-react";

import ResumeTemplates from "./ResumeTemplates";
import {
  parseResume,
  RESUME_SECTIONS
} from "./resumeParser";

import "./ResumeStudio.css";

const TEMPLATES = [
  { id: "classic", name: "Classic ATS" },
  { id: "modern", name: "Modern Tech" },
  { id: "premium", name: "Premium" },
  { id: "minimal", name: "Minimalist" }
];

const COLORS = [
  "#111827",
  "#2563eb",
  "#0f766e",
  "#7c3aed",
  "#9f1239",
  "#334155"
];

export default function ResumeStudio({
  initialText,
  onClose
}) {
  const [resume, setResume] = useState(
    () => parseResume(initialText)
  );

  const [template, setTemplate] = useState("modern");
  const [accent, setAccent] = useState("#2563eb");
  const [font, setFont] = useState("Helvetica");
  const [reviewed, setReviewed] = useState(false);

  function updateField(key, value) {
    setResume(previous => ({
      ...previous,
      [key]: value
    }));

    setReviewed(false);
  }

  const document = useMemo(() => (
    <ResumeTemplates
      resume={resume}
      template={template}
      accent={accent}
      font={font}
    />
  ), [resume, template, accent, font]);

  const filename =
    (resume.name.trim() || "Professional")
      .replace(/[^a-zA-Z0-9_-]+/g, "_")
      + "_Resume.pdf";

  return (
    <div className="studio-overlay">

      <header className="studio-header">
        <div className="studio-brand">
          <LayoutTemplate size={25} />
          <div>
            <h2>FixResume Studio</h2>
            <small>Professional Resume Builder</small>
          </div>
        </div>

        <div className="studio-actions">

          {reviewed && resume.name.trim() ? (
            <PDFDownloadLink
              document={document}
              fileName={filename}
              className="studio-download"
            >
              {({ loading, error }) =>
                error ? "PDF generation failed" :
                loading ? "Preparing PDF..." :
                "Download PDF"
              }
            </PDFDownloadLink>
          ) : (
            <button
              className="studio-download"
              disabled
            >
              <Download size={18} />
              Download PDF
            </button>
          )}

          <button
            className="studio-close"
            onClick={onClose}
            aria-label="Close resume studio"
          >
            <X size={24} />
          </button>

        </div>
      </header>

      <div className="studio-workspace">

        <aside className="studio-sidebar">

          <h3>Resume Templates</h3>
          <p>Choose your professional design.</p>

          <div className="studio-template-grid">

            {TEMPLATES.map(item => (
              <button
                key={item.id}
                className={
                  "studio-template " +
                  (template === item.id ? "selected" : "")
                }
                onClick={() => setTemplate(item.id)}
              >
                <div
                  className={
                    "template-thumbnail " + item.id
                  }
                  style={{ "--template-accent": accent }}
                >
                  <div className="thumbnail-name" />
                  <div className="thumbnail-contact" />

                  {[1, 2, 3, 4].map(n => (
                    <div
                      className="thumbnail-section"
                      key={n}
                    >
                      <div className="thumbnail-heading" />
                      <div className="thumbnail-line" />
                      <div className="thumbnail-line short" />
                      <div className="thumbnail-line" />
                    </div>
                  ))}
                </div>

                <span>{item.name}</span>
              </button>
            ))}

          </div>

          <div className="studio-customize">

            <h3>Customize Design</h3>

            <label>Accent Colour</label>

            <div className="studio-colors">
              {COLORS.map(color => (
                <button
                  key={color}
                  aria-label={"Accent " + color}
                  className={
                    accent === color ? "active" : ""
                  }
                  style={{ backgroundColor: color }}
                  onClick={() => setAccent(color)}
                />
              ))}
            </div>

            <label htmlFor="studio-font">
              Font Family
            </label>

            <select
              id="studio-font"
              value={font}
              onChange={e => setFont(e.target.value)}
            >
              <option value="Helvetica">
                Helvetica
              </option>
              <option value="Times-Roman">
                Times New Roman Style
              </option>
              <option value="Courier">
                Courier
              </option>
            </select>

          </div>

          <div className="studio-privacy">
            <ShieldCheck size={20} />
            <p>
              Your resume is processed locally.
              No external AI API is required.
            </p>
          </div>

        </aside>

        <main className="studio-editor">

          <h3>
            <FileText size={20} />
            Edit Resume
          </h3>

          <p>
            Verify all information before downloading.
          </p>

          <div className="studio-field">
            <label htmlFor="studio-name">Full Name</label>
            <input
              id="studio-name"
              value={resume.name}
              onChange={e =>
                updateField("name", e.target.value)
              }
              placeholder="Your full name"
            />
          </div>

          <div className="studio-field">
            <label htmlFor="studio-title">
              Professional Title
            </label>
            <input
              id="studio-title"
              value={resume.title}
              onChange={e =>
                updateField("title", e.target.value)
              }
              placeholder="e.g. Software Developer"
            />
          </div>

          <div className="studio-field">
            <label htmlFor="studio-contact">
              Contact Information
            </label>
            <textarea
              id="studio-contact"
              rows={4}
              value={resume.contact}
              onChange={e =>
                updateField("contact", e.target.value)
              }
            />
          </div>

          {RESUME_SECTIONS.map(([key, label]) => (
            <details
              className="studio-section"
              key={key}
            >
              <summary>{label}</summary>

              <textarea
                aria-label={label}
                rows={6}
                value={resume[key]}
                onChange={e =>
                  updateField(key, e.target.value)
                }
                placeholder={"Enter " + label.toLowerCase()}
              />
            </details>
          ))}

          <label className="studio-review">
            <input
              type="checkbox"
              checked={reviewed}
              onChange={e =>
                setReviewed(e.target.checked)
              }
            />

            <span>
              I have verified my name, contact details,
              education, dates, skills, experience and
              all other resume information.
            </span>
          </label>

        </main>

        <section className="studio-preview">

          <div className="studio-preview-header">
            <h3>Live Resume Preview</h3>
            <span>A4 Document</span>
          </div>

          <PDFViewer
            width="100%"
            height="100%"
            showToolbar={false}
          >
            {document}
          </PDFViewer>

        </section>

      </div>

    </div>
  );
}
