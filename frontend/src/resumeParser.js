const HEADINGS = {
  "professional summary": "summary",
  "career summary": "summary",
  "summary": "summary",
  "about me": "summary",
  "objective": "summary",
  "career objective": "summary",
  "education": "education",
  "academic qualifications": "education",
  "experience": "experience",
  "work experience": "experience",
  "internships": "experience",
  "technical skills": "technicalSkills",
  "tech skills": "technicalSkills",
  "skills": "technicalSkills",
  "soft skills": "softSkills",
  "projects": "projects",
  "certifications": "certifications",
  "certificates": "certifications",
  "languages": "languages",
  "contact": "contact",
  "contact information": "contact",
  "additional information": "additional",
  "current status": "additional"
};

export function parseResume(rawText = "") {
  const resume = {
    name: "",
    title: "",
    contact: "",
    summary: "",
    education: "",
    experience: "",
    technicalSkills: "",
    softSkills: "",
    projects: "",
    certifications: "",
    languages: "",
    additional: ""
  };

  const cleaned = rawText
    .replace(/^```[a-zA-Z0-9_-]*\s*/m, "")
    .replace(/```\s*$/m, "")
    .replace(/\*\*/g, "")
    .replace(/^#{1,6}\s+/gm, "")
    .trim();

  const lines = cleaned.split(/\r?\n/);

  let currentSection = null;
  const headerLines = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line) {
      if (currentSection && resume[currentSection]) {
        resume[currentSection] += "\n";
      }
      continue;
    }

    const heading = line
      .replace(/:$/, "")
      .trim()
      .toLowerCase();

    if (HEADINGS[heading]) {
      currentSection = HEADINGS[heading];
      continue;
    }

    if (currentSection) {
      resume[currentSection] += line + "\n";
    } else {
      headerLines.push(line);
    }
  }

  resume.name = headerLines.shift() || "";
  resume.contact = [
    ...headerLines,
    resume.contact
  ].filter(Boolean).join("\n");

  for (const key of Object.keys(resume)) {
    resume[key] = resume[key].trim();
  }

  return resume;
}

export const RESUME_SECTIONS = [
  ["summary", "Professional Summary"],
  ["education", "Education"],
  ["experience", "Experience"],
  ["technicalSkills", "Technical Skills"],
  ["softSkills", "Soft Skills"],
  ["projects", "Projects"],
  ["certifications", "Certifications"],
  ["languages", "Languages"],
  ["additional", "Additional Information"]
];
