# Spec Delta

## ADDED Requirements

### Requirement: Legacy session percentage in the status bar

When a legacy response contains a session window alongside another primary window, the status bar item SHALL show both used percentages: the primary window first, then `(5h <session percent>)`. When the session window is the primary window or is absent, the item SHALL show only the primary percentage.

#### Scenario: Weekly and session windows are both shown
- **WHEN** the API returned `weekly.remaining_percent = 40` and `session.remaining_percent = 25`
- **THEN** the status bar shows the Ollama icon followed by `60% (5h 75%)`

#### Scenario: Session-only response is not duplicated
- **WHEN** the API returned only `session.remaining_percent = 75`
- **THEN** the status bar shows the Ollama icon followed by `25%`
