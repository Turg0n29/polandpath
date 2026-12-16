# PolandPath

PolandPath is a first-year checklist for people from Mainland China and Taiwan who are moving to Poland. A visitor can read the published steps. After sign-up, a newcomer gets dates calculated from their own arrival and visa expiry, and a university or employer can read that checklist when the newcomer chooses to share it.

The live site is [https://polandpath.vercel.app](https://polandpath.vercel.app).

## Tech stack

- Next.js 16 App Router, React 19
- next-intl, with `zh-tw` (default), `zh-cn`, and `en` written separately
- Tailwind CSS
- Supabase Postgres, Auth, and Storage, with row level security on every public table
- Vercel
- Recharts, for the back-office dashboard

The app uses the Supabase publishable key only.

## Roles

Staff access is separate from the account type chosen at sign-up. Database role `editor` is shown as Administrator. Database role `admin` is shown as Super Admin. A person can be a Newcomer and an Administrator at the same time.

| Role | Can | Cannot | Data scope |
| --- | --- | --- | --- |
| Visitor | Read the published guide, switch language and passport, see rule changes, fee conversions, and files on published steps. Sign up and log in. | Open a checklist, Settings, coordinator pages, or the back office. See drafts. | Published rows only. |
| Newcomer (Role A) | Set passport, path, arrival, visa expiry, and city. Mark their own steps done or not applicable. Share the checklist with a coordinator. Apply to manage one path. Receive notifications. | Edit official steps. See anyone else's checklist. Change the account type after sign-up. | Their own profile and marks, and the published steps for their path and passport. |
| Coordinator (Role B) | Hold a share code. Read the profile and checklist of newcomers who enter that code. End a link. Apply to manage one path. | Change checklist marks. See newcomers who have not entered the code. Edit the guide. | Their own profile, plus linked newcomers. |
| Administrator | Edit steps, files, and update notes on assigned paths. Create a step on an assigned path. Delete a step when every path it is on is assigned to them. Open the dashboard for newcomers on those paths. Read Law watch. | Edit paths. Decide applications. Grant roles. Read the audit trail. Refresh Law watch. See newcomers on other paths. | Assigned paths, and newcomers whose checklist is on one of those paths. |
| Super Admin | Everything an Administrator can do, on every path. Edit paths. Decide applications. Grant and revoke Administrators and set their paths. Read and export the audit trail. Refresh Law watch. See every newcomer on the dashboard. | Delete their own account from Settings. Change their own role. | All paths and all newcomers. |

## Main features

- A public guide for three paths: working holiday (Taiwan passport only), study, and work. Passport and language are independent. Before login, the passport is remembered in the `pp_passport` cookie.
- Every step has its own official source, a last-checked date, and, when the rule has changed, an update note.
- A personal checklist. Due dates are calculated when the page is shown. They are not stored. Arrival day counts as day 1, so “arrival + 3 days” is the 4th calendar day.
- Onboarding, Settings, password reset, and account deletion. A Super Admin cannot delete their own account from Settings.
- Coordinator sharing. Either side can remove the link. Notifications cover sharing, unsharing, decided applications, and a new update note on a newcomer’s checklist.
- Back office: steps list with filters, sort, and a column picker; step editor; new step; files on a step; update notes; paths; applications; administrators; audit trail; Law watch; dashboard. Steps and the audit trail can be exported as CSV. The steps table scrolls inside its own box.
- Files on a step are PDF, PNG, JPEG, or WebP, up to 5 MB. Visitors can open the files of a published step.

## External APIs

Neither feed is typed into the page. If a call fails, the page says that the data is unavailable.

### NBP exchange rates

- Endpoints: `https://api.nbp.pl/api/exchangerates/rates/A/CNY/?format=json` and `https://api.nbp.pl/api/exchangerates/rates/B/TWD/?format=json`
- Data used: the mid rate, the effective date, and the table number. A Mainland China passport uses the CNY rate. A Taiwan passport uses the TWD rate. PLN amounts in a step’s fee are converted with that rate.
- Pages: the public step page and the checklist step page, on the fee row.
- Refresh: the result is cached for 6 hours. There is no button to fetch it again.

### Sejm ELI, Journal of Laws

- Endpoint: `https://api.sejm.gov.pl/eli/acts/search`, with `publisher=DU`, a title search for the Polish word for “foreigners”, `dateFrom` 12 months before the fetch, `limit=50`, sorted by newest change. Matching acts are combined and capped at 50.
- Data used: ELI identifier, title, display address, announcement date, and status. Each act links to `https://eli.gov.pl/eli/{ELI}/ogl`.
- Pages: the public rule-changes page, and Law watch in the back office.
- Refresh: the result is cached for 12 hours. A Super Admin can press Refresh, which drops that cache so the next load fetches the list again. An Administrator can read the list and cannot refresh it.

## Dashboard

The dashboard calls `public.dashboard(range_start, range_end)`. Every number is calculated from the live tables. Dates are calendar days in Asia/Taipei. The default range is the last 90 days, and a range cannot be longer than 731 days. A Super Admin sees all newcomers. An Administrator sees newcomers on the paths they manage.

| Figure | Formula |
| --- | --- |
| Newcomers who joined | Newcomers (Role A) whose sign-up day falls in the range. |
| Checklist completion | Steps marked done or not applicable, divided by every checklist step of those newcomers. |
| Overdue rate | Steps that should already be finished and are still unmarked, divided by steps that should be finished by today. A step is due when its date is before today. Pre-departure steps are left out once the newcomer has arrived. Steps marked not applicable are left out. |
| Content freshness | Published steps in scope whose last-checked time is within 90 days, divided by published steps in scope. The date range does not change this. |
| Steps completed in the range | Steps marked done during the range, for any newcomer in scope, including people who signed up earlier. |
| Newcomers sharing with a coordinator | Newcomers from the range who have at least one coordinator link. |

The charts use the same cohort: newcomers per path, newcomers per passport, sign-ups and steps marked done per day (grouped by week when the range is longer than 31 days), and settled steps per phase.

## Database

`profiles.id` is the Auth user. Checklist marks live in `user_steps`. Official content hangs off `paths` and `steps`. Staff scope lives in `user_roles` and `editor_paths`. `audit_log` is written by a trigger and has no foreign keys; only a Super Admin can read it. The Storage bucket `step-files` holds the bytes; `step_files` holds the public URL and the original file name.

- `paths`, `path_translations`, `path_passports`
- `steps`, `step_paths`, `step_passports`, `step_variants`, `step_translations`
- `step_changes`, `step_change_translations`, `step_change_steps`
- `step_files`
- `profiles`, `user_steps`
- `user_roles`, `editor_paths`
- `role_applications`
- `coordinator_links`
- `notifications`
- `audit_log`

```mermaid
erDiagram
  auth_users ||--|| profiles : is
  auth_users ||--o| user_roles : "staff role"
  auth_users ||--o{ editor_paths : assigned
  auth_users ||--o{ notifications : receives
  auth_users ||--o{ role_applications : applies
  paths ||--o{ path_translations : named
  paths ||--o{ path_passports : "open to"
  paths ||--o{ editor_paths : managed
  paths ||--o{ step_paths : includes
  paths ||--o{ role_applications : for
  paths ||--o{ profiles : "chosen by"
  steps ||--o{ step_paths : "on path"
  steps ||--o{ step_passports : "shown for"
  steps ||--o{ step_variants : has
  step_variants ||--o{ step_translations : "written in"
  steps ||--o{ step_files : files
  steps ||--o{ user_steps : marked
  profiles ||--o{ user_steps : marks
  profiles ||--o{ coordinator_links : newcomer
  profiles ||--o{ coordinator_links : coordinator
  step_changes ||--o{ step_change_translations : "written in"
  step_changes ||--o{ step_change_steps : mentions
  steps ||--o{ step_change_steps : "mentioned by"
```

## SQL files

Apply `supabase/migrations` in this order on a new database. The files already applied to the live project are the history of that database.

1. `20261201120000_phase1_schema.sql` — guide tables and published-read policies
2. `20261201130000_phase1_seed.sql` — the first published steps
3. `20261201210000_passport_wording.sql` — passport wording
4. `20261201220000_phase2_accounts.sql` — profiles, checklist marks, account deletion
5. `20261201230000_phase3_editor.sql` — editor and admin roles
6. `20261201233000_change_note_titles.sql` — update-note titles
7. `20261201234000_change_note_title_june_zh_tw.sql` — one Traditional Chinese title
8. `20261202023000_change_note_b2_body.sql` — one update-note body
9. `20261202110000_phase5_employee.sql` — the work path
10. `20261202120000_zh_cn_taiwan_resident.sql` — Simplified Chinese wording
11. `20261202130000_wh_work_rules_bodies.sql` — working-holiday work-rules text
12. `20261202150000_checked_2026_12_02.sql` — steps checked on 2 December 2026
13. `20261202170000_review_2026_12_02.sql` — the same day’s review
14. `20261202180000_register_address_summary.sql` — address-registration summary
15. `20261217020000_roles_applications_audit.sql` — path scope, applications, audit trail, notifications
16. `20261217030000_coordinators_notifications.sql` — coordinators and checklist sharing
17. `20261217040000_create_step_user_emails.sql` — creating a step, and emails for the audit trail
18. `20261217050000_dashboard.sql` — the dashboard function
19. `20261217060000_step_files_storage.sql` — the `step-files` bucket and `step_files`

`supabase/demo/demo_data.sql` loads fictional newcomers and coordinators so the dashboard has something to show. Their addresses are on `polandpath.test`, they are marked as demo data, and they have no password, so they cannot log in. `supabase/demo/remove_demo_data.sql` deletes those accounts. Run the demo script once, and run the remove script only when that data should go.

## Run it locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The default language is Traditional Chinese.

Create `.env.local` with these names and your own project’s values:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

## Password reset in Supabase

In Authentication → URL configuration, set the Site URL to the live origin:

- `https://polandpath.vercel.app`

Add these redirect URLs. The reset email returns to `/auth/callback`, and the app then continues only to `/zh-tw/reset-password`, `/zh-cn/reset-password`, or `/en/reset-password`.

- `https://polandpath.vercel.app/auth/callback`
- `http://localhost:3000/auth/callback`

## Known limitations

- The site is a checklist, not legal advice. Each step shows when it was last checked against its official source.
- Due dates are calculated, not stored. The dashboard uses Asia/Taipei calendar days.
- Language changes the text. Passport changes which paths and steps appear.
- The account type is chosen at sign-up and cannot be changed on the site. A coordinator’s checklist is read-only.
- Password reset shows the same confirmation whether or not the address has an account, unless Supabase rate-limits the request. A new password must be at least 8 characters.
- NBP is cached for 6 hours and Sejm for 12 hours. Only a Super Admin can force a new Sejm fetch.
- The dashboard refuses a range longer than 731 days. Ranges longer than 31 days are drawn by week.
- Uploaded files are public, because the guide is public. The allowed types are PDF, PNG, JPEG, and WebP, and the limit is 5 MB.
- Demo accounts cannot sign in.
