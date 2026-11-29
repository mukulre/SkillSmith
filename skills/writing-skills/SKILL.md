---
name: writing-skills
description: Use when creating or editing a skill, so it is triggered at the right time and followed reliably
---

# Writing Skills

A skill is only useful if the agent loads it at the right moment and then follows it.

## Anatomy
- Folder name, frontmatter `name`, and the top heading all agree, in lowercase-kebab-case.
- `description` states **when** to use the skill, starting with "Use when". It describes the trigger, not the contents.
- The body is the process: short, numbered, imperative steps.

## Guidelines
1. Solve one problem per skill. Split anything that needs "and".
2. Put the most important rule in the first ten lines.
3. Prefer a checklist or a fixed output format over prose. Agents follow structure.
4. Name the failure modes ("Red flags") so the agent can notice them.
5. Keep it under about 100 lines. Move long reference material to a separate file in the skill folder.
6. Test it: give an agent a realistic task, check whether the skill loads, and check whether the output follows it.

## Before you submit
- [ ] `skillsmith validate` passes with no errors.
- [ ] The description would not also match unrelated tasks.
- [ ] You ran the skill on at least one real task and improved it afterward.
