# Spec Delta

## MODIFIED Requirements

### Requirement: No-key state

If no API key is stored, the extension SHALL NOT make network requests and SHALL show the "no key" state explaining where to create a key and which command stores it.

#### Scenario: Startup without a key
- **WHEN** the extension starts and `SecretStorage` has no key
- **THEN** the status bar item shows the Ollama icon followed by `no key` and no network requests are sent

#### Scenario: Tooltip without a key
- **WHEN** the user hovers over the status bar item in the "no key" state
- **THEN** the tooltip explains that no key is set and references `https://ollama.com/settings/keys` and "Set API Key…"
