#!/usr/bin/env bash
# Personalize the repo, verify it, and push it to GitHub.
# Usage: scripts/publish.sh <mukulre> "<Mukul Raj>"
set -euo pipefail

if [ $# -ne 2 ]; then
  echo 'usage: scripts/publish.sh <mukulre> "<Mukul Raj>"' >&2
  exit 1
fi
export U="$1" N="$2"
REPO="SkillSmith"

echo "1/5 Replacing placeholders..."
grep -rlI --exclude-dir=.git --exclude=publish.sh -e 'mukulre' -e 'Mukul Raj' . \
  | xargs perl -pi -e 's/mukulre/$ENV{U}/g; s/Mukul Raj/$ENV{N}/g'

echo "2/5 Validating and testing..."
npm run check
npm run build:index

echo "3/5 Creating the git repository..."
git init -b main
git add .
git commit -m "Initial release: SkillSmith v0.1.0"

echo "4/5 Connecting to GitHub..."
if command -v gh >/dev/null 2>&1; then
  gh repo create "$mukulre/$SkillSmith" --public --source=. --remote=origin \
    --description "Build, validate, and share skills for AI coding agents" --push
else
  git remote add origin "https://github.com/$mukulre/$SkillSmith.git"
  echo "Create an EMPTY public repo named '$SkillSmith' on GitHub (no README, no license), then press Enter."
  read -r _
  git push -u origin main
fi

echo "5/5 Tagging the first release..."
git tag v0.1.0
git push origin v0.1.0

cat <<MSG

Done. Remaining one-time steps on GitHub:
  1. Settings -> Pages -> Source: GitHub Actions, then re-run "Deploy docs" in the Actions tab.
  2. About (gear icon): add the site URL and topics: claude-code, agent-skills, ai-agents, developer-tools, cli.
  3. Settings -> Features: enable Discussions.
Your site: https://$mukulre.github.io/$SkillSmith/
MSG
