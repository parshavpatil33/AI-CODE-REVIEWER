from analyzers.security_analyzer import analyze_security

code = """
import subprocess

user_input = input("Enter command: ")
subprocess.run(user_input, shell=True)
"""

result = analyze_security(code, "python")

print(result)