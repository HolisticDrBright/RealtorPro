# Vanessa's Coastal desk

The feature branch starts from codex/production-readiness at c3a3364. It adds no schema migrations to that release. Use an isolated checkout, Node 24 and a fresh local workspace first. Never run db:reset or seed against a populated workspace. Do not expose the private app on a public URL.

## Windows trial

Run npm ci, npm run setup, npm run typecheck, npm test and npm run build in the new checkout. Run npm run launch and select Coastal desk. To try a real migration, stop the old app, take a verified SQLite backup, and test setup on a private copy with WORKSPACE_DIR set to the new location. Compare counts, totals, consent and a sample of saved transactions before switching. Keep the original and its matching version for rollback.

## Website

The Vanessa Healthy Homes OC Netlify package stores form submissions in vanessa-inquiries. Deploy the protected /api/inquiries function with the same strong, unique INQUIRY_EXPORT_TOKEN as the private app (at least 32 characters). Set VANESSA_SITE_ORIGIN to the canonical HTTPS origin without a subpath. Keep secrets out of browser code and git. Restart after changes. Leave REALTOR_PRO_URL blank for pull mode.

Choose Inquiries and a UTC week ending date. Check missing dates before interpreting totals. Match by email or phone, confirm identity and review the proposed note or contact. Multiple matches need manual reconciliation. Reload after approvals. Pending reviews can go stale. Never assume a guide request is a newsletter subscription or a download. No scheduled sync or automatic outreach. Test first with fictional data and all external webhooks disabled.

## Daily workflow

- Today lists contacts with due dates. Propose follow-up tasks and approve individually in Review Inbox. Ask Jarvis uses the existing Claude setup.
- Inquiries supports private staff entry and tab-separated exports. Only use licensed data. Check the proposed updates before accepting. These are spreadsheet imports, not live CRMLS or CRM connections.
- Healthy homes records evidence and questions against an existing property. Save to Notes through review. A coverage percentage measures record completeness, never safety.
- Matching compares active buyer and investor criteria to a selected property. Missing facts are displayed separately. Exact city comparisons cannot determine street or neighborhood fit. Verify preferences before sharing.
- Escrow compares offers and locates explicit dates in pasted text. Check the complete signed agreement and amendments. Relative dates and computed deadlines require human review.
- Growth computes year-to-date and expected net. Aggregate export excludes names and addresses. Verify small groups before sharing. No Bright OS upload is enabled.
- Optional drafting uses OPENAI_API_KEY and REALTOR_OPENAI_MODEL on the server. Use an approved Responses API model and an authorized account. Only the manually submitted text is sent on confirmation. Provider charges may apply. It does not install the ChatGPT plugin.
- Review the client preview, brokerage details, facts, special characters and private information before exporting a password-protected PDF. Send the password separately. The file is a snapshot without live updates or revocation.

## Boundaries

No Gmail or Follow Up Boss OAuth connection, live listing feed, signing service, cloud portal, shared chat, background campaigns or automatic publication. These need separate provider, access and hosting decisions. Use the existing Google Calendar and Obsidian controls only for authorized accounts. The agent-entry form must never be handed to a visitor on an unlocked machine.
