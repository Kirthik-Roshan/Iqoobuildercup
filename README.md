# AgentX — An Adaptive, Self-Recovering AI Runtime for Smartphones

**iQOO Builders Cup · Productivity · Round 1 idea**

A field engineer photographs six receipts between site visits. The phone loses signal, the app closes, and the engineer replaces one blurry receipt after reopening the report. Starting over repeats work. Restoring the old report risks sending a total the engineer never approved.

AgentX tracks which inputs produced each result, schedules work using device conditions and ties approval to the exact report the user reviewed.

[One-page brief](docs/AgentX.pdf) · [Android design](docs/architecture.md) · [Recovery model](model/recovery.mjs)

| Module | What happens when receipt 4 changes |
| --- | --- |
| **Rewind** | Restores the five verified extractions for unchanged receipts. |
| **Cortex** | Schedules the changed receipt for on-device OCR. Battery saver reduces concurrency, and severe thermal pressure pauses heavy work. |
| **AgentGuard** | Retires the previous approval. Asks the user to review the new total before sending, and gives the test server a stable key to recognise retries. |

The Android prototype will use the camera, bundled on-device OCR, battery and thermal signals, local Room checkpoints and WorkManager for deferrable network retries. It saves changes as tasks finish or inputs change. Developers could embed this workflow in expense, field inspection or service apps.

## Run the proof of concept

From the repository root with Node.js 18 or later:

```sh
node model/example.mjs
node --test model/recovery.test.mjs
```

The synthetic example changes one receipt from ₹120 to ₹480. AgentX reuses the other five results, updates the total from ₹3,260 to ₹3,620, rejects the old approval and records one accepted report even when a request is retried. The tests exercise 98 combinations of interruption, receipt edit and acknowledgement state in memory.

## Prototype evaluation

On the iQOO 16, compare a full restart against selective recovery using the same six images. Record recovery time, repeat scans, receipt accuracy, duplicate submissions and battery change across matched runs. The current repository is a software model and design. Android integration and phone measurements are planned for the prototype.
