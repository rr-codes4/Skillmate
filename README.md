# Skillmate AI Skill Extractor

A small AI module for the Skillmate hackathon MVP. It uses Firecrawl's v2
Scrape API with structured JSON extraction to suggest skills, interests,
projects, and evidence from a student's public portfolio.

## 1. Install

```bash
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate

pip install -r requirements.txt
```

## 2. Configure Firecrawl

1. Create a Firecrawl account and obtain an API key.
2. Copy `.env.example` to `.env`.
3. Put your key in `.env` as `FIRECRAWL_API_KEY=...`.
4. Never commit `.env` or expose the key in frontend code.

## 3. Use the function

```python
from skill_extractor import extract_portfolio_skills

result = extract_portfolio_skills(
    "https://github.com/example-user"
)
print(result)
```

## 4. Add the route to an existing FastAPI app

```python
from fastapi import FastAPI
from skill_extractor import register_ai_routes

app = FastAPI()
register_ai_routes(app)
```

Then run the backend and open `/docs`. The endpoint is:

`POST /ai/extract-skills`

Request:

```json
{
  "portfolio_url": "https://github.com/example-user"
}
```

## Important integration notes

- This module is separate from the existing matching engine.
- The backend should authenticate the student before allowing a scan.
- Store the API key only on the backend.
- Show the extracted skills to the student and require confirmation before
  saving them to their profile.
- Do not automatically treat extracted skills as verified proficiency.
- Do not scrape private pages, bypass logins, or collect contact details.
- The MVP allowlist accepts GitHub, GitLab, Vercel, and Netlify hosts.
- Firecrawl may return incomplete information for some pages. Let students
  edit or reject every suggestion.
- Ask the backend developer to map `skills_suggested` into the profile's
  skill fields only after student approval.

## Files

- `skill_extractor.py` — Firecrawl integration and extraction function
- `requirements.txt` — Python dependencies
- `.env.example` — environment variable template
