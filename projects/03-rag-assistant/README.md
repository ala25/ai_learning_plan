# StayWise

A rental host needs answers guests can verify. Build a handbook assistant that cites current rules and keeps staff instructions private.

## A host changes the guest handbook

Ask about a staff-only passage as staff, then repeat as a guest using the warm cache. Apply the Day 21 revision only during the independent exercise.

Compare the retrieved IDs, context and citations for both roles. Show the host the source version behind the new public answer.

Use these cases during the scheduled checks. Keep each independent challenge separate.

## Demo sequence

**Day 15 · Ingest a messy handbook**

Give the host an inventory of 40 current rules with traceable sources.

Start in `data/handbooks/ → 03-rag-assistant/indexer.py` from projects/.

**Day 16 · Build search before adding a model**

Save a guest question that keyword search misses as a baseline.

Start in `03-rag-assistant/search.py → data/questions.jsonl` from projects/.

**Day 17 · Measure meaning with vectors**

Explain one ranking to the host with a hand-checked similarity score.

Start in `03-rag-assistant/search.py → 03-rag-assistant/scratch.py` from projects/.

**Day 18 · Embed and cache forty current rules**

Repeat ingestion and show which unchanged passages avoided another embedding call.

Start in `03-rag-assistant/indexer.py → 03-rag-assistant/search.py` from projects/.

**Day 19 · Answer with a traceable citation**

Demonstrate one guest answer with an exact passage and one question the assistant leaves unanswered.

Start in `03-rag-assistant/rag.py → 03-rag-assistant/search.py` from projects/.

**Day 20 · Compare pgvector with exact search**

Compare the database and Python rankings for one guest query and inspect the query plan.

Start in `storage.py → 03-rag-assistant/pg_search.py` from projects/.

**Day 21 · Release a handbook update**

Release the revision and prove a guest cannot recover a restricted answer after a staff lookup.

Start in `data/revision.md → 03-rag-assistant/search.py → /ask` from projects/.

## Independent check

Publish an unseen change and prove a guest cannot recover a retired or restricted answer.

Keep the command, observed output, help used and one failure. Explain the decision and repeat the core skill on fresh input. See [setup](../START.md).
