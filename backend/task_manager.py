import traceback
import secrets
import time

from threading import Lock, Thread
from concurrent.futures import ThreadPoolExecutor

executor = ThreadPoolExecutor(max_workers=1)

tasks = {}
tasks_lock = Lock()

TASK_TTL = 600
MAX_TASKS = 20


def cleanup_tasks():

    now = time.monotonic()

    expired = [
        task_id
        for task_id, task in tasks.items()
        if task["status"] in ("completed", "failed")
        and now - task["updated"] > TASK_TTL
    ]

    for task_id in expired:
        tasks.pop(task_id, None)


def submit_task(function, *args):

    with tasks_lock:

        cleanup_tasks()

        if len(tasks) >= MAX_TASKS:
            return None

        if any(
            task["status"] in ("pending", "processing")
            for task in tasks.values()
        ):
            return None

        task_id = secrets.token_urlsafe(32)

        tasks[task_id] = {
            "status": "pending",
            "updated": time.monotonic()
        }

    try:
        executor.submit(run_task, task_id, function, args)
    except Exception:
        with tasks_lock:
            tasks.pop(task_id, None)
        raise

    return task_id


def run_task(task_id, function, args):

    with tasks_lock:
        tasks[task_id]["status"] = "processing"

    try:

        result = function(*args)

        with tasks_lock:
            tasks[task_id] = {
                "status": "completed",
                "result": result,
                "updated": time.monotonic()
            }

    except Exception:

        with tasks_lock:
            tasks[task_id] = {
                "status": "failed",
                "error": (
                    "AI optimization failed. "
                    "Please try again later."
                ),
                "updated": time.monotonic()
            }


def get_task(task_id):

    with tasks_lock:

        cleanup_tasks()

        task = tasks.get(task_id)

        if task is None:
            return None

        response = {
            key: value
            for key, value in task.items()
            if key != "updated"
        }

        return response



def automatic_cleanup():
    while True:
        time.sleep(30)

        with tasks_lock:
            cleanup_tasks()


cleanup_thread = Thread(
    target=automatic_cleanup,
    daemon=True,
    name="resume-cleanup"
)

cleanup_thread.start()
