import subprocess
import json
import tempfile
import os


def analyze_security(code: str, language: str):

    language_map = {
        "python": "python",
        "javascript": "javascript",
        "typescript": "typescript",
        "java": "java",
        "go": "go",
        "c": "c",
        "cpp": "cpp"
    }

    semgrep_language = language_map.get(language.lower())

    if not semgrep_language:
        return {
            "status": "unsupported",
            "findings": [],
            "message": f"Security scanning is not configured for {language}."
        }

    rules = {
        "python": "p/python",
        "javascript": "p/javascript",
        "typescript": "p/typescript",
        "java": "p/java",
        "go": "p/golang",
        "c": "p/c",
        "cpp": "p/c"
    }

    suffix = {
        "python": ".py",
        "javascript": ".js",
        "typescript": ".ts",
        "java": ".java",
        "go": ".go",
        "c": ".c",
        "cpp": ".cpp"
    }

    temp_path = None

    try:
        with tempfile.NamedTemporaryFile(
            mode="w",
            suffix=suffix[semgrep_language],
            encoding="utf-8",
            delete=False
        ) as temp_file:

            temp_file.write(code)
            temp_path = temp_file.name

        result = subprocess.run(
            [
                "semgrep",
                "scan",
                "--config",
                rules[semgrep_language],
                "--json",
                "--quiet",
                temp_path
            ],
            capture_output=True,
            text=True,
            timeout=60
        )

        if result.returncode not in (0, 1):
            return {
                "status": "error",
                "findings": [],
                "message": "Security scan could not be completed."
            }

        report = json.loads(result.stdout)

        findings = []

        for item in report.get("results", []):

            findings.append({
                "rule_id": item.get("check_id"),
                "severity": item.get("extra", {}).get("severity"),
                "message": item.get("extra", {}).get("message"),
                "line": item.get("start", {}).get("line")
            })

        return {
            "status": "success",
            "findings": findings,
            "total_findings": len(findings)
        }

    except subprocess.TimeoutExpired:
        return {
            "status": "error",
            "findings": [],
            "message": "Security scan timed out."
        }

    except Exception:
        return {
            "status": "error",
            "findings": [],
            "message": "Security scanner encountered an error."
        }

    finally:
        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)