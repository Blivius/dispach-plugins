---
name: dispach-channels
description: "Put a Dispach agent on Telegram, WhatsApp, Slack or Microsoft Teams, control who may message it with allowFrom, and find the address a reply or schedule is sent to. Use when connecting a Dispach agent to a chat app, pairing WhatsApp, allowing a user, or when a bot does not answer."
---

# Channels: where a Dispach agent is reachable

A channel is an entry under `channels:` in `agent.yaml`. Check what an agent has, and whether each
credential is filled in, with:

<!-- check -->
```bash
dispach channels list <agent>
```

`dispach channels --help` lists the actions (`connect`, `disconnect`, `credential`, `pair`, `unpair`).
Channels start after the agent is ready and need `dispach serve` (or the background service) running.

## Telegram

1. The person creates a bot with @BotFather (`/newbot`) and keeps the token. Never ask them to paste
   it into the chat.
2. A new agent: add `--telegram connected --telegram-allow <handle>` to `dispach init`. An existing
   one: `dispach channels connect <agent> tg` when the manifest already has the entry; otherwise add it:

   ```yaml
   channels:
     - type: telegram
       id: tg
       tokenEnv: TELEGRAM_BOT_TOKEN
       allowFrom: ["@their_handle"]
   ```

3. The person sets the token themselves: `dispach channels credential <agent> tg` (prompted, not
   echoed), or edits `.env`.
4. Restart the agent (`dispach restart <agent>`, or stop and rerun `serve`) and message the bot.

## Who may message it: `allowFrom`

`allowFrom` is inbound only. An empty list permits nobody, which is the safe default; `"*"` permits
everyone. Add or remove a sender without editing YAML:

<!-- check -->
```bash
dispach config allow <agent> @handle            # --remove to take it off, --channel <id> to pick one
```

`allowFrom` never grants outbound delivery. A schedule or notification needs an address the channel
can send to, and on Telegram a private chat's address is its numeric id, not `@handle`. Once the person
has messaged the bot, list the real addresses with:

<!-- check -->
```bash
dispach schedules <agent> --recipients
```

## WhatsApp

Unofficial (it works like WhatsApp Web), so pair a spare number: WhatsApp can ban a number and there
is no appeal. Use `init --whatsapp connected --whatsapp-number <digits, no +>`, then:

```bash
dispach channels pair <agent> wa      # shows an eight-character code; type it under Linked devices
dispach channels unpair <agent> wa    # forget the session and pair again
```

In groups the agent answers only when @mentioned, and only in groups listed under the channel's
`groups`; mentioning it in a new group makes the channel report the line to add.

## Slack and Microsoft Teams (experimental)

Add the entry by hand; tokens are env var names. Slack uses Socket Mode (`appTokenEnv`, `botTokenEnv`);
Teams uses a Bot Framework webhook (`appId`, `passwordEnv`, optional `tenantId`). The fields and the
app setup are in https://dispach.blivius.com/docs/runtime/guides/channels-schedules-and-teams?ref=plugin

## A bot that does not answer

1. `dispach channels list <agent>`: is the channel enabled and its credential set?
2. `dispach status`: is anything serving the agent?
3. The sender is not in `allowFrom` (the most common cause). Telegram matches `@handle` or the numeric id.
4. Telegram: another process polling the same bot token takes the updates. One token, one poller.
