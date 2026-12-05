from analyzer import analyze_resume
from optimizer import optimize_resume


def process_resume(filename, text, job_description):

    original_analysis = analyze_resume(
        text,
        job_description
    )

    optimization = optimize_resume(
        text,
        job_description
    )

    improved_text = optimization["text"]
    ai_applied = optimization["ai_applied"]

    improved_analysis = analyze_resume(
        improved_text,
        job_description
    )

    original_score = original_analysis["resume_score"]
    improved_score = improved_analysis["resume_score"]

    original_skills = original_analysis["detected_skills"]
    improved_skills = improved_analysis["detected_skills"]

    warnings = []

    if optimization.get("warning"):
        warnings.append(optimization["warning"])

    removed_skills = [
        skill for skill in original_skills
        if skill not in improved_skills
    ]

    added_skills = [
        skill for skill in improved_skills
        if skill not in original_skills
    ]

    if removed_skills:
        warnings.append(
            "Original skills missing: "
            + ", ".join(removed_skills)
        )

    if added_skills:
        warnings.append(
            "Review newly detected skills: "
            + ", ".join(added_skills)
        )

    for field in ["email", "phone"]:
        if original_analysis[field] != improved_analysis[field]:
            warnings.append(
                f"Review changes to {field}."
            )

    if ai_applied:
        warnings.append(
            "Review all AI-generated content before downloading."
        )

    return {
        "success": True,
        "ai_applied": ai_applied,
        "filename": filename,
        "original_resume": text,
        "optimized_resume": improved_text,
        "original_analysis": original_analysis,
        "optimized_analysis": improved_analysis,
        "original_score": original_score,
        "optimized_score": improved_score,
        "score_improvement": improved_score - original_score,
        "warnings": warnings,
        "model": "qwen2.5:7b"
    }
