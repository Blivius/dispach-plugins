---
name: dispach-api
description: "Call a Dispach agent from your own application over its HTTP API or the TypeScript client: send a message, stream the reply, reattach after a disconnect, stop a turn, handle approvals, and mint scoped keys. Use when integrating a Dispach agent into a product, backend or script."
---

# Calling a Dispach agent from your app

Dispach is a runtime your product calls over HTTP. `dispach serve` exposes the API on
`http://127.0.0.1:7420` by default; every route is under `/v1`. The live route table is the server's
own: `GET /v1/openapi.json`, rendered at `/docs` on the same server.

## Credentials

Send `Authorization: Bearer <token>`. The server token is the env var named by `server.tokenEnv` in
the agent's manifest (init generates it into `.env`; in the default sandbox it is shared by every
agent and kept in `~/.dispach/agents/.api-token`). Don't print it. For anything that isn't the
operator's own backend (a browser, a tenant, another service), mint a scoped, revocable key instead:

```bash
dispach credential create --label "web app" --agents <agent-id> --sessions "app:" --can read,chat
```

It talks to the running server, so start `dispach serve` first. The secret is printed once.
`dispach credential --help` lists scopes and expiry. A scoped key must name a session under its
prefix.

## A turn, with curl

<!-- check -->
```bash
curl -fsS -H "Authorization: Bearer $TOKEN" -H 'content-type: application/json' \
  -H "Idempotency-Key: $(uuidgen)" \
  -d '{"text":"What can you do?","sessionKey":"app:user_42:main"}' \
  http://127.0.0.1:7420/v1/agents/<agent-id>/messages
```

The answer is `202` with `turnId` and `sessionKey`. **Persist `turnId`**: it is the handle to read,
stream, stop and reattach. Then:

| Want | Request |
| --- | --- |
| The result | `GET /v1/agents/<id>/turns/<turnId>` |
| Live events (SSE) | `GET /v1/agents/<id>/turns/<turnId>/stream` (`?chunks=true` for tokens) |
| Stop it | `POST /v1/agents/<id>/turns/<turnId>/stop` |
| Pending approvals | `GET /v1/agents/<id>/approvals`, decide with `POST …/approvals/<approvalId>` and `{"granted": true}` |

Rules that save debugging time:
- **Closing a stream does not cancel the turn.** It keeps running; reattach by `turnId`, or stop it
  explicitly.
- Name a session per conversation (`app:<user>:<thread>`). Without one, every caller shares
  `api:default`. Read back `sessionKey` from the response rather than assuming yours was used.
- Every error body is `{ error: { code, message, hint } }`. Show or log the `hint`; it names the fix.
- Retry a send only with the same `Idempotency-Key`.

## TypeScript client

The client ships in the `dispach` package as `dispach/client`:

```ts
import { createClient, DispachError } from "dispach/client"

const client = createClient({ baseUrl: "http://127.0.0.1:7420", token: process.env.DISPACH_TOKEN })
const turn = await client.agent("<agent-id>").send("Summarise today's incidents", {
  sessionKey: "app:user_42:main",
})
const text = await turn.text()   // or: for await (const item of turn.stream()) { … typed events … }
const row = await turn.get()
if (row.status !== "final") throw new Error(`turn ${row.status}`)   // text() is "" for a failed turn
```

`baseUrl` has no `/v1`. `client.agent(id).turn(turnId)` rebuilds a handle from a stored id after a
reload. Failures throw `DispachError` with the server's `code` and `hint`.

Text from another system (a webhook, another agent) should be sent with `from: { kind: "agent", … }`:
the server fences it as data and blocks mutating tools for that turn.

Reference: https://dispach.blivius.com/docs/runtime/http-api/turns-and-streaming?ref=plugin,
https://dispach.blivius.com/docs/runtime/client?ref=plugin,
https://dispach.blivius.com/docs/runtime/http-api/authentication?ref=plugin
