import json

rules = []

with open("phishing_domains.txt", "r") as file:
    domains = [line.strip() for line in file if line.strip()]

for i, domain in enumerate(domains, start=1):
    rules.append({
        "id": i,
        "priority": 1,
        "action": {"type": "block"},
        "condition": {
            "urlFilter": f"||{domain}",
            "resourceTypes": ["main_frame"]
        }
    })

with open("rules.json", "w") as file:
    json.dump(rules, file, indent=2)

print(f"Generated {len(rules)} blocking rules into rules.json")