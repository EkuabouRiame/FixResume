from task_manager import submit_task, get_task
from optimization_service import process_resume

import os
from threading import BoundedSemaphore, Lock
from functools import wraps
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address


from flask import Flask, request, jsonify
from flask_cors import CORS

from analyzer import extract_text, analyze_resume
from optimizer import optimize_resume

app = Flask(__name__)

allowed_origins = [
    origin.strip()
    for origin in os.getenv(
        "ALLOWED_ORIGINS",
        "http://localhost:5173"
    ).split(",")
    if origin.strip()
]

CORS(app, origins=allowed_origins)

def client_ip():
    if (
        os.getenv("TRUST_CLOUDFLARE", "false").lower() == "true"
        and request.remote_addr in ("127.0.0.1", "::1")
    ):
        return request.headers.get(
            "CF-Connecting-IP"
        ) or get_remote_address()

    return get_remote_address()


limiter = Limiter(
    key_func=client_ip,
    app=app,
    storage_uri="memory://",
    default_limits=["60 per minute"]
)

ai_lock = BoundedSemaphore(1)
pdf_lock = Lock()


def single_ai_request(function):

    @wraps(function)
    def wrapper(*args, **kwargs):

        if not ai_lock.acquire(blocking=False):
            return jsonify({
                "success": False,
                "error": (
                    "AI is currently busy. "
                    "Please try again shortly."
                )
            }), 503

        try:
            return function(*args, **kwargs)
        finally:
            ai_lock.release()

    return wrapper


@app.errorhandler(429)
def rate_limit_exceeded(error):
    return jsonify({
        "success": False,
        "error": "Request limit reached. Please try again later."
    }), 429


@app.after_request
def security_headers(response):

    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "no-referrer"
    response.headers["Cache-Control"] = "no-store"

    return response


app.config["MAX_CONTENT_LENGTH"] = 11 * 1024 * 1024


# ==========================================
# PDF VALIDATION AND TEXT EXTRACTION
# ==========================================

def read_resume():

    if "resume" not in request.files:
        return None, None, (
            jsonify({
                "error": "Please upload a resume."
            }), 400
        )

    file = request.files["resume"]

    if not file.filename:
        return None, None, (
            jsonify({
                "error": "No file selected."
            }), 400
        )

    if not file.filename.lower().endswith(".pdf"):
        return None, None, (
            jsonify({
                "error": "Only PDF files are supported."
            }), 400
        )

    file_bytes = file.read()

    if len(file_bytes) > 10 * 1024 * 1024:
        return None, None, (
            jsonify({
                "error": "Maximum PDF size is 10 MB."
            }), 413
        )

    try:
        with pdf_lock:
            text = extract_text(file_bytes)

    except Exception:
        return None, None, (
            jsonify({
                "error": "Unable to read the PDF file."
            }), 400
        )

    if not text.strip():
        return None, None, (
            jsonify({
                "error": (
                    "No readable text found. "
                    "Please upload a text-based PDF resume."
                )
            }), 400
        )

    return file.filename, text, None


# ==========================================
# HOME ENDPOINT
# ==========================================

@app.route("/", methods=["GET"])
def home():

    return jsonify({
        "name": "FixResume API",
        "version": "2.0.0",
        "status": "running",
        "features": [
            "Resume Analysis",
            "Job Matching",
            "AI Resume Optimization"
        ]
    })


# ==========================================
# HEALTH ENDPOINT
# ==========================================

@app.route("/api/health", methods=["GET"])
def health():

    return jsonify({
        "status": "healthy",
        "message": "FixResume backend is running"
    })


# ==========================================
# RESUME ANALYSIS
# ==========================================

@app.route("/api/analyze", methods=["POST"])
@limiter.limit("10 per minute")
def analyze():

    filename, text, error = read_resume()

    if error is not None:
        return error

    job_description = request.form.get(
        "job_description", ""
    )

    if len(job_description) > 4000:
        return jsonify({
            "error": "Job description is too long."
        }), 400

    result = analyze_resume(
        text,
        job_description
    )

    return jsonify({
        "success": True,
        "filename": filename,
        "analysis": result
    })


# ==========================================
# AI RESUME OPTIMIZATION
# ==========================================

@app.route("/api/optimize", methods=["POST"])
@limiter.limit("3 per hour")
@limiter.limit("20 per hour", key_func=lambda: "global-ai")
def optimize():

    filename, text, error = read_resume()

    if error is not None:
        return error

    job_description = request.form.get(
        "job_description", ""
    )

    if len(text) > 12000:
        return jsonify({
            "error": "Resume is too long for AI optimization."
        }), 400

    if len(job_description) > 4000:
        return jsonify({
            "error": "Job description is too long."
        }), 400

    task_id = submit_task(
        process_resume,
        filename,
        text,
        job_description
    )

    if task_id is None:
        return jsonify({
            "success": False,
            "error": "AI is busy. Please try again later."
        }), 503

    return jsonify({
        "success": True,
        "task_id": task_id,
        "status": "pending"
    }), 202


@app.route("/api/tasks/<task_id>", methods=["GET"])
@limiter.limit("30 per minute")
def task_status(task_id):

    task = get_task(task_id)

    if task is None:
        return jsonify({
            "error": "Task not found or expired."
        }), 404

    return jsonify(task)



# ==========================================
# ERROR HANDLING
# ==========================================

@app.errorhandler(413)
def file_too_large(error):

    return jsonify({
        "error": "Uploaded file is too large."
    }), 413


# ==========================================
# START SERVER
# ==========================================

if __name__ == "__main__":

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=False
    )





