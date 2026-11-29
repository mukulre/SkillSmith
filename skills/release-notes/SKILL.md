---
name: release-notes
description: Use when preparing a release, writing a changelog entry, or summarizing merged changes for users
---

# Release Notes

Release notes are for the people who use the software, not the people who wrote it.

## Process
1. Collect the changes since the last tag: `git log <last-tag>..HEAD --oneline` and the merged pull requests.
2. Drop internal noise (refactors, CI tweaks, typo fixes) unless users will notice.
3. Group what remains under these headings, omitting empty ones: **Breaking changes**, **Added**, **Changed**, **Fixed**, **Security**.
4. Write each item from the user's point of view. Say what they can now do or what no longer breaks.
5. For every breaking change, include the exact migration step.
6. Link each item to its pull request or issue number.
7. Suggest the version bump: breaking change means major, new feature means minor, fixes only means patch.

## Style
- Start items with a verb: "Add", "Fix", "Remove".
- One line per item. Put detail in the linked pull request.
- Credit external contributors by handle.

## Output
A ready-to-paste section: `## vX.Y.Z (YYYY-MM-DD)` followed by the groups above.
