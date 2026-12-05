import PrivacyNotice from "./PrivacyNotice";
import { API_URL } from "./apiConfig";

import { useState, useRef } from "react";
import axios from "axios";
import {
  FileCheck2,
  UploadCloud,
  Sparkles,
  Target,
  Lightbulb,
  ChartNoAxesCombined,
  ArrowRight,
  FileText,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import "./App.css";
import ResumeOptimizer from "./ResumeOptimizer";



export default function App() {
  const [file, setFile] = useState(null);
  const [job, setJob] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const input = useRef(null);
  const resultRef = useRef(null);

  function selectFile(f) {
    if (!f || loading) return;

    if (!f.name.toLowerCase().endsWith(".pdf")) {
      setError("Please select a PDF file.");
      return;
    }

    if (f.size > 10 * 1024 * 1024) {
      setError("Maximum file size is 10 MB.");
      return;
    }

    setFile(f);
    setResult(null);
    setError("");
  }

  async function analyze() {
    if (!file) {
      setError("Please upload your resume first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    const formData = new FormData();
    formData.append("resume", file);
    formData.append("job_description", job);

    try {
      const response = await axios.post(
        `${API_URL}/api/analyze`,
        formData,
        { timeout: 60000 }
      );

      setResult(response.data.analysis);

      setTimeout(() => {
        resultRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 150);

    } catch (err) {
      setError(
        err.response?.data?.error ||
        "Unable to connect to the backend. Make sure Flask is running."
      );
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setFile(null);
    setJob("");
    setResult(null);
    setError("");

    if (input.current) {
      input.current.value = "";
    }

    document.getElementById("analyzer")
      ?.scrollIntoView({ behavior: "smooth" });
  }

  const scoreColor = result
    ? result.resume_score >= 80
      ? "#059669"
      : result.resume_score >= 60
      ? "#2563eb"
      : result.resume_score >= 40
      ? "#d97706"
      : "#dc2626"
    : "#2563eb";

  const maxScores = {
    "Contact Information": 15,
    "Education": 15,
    "Technical and Professional Skills": 25,
    "Experience and Projects": 20,
    "Professional Summary": 10,
    "Content Length": 10,
    "Certifications": 5,
  };

  return (
    <div className="app">

      <header>
        <div className="navbar">
          <a className="logo" href="#">
            <div className="logo-icon">
              <FileCheck2 />
            </div>
            Fix<span>Resume</span>
          </a>

          <nav>
            <a href="#">Home</a>
            <a href="#features">Features</a>
            <a href="#about">About</a>
          </nav>

          <a className="primary-button" href="#analyzer">
            Get Started <ArrowRight size={16} />
          </a>
        </div>
      </header>

      <main>

        <section className="hero">
          <div className="tag">
            <Sparkles size={16} />
            Smart Resume Analyzer
          </div>

          <h1>
            Fix Your Resume.
            <br />
            <span>Unlock Your Career.</span>
          </h1>

          <p className="subtitle">
            Discover your strengths, identify missing skills,
            and improve your resume for your next opportunity.
          </p>

          <div className="analyzer" id="analyzer">

            <div
              className="upload"
              onDragOver={e => e.preventDefault()}
              onDrop={e => {
                e.preventDefault();
                selectFile(e.dataTransfer.files[0]);
              }}
            >
              <input
                type="file"
                accept=".pdf"
                hidden
                ref={input}
                disabled={loading}
                onChange={e => selectFile(e.target.files[0])}
              />

              {file ? (
                <>
                  <FileText size={42} color="#2563eb" />
                  <h3>{file.name}</h3>
                  <p>{(file.size / 1024).toFixed(1)} KB</p>

                  <button
                    className="remove"
                    disabled={loading}
                    onClick={() => {
                      setFile(null);
                      setResult(null);
                      setError("");
                      input.current.value = "";
                    }}
                  >
                    <X size={16} /> Remove
                  </button>
                </>
              ) : (
                <>
                  <div className="upload-icon">
                    <UploadCloud size={36} />
                  </div>

                  <h3>Upload your resume</h3>
                  <p>Drag and drop your PDF file here</p>

                  <button
                    className="browse"
                    onClick={() => input.current.click()}
                  >
                    Browse File
                  </button>

                  <small>PDF only - Maximum 10 MB</small>
                </>
              )}
            </div>

            <label htmlFor="job">
              Job Description (Optional)
            </label>

            <textarea
              id="job"
              placeholder="Paste your target job description here..."
              value={job}
              disabled={loading}
              onChange={e => {
                setJob(e.target.value);
                setResult(null);
              }}
            />

            {error && (
              <p className="error">
                <AlertCircle size={16} /> {error}
              </p>
            )}

            <button
              className="analyze"
              onClick={analyze}
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="spinner" size={20} />
                  Analyzing Resume...
                </>
              ) : (
                <>
                  <Sparkles size={20} />
                  Analyze My Resume
                  <ArrowRight size={18} />
                </>
              )}
            </button>

            <ResumeOptimizer
              key={JSON.stringify([file?.name, file?.size, file?.lastModified, job])}
              file={file}
              job={job}
              disabled={loading}
            />

            <PrivacyNotice />
          <small className="note">
              <ShieldCheck size={15} />
              Free analysis - No sign-up required
            </small>
          </div>
        </section>

        {result && (
          <section className="results" ref={resultRef}>

            <div className="results-header">
              <div>
                <div className="tag">
                  <CheckCircle2 size={16} />
                  Analysis Complete
                </div>

                <h2>Your Resume Report</h2>
                <p>Review your strengths and areas for improvement.</p>
              </div>

              <button className="browse" onClick={reset}>
                <RefreshCw size={16} /> Analyze Another
              </button>
            </div>

            <div className="score-grid">

              <div className="result-card score-card">
                <h3>Resume Score</h3>

                <div
                  className="score-ring"
                  style={{
                    background: `conic-gradient(
                      ${scoreColor} ${result.resume_score}%,
                      #e2e8f0 0
                    )`,
                  }}
                >
                  <div className="score-inner">
                    <strong style={{ color: scoreColor }}>
                      {result.resume_score}
                    </strong>
                    <span>out of 100</span>
                  </div>
                </div>

                <h3 style={{ color: scoreColor }}>
                  {result.rating}
                </h3>

                <small>Estimated resume quality score</small>
              </div>

              <div className="result-card score-card">
                <h3>Job Match</h3>

                <div className="match-number">
                  {result.job_match !== null
                    ? `${result.job_match}%`
                    : "N/A"}
                </div>

                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${result.job_match ?? 0}%`,
                    }}
                  />
                </div>

                <p>
                  {result.job_match !== null
                    ? `${result.matched_skills.length} of ${result.required_skills.length} recognized job skills matched`
                    : "No recognized job skills to compare. Add a relevant job description."}
                </p>
              </div>

              <div className="result-card score-card">
                <h3>Detected Skills</h3>

                <div className="match-number">
                  {result.detected_skills.length}
                </div>

                <p>Skills recognized in your resume</p>

                <h3 className="word-count">
                  {result.word_count} words
                </h3>

                <small>Total resume content</small>
              </div>

            </div>

            <div className="details-grid">

              <div className="result-card">
                <h3>
                  <FileCheck2 size={21} />
                  Resume Information
                </h3>

                <div className="info-row">
                  <span>Email</span>
                  <strong>{result.email || "Not detected"}</strong>
                </div>

                <div className="info-row">
                  <span>Phone</span>
                  <strong>{result.phone || "Not detected"}</strong>
                </div>

                {Object.entries(result.sections).map(
                  ([name, present]) => (
                    <div className="info-row" key={name}>
                      <span>{name}</span>
                      <span className={present ? "found" : "missing"}>
                        {present ? (
                          <CheckCircle2 size={16} />
                        ) : (
                          <AlertCircle size={16} />
                        )}
                        {present ? "Detected" : "Not detected"}
                      </span>
                    </div>
                  )
                )}
              </div>

              <div className="result-card">
                <h3>
                  <ChartNoAxesCombined size={21} />
                  Score Breakdown
                </h3>

                {Object.entries(result.score_breakdown).map(
                  ([name, value]) => (
                    <div className="breakdown" key={name}>
                      <div className="breakdown-label">
                        <span>{name}</span>
                        <strong>{value}/{maxScores[name]}</strong>
                      </div>

                      <div className="progress-track">
                        <div
                          className="progress-fill"
                          style={{
                            width: `${value / maxScores[name] * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  )
                )}
              </div>

              <div className="result-card">
                <h3>
                  <CheckCircle2 size={21} />
                  Detected Skills
                </h3>

                <div className="skill-list">
                  {result.detected_skills.length ? (
                    result.detected_skills.map(skill => (
                      <span className="skill found-skill" key={skill}>
                        {skill}
                      </span>
                    ))
                  ) : (
                    <p>No skills recognized from the current vocabulary.</p>
                  )}
                </div>
              </div>

              <div className="result-card">
                <h3>
                  <Target size={21} />
                  Missing Job Skills
                </h3>

                <div className="skill-list">
                  {result.missing_skills.length ? (
                    result.missing_skills.map(skill => (
                      <span className="skill missing-skill" key={skill}>
                        {skill}
                      </span>
                    ))
                  ) : (
                    <p>
                      {result.job_match !== null
                        ? "All recognized job skills are matched."
                        : "No recognized job skills to compare."}
                    </p>
                  )}
                </div>
              </div>

            </div>

            <div className="result-card recommendations">
              <h3>
                <Lightbulb size={23} />
                Improvement Suggestions
              </h3>

              {result.recommendations.map((tip, index) => (
                <div className="recommendation" key={index}>
                  <span>{index + 1}</span>
                  <p>{tip}</p>
                </div>
              ))}
            </div>

            <p className="disclaimer">
              FixResume uses rule-based analysis and keyword matching.
              Scores are estimates, not official ATS ratings or hiring predictions.
            </p>

          </section>
        )}

        <section className="features" id="features">
          <h2>Everything you need to improve</h2>
          <p>Simple tools for a stronger resume.</p>

          <div className="feature-grid">

            <article>
              <div className="feature-icon blue">
                <ChartNoAxesCombined />
              </div>
              <h3>Resume Score</h3>
              <p>Evaluate your resume quality and structure.</p>
            </article>

            <article>
              <div className="feature-icon green">
                <Target />
              </div>
              <h3>Job Match</h3>
              <p>Compare your skills with job requirements.</p>
            </article>

            <article>
              <div className="feature-icon orange">
                <Lightbulb />
              </div>
              <h3>Smart Suggestions</h3>
              <p>Get practical tips to improve your resume.</p>
            </article>

          </div>
        </section>

        <section className="about" id="about">
          <h2>Your career starts with a better resume.</h2>

          <p>
            FixResume helps students, graduates and job seekers
            improve their resumes through automated analysis.
          </p>

          <a className="primary-button" href="#analyzer">
            Analyze Your Resume <ArrowRight size={16} />
          </a>
        </section>

      </main>

      <footer>
        Copyright 2026 FixResume. All rights reserved.
      </footer>

    </div>
  );
}



