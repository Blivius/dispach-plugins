---
name: dispach-debug
description: "Diagnose a Dispach agent that will not start, does not answer, errors, or behaves unexpectedly: status, validate, logs, sessions and turn records, and reading error hints. Use when a Dispach agent is broken, silent, slow, or an error code appears."
---

# Debugging a Dispach agent

Every Dispach error carries a `code` and a `hint`. The hint usually names the fix, so read it before
anything else and quote it to the person.

## Work down this list

<!-- check -->
```bash
dispach status                      # is anything serving? which agents, which channels
dispach validate <agent>            # does the manifest load? exits non-zero with field + hint
dispach logs --lines 100            # the background server's stderr; add <agent> for its own log
```

A server started in the foreground with `dispach serve` prints to its own terminal instead, so the
log files stay empty.

1. **Won't start:** `validate` names the field. A missing env var means the person has to fill in
   `.env` (don't read it yourself); a literal secret in `agent.yaml` is refused on purpose, the
   manifest holds env var names only.
2. **Doesn't answer on a channel:** `dispach channels list <agent>`, then check `allowFrom` (see the
   `dispach-channels` skill). Nothing serving means no channel is connected.
3. **Answered wrongly or stopped early:** look at what happened in the conversation:

   ```bash
   dispach sessions <agent>                          # recent conversations
   dispach sessions <agent> --session <key> --turns  # turn records: status, error code, steps
   ```

   Turn statuses other than `final` (`timeout`, `max_steps`, `error`, …) come with an error code.
4. **A tool is missing or refused:** `dispach tools <agent>` shows what resolved; a refusal names the
   policy rule. See the `dispach-tools` skill.
5. **Edited the manifest but nothing changed:** the running server read the old one. `dispach restart
   <agent>` (or `dispach daemon restart <agent>` for the service).

## Frequent causes

| Symptom | Usually |
| --- | --- |
| Model endpoint answers 404 | `baseUrl` must be the version root (`…/v1`), not `…/chat/completions` |
| Reasoning model returns empty text | its reasoning used the whole output cap; raise `maxTokens` or set `reasoningEffort` |
| Telegram `chat not found` on a schedule | `deliver.to` is a `@handle`; use the numeric id from `dispach schedules <agent> --recipients` |
| `401 unauthorized` from the API | wrong or missing bearer token; every bad credential answers the same on purpose |
| Boot is very slow | check the machine's load first; a healthy boot is well under a second |

Error codes and their hints: https://dispach.blivius.com/docs/runtime/reference/error-codes?ref=plugin
Troubleshooting: https://dispach.blivius.com/docs/runtime/guides/troubleshooting?ref=plugin
