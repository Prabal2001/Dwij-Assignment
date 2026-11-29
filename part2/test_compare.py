from pathlib import Path

import pytest

from compare import compare_records, load_csv

DATA_DIR = Path(__file__).parent / "data"


def row(policy_id, holder="Asha Mehta", premium="1500.00", status="Active"):
    return {"policy_id": policy_id, "holder": holder, "premium": premium, "status": status}


def test_row_order_does_not_matter():
    result = compare_records([row("P1"), row("P2")], [row("P2"), row("P1")], "policy_id")
    assert result == {"missing": [], "unexpected": [], "mismatched": []}


def test_text_ignores_surrounding_spaces_and_case():
    result = compare_records([row("P1", holder="Asha Mehta")], [row("P1", holder="  asha mehta ")], "policy_id")
    assert result["mismatched"] == []


def test_numbers_are_compared_as_numbers():
    result = compare_records([row("P1", premium="1500.00")], [row("P1", premium="1500")], "policy_id")
    assert result["mismatched"] == []


def test_duplicate_key_raises_error_naming_the_key():
    with pytest.raises(ValueError, match="Duplicate key 'P1' in actual"):
        compare_records([row("P1")], [row("P1"), row("P1")], "policy_id")


def test_does_not_print(capsys):
    compare_records([row("P1")], [row("P2")], "policy_id")
    assert capsys.readouterr().out == ""


def test_sample_data():
    result = compare_records(load_csv(DATA_DIR / "expected.csv"), load_csv(DATA_DIR / "actual.csv"), "policy_id")
    assert result["missing"] == ["P1004"]
    assert result["unexpected"] == ["P1006"]
    assert result["mismatched"] == [
        {"key": "P1003", "field": "premium", "expected": "980.00", "actual": "890.00"},
        {"key": "P1005", "field": "status", "expected": "Active", "actual": "Cancelled"},
    ]
