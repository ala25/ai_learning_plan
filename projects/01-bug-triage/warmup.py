"""Play with this example before opening triage.py."""
def needs_reminder(book):
    return book["late"] and book["loan"] == "home"


if __name__ == "__main__":
    for item in [{"late": True, "loan": "desk"}, {"late": True, "loan": "home"}]:
        print(item, "→", needs_reminder(item))
