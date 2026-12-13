# AI Prompts & Session Exports

Raw, unedited AI session exports belong in this directory per the assessment's AI transparency policy (only credentials, PII, or local machine paths may be redacted).

## Sessions used for Encore

1. **Planning & initial build (OpenCode / DeepSeek V4.1 Flash Free)**
   Export command:
   ```powershell
   opencode session export ses_d977cccc2ffeUxmZYqDgwLfgmV --sanitize | Out-File -Encoding utf8 prompts/opencode/2026-12-12-implementation.json
   ```
2. **Frontend hardening, Vercel deployment, Box Office Editorial UI redesign & WCAG/E2E audits (Google Antigravity)**
   Raw conversation transcript exports (with local home paths, personal details, and database/auth secrets redacted):
   - [`prompts/antigravity/2026-12-12-handoff.jsonl`](antigravity/2026-12-12-handoff.jsonl) (initial codebase handoff, hardening, Playwright E2E, docs)
   - [`prompts/antigravity/2026-12-13-deployment-and-audit.jsonl`](antigravity/2026-12-13-deployment-and-audit.jsonl) (Vercel Services + Supabase deployment & live audit)
   - [`prompts/antigravity/2026-12-13-ui-box-office-redesign.jsonl`](antigravity/2026-12-13-ui-box-office-redesign.jsonl) (Box Office Editorial UI implementation, contrast/performance engineering & Axe/Playwright verification)
