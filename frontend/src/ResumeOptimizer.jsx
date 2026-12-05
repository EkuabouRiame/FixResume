import { API_URL } from "./apiConfig";
import { useState, useRef } from "react";
import axios from "axios";
import {
  Sparkles,
  Loader2,
  AlertCircle,
  Download,
  ShieldCheck
} from "lucide-react";
import "./ResumeOptimizer.css";
import ResumeStudio from "./ResumeStudio";

export default function ResumeOptimizer({ file, job, disabled }) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [reviewed, setReviewed] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);

  const previewRef = useRef(null);

  async function optimize() {
    if (!file) {
      setError("Please upload your resume first.");
      return;
    }

    setLoading(true);
    setError("");
    setData(null);
    setDraft("");
    setReviewed(false);

    const formData = new FormData();
    formData.append("resume", file);
    formData.append("job_description", job);

    try {
      const response = await axios.post(
        `${API_URL}/api/optimize`,
        formData,
        { timeout: 30000 }
      );

      const taskId = response.data.task_id;

      if (!taskId) {
        throw new Error("No AI task ID received.");
      }

      const deadline = Date.now() + 15 * 60 * 1000;
      let result = null;

      while (Date.now() < deadline) {

        await new Promise(resolve => setTimeout(resolve, 5000));

        const statusResponse = await axios.get(
          `${API_URL}/api/tasks/${encodeURIComponent(taskId)}`,
          { timeout: 15000 }
        );

        const task = statusResponse.data;

        if (task.status === "completed") {
          result = task.result;
          break;
        }

        if (task.status === "failed") {
          throw new Error(task.error || "AI optimization failed.");
        }
      }

      if (!result) {
        throw new Error("AI processing exceeded the waiting time.");
      }

      setData(result);
      setDraft(result.optimized_resume);

      setTimeout(() => {
        previewRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }, 200);

    } catch (err) {
      setError(
        err.response?.data?.error || err.message ||
        "AI optimization failed. Check Flask and Ollama."
      );
    } finally {
      setLoading(false);
    }
  }

  function downloadPDF() {
    if (!reviewed || !draft.trim()) return;

    const printWindow = window.open("", "_blank");

    if (!printWindow) {
      setError("Please allow browser pop-ups to export.");
      return;
    }

    printWindow.document.title = "Optimized Resume";

    const style = printWindow.document.createElement("style");

    style.textContent = `
      @page { size: A4; margin: 18mm; }
      body {
        font-family: Arial, sans-serif;
        font-size: 11pt;
        line-height: 1.6;
        color: #111827;
      }
      pre {
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        font: inherit;
      }
    `;

    printWindow.document.head.appendChild(style);

    const content = printWindow.document.createElement("pre");

    content.textContent = draft.replace(/\*\*/g, "");

    printWindow.document.body.appendChild(content);
    printWindow.focus();
    printWindow.print();
  }

  return (
    <div className="optimizer">

      {studioOpen && (
        <ResumeStudio
          initialText={draft}
          onClose={() => setStudioOpen(false)}
        />
      )}

      <button
        className="optimize-button"
        onClick={optimize}
        disabled={loading || disabled || !file}
      >
        {loading ? (
          <>
            <Loader2 className="spinner" size={20} />
            AI is improving your resume...
          </>
        ) : (
          <>
            <Sparkles size={20} />
            Auto Fix My Resume
          </>
        )}
      </button>

      {loading && (
        <div className="optimizer-loading">
          <strong>Generating your improved resume</strong>
          <p>
            Our AI engine is processing your document.
            This may take several minutes.
          </p>
        </div>
      )}

      {error && (
        <p className="error">
          <AlertCircle size={16} /> {error}
        </p>
      )}

      {data && (
        <div className="optimizer-result" ref={previewRef}>

          <h2>{data.ai_applied === false ? "Resume Review" : "AI Resume Optimization"}</h2>
          <p>{data.ai_applied === false ? "AI optimization was unsuccessful. Your original resume has been preserved for editing." : "Compare, review and edit your improved resume."}</p>

          <div className="optimizer-scores">

            <div>
              <small>Original Score</small>
              <strong>{data.original_score}/100</strong>
            </div>

            <div>
              <small>{data.ai_applied === false ? "Preserved Score" : "AI Draft Score"}</small>
              <strong>{data.optimized_score}/100</strong>
            </div>

            <div>
              <small>Score Change</small>
              <strong>
                {data.score_improvement > 0 ? "+" : ""}
                {data.score_improvement}
              </strong>
            </div>

          </div>

          <div className="optimizer-warning">
            <strong>Review required</strong>

            {(data.warnings || []).map((warning, index) => (
              <p key={index}>{warning}</p>
            ))}

            <p>
              Check your name, education, dates, skills,
              experience and projects against the original.
            </p>
          </div>

          <div className="optimizer-comparison">

            <div>
              <h3>Original Resume</h3>
              <textarea
                value={data.original_resume}
                readOnly
                aria-label="Original resume"
              />
            </div>

            <div>
              <h3>{data.ai_applied === false ? "Editable Resume" : "AI Improved Resume"}</h3>
              <textarea
                value={draft}
                aria-label="Editable improved resume"
                onChange={e => {
                  setDraft(e.target.value);
                  setReviewed(false);
                }}
              />
            </div>

          </div>

          <p className="optimizer-disclaimer">
            Scores are rule-based estimates for the generated
            draft before manual editing, not official ATS scores.
          </p>

          <label className="optimizer-review">
            <input
              type="checkbox"
              checked={reviewed}
              onChange={e => setReviewed(e.target.checked)}
            />
            <span>
              I have reviewed this resume and verified that all information is accurate.
            </span>
          </label>

          <button
            className="optimize-button"
            disabled={!reviewed || !draft.trim()}
            onClick={downloadPDF}
          >
            <Download size={20} />
            Print / Save as PDF
          </button>

          <button
            type="button"
            className="studio-open-button"
            disabled={!draft.trim()}
            onClick={() => setStudioOpen(true)}
          >
            <Sparkles size={20} />
            Open Design Studio
          </button>

          <small className="note">
            <ShieldCheck size={15} />
            {data.ai_applied === false ? "Original resume preserved" : `Generated locally using ${data.model}`}
          </small>

        </div>
      )}

    </div>
  );
}




