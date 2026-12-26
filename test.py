
from skill_extractor import extract_portfolio_skills
import json

# Test using a public GitHub profile
portfolio_url = "https://github.com/tiangolo"

print("Starting Skillmate AI...")
print("Scanning portfolio...\n")

try:
    result = extract_portfolio_skills(portfolio_url)

    print("AI EXTRACTION SUCCESSFUL!")
    print(json.dumps(result, indent=4))

except Exception as error:
    print("Something went wrong:")
    print(error)