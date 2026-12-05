from waitress import serve
from app import app

if __name__ == "__main__":

    print("=" * 50)
    print("FixResume AI - Production Server")
    print("Server: Waitress")
    print("Address: http://127.0.0.1:5000")
    print("=" * 50)

    serve(
        app,
        host="127.0.0.1",
        port=5000,
        threads=4,
        max_request_body_size=11 * 1024 * 1024,
        channel_timeout=700
    )
