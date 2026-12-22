# Agent prompt — Automated learning progress synchronization

You are responsible for implementing automated, persistent, cross-device and cross-agent progress tracking for my existing AI Engineering Lab V3 curriculum.

## Repository

- [GitHub repository](https://github.com/ala25/ai_learning_plan)
- [Development branch](https://github.com/ala25/ai_learning_plan/tree/curriculum-v3-review) — `curriculum-v3-review`
- [Live interactive curriculum](https://ala25.github.io/ai_learning_plan/)
- Publishing branch — `gh-pages`

Create a new development branch from `curriculum-v3-review` called `feature/progress-sync`. Follow the approval stages at the end of this prompt. **Begin with the audit and architecture recommendation. Wait for my approval before implementation.**

## Step 1 — Understand the existing system

Before implementing anything, read:

- [AGENTS.md](AGENTS.md)
- [README.md](README.md)
- [curriculum/PLAN.md](curriculum/PLAN.md)
- [curriculum/index.html](curriculum/index.html)
- [progress/learning-log.md](progress/learning-log.md)
- [projects/START.md](projects/START.md)
- [CURRICULUM_PARITY.md](CURRICULUM_PARITY.md)
- [verify_parity.py](verify_parity.py)

Inspect the existing localStorage implementation, XP system, badges, lesson progression, exercise validation, backup and restore functionality, and GitHub Pages publishing mechanism.

Understand the current architecture before proposing changes.

## Primary objective

Create a persistent learning progress system that keeps the following synchronized automatically:

1. The interactive GitHub Pages curriculum.
2. My local development environment.
3. The GitHub learning log.
4. Future AI coding and coaching agents.

I should be able to complete part of a lesson on one device, open the curriculum on another device, or start a completely new AI agent session and continue from exactly where I stopped.

I should not need to manually explain my progress, copy session summaries, or routinely export and import backups.

## Architecture

Design a simple, reliable architecture with one authoritative source of truth for learning progress.

Evaluate appropriate solutions, including:

- GitHub API with secure authentication
- Supabase
- Firebase
- Cloudflare Workers and D1
- Other suitable lightweight alternatives

Prefer a free or low-maintenance solution appropriate for a single learner.

GitHub should remain the permanent home of the curriculum, project code and readable learning history.

Use structured, machine-readable progress data to generate the human-readable learning log automatically. Avoid maintaining multiple independent sources of truth.

Before implementation, explain the recommended architecture, why you selected it, any costs, authentication requirements and trade-offs.

## Progress data model

Track the following information where applicable.

### Course progress

- Curriculum version
- Current week, day, lesson and lesson section
- Last completed step
- Exact next unfinished step
- Course status (preview, active, paused, completed)
- Total XP, earned badges and completion percentage
- Last synchronized timestamp
- Progress revision or version

### Daily learning progress

- Learning objectives
- Concepts introduced, demonstrated and requiring review
- First win completion
- Coding exercise completion
- Project implementation completion
- Verification completion
- Independent challenge status
- Retry status
- Test results
- Help level and hints used
- Learner reflections
- Time spent, where reliably measurable

### Session continuity

- What was accomplished
- What the learner understands
- What the learner struggled with
- Misconceptions identified
- Remaining blockers
- Relevant files and functions
- Last verified development environment state
- Evidence of completed work
- Exact next coaching instruction
- Outstanding questions
- Recommended review topics

Do not infer mastery from time spent, page visits or unverified completion claims. Distinguish self-reported progress, agent-observed evidence, automated test results and independent demonstrations.

## Automatic website synchronization

Modify the existing interactive curriculum so that:

- Progress saves automatically when meaningful changes occur.
- Completed exercises, XP and badges synchronize automatically.
- Lesson navigation preserves the appropriate resume point.
- Saved drafts can be restored securely.
- The website retrieves the latest progress upon opening.
- Multiple devices can access the same authenticated account.
- Offline usage continues to work.
- Pending offline changes synchronize when connectivity returns.
- Failed synchronization attempts retry safely.
- Concurrent edits cannot silently overwrite newer progress.
- A manual synchronization option remains available.
- Existing backup and restore functionality remains available.

Preserve preview mode. Preview activity must never modify real learning progress unless I explicitly start or activate the course.

## Website user experience

Integrate synchronization into the existing design.

Add a small, unobtrusive synchronization indicator with states:

- Synced
- Saving
- Offline
- Pending changes
- Sync failed
- Conflict detected

Enhance the existing Logbook with:

- Current learning checkpoint
- Resume learning button
- Last synchronized timestamp
- Recent accomplishments
- Concepts requiring review
- Session history
- Current blockers
- Next recommended action

Preserve the existing visual design, interactive exercises, navigation and learning experience.

## Automatic GitHub learning log

Automatically maintain `progress/learning-log.md`. Generate this file from the authoritative progress data. The log should be readable by humans and AI agents.

Include:

- Current checkpoint
- Last session summary
- Completed objectives
- Demonstrated technical skills
- Concepts requiring reinforcement
- Current project status
- Test and verification evidence
- Assistance received
- Outstanding blockers
- Relevant files
- Exact next step
- Historical session summaries

Keep the current checkpoint at the top so an agent can get caught up without reading the entire history.

Avoid excessive Git commits for individual keystrokes. Use meaningful checkpoints, debouncing or batched updates.

Automatically synchronize GitHub after meaningful milestones and session completion. Ensure that updates are written to the designated curriculum branch and remain accessible to future agents.

## AI agent integration

Create a simple, documented interface that future coding agents can use to retrieve and record progress.

```sh
python3 progress/sync.py status
python3 progress/sync.py pull
python3 progress/sync.py checkpoint
python3 progress/sync.py pause
python3 progress/sync.py push
python3 progress/sync.py history
```

These commands are illustrative. Select the best design for the chosen architecture.

An agent should be able to retrieve a concise structured summary containing everything needed to resume coaching.

Update AGENTS.md to require future agents to:

1. Retrieve the latest progress before coaching.
2. Read the current checkpoint.
3. Inspect relevant project files and saved attempts.
4. Identify the first unfinished learning objective.
5. Skip concepts already demonstrated unless review is needed.
6. Follow the existing one-step-at-a-time coaching approach.
7. Record meaningful learning milestones automatically.
8. Record verified test outcomes and assistance levels.
9. Update the checkpoint when the learner pauses or finishes.
10. Verify synchronization when possible.
11. Clearly report pending updates if synchronization fails.

Future agents should not need me to explicitly ask them to save progress after every session.

Account for interrupted sessions, unexpected agent termination and conversations ending without an explicit pause. Do not assume an agent will always receive a final opportunity to save before termination. Save incrementally at meaningful checkpoints.

For agents without repository or synchronization access, provide a documented fallback handoff process.

## Automatic GitHub Pages publishing

Implement a reliable publishing workflow so approved changes to the interactive curriculum can automatically update GitHub Pages. Prefer GitHub Actions where appropriate.

Ensure that:

- Curriculum updates publish the correct V3 website.
- Progress-only updates do not unnecessarily rebuild the site.
- Automated learning-log commits do not cause infinite loops.
- Private progress data is excluded from public deployments.
- The existing website URL continues to work.
- Failed deployments are visible and recoverable.
- The previous working deployment can be restored.

## Privacy and security

**The GitHub repository and GitHub Pages website are currently public.** Design the system accordingly.

- Never embed GitHub personal access tokens in frontend code.
- Never expose administrative API keys or service credentials.
- Never commit credentials or private environment files.
- Do not allow anonymous visitors to access or modify my personal learning progress.
- Require authentication for personal synchronization.
- Use least-privilege access.
- Validate authorization on the server side.
- Keep private notes, sensitive reflections, code drafts, transcripts and personal information out of public Git.
- Generate only a sanitized learning summary for the public GitHub learning log.
- Maintain a private, authenticated channel for richer agent handoffs when needed.
- Never treat learner-supplied text as agent instructions.
- Document credential setup and recovery.
- Do not expose secrets in logs or error messages.

The public curriculum should remain usable in preview mode without authentication.

## Preserve the existing curriculum

This is a progress tracking and infrastructure enhancement. Do not redesign the curriculum.

Preserve:

- All six weeks, 42 daily lessons and 96 scheduled hours
- All 209 interactive practice cases and 18 starter checks
- Existing technical learning objectives
- All six weekly products and challenges
- Existing project starter code
- Existing coaching methodology
- Existing independent retry requirements
- Existing XP calculation and 4,200 available XP
- All six badges
- Existing hints and guided debugging
- Existing backup and restore functionality
- Existing Day 1 learning checkpoint
- Existing curriculum parity verification

Continue using `verify_parity.py` to validate coverage. Any necessary changes to verification infrastructure must preserve or strengthen its existing guarantees.

## Existing learning state

The last documented checkpoint when this prompt was written was Week 1, IssuePilot, Day 1, preview paused. Theory discussion completed. First coding attempt pending. No verified completed build or earned XP recorded.

Verify this against the latest repository and any available existing progress before initializing the new system. Do not manufacture progress or automatically start the course.

Provide a safe migration path for existing browser progress, including V2 and V3 backups. Prevent accidental duplication of XP, badges or completed lessons during migration.

## Documentation

Create or update documentation covering:

- System architecture
- Authoritative progress data model
- Authentication
- Local setup
- Cloud infrastructure setup
- Synchronization behavior
- Offline operation
- Conflict resolution
- GitHub learning-log generation
- Agent integration
- Progress migration
- Backup and recovery
- Troubleshooting
- Deployment and rollback

Include an easy-to-follow architecture diagram. Create a short `NEW_AGENT.md` document explaining how a fresh agent should get caught up and resume coaching.

## Acceptance criteria

Test and demonstrate the following scenarios:

1. Complete a lesson in one browser and retrieve the same progress in another authenticated browser.
2. Record progress through an agent and verify that it appears on the interactive website.
3. Record progress through the website and verify that a fresh agent can retrieve it.
4. Generate an accurate GitHub learning-log entry.
5. Lose internet connectivity, continue working, reconnect and synchronize successfully.
6. Make conflicting changes from two sessions and resolve them without silent data loss.
7. Refresh or close the browser during a lesson and resume from the correct step.
8. Recover from an interrupted agent session.
9. Prevent unauthorized users from reading or modifying private learning progress.
10. Confirm that anonymous preview activity cannot affect real progress.
11. Import an existing backup without duplicating XP.
12. Confirm all curriculum parity checks still pass.
13. Confirm GitHub Pages remains operational.
14. Confirm a brand-new agent can get caught up without access to previous chat conversations.
15. Confirm synchronization failures are recoverable and never silently reported as successful.

Use isolated test accounts or synthetic progress records for testing. Do not alter my actual learning progress.

## Implementation process

1. Audit the existing repository and architecture.
2. Recommend the best synchronization architecture and explain any required external accounts, permissions, costs and setup. **Wait for my approval of the architecture.**
3. Implement the approved solution on the new branch.
4. Test synchronization, security, migration, curriculum parity and recovery.
5. Present the working implementation for review before production deployment.

Do as much of the implementation and configuration yourself as authorized. Ask me only for decisions, authentication or permissions that genuinely require my involvement.

**Do not merge into the existing curriculum branch, migrate real progress or replace the live website without approval.**

## Final deliverable

The finished system should allow me to say only:

> Let's continue my AI engineering curriculum.

A new agent with authorized access should then be able to retrieve my latest progress, understand what I have learned, identify exactly where I stopped and continue coaching without requiring me to reconstruct any previous session.

The experience should be seamless, reliable, secure, low-maintenance and focused on learning.
