#!/usr/bin/env node
// The OpenAI Plugin directory package: a portable `plugin.json` at the root with the listing under
// `extensions.com.openai`, `skills/`, the icon, and `mcp.json` declaring `dispach mcp` as a stdio
// server. The directory refuses skills-only plugins (2026-12-06), so the MCP server is part of every
// build. A command server needs an OpenAI representative to approve it; a URL one cannot fit, since
// the agent runs on the user's own machine. Built, not committed, so the repo root keeps no second
// manifest for Codex to prefer over `.codex-plugin/`.
//   node scripts/package-openai.mjs   → dist/dispach-openai-<version>.zip
import { execFileSync } from "node:child_process"
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"

const base = JSON.parse(readFileSync(".codex-plugin/plugin.json", "utf8"))
const out = "dist/openai"
rmSync("dist", { recursive: true, force: true })
mkdirSync(`${out}/assets`, { recursive: true })
cpSync("skills", `${out}/skills`, { recursive: true, filter: (src) => !src.endsWith(".DS_Store") })
cpSync("assets/icon.png", `${out}/assets/icon.png`)

const manifest = {
    $schema: "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",
    name: base.name,
    version: base.version,
    description: base.description,
    author: base.author,
    homepage: base.homepage,
    repository: base.repository,
    license: base.license,
    keywords: base.keywords,
    extensions: {
        "com.openai": {
            interface: {
                displayName: "Dispach",
                shortDescription: "Set up and run Dispach agents",
                longDescription:
                    "Teaches ChatGPT and Codex to set up, run and call Dispach agents. Dispach is an open-source agent runtime your product calls over HTTP; its agents also live on Telegram, WhatsApp, Slack and Teams, use tools, remember, and run on a schedule.\n\nSeven skills: install and create an agent without prompts, connect chat channels and control who may message it, give it tools and a command policy, schedule work, call it from your app over the HTTP API or the TypeScript client, debug it from its status, logs and turn records, and steer Codex from your phone.\n\nThe skills never pin a version or copy a flag list: they send the agent to `dispach <command> --help`, which is always current. It also brings the `dispach mcp` server, which connects ChatGPT to your own Dispach agent on this machine: ask it something, read its turns, and decide its approvals. It needs an agent served locally and finds that agent's token on the machine, so the plugin holds no secret. No hooks, nothing installed.",
                category: "Developer Tools",
                capabilities: [],
                websiteURL: "https://dispach.blivius.com",
                supportURL: "https://github.com/blivius/dispach-plugins/issues",
                privacyPolicyURL: "https://dispach.blivius.com/privacy",
                termsOfServiceURL: "https://dispach.blivius.com/terms",
                defaultPrompt: [
                    "Set up a Dispach agent that answers on Telegram with deepseek-v4-flash",
                    "Call my Dispach agent from this app and stream the reply",
                    "Why is my Dispach agent not answering?",
                ],
                logo: "./assets/icon.png",
            },
            onboardingSkill: "./skills/dispach-setup/SKILL.md",
            // The skills run the `dispach` CLI, so they need a local machine: listed as Desktop only.
            requires_local_executor: true,
        },
    },
}
const limits = { displayName: 30, shortDescription: 30, longDescription: 4000 }
for (const [key, max] of Object.entries(limits)) {
    const value = manifest.extensions["com.openai"].interface[key]
    if (value.length > max) throw new Error(`${key} is ${value.length} characters, over ${max}`)
}
if (manifest.description.length > 1024) throw new Error("description over 1,024 characters")
writeFileSync(`${out}/plugin.json`, `${JSON.stringify(manifest, null, 2)}\n`)
// The portable format declares MCP servers only here, never in `plugin.json`. `dispach mcp` relays to
// the agent served on this machine, so the plugin carries no URL and no token.
const mcp = {
    $schema: "https://agent-plugins.org/schemas/1.0.0/mcp.schema.json",
    mcpServers: { dispach: { type: "stdio", command: "dispach", args: ["mcp"] } },
}
writeFileSync(`${out}/mcp.json`, `${JSON.stringify(mcp, null, 2)}\n`)
const zip = `dist/dispach-openai-${base.version}.zip`
execFileSync("zip", ["-qrX", `../${zip.slice(5)}`, "."], { cwd: out })
console.log(zip)
