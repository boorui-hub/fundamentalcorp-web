"""Extract an Excel workbook into a JSON object keyed by sheet name.

Used by scripts/import-competitor-workbook.ts because the seed workbook uses
prefixed OOXML tags that ExcelJS does not parse. Read-only; prints JSON to stdout.
"""
import json
import sys
from datetime import date, datetime

import openpyxl


def convert(value):
    if isinstance(value, (datetime, date)):
        return value.strftime("%Y-%m-%d")
    return value


def main():
    if len(sys.argv) < 2:
        raise SystemExit("usage: extract-seed-workbook.py <workbook.xlsx>")
    workbook = openpyxl.load_workbook(sys.argv[1], data_only=True, read_only=True)
    result = {}
    for sheet in workbook.worksheets:
        rows = list(sheet.iter_rows(values_only=True))
        if not rows:
            result[sheet.title] = []
            continue
        headers = [str(cell).strip() if cell is not None else "" for cell in rows[0]]
        records = []
        for row in rows[1:]:
            if all(value is None or (isinstance(value, str) and not value.strip()) for value in row):
                continue
            record = {}
            for header, value in zip(headers, row):
                if header:
                    record[header] = convert(value)
            records.append(record)
        result[sheet.title] = records
    print(json.dumps(result, ensure_ascii=False))


if __name__ == "__main__":
    main()
