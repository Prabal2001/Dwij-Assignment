"""Compare two lists of records (rows) by a key column."""
import csv
from decimal import Decimal, InvalidOperation
from pathlib import Path


def load_csv(path):
    """Read a CSV file into a list of dictionaries, one per row."""
    with open(path, newline="", encoding="utf-8-sig") as file:
        return list(csv.DictReader(file, restval=""))


def normalise(value):
    """Numbers become Decimals (so 1500 equals 1500.00); text is trimmed and lower-cased."""
    text = value.strip()
    try:
        number = Decimal(text)
        if number.is_finite():  # Decimal also accepts words like "NaN"; treat those as text
            return number
    except InvalidOperation:
        pass
    return text.lower()


def index_by_key(records, key, source):
    """Turn a list of rows into {key: row}, so rows are matched by key instead of position."""
    rows = {}
    for row in records:
        row_key = row[key].strip()
        if row_key in rows:
            raise ValueError(f"Duplicate key '{row_key}' in {source}")
        rows[row_key] = row
    return rows


def compare_records(expected, actual, key):
    """Return missing keys, unexpected keys and mismatched fields. Never prints."""
    expected_rows = index_by_key(expected, key, "expected")
    actual_rows = index_by_key(actual, key, "actual")

    missing = sorted(expected_rows.keys() - actual_rows.keys())
    unexpected = sorted(actual_rows.keys() - expected_rows.keys())

    mismatched = []
    for row_key in sorted(expected_rows.keys() & actual_rows.keys()):
        expected_row = expected_rows[row_key]
        actual_row = actual_rows[row_key]
        for field in expected_row:
            if field == key:
                continue
            expected_value = expected_row[field]
            actual_value = actual_row.get(field, "")
            if normalise(expected_value) != normalise(actual_value):
                mismatched.append(
                    {"key": row_key, "field": field, "expected": expected_value, "actual": actual_value}
                )

    return {"missing": missing, "unexpected": unexpected, "mismatched": mismatched}


def format_report(result):
    """Turn the result of compare_records into readable text."""
    lines = [
        f"Missing (in expected, not in actual): {', '.join(result['missing']) or 'none'}",
        f"Unexpected (in actual, not in expected): {', '.join(result['unexpected']) or 'none'}",
        "Mismatched fields:",
    ]
    for item in result["mismatched"]:
        lines.append(f"  {item['key']}  {item['field']}: expected '{item['expected']}', actual '{item['actual']}'")
    if not result["mismatched"]:
        lines.append("  none")
    return "\n".join(lines)


if __name__ == "__main__":
    data_dir = Path(__file__).parent / "data"
    result = compare_records(load_csv(data_dir / "expected.csv"), load_csv(data_dir / "actual.csv"), "policy_id")
    print(format_report(result))
