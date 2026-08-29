import json

with open('./data/database.json', 'r', encoding='utf-8') as f:
    local_db = json.load(f)

print("Current local trainees:", len(local_db.get('trainees', [])))
