# Spec Delta

## MODIFIED Requirements

### Requirement: Settings hint

The extension settings SHALL display the poll-interval explanation as `Time interval for balance update.` and SHALL NOT require horizontal scrolling.

#### Scenario: Poll interval explanation is shown
- **WHEN** the user opens the extension settings
- **THEN** the `ollamaBalance.pollInterval` setting shows `Time interval for balance update.` and no horizontal scrollbar is shown
