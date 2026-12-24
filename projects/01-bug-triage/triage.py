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
    raise NotImplementedError


def has_evidence(text, quote):
    """Day 5. Check a proposed verbatim excerpt against the original report."""
    raise NotImplementedError

if __name__ == "__main__":
    report = {"id":"B1","area":"checkout","impact":"blocked","text":"Pay button stays gray after entering a valid address in Safari. I cannot pay."}
    headline = "Customer unable to pay in Safari"
    priority = is_blocker(report)
    print(headline)
    print(priority)