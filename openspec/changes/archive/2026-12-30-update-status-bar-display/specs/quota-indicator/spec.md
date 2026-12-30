# Spec Delta

## MODIFIED Requirements

### Requirement: Status-bar item with remaining quota

The extension SHALL register an `Ollama Balance` item in the VS Code status bar. For the money branch it SHALL show `$<amount>`, for the legacy branch `<used percent>` (the used share of the primary window, matching ollama.com), and with no key `no key`. In every state the item SHALL show the Ollama icon and SHALL NOT include the word "Ollama" in its text.

#### Scenario: Money branch shows remaining dollars
- **WHEN** the API returned `included.balance_usd = 72.5` and `purchased.balance_usd = 25`
- **THEN** the status bar shows the Ollama icon followed by `$97.50`

#### Scenario: Legacy branch shows remaining window percentage
- **WHEN** the API returned the legacy branch with `weekly.remaining_percent = 40`
- **THEN** the status bar shows the Ollama icon followed by `60%`

#### Scenario: No API key is set
- **WHEN** the extension has no stored API key
- **THEN** the status bar shows the Ollama icon followed by `no key`

### Requirement: Tooltip breakdown

On hover the status bar item SHALL show a tooltip with the quota breakdown: remaining amount, included and purchased credits, plan usage percentage, reset moment, spend statistics, and the time of the last successful update. For legacy plans the tooltip SHALL show every usage window — including the 5-hour session window — as a used percentage.

#### Scenario: Money branch in the tooltip
- **WHEN** the last successful response contains the money branch
- **THEN** the tooltip shows the remaining amount, included credits with the allowance, purchased credits when present, plan usage percentage, and reset moment

#### Scenario: Legacy branch in the tooltip
- **WHEN** the last successful response contains legacy windows with `session.remaining_percent = 75` and `weekly.remaining_percent = 40`
- **THEN** the tooltip shows `Session (5 hours): 25% used`, `Weekly: 60% used`, and the weekly reset time

#### Scenario: Spend statistics are optional
- **WHEN** the `/api/usage` request failed but `/api/balance` succeeded
- **THEN** the tooltip shows the quota without a spend line and does not enter the error state

### Requirement: Commands and menu

The extension SHALL provide the commands "Update Now", "Set API Key…", "Show Details", "Copy Raw Response", and "Open Settings". Clicking the status bar item SHALL open a menu with these actions, and "Show Details" SHALL open a picker with the quota breakdown, spend, and update time. For legacy plans the details picker SHALL list every usage window as a used percentage, including `Session (5 hours)`.

#### Scenario: Clicking the status bar item opens the action menu
- **WHEN** the user clicks the status bar item
- **THEN** a menu opens with "Update Now", "Set API Key…", "Show Details", "Copy Raw Response", and "Open Settings"

#### Scenario: Legacy plan in the details picker
- **WHEN** the last successful response contains legacy windows with `session.remaining_percent = 75` and `weekly.remaining_percent = 40`
- **THEN** the picker shows `Session (5 hours): 25% used` and `Weekly: 60% used`

#### Scenario: Showing details without data
- **WHEN** the user selects "Show Details" and no successful response has arrived yet
- **THEN** the picker says there is no data and suggests refreshing after setting the key

### Requirement: Degraded state and notifications

On network, HTTP, or parsing errors the extension SHALL keep the last successful value with a `⚠` mark. With no data or a rejected key it SHALL show a short reason. A notification SHALL appear once per new error kind, and manual refresh SHALL always report the result.

#### Scenario: Network error keeps the last value
- **WHEN** the last poll failed with a network error and a previous value was successful
- **THEN** the status bar item shows the previous value with `⚠` and the tooltip explains the error

#### Scenario: Error with no previous data
- **WHEN** the first poll failed with a network error
- **THEN** the status bar item shows the Ollama icon followed by `⚠ offline`

#### Scenario: Rejected key does not show stale data
- **WHEN** the API answered 401 or 403
- **THEN** the status bar item shows the Ollama icon followed by `⚠ bad key` without a stale value

#### Scenario: Repeated errors of the same kind do not spam notifications
- **WHEN** several consecutive polls fail with the same error kind
- **THEN** the notification is shown only once, while manual refresh always reports its result
