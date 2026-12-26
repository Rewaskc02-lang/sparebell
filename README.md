# Sparebell

A school cover agent for the period between a sick call and the first bell. When two classes need teachers at once, giving the first class a versatile teacher can leave the second one stranded.

[Try the live desk](https://rewaskc02-lang.github.io/sparebell/) · [Watch the captioned demo](https://rewaskc02-lang.github.io/sparebell/demo.mp4)

## Try a disruption

Open index.html directly in a modern browser. The example uses fictional teachers. Mark Mira unavailable. Physics in period 1 has no cover. Add this line to Available teachers and choose Plan cover.

    Asha, Physics, 1 4, 2

Switch to Keep classes together and inspect the decision log. Download the CSV for staff review. Unfilled slots stay visible. Everything runs in memory and refreshing resets the sheet.

## How it works

The agent uses symbolic AI with branch-and-bound search. It filters teachers by subject, free periods and absences, orders the scarcest lessons first and explores alternative reservations, including leaving a lesson open. Each booking consumes capacity and blocks simultaneous classes. A change in availability triggers a fresh search.

The objective maximizes filled lessons. Share the load minimizes the sum of squared assignment counts. Keep classes together minimizes pairs of lessons for the same class and subject taught by different teachers. Each uses the other criterion to break ties. The planner validates the winning schedule before enabling CSV export.

Search stops at 120,000 states and reports when optimality is uncertain. Each sheet accepts up to 60 rows. Enter single-word subject codes consistently, one unique teacher name per row and numbered periods. Only list periods when teachers can actually cover. The school must review supervision rules and other local constraints.

## Implementation and disclosure

Rewas Khatri · Cosmicraft AI Agent Hackathon 2026, solo entry. OpenAI Codex assisted with concept development, design, implementation, browser testing, documentation and the captioned walkthrough. The runtime uses plain JavaScript, browser file APIs and a local constraint solver. No API keys or build tools are required.
