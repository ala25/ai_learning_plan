
import json

"""Your bug triage CLI. Start with just the first function."""


def is_blocker(report):
    """Day 1. Return a boolean for a structured bug report."""
    for item in [report]:
        if item["area"] == "checkout" and item["impact"] == "blocked":
            return True
        else:
            return False
    


def load_reports(path):
    """Day 2. Return the nonblank JSON Lines records as a list of dicts."""
    items = []
    with open(path,"r",encoding="utf-8") as f:
        for line_num,line in enumerate(f,start=1):
            if (line.strip()):
                try:
                    item = json.loads(line)
                    items.append(item)
                except json.JSONDecodeError as err:
                    raise ValueError(f"Invalid JSON on line {line_num}: {err}") from err
    return items
            



def has_evidence(text, quote):
    """Day 5. Check a proposed verbatim excerpt against the original report."""
    raise NotImplementedError

if __name__ == "__main__":
    report = {"id":"B1","area":"checkout","impact":"blocked","text":"Pay button stays gray after entering a valid address in Safari. I cannot pay."}
    headline = "Customer unable to pay in Safari"
    reports = load_reports("./data/bugs.jsonl")
    reportCount = 0
    for report in reports:
        priority = is_blocker(report)
        if priority:
            print(report["id"]+" ")
            reportCount+=1
    print("Total Blocker Reports: "+str(reportCount))