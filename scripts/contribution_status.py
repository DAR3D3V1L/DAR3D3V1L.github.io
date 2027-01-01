"""Read only hand-picked portfolio entries. Emit public status data for Hugo."""
import json
import os
import re
import sys
from datetime import datetime
from pathlib import Path
from urllib.request import Request, urlopen

import yaml


def fetch(url):
    match = re.fullmatch(r"https://github\.com/([\w.-]+/[\w.-]+)/(pull|issues)/(\d+)", url)
    if not match:
        raise ValueError(f"Invalid contribution URL: {url}")
    repo, kind, number = match.groups()
    endpoint = "pulls" if kind == "pull" else "issues"
    headers = {"Accept": "application/vnd.github+json", "User-Agent": "portfolio-status"}
    if token := os.getenv("GH_TOKEN"):
        headers["Authorization"] = f"Bearer {token}"
    request = Request(f"https://api.github.com/repos/{repo}/{endpoint}/{number}", headers=headers)
    with urlopen(request, timeout=20) as response:
        data = json.load(response)
    if data["state"] not in ("open", "closed") or data["number"] != int(number):
        raise ValueError(f"Unexpected GitHub response for {url}")
    if kind == "pull" and "merged_at" not in data:
        raise ValueError(f"Missing merge information for {url}")
    return data


def status(card, read=fetch):
    url = card["url"]
    item = read(url)
    if "/pull/" in url:
        if item["merged_at"]:
            date = datetime.fromisoformat(item["merged_at"].replace("Z", "+00:00")).date()
            return {"status": "Merged", "merged": date.isoformat()}
        if item["state"] == "closed":
            return {"status": "Closed without merging"}
        return {"status": "Draft pull request" if item.get("draft") else "Pull request under review"}

    result = {"status": "Issue closed" if item["state"] == "closed" else "Issue open"}
    fix_url = card.get("related", {}).get("url", "")
    if "/pull/" in fix_url:
        fix = read(fix_url)
        result["relatedLabel"] = "Merged Fix" if fix["merged_at"] else "Pull Request"
        if fix["merged_at"] and item["state"] == "closed" and item.get("state_reason") != "not_planned":
            result["status"] = "Reported bug resolved upstream"
    return result


if __name__ == "__main__":
    cards = yaml.safe_load(Path("data/contributions.yaml").read_text(encoding="utf-8"))
    # Fail the build on an API error before replacing any displayed statuses.
    snapshot = {card["url"]: status(card) for card in cards}
    json.dump(snapshot, sys.stdout, indent=2, sort_keys=True)
