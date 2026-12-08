---
name: publish-competition-inquiry
description: >-
  Publish a Google Drive spreadsheet as a new Jotform Table and Strapi Competition
  Application or Competition Result inquiry page, sync Redis, and verify live lookups.
  Use when the user shares a Google Sheet or Drive .xlsx link to create or update an
  application inquiry or competition result page in hkippa.org.
---

# Publish Competition Inquiry / Result Page

End-to-end runbook for turning a Google Drive spreadsheet into a live HKIPPA
`competition_applicant_inquiry` or `competition_result_inquiry` page.

## Prerequisites & Auth

- **Google Drive:** `gdrive` CLI (`readonly` commands only).
- **Jotform API:** `JOTFORM_API` in `hkippa-application-inquiry/.env.local`. Creating forms and
  uploading rows requires a **Full Access** key (if `PUT /user/forms` returns `401`, ask the
  user to switch/update the key to Full Access temporarily).
- **Strapi Admin:** Managed via the `browser` subagent at `https://hkippa-strapi.fly.dev/admin`
  (pause for user sign-in if logged out).
- **Sandbox note:** Outbound HTTPS (`api.jotform.com`, `hkippa-application-inquiry.fly.dev`)
  requires `BypassSandbox: true`; keep Drive/file parsing sandboxed.

## Workflow

### 1. Download & Inspect Source Spreadsheet
1. Extract the Drive `FILE_ID` from the user's URL and check metadata:
   `gdrive readonly info <FILE_ID>`
2. Fetch into a scratch directory under `<appDataDir>/brain/<conversation-id>/scratch/`:
   - If MIME type is `.xlsx` (`application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`), run:
     `gdrive readonly download <FILE_ID> --out <scratch>/source.xlsx`
   - If native Google Sheet (`application/vnd.google-apps.spreadsheet`), run:
     `gdrive readonly export <FILE_ID> <scratch>/source.xlsx --format xlsx`
3. Inspect sheets, headers, row count, and date formats (use stdlib `zipfile` + `xml.etree.ElementTree`,
   as `openpyxl`/`pandas` are not installed):
   `python3 .agents/skills/publish-competition-inquiry/scripts/prepare_and_upload_jotform.py inspect --input <scratch>/source.xlsx --work-dir <scratch>`
4. **Pause and ask the user** only if:
   - The workbook has multiple non-empty sheets (confirm which sheet to use), OR
   - Non-empty data rows exceed `1,000` (Jotform sync in `applicantRepository.ts` / `competitorRepository.ts` uses `limit=1000`), OR
   - Headers do not map cleanly to `references/strapi_templates.md` or the page type (`application` vs `result`) is unclear.
   - Minor anomalies (blank DOB cell, unusual year, duplicate competitor numbers) should be noted for the final summary without blocking.

### 2. Clean, Upload & Verify/Fix on Jotform Table via API
1. Run `upload` (normalizes dates to `YYYY-MM-DD`, un-swaps US-locale `mm-dd-yyyy`/`m-d-yyyy` Excel serial dates, formats Excel numeric time fractions to `HH:MM`/`HH:MM:SS`, strips trailing blank rows/cols, creates all columns as `control_textbox`, runs a 1-row plain-string smoke test, then batch-uploads 50 rows per `PUT`):
   `python3 .agents/skills/publish-competition-inquiry/scripts/prepare_and_upload_jotform.py upload --input <scratch>/source.xlsx --work-dir <scratch> --title "<Jotform Table Title>"`
   *(Run with `BypassSandbox: true`.)*
2. Verify cell-by-cell parity and post-import Jotform data formats (plain strings, `YYYY-MM-DD` dates, formatted `HH:MM`/range times with no raw Excel serials or decimal time fractions), and automatically fix any mismatched or malformed Jotform cells in-place (with a 1-submission smoke test before batch patching) and re-verify:
   `python3 .agents/skills/publish-competition-inquiry/scripts/prepare_and_upload_jotform.py compare --fix --input <scratch>/source.xlsx --work-dir <scratch>`
   *(Run with `BypassSandbox: true`.)*

### 3. Inspect Strapi & Confirm Publishing Details
1. Open `https://hkippa-strapi.fly.dev/admin` using a `browser` subagent (without modifying anything yet) to list existing **Competition**, **Competition Application**, and **Competition Result** entries.
2. **Ask the user to confirm** before writing to Strapi:
   - **Competition:** New Competition (`name`, `nameZh`, `nameEn`) or link to an existing Competition (common when adding a Competition Result).
   - **Publishing:** Publish immediately (`uid = <formId>`) or save as Draft, and whether to keep or unpublish older entries.
   - **Templates:** Confirm whether to reuse the standard `attributeDisplayNameMap`, `description` reminder link (`elite` vs `beaux`), and `sheetColumnMap` from [strapi_templates.md](./references/strapi_templates.md).

### 4. Create & Publish in Strapi Admin
Via the same `browser` subagent:
1. Create/publish the **Competition** (if new), or locate the existing Competition.
2. Duplicate the closest existing **Competition Application** or **Competition Result** entry so `attributeDisplayNameMap` and Rich Text `description` blocks are preserved, then set `uid`, `formId`, `competition` relation, and verify every uploaded Jotform header is present in `sheetColumnMap`.
3. Save and Publish (if approved), confirming the linked Competition and existing entries have the expected status.

### 5. Sync Redis & Verify Live Inquiry Page
1. Revalidate Strapi cache, trigger `/api/sync_external_form`, verify HTTP 200 and titles on the live page, and test 2 real lookups from `<scratch>/cleaned.csv` (asserting live `birthDate`/`date`/`reportTime` formats are valid; pass `--form-id <formId>` when keeping an existing `uid` that differs from `formId`):
   `python3 .agents/skills/publish-competition-inquiry/scripts/sync_and_verify_live.py --type <application|result> --uid <uid> --form-id <formId> --name-zh "<nameZh>" --name-en "<nameEn>" --sample-csv <scratch>/cleaned.csv`
   *(Run with `BypassSandbox: true`.)*
2. **Final Output to User (Required Checklist):**
   Always present all of the following in the final reply:
   - **Live Application Inquiry / Competition Result Link:**
     `https://hkippa-application-inquiry.fly.dev/competition_applicant_inquiry/<uid>` (or `https://hkippa-application-inquiry.fly.dev/competition_result_inquiry/<uid>`)
   - **Jotform Table Link & Form ID:**
     `https://www.jotform.com/tables/<formId>` (`formId`: `<formId>`)
   - **Refresh / Sync Form Data Link:**
     `https://hkippa-application-inquiry.fly.dev/api/sync_external_form?secret=<GET_FORM_SYNC_SECRET>` (from `hkippa-application-inquiry/.env.local`)
   - **Strapi Admin Link & Entry Details:**
     `https://hkippa-strapi.fly.dev/admin` plus created/updated Competition & Competition Application/Result entry IDs and Published status
   - **Verification & Data Summary:**
     Cell-by-cell parity count, live lookup test results, and any source-data anomalies (blank DOBs, unusual years, trimmed trailing spaces, duplicate competitor numbers)
   - **API Key Reminder:**
     Remind the user to revert `JOTFORM_API` in `hkippa-application-inquiry/.env.local` back to Read Access if a temporary Full Access key was used.
