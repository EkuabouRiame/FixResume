import re
import pymupdf


SKILLS = [
    "Python", "Java", "JavaScript", "TypeScript",
    "C", "C++", "C#", "HTML", "CSS", "React",
    "Angular", "Vue", "Node.js", "Express",
    "Flask", "Django", "FastAPI", "Flutter",
    "Dart", "PHP", "SQL", "MySQL", "PostgreSQL",
    "MongoDB", "SQLite", "Firebase",
    "Git", "GitHub", "Docker", "Kubernetes",
    "AWS", "Azure", "Google Cloud",
    "Machine Learning", "Deep Learning",
    "Artificial Intelligence", "Data Science",
    "Data Analytics", "NLP", "TensorFlow",
    "PyTorch", "Scikit-learn", "Pandas", "NumPy",
    "Excel", "Power BI", "Tableau",
    "REST API", "Linux", "Networking",
    "Cybersecurity", "Communication",
    "Leadership", "Teamwork", "Problem Solving",
    "Project Management", "Figma", "UI/UX",
    "Bootstrap", "Tailwind CSS",
    "Data Structures", "Algorithms",
    "Microsoft Office", "Google Workspace",
    "Time Management", "Attention to Detail",
    "Web Development", "Frontend Development",
    "Backend Development"
]


SKILL_ALIASES = {
    "JavaScript": ["JS", "Java Script", "ECMAScript"],
    "TypeScript": ["TS", "Type Script"],
    "React": ["React.js", "ReactJS"],
    "Node.js": ["NodeJS", "Node JS"],
    "Vue": ["Vue.js", "VueJS"],
    "Express": ["Express.js", "ExpressJS"],
    "PostgreSQL": ["Postgres"],
    "MongoDB": ["Mongo DB"],
    "MySQL": ["My SQL"],
    "Microsoft Office": ["MS Office", "MS Office Suite"],
    "Google Cloud": ["GCP", "Google Cloud Platform"],
    "AWS": ["Amazon Web Services"],
    "Artificial Intelligence": ["AI"],
    "Machine Learning": ["ML"],
    "NLP": ["Natural Language Processing"],
    "Teamwork": ["Team Collaboration", "Team Work"],
    "Problem Solving": ["Problem-Solving"],
    "Scikit-learn": ["sklearn"],
    "REST API": ["RESTful API", "REST APIs"],
    "Web Development": ["Web-devp", "Web Dev"],
    "Frontend Development": [
        "Front-end Development",
        "Front End Development",
        "Front - end Development"
    ],
    "Backend Development": [
        "Back-end Development",
        "Back End Development"
    ]
}


def extract_text(file_bytes):

    with pymupdf.open(
        stream=file_bytes,
        filetype="pdf"
    ) as document:

        if document.needs_pass:
            raise ValueError("Password-protected PDF is not supported.")

        if len(document) > 10:
            raise ValueError("Maximum 10 PDF pages allowed.")

        parts = []
        total_length = 0

        for page in document:
            page_text = page.get_text()
            total_length += len(page_text)

            if total_length > 30000:
                raise ValueError("PDF contains too much text.")

            parts.append(page_text)

        return "\n".join(parts)



def normalize_text(text):
    text = text.replace("\u2013", "-")
    text = text.replace("\u2014", "-")
    text = text.replace("\u00a0", " ")
    return text


def detect_skills(text):
    text = normalize_text(text)
    detected = []

    for skill in SKILLS:
        variants = [skill] + SKILL_ALIASES.get(skill, [])

        for variant in variants:
            pattern = (
                r"(?<![\w+#])"
                + re.escape(variant)
                + r"(?![\w+#])"
            )

            if re.search(pattern, text, re.IGNORECASE):
                detected.append(skill)
                break

    return detected


def analyze_resume(text, job_description=""):
    text = normalize_text(text)
    lower_text = text.lower()
    skills = detect_skills(text)
    recommendations = []

    email = re.search(
        r"[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}",
        text
    )

    phone = re.search(
        r"(?<!\d)(?:\+91[\s-]?)?[6-9]\d{9}(?!\d)",
        text
    )

    section_patterns = {
        "Education": (
            r"\b(education|academic qualifications|"
            r"academic background|academic history)\b"
        ),
        "Skills": (
            r"\b(skills|technical skills|tech skills|"
            r"competencies|technical expertise)\b"
        ),
        "Experience": (
            r"\b(experience|employment|internships?|"
            r"work history|work experience|intern)\b"
        ),
        "Projects": (
            r"\b(projects?|portfolio|academic projects)\b"
        ),
        "Summary": (
            r"(?im)^\s*[*#\s]*"
            r"(professional summary|career summary|"
            r"summary|career objective|objective|"
            r"about me|personal profile|profile)"
            r"[*#\s]*:?\s*$"
        ),
        "Certifications": (
            r"\b(certifications?|certificates?|"
            r"certified|certificate of completion|"
            r"certified of completion)\b"
        )
    }

    sections = {
        name: bool(re.search(pattern, lower_text))
        for name, pattern in section_patterns.items()
    }

    breakdown = {}

    breakdown["Contact Information"] = (
        (8 if email else 0) +
        (7 if phone else 0)
    )

    breakdown["Education"] = (
        15 if sections["Education"] else 0
    )

    breakdown["Technical and Professional Skills"] = (
        min(len(skills) * 5, 25)
    )

    breakdown["Experience and Projects"] = (
        20 if sections["Experience"]
        or sections["Projects"] else 0
    )

    breakdown["Professional Summary"] = (
        10 if sections["Summary"] else 0
    )

    word_count = len(text.split())

    breakdown["Content Length"] = (
        10 if word_count >= 150 else
        5 if word_count > 0 else 0
    )

    breakdown["Certifications"] = (
        5 if sections["Certifications"] else 0
    )

    score = sum(breakdown.values())

    if not email:
        recommendations.append(
            "Include a professional email address."
        )

    if not phone:
        recommendations.append(
            "Include a valid contact number."
        )

    if not sections["Education"]:
        recommendations.append(
            "Include your academic qualifications."
        )

    if len(skills) < 5:
        recommendations.append(
            "Highlight relevant skills you genuinely possess."
        )

    if not breakdown["Experience and Projects"]:
        recommendations.append(
            "Include relevant internships or projects."
        )

    if not sections["Summary"]:
        recommendations.append(
            "Add a concise professional summary."
        )

    if word_count < 150:
        recommendations.append(
            "Provide more relevant details where appropriate."
        )

    job_text = re.sub(
        r"\bfront[\s-]*end developer\b",
        "Frontend Development",
        job_description,
        flags=re.IGNORECASE
    )

    job_text = re.sub(
        r"\bback[\s-]*end developer\b",
        "Backend Development",
        job_text,
        flags=re.IGNORECASE
    )

    job_text = re.sub(
        r"\bweb developer\b",
        "Web Development",
        job_text,
        flags=re.IGNORECASE
    )

    required_skills = detect_skills(job_text)

    matched_skills = [
        skill for skill in required_skills
        if skill in skills
    ]

    missing_skills = [
        skill for skill in required_skills
        if skill not in skills
    ]

    job_match = None

    if required_skills:
        job_match = round(
            len(matched_skills) /
            len(required_skills) * 100,
            2
        )

    if missing_skills:
        recommendations.append(
            "Consider developing these relevant skills: "
            + ", ".join(missing_skills)
        )

    if score >= 80:
        rating = "Excellent"
    elif score >= 60:
        rating = "Good"
    elif score >= 40:
        rating = "Average"
    else:
        rating = "Needs Improvement"

    if not recommendations:
        recommendations.append(
            "Review factual accuracy, readability and relevance "
            "before submitting your resume."
        )

    return {
        "resume_score": score,
        "rating": rating,
        "email": email.group() if email else None,
        "phone": phone.group() if phone else None,
        "word_count": word_count,
        "detected_skills": skills,
        "sections": sections,
        "score_breakdown": breakdown,
        "job_match": job_match,
        "required_skills": required_skills,
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "recommendations": recommendations
    }


