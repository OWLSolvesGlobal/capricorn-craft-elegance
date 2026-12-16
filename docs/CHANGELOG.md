# Change log

Plain-English record of what changed and why. Newest first.

## Phase 0: Disconnect and lock-down (in progress, started 16 Dec 2026)

### Before anything changed
- Recorded how the live site behaves: screenshots of the home page, the staff login
  page and the "page not found" page, on a desktop screen and a phone.
- Rebuilt the site from the code and compared it with what is live: they are
  identical. So the live site is exactly the code in this repository as of 14 Jun 2026.
- Found that the live site is served through Cloudflare, and that the preview image
  for social media (`og-image.jpg`) is missing on the live site.

### Changes (on the working branch; not yet on the test address or the live site)
1. **One package list, from the public registry.** 13 packages were being downloaded
   from Lovable's private package store; they now come from the public npm registry,
   same versions. The build stayed byte-for-byte the same.
2. **Contact form.** Stopped saving a copy of each enquiry to Lovable's database.
   Enquiries still go to the company inbox through Web3Forms, with the same fields.
3. **Old staff workspace removed.** Staff login, dashboard, quote, invoice, receipt and
   client pages, the price list, sheet mirroring, spreadsheet exports and the Gantt
   chart. The old code can still be found in git history (commit `ca2128d`).
4. **Lovable Cloud removed.** The database connection, the two Google Sheet functions,
   the database set-up files and the `.env` file.
5. **Lovable build plug-in and project files removed.** README rewritten.
6. **Staff "Login" button removed** from the website menu (desktop and phone), and
   from robots.txt and llms.txt. The client portal sign-in arrives in Phase 3.
7. **Publishing from GitHub** to DreamHost added: test address automatically, live site
   only when someone starts it by hand in GitHub. Nothing publishes until the DreamHost details are added.
8. **Portal backend skeleton** (Cloudflare Worker) with sign-in links, sessions, roles,
   per-person areas, logs, private PDF delivery and a daily backup. 29 automated tests,
   all passing. Not deployed yet. Emails are only logged, never sent.

### Checked locally after the changes
- The home page and the "page not found" page look the same as the live site, apart
  from the removed Login button.
- The contact form sends the same fields to Web3Forms and nothing anywhere else.
- No mention of "lovable" or "supabase" anywhere in the code or the built site.
