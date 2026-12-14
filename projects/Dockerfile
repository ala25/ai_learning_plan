# Day 13 scaffold. The learner provides api.py and a pinned requirements.txt.
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
RUN useradd --create-home --uid 10001 learner && mkdir /data && chown learner /data
COPY . .
ENV DATA_DIR=/data PYTHONDONTWRITEBYTECODE=1
ENV PYTHONPATH=/app:/app/01-bug-triage:/app/02-receipt-desk:/app/03-rag-assistant:/app/04-evaluations:/app/05-multi-agent:/app/06-capstone
USER learner
EXPOSE 8765
CMD ["python", "-m", "uvicorn", "api:app", "--host", "0.0.0.0", "--port", "8765"]
