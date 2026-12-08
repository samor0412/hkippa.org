#!/usr/bin/env python3
"""Revalidate Strapi cache, trigger Jotform->Redis sync, and verify live HKIPPA lookup endpoints."""

import argparse
import csv
import json
from pathlib import Path
import re
import urllib.parse
import urllib.request

BASE_APP_URL = "https://hkippa-application-inquiry.fly.dev"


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


def pick_sample_rows(csv_path: Path):
    """Pick up to 2 sample rows with non-empty English name and DOB (preferring day>12 and day<=12)."""
    with open(csv_path, "r", encoding="utf-8-sig", newline="") as f:
        rows = list(csv.reader(f))
    if len(rows) < 2:
        raise RuntimeError(f"CSV {csv_path} has no data rows.")
    headers = rows[0]

    def find_col(pred):
        return next((i for i, h in enumerate(headers) if pred(h.strip().lower())), None)

    comp_idx = find_col(lambda h: "參賽編號" in h or "competitor no" in h or "competitor number" in h)
    name_idx = find_col(lambda h: "英文名" in h or "english name" in h)
    dob_idx = find_col(lambda h: "出生日期" in h or "date of birth" in h or h == "dob")
    if comp_idx is None or name_idx is None or dob_idx is None:
        raise RuntimeError(f"Could not locate competitor/name/dob columns in headers: {headers}")

    day_gt12 = None
    day_le12 = None
    for row in rows[1:]:
        comp = row[comp_idx].strip()
        name = row[name_idx].strip()
        dob = row[dob_idx].strip()
        if not comp or not name or len(dob) != 10:
            continue
        day = int(dob[8:10])
        item = {"competitorNumber": comp, "participantNameEn": name, "birthDate": dob}
        if day > 12 and day_gt12 is None:
            day_gt12 = item
        elif day <= 12 and day_le12 is None:
            day_le12 = item
        if day_gt12 and day_le12:
            break

    samples = [x for x in (day_gt12, day_le12) if x is not None]
    if not samples:
        raise RuntimeError("No valid sample rows with non-empty English name and DOB found.")
    return samples


def main():
    parser = argparse.ArgumentParser(description="Sync Redis and verify live HKIPPA inquiry page.")
    parser.add_argument("--type", choices=("application", "result"), required=True)
    parser.add_argument("--uid", required=True)
    parser.add_argument("--form-id", help="Jotform table/form ID if different from --uid")
    parser.add_argument("--name-zh", required=True)
    parser.add_argument("--name-en", required=True)
    parser.add_argument("--sample-csv", required=True)
    parser.add_argument("--env", default=str(default_env_path()))
    parser.add_argument("--skip-sync", action="store_true")
    args = parser.parse_args()

    env_path = Path(args.env)
    form_sync_secret = load_env_value(env_path, "FORM_SYNC_SECRET")
    get_form_sync_secret = load_env_value(env_path, "GET_FORM_SYNC_SECRET")
    sync_url = f"{BASE_APP_URL}/api/sync_external_form?secret={get_form_sync_secret}"

    if not args.skip_sync:
        req1 = urllib.request.Request(
            f"{BASE_APP_URL}/api/strapi/webhook?secret={form_sync_secret}",
            method="POST",
            data=b"",
        )
        with urllib.request.urlopen(req1, timeout=30) as r:
            body1 = r.read().decode("utf-8")
            assert r.status == 200 and '"OK"' in body1, f"Webhook failed: {r.status} {body1}"

        req2 = urllib.request.Request(sync_url, method="GET")
        with urllib.request.urlopen(req2, timeout=90) as r:
            body2 = r.read().decode("utf-8")
            assert r.status == 200 and '"OK"' in body2, f"Sync failed: {r.status} {body2}"

    if args.type == "application":
        page_path = f"/competition_applicant_inquiry/{args.uid}"
        api_path = f"/api/competition_applicants/{args.uid}"
        list_key = "applicants"
    else:
        page_path = f"/competition_result_inquiry/{args.uid}"
        api_path = f"/api/competition_competitors/{args.uid}"
        list_key = "competitors"

    page_url = f"{BASE_APP_URL}{page_path}"
    with urllib.request.urlopen(page_url, timeout=30) as r:
        html = r.read().decode("utf-8")
        assert r.status == 200, f"Page HTTP {r.status}"
        assert args.name_zh in html, f"Chinese title {args.name_zh!r} not found on {page_url}"
        assert args.name_en in html, f"English title {args.name_en!r} not found on {page_url}"

    samples = pick_sample_rows(Path(args.sample_csv))
    lookup_results = []
    for sample in samples:
        qs = urllib.parse.urlencode({
            "participantNameEn": sample["participantNameEn"],
            "birthDate": sample["birthDate"],
        })
        lookup_url = f"{BASE_APP_URL}{api_path}?{qs}"
        with urllib.request.urlopen(lookup_url, timeout=30) as r:
            data = json.loads(r.read().decode("utf-8"))
        rows = data.get(list_key, [])
        matched = [
            x for x in rows
            if x.get("competitorNumber") == sample["competitorNumber"]
            and x.get("birthDate") == sample["birthDate"]
        ]
        assert matched, f"Lookup failed for {sample}: got {rows}"
        rec = matched[0]
        assert re.match(r"^\d{4}-\d{2}-\d{2}$", str(rec.get("birthDate", ""))), (
            f"Malformed live birthDate: {rec.get('birthDate')!r}"
        )
        live_date = rec.get("date")
        if live_date:
            assert re.match(r"^\d{4}-\d{2}-\d{2}$", str(live_date)), (
                f"Malformed live date: {live_date!r}"
            )
        rt = rec.get("reportTime")
        if rt:
            rt_s = str(rt).strip()
            assert not re.match(r"^0?\.\d+$", rt_s) and ":" in rt_s, (
                f"Malformed live reportTime: {rt!r}"
            )
        lookup_results.append(rec)

    table_id = args.form_id or args.uid
    verified_out = []
    for x in lookup_results:
        item = {
            "competitorNumber": x.get("competitorNumber"),
            "participantNameEn": x.get("participantNameEn"),
            "birthDate": x.get("birthDate"),
        }
        if x.get("reportTime"):
            item["reportTime"] = x.get("reportTime")
        verified_out.append(item)

    print(json.dumps({
        "live_page_url": page_url,
        "jotform_table_url": f"https://www.jotform.com/tables/{table_id}",
        "refresh_sync_url": sync_url,
        "strapi_admin_url": "https://hkippa-strapi.fly.dev/admin",
        "verified_lookups": verified_out,
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
