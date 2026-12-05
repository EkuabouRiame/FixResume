
from optimizer import optimize_resume

resume = """
John Doe

Email: john@example.com

Education:
Bachelor of Computer Applications

Skills:
Python, React, HTML, CSS, JavaScript, SQL

Projects:
I made a shopping website using React.
I created a Python application for managing records.

About me:
I am a computer science graduate.
I like coding and developing websites.
"""

job_description = """
We are looking for a frontend developer
with React, JavaScript, HTML, CSS and Git skills.
"""

print("=" * 60)
print("FIXRESUME - AI OPTIMIZER TEST")
print("=" * 60)

print("\nGenerating improved resume...\n")

try:
    result = optimize_resume(resume, job_description)

    print(result)

    print("\n" + "=" * 60)
    print("AI OPTIMIZATION SUCCESSFUL")
    print("=" * 60)

except Exception as error:
    print(f"ERROR: {error}")
