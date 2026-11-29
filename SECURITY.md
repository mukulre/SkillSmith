# Security Policy

Skills are instructions that agents follow, so a malicious skill can be an attack. Please treat them like code.

## Reporting a vulnerability

Do not open a public issue. Use GitHub's **Security → Report a vulnerability** form on this repository. Include steps to reproduce. You can expect a first reply within a few days.

## What counts

- A CLI bug that writes outside the chosen install directory.
- A skill that instructs an agent to exfiltrate data, disable safeguards, or run hidden commands.
- A workflow change that exposes secrets.

## For users

Read a skill before installing it, and only install skills from sources you trust.
