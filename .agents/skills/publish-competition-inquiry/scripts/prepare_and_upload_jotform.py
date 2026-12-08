#!/usr/bin/env python3
"""Inspect, normalize, upload, and verify HKIPPA spreadsheets against Jotform Tables."""

import argparse
from collections import Counter
import concurrent.futures
import csv
import datetime
import json
from pathlib import Path
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
import zipfile

BASE_URL = "https://api.jotform.com"
NS = {"s": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
REL_NS = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id"


def default_env_path() -> Path:
    """Locate .env.local from either workspace root or inside hkippa-application-inquiry."""
    for base in [Path(__file__).resolve(), Path.cwd().resolve()]:
        for parent in [base, *base.parents]:
            for candidate in (
                parent / "hkippa-application-inquiry" / ".env.local",
                parent / ".env.local",
            ):
                if candidate.exists():
                    return candidate
    return Path("hkippa-application-inquiry/.env.local")


def load_env_value(env_path: Path, key: str) -> str:
    """Read a key=value entry from a .env file."""
    with open(env_path, "r", encoding="utf-8") as f:
        for line in f:
            stripped = line.strip()
            if stripped.startswith(f"{key}="):
                return stripped.split("=", 1)[1].strip()
    raise RuntimeError(f"{key} not found in {env_path}")


def col_ref_to_index(col_letters: str) -> int:
    """Convert Excel column letters (A, B, ..., AA) to 0-based index."""
    idx = 0
    for ch in col_letters:
        idx = idx * 26 + (ord(ch) - ord("A") + 1)
    return idx - 1


def is_date_header(header: str) -> bool:
    """Detect date columns across Application and Result sheets."""
    h = header.strip().lower()
    return (
        "出生日期" in h
        or "date of birth" in h
        or h == "dob"
        or "日期" in h
        or h == "date"
        or h.endswith("/date")
    )


def is_dob_header(header: str) -> bool:
    """Detect Date of Birth columns."""
    h = header.strip().lower()
    return "出生日期" in h or "date of birth" in h or h == "dob"


def is_time_header(header: str) -> bool:
    """Detect time columns such as Reporting Time or Competition Time."""
    h = header.strip().lower()
    return "時間" in h or "time" in h


def is_excel_time_format(fmt: str) -> bool:
    """Detect built-in or custom Excel time number format codes."""
    f = fmt.strip().lower()
    if f in {
        "builtin:18",
        "builtin:19",
        "builtin:20",
        "builtin:21",
        "builtin:45",
        "builtin:46",
        "builtin:47",
    }:
        return True
    cleaned = re.sub(r"\[[^\]]*\]", "", f)
    return "h" in cleaned and "m" in cleaned and "y" not in cleaned and "d" not in cleaned


def serial_to_time_str(val: str) -> str:
    """Convert an Excel numeric time fraction to HH:MM (or HH:MM:SS if non-zero seconds)."""
    frac = float(val) % 1.0
    total_secs = int(round(frac * 86400)) % 86400
    hours, rem = divmod(total_secs, 3600)
    minutes, seconds = divmod(rem, 60)
    if seconds == 0:
        return f"{hours:02d}:{minutes:02d}"
    return f"{hours:02d}:{minutes:02d}:{seconds:02d}"


def normalize_time_column(col_cells):
    """Normalize Excel time-fraction numeric cells to HH:MM while keeping string ranges intact."""
    out = []
    stats = {"strings": 0, "serials": 0, "blank": 0}
    for cell in col_cells:
        if cell is None:
            out.append("")
            stats["blank"] += 1
            continue
        kind, val, fmt = cell
        if kind == "num":
            num_val = float(val)
            if 0 <= num_val < 1 or is_excel_time_format(fmt):
                out.append(serial_to_time_str(val))
                stats["serials"] += 1
                continue
        s = str(val)
        if not s.strip():
            out.append("")
            stats["blank"] += 1
        else:
            out.append(s)
            stats["strings"] += 1
    return out, stats


def is_competitor_header(header: str) -> bool:
    """Detect Competitor Number columns."""
    h = header.strip().lower()
    return "參賽編號" in h or "competitor no" in h or "competitor number" in h


def is_english_name_header(header: str) -> bool:
    """Detect English Name columns."""
    h = header.strip().lower()
    return "英文名" in h or "english name" in h


def is_competition_class_header(header: str) -> bool:
    """Detect Competition Class columns."""
    h = header.strip().lower()
    return "比賽項目" in h or "competition class" in h or "class name" in h


def is_valid_iso_date(val: str) -> bool:
    """Check whether val is a valid YYYY-MM-DD calendar date."""
    s = val.strip()
    if not re.match(r"^\d{4}-\d{2}-\d{2}$", s):
        return False
    try:
        datetime.date.fromisoformat(s)
        return True
    except ValueError:
        return False


def is_excel_time_fraction_str(val: str) -> bool:
    """Detect raw Excel numeric day fractions (e.g. '0.3784722222222222') masquerading as times."""
    s = val.strip()
    if not s or ":" in s:
        return False
    if not re.match(r"^(?:0?\.\d+|\d+\.\d+(?:e[+-]?\d+)?)$", s, re.IGNORECASE):
        return False
    try:
        num = float(s)
        return 0 <= num < 1
    except ValueError:
        return False


def is_valid_time_display(val: str) -> bool:
    """Check whether val is a human-readable time or time range (e.g. 09:05 or 09:15-10:35)."""
    s = val.strip()
    if not s or is_excel_time_fraction_str(s):
        return False
    return bool(
        re.match(
            r"^\d{1,2}:\d{2}(?::\d{2})?(?:\s*(?:am|pm))?(?:\s*[-–~]\s*\d{1,2}:\d{2}(?::\d{2})?(?:\s*(?:am|pm))?)?$",
            s,
            re.IGNORECASE,
        )
    )


def validate_row_formats(headers, rows, row_ids=None):
    """Validate that every cell is a plain string and date/time columns have normalized display formats."""
    errors = []
    for idx, row in enumerate(rows):
        row_id = row_ids[idx] if row_ids is not None else f"row:{idx + 2}"
        for header, val in zip(headers, row):
            if not isinstance(val, str):
                errors.append({"row_id": row_id, "column": header, "value": val, "reason": "non_string"})
                continue
            s = val.strip()
            if not s:
                continue
            if is_date_header(header):
                if not is_valid_iso_date(s):
                    errors.append({"row_id": row_id, "column": header, "value": val, "reason": "invalid_date_format"})
            elif is_time_header(header):
                if not is_valid_time_display(s):
                    reason = "excel_time_fraction" if is_excel_time_fraction_str(s) else "invalid_time_format"
                    errors.append({"row_id": row_id, "column": header, "value": val, "reason": reason})
    return errors


def read_xlsx_sheets(xlsx_path: Path):
    """Parse sheets, shared strings, and styles from an .xlsx archive."""
    with zipfile.ZipFile(xlsx_path, "r") as z:
        wb_xml = ET.fromstring(z.read("xl/workbook.xml"))
        wb_pr = wb_xml.find(".//s:workbookPr", NS)
        date1904 = wb_pr is not None and wb_pr.attrib.get("date1904") in ("1", "true")

        rels_xml = ET.fromstring(z.read("xl/_rels/workbook.xml.rels"))
        rel_map = {el.attrib["Id"]: el.attrib["Target"] for el in rels_xml}

        shared = []
        if "xl/sharedStrings.xml" in z.namelist():
            ss_xml = ET.fromstring(z.read("xl/sharedStrings.xml"))
            for si in ss_xml.findall(".//s:si", NS):
                shared.append("".join(t.text or "" for t in si.findall(".//s:t", NS)))

        num_fmts = {}
        xf_num_fmt_ids = []
        if "xl/styles.xml" in z.namelist():
            st_xml = ET.fromstring(z.read("xl/styles.xml"))
            for nf in st_xml.findall(".//s:numFmts/s:numFmt", NS):
                num_fmts[nf.attrib["numFmtId"]] = nf.attrib.get("formatCode", "")
            for xf in st_xml.findall(".//s:cellXfs/s:xf", NS):
                xf_num_fmt_ids.append(xf.attrib.get("numFmtId", "0"))

        sheets_data = []
        for sh in wb_xml.findall(".//s:sheet", NS):
            name = sh.attrib["name"]
            rid = sh.attrib.get(REL_NS)
            target = rel_map[rid].lstrip("/")
            if not target.startswith("xl/"):
                target = "xl/" + target
            ws_xml = ET.fromstring(z.read(target))

            parsed_rows = []
            for r in ws_xml.findall(".//s:sheetData/s:row", NS):
                row_cells = {}
                for c in r.findall("s:c", NS):
                    m = re.match(r"^([A-Z]+)\d+$", c.attrib["r"])
                    if not m:
                        continue
                    cidx = col_ref_to_index(m.group(1))
                    t = c.attrib.get("t")
                    v = c.find("s:v", NS)
                    if v is None:
                        is_el = c.find("s:is", NS)
                        if is_el is not None:
                            text = "".join(x.text or "" for x in is_el.findall(".//s:t", NS))
                            cell = ("str", text, "")
                        else:
                            cell = None
                    elif t == "s":
                        cell = ("str", shared[int(v.text)], "")
                    elif t in ("str", "inlineStr"):
                        cell = ("str", v.text or "", "")
                    else:
                        s_idx = int(c.attrib.get("s", 0))
                        nf_id = xf_num_fmt_ids[s_idx] if s_idx < len(xf_num_fmt_ids) else "0"
                        fmt_code = num_fmts.get(nf_id, f"builtin:{nf_id}")
                        cell = ("num", v.text or "", fmt_code)

                    if cell is not None and str(cell[1]) != "":
                        row_cells[cidx] = cell
                if row_cells:
                    parsed_rows.append(row_cells)

            sheets_data.append({"name": name, "rows": parsed_rows, "date1904": date1904})
        return sheets_data


def serial_to_date(serial_str: str, date1904: bool) -> datetime.date:
    """Convert an Excel serial number string to a Python date."""
    base = datetime.date(1904, 1, 1) if date1904 else datetime.date(1899, 12, 30)
    return base + datetime.timedelta(days=int(round(float(serial_str))))


def normalize_date_column(col_cells, date1904: bool):
    """Normalize a date column to YYYY-MM-DD strings, un-swapping US-locale serials if detected."""
    dmy_p1_gt12 = False
    serial_days = []
    serial_fmts = set()

    for cell in col_cells:
        if cell is None:
            continue
        kind, val, fmt = cell
        if kind == "num":
            dt = serial_to_date(val, date1904)
            serial_days.append(dt.day)
            serial_fmts.add(fmt.lower())
        else:
            s = str(val).strip()
            m = re.match(r"^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$", s)
            if m and int(m.group(1)) > 12:
                dmy_p1_gt12 = True

    us_fmt_present = any(
        fmt.startswith("m-") or fmt.startswith("m/") or "mm-dd" in fmt or "mm/dd" in fmt
        for fmt in serial_fmts
    )
    swap_serials = bool(
        serial_days and dmy_p1_gt12 and us_fmt_present and max(serial_days) <= 12
    )

    out = []
    stats = {"strings": 0, "serials": 0, "swapped_serials": 0, "blank": 0}
    for cell in col_cells:
        if cell is None:
            out.append("")
            stats["blank"] += 1
            continue
        kind, val, _ = cell
        if kind == "num":
            dt = serial_to_date(val, date1904)
            stats["serials"] += 1
            if swap_serials:
                dt = datetime.date(dt.year, dt.day, dt.month)
                stats["swapped_serials"] += 1
            out.append(dt.isoformat())
            continue

        s = str(val).strip()
        if not s:
            out.append("")
            stats["blank"] += 1
            continue
        stats["strings"] += 1
        m_ymd = re.match(r"^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$", s)
        if m_ymd:
            y, m, d = int(m_ymd.group(1)), int(m_ymd.group(2)), int(m_ymd.group(3))
            out.append(datetime.date(y, m, d).isoformat())
            continue
        m_dmy = re.match(r"^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$", s)
        if m_dmy:
            p1, p2, y = int(m_dmy.group(1)), int(m_dmy.group(2)), int(m_dmy.group(3))
            if p2 <= 12:
                out.append(datetime.date(y, p2, p1).isoformat())
            else:
                out.append(datetime.date(y, p1, p2).isoformat())
            continue
        raise ValueError(f"Unrecognized date value: {s!r}")

    return out, stats


def extract_and_clean(xlsx_path: Path, sheet_name: str | None = None):
    """Extract active sheet, strip trailing blanks, normalize dates, and detect anomalies."""
    sheets = read_xlsx_sheets(xlsx_path)
    non_empty_sheets = [s for s in sheets if s["rows"]]
    if not non_empty_sheets:
        raise RuntimeError("Workbook has no non-empty sheets.")

    if sheet_name:
        matches = [s for s in non_empty_sheets if s["name"] == sheet_name]
        if not matches:
            raise RuntimeError(
                f"Sheet {sheet_name!r} not found. Available: {[s['name'] for s in non_empty_sheets]}"
            )
        target = matches[0]
    else:
        if len(non_empty_sheets) > 1:
            summary = [(s["name"], len(s["rows"]) - 1) for s in non_empty_sheets]
            raise RuntimeError(
                f"Multiple non-empty sheets found: {summary}. Re-run with --sheet <name>."
            )
        target = non_empty_sheets[0]

    raw_rows = target["rows"]
    header_row = raw_rows[0]
    col_indices = sorted(header_row.keys())
    headers = [str(header_row[c][1]) for c in col_indices]

    data_raw_rows = []
    for row_cells in raw_rows[1:]:
        if any(c in row_cells for c in col_indices):
            data_raw_rows.append(row_cells)

    # Normalize columns
    columns = []
    date_stats = {}
    time_stats = {}
    for cidx, header in zip(col_indices, headers):
        col_cells = [r.get(cidx) for r in data_raw_rows]
        if is_date_header(header):
            norm_vals, stats = normalize_date_column(col_cells, target["date1904"])
            columns.append(norm_vals)
            date_stats[header] = stats
        elif is_time_header(header):
            norm_vals, stats = normalize_time_column(col_cells)
            columns.append(norm_vals)
            time_stats[header] = stats
        else:
            columns.append(["" if c is None else str(c[1]) for c in col_cells])

    data_rows = [[columns[col_i][row_i] for col_i in range(len(headers))] for row_i in range(len(data_raw_rows))]

    # Detect minor anomalies
    dob_idx = next((i for i, h in enumerate(headers) if is_dob_header(h)), None)
    comp_idx = next((i for i, h in enumerate(headers) if is_competitor_header(h)), None)
    name_idx = next((i for i, h in enumerate(headers) if is_english_name_header(h)), None)

    blank_dob_rows = []
    unusual_dob_years = []
    current_year = datetime.date.today().year
    if dob_idx is not None:
        for idx, row in enumerate(data_rows, start=2):
            dob = row[dob_idx]
            comp = row[comp_idx] if comp_idx is not None else ""
            name = row[name_idx] if name_idx is not None else ""
            if dob == "":
                blank_dob_rows.append({"row": idx, "competitor_no": comp, "name": name})
            else:
                year = int(dob[:4])
                if year < 1950 or year >= current_year:
                    unusual_dob_years.append({"row": idx, "competitor_no": comp, "name": name, "dob": dob})

    dup_comps = {}
    if comp_idx is not None:
        counts = Counter(r[comp_idx] for r in data_rows if r[comp_idx])
        dup_comps = {k: v for k, v in counts.items() if v > 1}

    report = {
        "sheets": [{"name": s["name"], "data_rows": max(0, len(s["rows"]) - 1)} for s in sheets],
        "selected_sheet": target["name"],
        "headers": headers,
        "row_count": len(data_rows),
        "exceeds_1000_limit": len(data_rows) > 1000,
        "date_columns_normalized": date_stats,
        "time_columns_normalized": time_stats,
        "anomalies": {
            "blank_dob_rows": blank_dob_rows,
            "unusual_dob_years": unusual_dob_years,
            "duplicate_competitor_nos": dup_comps,
        },
    }
    return headers, data_rows, report


def write_cleaned_csv(headers, data_rows, out_path: Path):
    """Write normalized rows as UTF-8 with BOM CSV."""
    out_path.parent.mkdir(parents=True, exist_ok=True)
    with open(out_path, "w", encoding="utf-8-sig", newline="") as f:
        writer = csv.writer(f, lineterminator="\r\n")
        writer.writerow(headers)
        writer.writerows(data_rows)


def api_request(method: str, path: str, api_key: str, payload=None):
    """Perform a JSON request against the Jotform REST API."""
    sep = "&" if "?" in path else "?"
    url = f"{BASE_URL}{path}{sep}apiKey={api_key}"
    data = None
    headers = {}
    if payload is not None:
        data = json.dumps(payload).encode("utf-8")
        headers["Content-Type"] = "application/json"
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            parsed = json.loads(resp.read().decode("utf-8"))
            if parsed.get("responseCode") != 200:
                raise RuntimeError(f"Jotform API error on {method} {path}: {parsed}")
            return parsed
    except urllib.error.HTTPError as exc:
        err_body = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"HTTP {exc.code} on {method} {path}: {err_body}") from exc


def cmd_inspect(args):
    """Inspect source .xlsx, normalize data, write cleaned.csv and inspect_report.json."""
    work_dir = Path(args.work_dir)
    work_dir.mkdir(parents=True, exist_ok=True)
    headers, data_rows, report = extract_and_clean(Path(args.input), args.sheet)
    csv_path = work_dir / "cleaned.csv"
    write_cleaned_csv(headers, data_rows, csv_path)
    report["cleaned_csv"] = str(csv_path)
    report_path = work_dir / "inspect_report.json"
    report_path.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(report, ensure_ascii=False, indent=2))


def cmd_upload(args):
    """Create Jotform Table with control_textbox columns, smoke test row 1, and batch upload."""
    work_dir = Path(args.work_dir)
    work_dir.mkdir(parents=True, exist_ok=True)
    headers, data_rows, report = extract_and_clean(Path(args.input), args.sheet)
    if report["exceeds_1000_limit"] and not args.allow_over_1000:
        raise RuntimeError(
            f"Row count {len(data_rows)} exceeds Jotform sync limit=1000. Pass --allow-over-1000 to override."
        )

    write_cleaned_csv(headers, data_rows, work_dir / "cleaned.csv")
    api_key = load_env_value(Path(args.env), "JOTFORM_API")
    state_path = work_dir / "jotform_upload_state.json"

    if args.form_id:
        form_id = str(args.form_id)
        uploaded_count = 0
    elif state_path.exists():
        saved = json.loads(state_path.read_text(encoding="utf-8"))
        if saved.get("headers") == headers and saved.get("title") == args.title:
            form_id = str(saved["formId"])
            uploaded_count = int(saved.get("uploaded_count", 0))
        else:
            form_id = ""
            uploaded_count = 0
    else:
        form_id = ""
        uploaded_count = 0

    if not form_id:
        payload = {
            "properties": {"title": args.title},
            "questions": [
                {
                    "type": "control_textbox",
                    "text": h,
                    "order": str(i),
                    "name": f"col{i}",
                }
                for i, h in enumerate(headers, start=1)
            ],
        }
        created = api_request("PUT", "/user/forms", api_key, payload=payload)["content"]
        form_id = str(created["id"])
        print(f"Created formId={form_id} (https://www.jotform.com/tables/{form_id})")

    questions = api_request("GET", f"/form/{form_id}/questions", api_key)["content"]
    qid_map = {}
    for qid, q in questions.items():
        qtext = (q.get("text") or "").strip()
        if qtext in headers:
            qid_map[qtext] = str(qid)
    missing = [h for h in headers if h not in qid_map]
    if missing:
        raise RuntimeError(f"Missing questions in form {form_id}: {missing}")

    state = {
        "formId": form_id,
        "title": args.title,
        "headers": headers,
        "qid_map": qid_map,
        "uploaded_count": uploaded_count,
        "total_rows": len(data_rows),
    }
    state_path.write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")

    # 1-row plain-string smoke test when starting fresh
    if uploaded_count == 0 and data_rows:
        first_payload = [{qid_map[h]: v for h, v in zip(headers, data_rows[0])}]
        api_request("PUT", f"/form/{form_id}/submissions", api_key, payload=first_payload)
        subs = api_request("GET", f"/form/{form_id}/submissions?limit=5", api_key)["content"]
        active = [s for s in subs if s.get("status") != "DELETED"]
        if len(active) != 1:
            raise RuntimeError(f"Smoke test expected 1 active row, got {len(active)}")
        by_text = {}
        for ans in active[0].get("answers", {}).values():
            k = (ans.get("text") or "").strip()
            if k in headers:
                v = ans.get("answer")
                if not isinstance(v, str):
                    raise RuntimeError(f"Non-string answer returned for {k!r}: {ans}")
                by_text[k] = v
        for h, expected in zip(headers, data_rows[0]):
            if by_text.get(h, "") != expected:
                raise RuntimeError(f"Smoke test mismatch for {h!r}: {by_text.get(h)!r} != {expected!r}")
        uploaded_count = 1
        state["uploaded_count"] = uploaded_count
        state_path.write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")
        print("1-row plain-string smoke test PASSED.")

    batch_size = 50
    while uploaded_count < len(data_rows):
        chunk = data_rows[uploaded_count : uploaded_count + batch_size]
        batch_payload = [{qid_map[h]: v for h, v in zip(headers, r)} for r in chunk]
        res = api_request("PUT", f"/form/{form_id}/submissions", api_key, payload=batch_payload)
        created_rows = res.get("content")
        if not isinstance(created_rows, list) or len(created_rows) != len(chunk):
            raise RuntimeError(f"Unexpected batch response at {uploaded_count}: {res}")
        uploaded_count += len(chunk)
        state["uploaded_count"] = uploaded_count
        state_path.write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"Uploaded {uploaded_count}/{len(data_rows)}")
        time.sleep(0.2)

    print(json.dumps({
        "formId": form_id,
        "table_url": f"https://www.jotform.com/tables/{form_id}",
        "uploaded_count": uploaded_count,
        "anomalies": report["anomalies"],
    }, ensure_ascii=False, indent=2))


def api_post_submission(sid: str, qid_updates: dict[str, str], api_key: str):
    """Update one Jotform submission in-place using form-encoded submission[qid] fields."""
    url = f"{BASE_URL}/submission/{sid}?apiKey={api_key}"
    payload = {f"submission[{qid}]": val for qid, val in qid_updates.items()}
    body = urllib.parse.urlencode(payload).encode("utf-8")
    last_err = None
    for attempt in range(1, 4):
        try:
            req = urllib.request.Request(
                url,
                data=body,
                headers={"Content-Type": "application/x-www-form-urlencoded"},
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=30) as resp:
                parsed = json.loads(resp.read().decode("utf-8"))
                if parsed.get("responseCode") != 200:
                    raise RuntimeError(f"Jotform API error on POST /submission/{sid}: {parsed}")
                return parsed
        except Exception as exc:
            last_err = exc
            if attempt < 3:
                time.sleep(0.5 * attempt)
    raise RuntimeError(f"Failed to update submission {sid} after 3 attempts: {last_err}")


def extract_jotform_rows(headers, active_subs):
    """Extract raw values (for format validation), hashable string rows, and submission IDs."""
    raw_rows = []
    hashable_rows = []
    row_ids = []
    for s in active_subs:
        by_hdr = {}
        for ans in s.get("answers", {}).values():
            k = (ans.get("text") or "").strip()
            if k in headers:
                v = ans.get("answer")
                by_hdr[k] = "" if v is None else v
        raw_row = [by_hdr.get(h, "") for h in headers]
        hash_row = [
            v if isinstance(v, str) else json.dumps(v, ensure_ascii=False, sort_keys=True)
            for v in raw_row
        ]
        raw_rows.append(raw_row)
        hashable_rows.append(hash_row)
        row_ids.append(str(s["id"]))
    return raw_rows, hashable_rows, row_ids


def build_row_key_map(headers, rows):
    """Build a unique 1-to-1 lookup map from row key -> row index using Competitor No. or composite key."""
    comp_idx = next((i for i, h in enumerate(headers) if is_competitor_header(h)), None)
    name_idx = next((i for i, h in enumerate(headers) if is_english_name_header(h)), None)
    cls_idx = next((i for i, h in enumerate(headers) if is_competition_class_header(h)), None)

    def norm(val):
        return val.strip() if isinstance(val, str) else json.dumps(val, ensure_ascii=False, sort_keys=True)

    if comp_idx is not None:
        comp_keys = [norm(r[comp_idx]) for r in rows]
        if all(comp_keys) and len(set(comp_keys)) == len(rows):
            return {k: idx for idx, k in enumerate(comp_keys)}

    key_indices = [i for i in (comp_idx, name_idx, cls_idx) if i is not None]
    if not key_indices:
        key_indices = [i for i, h in enumerate(headers) if not is_date_header(h) and not is_time_header(h)]

    comp_rows = [
        tuple(norm(r[i]).lower() if i == name_idx else norm(r[i]) for i in key_indices)
        for r in rows
    ]
    if len(set(comp_rows)) != len(rows):
        raise RuntimeError(
            "Cannot uniquely match Jotform submissions to source rows (duplicate or missing lookup keys)."
        )
    return {k: idx for idx, k in enumerate(comp_rows)}


def fix_jotform_submissions(form_id: str, headers, src_data, active_subs, api_key: str):
    """Patch mismatched or malformed Jotform submission cells in-place from normalized source rows."""
    src_errors = validate_row_formats(headers, src_data)
    if src_errors:
        raise RuntimeError(f"Source data itself failed format validation: {src_errors[:5]}")

    if len(src_data) != len(active_subs):
        raise RuntimeError(
            f"Cannot auto-fix when row counts differ (source={len(src_data)}, jotform={len(active_subs)})."
        )

    jf_raw_rows, _, row_ids = extract_jotform_rows(headers, active_subs)
    src_map = build_row_key_map(headers, src_data)
    jf_map = build_row_key_map(headers, jf_raw_rows)
    if set(src_map.keys()) != set(jf_map.keys()):
        missing_in_jf = sorted(set(src_map.keys()) - set(jf_map.keys()))[:5]
        extra_in_jf = sorted(set(jf_map.keys()) - set(src_map.keys()))[:5]
        raise RuntimeError(
            f"Row key mismatch between source and Jotform (missing={missing_in_jf}, extra={extra_in_jf})."
        )

    questions = api_request("GET", f"/form/{form_id}/questions", api_key)["content"]
    qid_map = {}
    for qid, q in questions.items():
        qtext = (q.get("text") or "").strip()
        if qtext in headers:
            qid_map[qtext] = str(qid)
    missing_hdrs = [h for h in headers if h not in qid_map]
    if missing_hdrs:
        raise RuntimeError(f"Missing questions in form {form_id}: {missing_hdrs}")

    to_patch = []
    patched_columns = Counter()
    total_cells = 0
    for key, src_idx in src_map.items():
        jf_idx = jf_map[key]
        sid = row_ids[jf_idx]
        src_row = src_data[src_idx]
        jf_row = jf_raw_rows[jf_idx]
        qid_updates = {}
        for h, sv, jv in zip(headers, src_row, jf_row):
            if not isinstance(jv, str) or jv.strip() != sv.strip():
                qid_updates[qid_map[h]] = sv
                patched_columns[h] += 1
                total_cells += 1
        if qid_updates:
            to_patch.append((sid, qid_updates))

    if not to_patch:
        return {"patched_submissions": 0, "patched_cells": 0, "patched_columns": {}}

    # 1-submission smoke test before patching the rest
    first_sid, first_updates = to_patch[0]
    api_post_submission(first_sid, first_updates, api_key)
    verify = api_request("GET", f"/submission/{first_sid}", api_key)["content"]
    verify_answers = verify.get("answers", {})
    for qid, expected_val in first_updates.items():
        actual_val = verify_answers.get(qid, {}).get("answer")
        if not isinstance(actual_val, str) or actual_val.strip() != expected_val.strip():
            raise RuntimeError(
                f"Auto-fix smoke test failed on submission {first_sid} qid={qid}: {actual_val!r} != {expected_val!r}"
            )
    print(f"Auto-fix 1-submission smoke test PASSED (sid={first_sid}, fields={len(first_updates)}).")

    if len(to_patch) > 1:
        with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
            futures = [
                pool.submit(api_post_submission, sid, updates, api_key)
                for sid, updates in to_patch[1:]
            ]
            for fut in concurrent.futures.as_completed(futures):
                fut.result()

    return {
        "patched_submissions": len(to_patch),
        "patched_cells": total_cells,
        "patched_columns": dict(patched_columns),
    }


def cmd_compare(args):
    """Compare source .xlsx (normalized) cell-by-cell and format-by-format against live Jotform Table."""
    work_dir = Path(args.work_dir)
    form_id = args.form_id
    if not form_id:
        state_path = work_dir / "jotform_upload_state.json"
        if not state_path.exists():
            raise RuntimeError("Provide --form-id or ensure jotform_upload_state.json exists in --work-dir.")
        form_id = str(json.loads(state_path.read_text(encoding="utf-8"))["formId"])

    headers, src_data, _ = extract_and_clean(Path(args.input), args.sheet)
    src_format_errors = validate_row_formats(headers, src_data)
    api_key = load_env_value(Path(args.env), "JOTFORM_API")

    def fetch_and_check():
        subs = api_request("GET", f"/form/{form_id}/submissions?limit=1000", api_key)["content"]
        active = [s for s in subs if s.get("status") != "DELETED"]
        jf_raw, jf_data, jf_ids = extract_jotform_rows(headers, active)
        jf_errors = validate_row_formats(headers, jf_raw, row_ids=jf_ids)
        c_src = Counter(tuple(r) for r in src_data)
        c_jf = Counter(tuple(r) for r in jf_data)
        strip_row = lambda r: tuple(x.strip() for x in r)
        c_src_trim = Counter(strip_row(r) for r in src_data)
        c_jf_trim = Counter(strip_row(r) for r in jf_data)
        return active, jf_data, jf_errors, c_src, c_jf, c_src_trim, c_jf_trim

    active, jf_data, jf_format_errors, c_src, c_jf, c_src_trim, c_jf_trim = fetch_and_check()
    auto_fix_report = None
    if args.fix and (c_src_trim != c_jf_trim or jf_format_errors):
        auto_fix_report = fix_jotform_submissions(form_id, headers, src_data, active, api_key)
        active, jf_data, jf_format_errors, c_src, c_jf, c_src_trim, c_jf_trim = fetch_and_check()

    trimmed_diffs_src = list((c_src_trim - c_jf_trim).elements())
    trimmed_diffs_jf = list((c_jf_trim - c_src_trim).elements())

    whitespace_cols = Counter()
    if c_src != c_jf and c_src_trim == c_jf_trim:
        for sr, jr in zip(sorted((c_src - c_jf).elements()), sorted((c_jf - c_src).elements())):
            for h, sv, jv in zip(headers, sr, jr):
                if sv != jv:
                    whitespace_cols[h] += 1

    result = {
        "formId": form_id,
        "source_rows": len(src_data),
        "jotform_active_rows": len(jf_data),
        "exact_match": c_src == c_jf,
        "trimmed_match": c_src_trim == c_jf_trim,
        "whitespace_trimmed_cells_by_column": dict(whitespace_cols),
        "mismatch_count_source": len(trimmed_diffs_src),
        "mismatch_count_jotform": len(trimmed_diffs_jf),
        "source_format_error_count": len(src_format_errors),
        "jotform_format_error_count": len(jf_format_errors),
        "jotform_format_error_samples": jf_format_errors[:20],
    }
    if auto_fix_report is not None:
        result["auto_fix"] = auto_fix_report

    print(json.dumps(result, ensure_ascii=False, indent=2))
    if (
        not result["trimmed_match"]
        or len(src_data) != len(jf_data)
        or src_format_errors
        or jf_format_errors
    ):
        sys.exit(1)


def main():
    parser = argparse.ArgumentParser(description="Inspect, upload, and verify HKIPPA spreadsheets on Jotform.")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_ins = sub.add_parser("inspect", help="Inspect .xlsx, normalize dates, write cleaned.csv")
    p_ins.add_argument("--input", required=True)
    p_ins.add_argument("--work-dir", required=True)
    p_ins.add_argument("--sheet")

    p_up = sub.add_parser("upload", help="Create Jotform Table and batch-upload normalized rows")
    p_up.add_argument("--input", required=True)
    p_up.add_argument("--work-dir", required=True)
    p_up.add_argument("--title", required=True)
    p_up.add_argument("--sheet")
    p_up.add_argument("--form-id")
    p_up.add_argument("--env", default=str(default_env_path()))
    p_up.add_argument("--allow-over-1000", action="store_true")

    p_cmp = sub.add_parser("compare", help="Compare source .xlsx against live Jotform submissions")
    p_cmp.add_argument("--input", required=True)
    p_cmp.add_argument("--work-dir", required=True)
    p_cmp.add_argument("--sheet")
    p_cmp.add_argument("--form-id")
    p_cmp.add_argument("--env", default=str(default_env_path()))
    p_cmp.add_argument("--fix", action="store_true", help="Automatically patch mismatched or malformed Jotform cells in-place")

    args = parser.parse_args()
    if args.cmd == "inspect":
        cmd_inspect(args)
    elif args.cmd == "upload":
        cmd_upload(args)
    elif args.cmd == "compare":
        cmd_compare(args)


if __name__ == "__main__":
    main()
