#!/bin/bash
# Cloud (Claude Code on the web) sessions only: prepare the browser-test toolchain so
# browser checks can run. Local machines keep their own setup. Never blocks startup, but says what is missing.
set -uo pipefail
[ "${CLAUDE_CODE_REMOTE:-}" = "true" ] || exit 0
cd "$CLAUDE_PROJECT_DIR" || exit 0
exe=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | sort -V | tail -1 || true)
if [ ! -d node_modules/playwright ]; then
  npm install --no-save --package-lock=false playwright@1.57.0 >/dev/null 2>&1 || echo "session-start: playwright install failed; npm run test:browser unavailable"
fi
if [ -z "$exe" ]; then
  echo "session-start: no Chromium under /opt/pw-browsers; set CHROMIUM_EXECUTABLE yourself (see .claude/skills/verify/SKILL.md)"
elif [ -n "${CLAUDE_ENV_FILE:-}" ]; then
  echo "export CHROMIUM_EXECUTABLE=$exe" >> "$CLAUDE_ENV_FILE"
fi
