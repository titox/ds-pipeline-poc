# Pilot reports

This folder holds the reports of pilot runs of the `ship-component-v2` skill, one file per component, named `<yyyy-mm>-<name>.md`. Each report compares the pilot run with the last run of the original skill, using the template below.

## Template

### Comparison

| Measure | Old run | Pilot |
|---|---|---|
| Contract keys that differ | | |
| Audit findings: new, gone, same | | |
| Contrast: script against plugin | | |
| Handoff checks: pass, fail | | |
| Variables with and without code syntax | | |
| Review verdict and rounds | | |
| Minutes per phase | | |
| Stops for the designer | | |

Notes on the table:

- RubyLint 3 handoff checks return `pass`, `warning` or `info`, never `fail`. Count the warnings as the problems.
- For "Contract keys that differ", read the old version 2 contract with `git show main:docs/components/<Name>.contract.json`, because step 3 replaces the file on the pilot branch.

### Bridge tools

| Tool | Worked on Radio Field | Against the manual method: same, better, worse | Keep in the skill |
|---|---|---|---|
| `figma_analyze_component_set` | | | |
| `figma_get_component_for_development_deep` | | | |
| `figma_lint_design` | | | |
| `figma_audit_component_accessibility` | | | |
| `figma_check_design_parity` | | | |
| `figma_scan_code_accessibility` | | | |
| `figma_audit_code_adherence` | | | |
| `figma_get_design_changes` | | | |
| `figma_set_description` | | | |
| `figma_set_annotations` | | | |
| `figma_manage_dev_resources` | | | |
