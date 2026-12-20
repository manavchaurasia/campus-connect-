import re, json

with open(r'C:/Users/TUF15/.gemini/antigravity-ide/brain/43e5cf1d-b3b1-46bf-a29c-bf6fb6bff41c/.system_generated/steps/233/content.md', 'r', encoding='utf-8', errors='ignore') as f:
    text = f.read()

# Look for searchIndex json URL
match = re.search(r'https://framerusercontent\.com/sites/[^/]+/searchIndex-[^\"\'\s]+\.json', text)
if match:
    print('Found search index:', match.group(0))
