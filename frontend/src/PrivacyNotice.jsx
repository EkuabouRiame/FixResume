export default function PrivacyNotice() {
  return (
    <details className="privacy-notice">
      <summary>Privacy & Data Usage</summary>

      <div>
        <p>
          FixResume processes uploaded PDF resumes and job
          descriptions to provide resume analysis and AI-assisted
          editing.
        </p>

        <p>
          Uploaded information is transmitted through Cloudflare
          to our self-hosted backend. AI processing uses a locally
          hosted Ollama model.
        </p>

        <p>
          Resume results are temporarily held in application
          memory and scheduled for removal approximately 10
          minutes after processing completes. Temporary system
          files and infrastructure logs may also exist.
        </p>

        <p>
          Please avoid uploading confidential documents or
          unnecessary sensitive personal information.
        </p>

        <p>
          AI-generated content may contain errors. Resume scores
          are estimates and are not official ATS scores or
          guarantees of employment.
        </p>
      </div>
    </details>
  );
}
