# Source from projects/ in Bash or Zsh after creating the virtual environment.
if [ ! -f .venv/bin/activate ] || [ ! -f check.py ]; then
    echo "From the folder containing check.py, run python3 -m venv .venv first." >&2
    return 1
fi

. .venv/bin/activate
export PYTHONPATH="$PWD:$PWD/01-bug-triage:$PWD/02-receipt-desk:$PWD/03-rag-assistant:$PWD/04-evaluations:$PWD/05-multi-agent:$PWD/06-capstone"
