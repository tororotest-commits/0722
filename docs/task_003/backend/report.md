# Task 003 Backend Report

## Scope

- Implemented `classify_issue` in `server.py` using the priority, test, owner, and review rules in `tasks/acceptance.json`.
- Kept the implementation Python standard-library only.
- No forbidden files were modified.

## Evidence

- TDD RED: direct P0 classification assertion failed against the starter stub (`P2` returned instead of `P0`).
- `python scripts/check_api.py` -> `[check-api] PASS - 8 checks`
- Direct classification checks -> `classify boundary/case checks PASS - 6 cases`
  - Covers all six acceptance API cases.
  - Verifies exact priority, ordered unique required tests, owner review, and owner mapping.
- `python -m py_compile server.py` -> PASS
- `git diff --check` -> PASS

## Implementation notes

- P0 rules are evaluated before P1, including the critical-area reproduction-rate rule.
- Required tests are assembled in the specified order and area-specific tests are appended once.
- `reasons` records the matching classification criteria for P0/P1 and the fallback for P2.
