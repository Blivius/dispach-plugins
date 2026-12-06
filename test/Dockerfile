# Clean install test for every platform the plugin targets. From the repo root:
#   docker build -t dispach-plugins-test test && docker run --rm -v "$PWD":/src:ro dispach-plugins-test
# Antigravity (agy) is not here: its installer is a remote script; `agy plugin validate . --strict`
# on a machine that has agy covers the manifest, and `agy plugin install <repo url>` the install.
FROM node:26-trixie-slim
RUN apt-get update -qq && apt-get install -y -qq git ca-certificates >/dev/null && rm -rf /var/lib/apt/lists/*
RUN npm i -g @anthropic-ai/claude-code @openai/codex @google/gemini-cli skills >/dev/null 2>&1
COPY install.sh /install.sh
CMD ["sh", "/install.sh"]
