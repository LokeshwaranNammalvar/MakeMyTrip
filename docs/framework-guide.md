# Framework guide

This milestone establishes the directory structure only. Empty directories contain `.gitkeep` so Git tracks them. Remove placeholders as implementation files are added.

Page objects own locators and actions; specs own assertions and workflows. Shared UI belongs in components. Keep input data separate and use fixtures and hooks only when useful. Prefer Playwright auto-waiting and stable locators; avoid fixed sleeps. Use dynamic dates. Reports and dependencies are generated locally and ignored by Git.

Next: configure Playwright, then implement HomePage.js and home specs. Add module-specific page objects after inspecting the actual UI. The environment example is a template; automatic .env loading is not configured yet.
