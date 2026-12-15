# How AgentX will resume a task

[Back to the idea](../README.md)

The first Android prototype will run a single workflow inside AgentX Workspace. It will use Kotlin and Jetpack Compose. The integration boundary is an app that calls the runtime directly or content a user explicitly shares with it.

```mermaid
flowchart TD
    A["Camera capture or shared image"] --> B["Store input version in Room"]
    B --> C{"Rewind has a valid result?"}
    C -->|Yes| F["Assemble current report"]
    C -->|No| D{"Cortex permits processing?"}
    D -->|Wait| E["Keep pending step"]
    E -->|Conditions change| D
    D -->|Run| G["Read receipt on device"]
    G --> H["Verify and save result"]
    H --> F
    F --> I{"AgentGuard has current approval?"}
    I -->|No| J["Show changes for review"]
    J -->|Approve| I
    I -->|Yes| K["Queue one versioned request"]
```

## Three decisions, one history

1. **Rewind.** Capture a receipt with CameraX or import it through Android Sharesheet. Store a private copy and record its content hash. Key each extraction by receipt ID, content hash and extractor version. A change invalidates its extraction, the dependent report and the approval. Commit completed steps in a Room transaction and discard results from stale inputs.
2. **Cortex.** Read receipts offline with bundled ML Kit OCR. Ask the user to verify ambiguous totals. Check battery saver, heat and connectivity at task boundaries. Reduce concurrency during battery saver and suspend heavy work under severe thermal pressure. Use WorkManager for deferrable network retries.
3. **AgentGuard.** Bind approval to the workflow, revision, payload digest and destination. Recheck the version when reserving the outgoing action. Retry uncertain delivery with the same key when the receiving service can verify the revision and deduplicate it. A previously delivered report needs a separate amendment.

## On-device validation

Compare selective recovery against full restart and a last-step checkpoint on identical synthetic receipts. Stop the process after the third saved result, replace one receipt after review, and lose the acknowledgement after a test server accepts the report. Measure recovery time, repeat scans, corrections, duplicate accepts and idle overhead. Match brightness, starting temperature and network conditions across repeated runs. Android device measurements are planned for the prototype.
