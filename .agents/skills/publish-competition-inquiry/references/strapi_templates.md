# Strapi & Jotform Schema Reference (`hkippa.org`)

## Live Endpoints & Secrets
- **App base URL:** `https://hkippa-application-inquiry.fly.dev`
- **Strapi Admin:** `https://hkippa-strapi.fly.dev/admin`
- **Strapi cache webhook:** `POST /api/strapi/webhook?secret=<FORM_SYNC_SECRET>`
- **Form data sync:** `GET /api/sync_external_form?secret=<GET_FORM_SYNC_SECRET>`
- **Secrets source:** `hkippa-application-inquiry/.env.local` (`JOTFORM_API`, `FORM_SYNC_SECRET`, `GET_FORM_SYNC_SECRET`)
- **Applicant inquiry URL:** `/competition_applicant_inquiry/<uid>`
- **Result inquiry URL:** `/competition_result_inquiry/<uid>`

---

## 1. Competition Application (`competition_applications`)

### Expected Spreadsheet / Jotform Headers
Every uploaded column header must match a key in `sheetColumnMap`:
- `參賽編號 Competitor No.` → `competitorNumber`
- `參加者 英文名` (or `參賽者 英文名`) → `participantNameEn`
- `參加者 中文 姓名` (or `參賽者 中文 姓名`) → `participantNameZh`
- `出生日期` → `birthDate`
- `比賽項目 Competition Class` → `competitionClass`
- `比賽場地/Competing Venue` → `venue`
- `比賽時間/Competition Time` → `competitionTime`
- `報到時間/Reporting Time` → `reportTime`
- `日期/Date` → `date`

### Standard `sheetColumnMap` (from 5th/6th Elite `id: 4` / `id: 6`)
```json
{
  "Mark": "mark",
  "Award": "award",
  "Comment": "comment",
  "Class Code": "classCode",
  "Class Name": "competitionClass",
  "Mark Sheet": "markSheetLink",
  "Certificate": "certificateLink",
  "日期/Date": "date",
  "出生日期": "birthDate",
  "Mailing Address": "mailAddress",
  "參加者 英文名": "participantNameEn",
  "參加者 中文 姓名": "participantNameZh",
  "參賽編號 Competitor No.": "competitorNumber",
  "報到時間/Reporting Time": "reportTime",
  "比賽場地/Competing Venue": "venue",
  "比賽時間/Competition Time": "competitionTime",
  "比賽項目 Competition Class": "competitionClass"
}
```
*(If a spreadsheet uses `參賽者 英文名` / `參賽者 中文 姓名`, add those two keys as well.)*

### Standard `attributeDisplayNameMap` (from 5th/6th Elite `id: 4` / `id: 6`)
```json
{
  "date": {
    "order": 6,
    "fieldName": "比賽日期<br/>(年/月/日)<br/>Competition Date<br/>(Y/M/D)",
    "fieldType": "text"
  },
  "venue": {
    "order": 5,
    "fieldName": "比賽場地<br/>Competition Venue",
    "fieldType": "text"
  },
  "birthDate": {
    "order": 3,
    "fieldName": "出生日期<br/>(年/月/日)<br/>Date of Birth<br/>(Y/M/D)",
    "fieldType": "text"
  },
  "reportTime": {
    "order": 7,
    "fieldName": "報到時間<br/>Reporting Time",
    "fieldType": "text"
  },
  "competitionTime": {
    "order": 8,
    "fieldName": "比賽時間<br/>Competition Time",
    "fieldType": "text"
  },
  "competitionClass": {
    "order": 4,
    "fieldName": "比賽項目<br/>Competition Class",
    "fieldType": "text"
  },
  "competitorNumber": {
    "order": 0,
    "fieldName": "參賽編號<br/>Competitor No.",
    "fieldType": "text"
  },
  "participantNameEn": {
    "order": 1,
    "fieldName": "參賽者英文全名<br/>Full name of participant in English ",
    "fieldType": "text"
  },
  "participantNameZh": {
    "order": 2,
    "fieldName": "參賽者中文全名<br/>Full name of participant in Chinese",
    "fieldType": "text"
  }
}
```

### Standard `description` Rich Text Blocks
1. Heading (level 2): `比賽賽程查詢`
2. Heading (level 2): `Competition Schedule Inquiry`
3. Blank paragraph
4. Paragraph: `請閱讀 ` + Link `比賽須知`
5. Paragraph: `Please read ` + Link `Pre-Competition Reminder`
6. Blank paragraph
7. Paragraph: `參賽者在比賽出場前，需把比賽曲目影印樂譜直接交給評判，以作評分參考之用。`
8. Paragraph: `Competitors should submit a copy of the score to the adjudicators directly right before their performance`

**Pre-Competition Reminder URLs:**
- **Elite:** `https://www.hkippa.org/elite/live-competition-pre-competition-reminder`
- **Beaux Arts:** `https://www.hkippa.org/beaux/%E5%AF%A6%E9%AB%94%E6%AF%94%E8%B3%BD%E9%A0%88%E7%9F%A5-live-competition-pre-competition-reminder`

---

## 2. Competition Result (`competition_results`)

### Backend Model (`src/infra/competitorRepository.ts`)
- `competitorNumber` — e.g. `Competitor Number` or `參賽編號 Competitor No.`
- `participantNameEn` — e.g. `English Name` or `參加者 英文名`
- `participantNameZh` — e.g. `Chinese Name` or `參加者 中文 姓名`
- `birthDate` — e.g. `Date of birth` or `出生日期` (must be `YYYY-MM-DD` plain string in `control_textbox`)
- `competitionClass` — e.g. `Class Name` or `比賽項目 Competition Class`
- `classCode` — e.g. `Class Code`
- `award` — e.g. `Award`
- `mark` — e.g. `Mark`
- `comment` — e.g. `評語 Comments` or `Comment`
- `markSheetLink` — e.g. `Marksheet` or `Mark Sheet` (renders as a Download link when `fieldType: "link"` in `attributeDisplayNameMap`)
- `mailAddress` — e.g. `Mailing Address`
- `phoneNumber` — e.g. `Mobile number` or `Telephone Number`
- Any other mapped keys in `sheetColumnMap` are stored in `extraInfo` (for example `certificateLink`) and spread into `Competitor.toJSON()`.

### Important Notes
- `competition-result` has no `description` field in its Strapi schema; `clientContainer.tsx` renders the linked Competition's `nameZh`/`nameEn` and the result lookup prompt directly.
- When duplicating an existing `Competition Result` in Strapi Admin (e.g., `id: 5` / `260352051679457` or `id: 6` / `261514398301454`), check the exact uploaded column headers in Jotform (`Competitor Number` vs `參賽編號 Competitor No.`, `Marksheet` vs `Mark Sheet`, `評語 Comments` vs `Comment`) and ensure every header exists as a key in `sheetColumnMap`.
