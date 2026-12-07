---
name: dispach-schedules
description: "Make a Dispach agent do something on a schedule (cron, every N minutes, or once at a time) and deliver the result to a chat. Use when someone wants a daily brief, a recurring check, a reminder, or asks why a scheduled message never arrived."
---

# Schedules

A schedule is a task the agent runs on its own, then delivers. Only a running server fires schedules
(`dispach serve` or the background service).

## Declare one in `agent.yaml`

```yaml
schedules:
  - id: morning-brief           # stable; used for updates
    kind: cron                  # cron | every | at
    expr: "0 8 * * *"           # cron: 5 or 6 fields | every: "15m" | at: ISO 8601 instant
    timezone: Asia/Dhaka        # IANA; cron only
    task: "Summarise the day ahead."
    deliver: { channel: tg, to: "123456789" }   # or: none
```

`deliver.to` must be an address the channel can **send** to, which is not what `allowFrom` lists. On
Telegram a private chat is its numeric id; `@handle` loads with a warning and then fails every send
with `chat not found`. After the person has messaged the agent once, get the real address:

<!-- check -->
```bash
dispach schedules <agent> --recipients
```

Then check it loads and when it fires next:

<!-- check -->
```bash
dispach validate <agent>
dispach schedules <agent>
```

## Things that surprise people

- A recurring schedule fires a little after its time, the same few minutes every day (a fixed offset
  derived from its id, at most 15 minutes). `dispach schedules` shows the real next run.
- Avoid 00:00–03:00 for `cron`: on a daylight-saving change a missing local time is skipped and a
  repeated hour fires once.
- After downtime, missed recurring runs are not replayed; an `at` whose time passed fires once, late.
- Each run gets a fresh session by default (`session: isolated`).
- A run that times out or fails is recorded as an error; `dispach schedules <agent> --id <id>` shows
  its last status.

Schedules can also be created over the HTTP API; the manifest only owns the ones it declares.

Reference: https://dispach.blivius.com/docs/runtime/concepts/schedules?ref=plugin
