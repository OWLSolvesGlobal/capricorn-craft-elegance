# Runbook

How to do the routine jobs. Written for office staff; where a step needs a
developer it says so. Sections marked *(coming)* are filled in as each phase is built.

## Publish a change to the website

1. The change is merged into the `main` branch on GitHub.
2. GitHub builds the site and copies it to the **test address** automatically
   (GitHub → **Actions** → "Publish website").
3. Open the test address on a computer and on a phone. Check the home page, the
   gallery, the videos and the contact form.
4. If it is right: in the same GitHub run, click **Review deployments** → tick
   **live** → **Approve and deploy**. The live site updates within a minute.
5. If it is wrong: do not approve. Nothing reaches the live site.

Publishing only adds or replaces files; it never deletes files from the server.

## Undo a bad publish

Open GitHub → **Actions** → "Publish website", find the last good run on `main`, and
click **Re-run all jobs**. Approve the live step as usual. *(Developer: or revert the
commit on `main`.)*

## See which files are on the server

GitHub → **Actions** → "List files on DreamHost" → **Run workflow**. It only lists
names and sizes; it changes nothing.

## Add a client *(coming in Phase 3)*
## Add a person to a client *(coming in Phase 3)*
## Switch an area off for a person *(coming in Phase 3)*
## Remove a person *(coming in Phase 3)*
## Re-run the tracker sync *(coming in Phase 1)*

## Restore the portal database from a backup *(developer)*

A copy of the portal database is saved every night at 02:17 Barbados time to the
private Cloudflare storage, under `backups/d1/<date>.json`. Sign-in links and
sessions are not included, so after a restore everyone simply signs in again.
Detailed restore steps are added when the backend is deployed.
