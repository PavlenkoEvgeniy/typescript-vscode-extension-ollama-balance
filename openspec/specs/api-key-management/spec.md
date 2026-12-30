# api-key-management Specification

## Purpose

Stores the ollama.com API key in VS Code's system secret storage, prompts for it safely, and prevents the key from leaking into diagnostics or the clipboard.

## Requirements

### Requirement: Secure API key storage

The extension SHALL store the API key only in VS Code's `SecretStorage` (the operating system keychain) and SHALL NOT use the `ollamaBalance.apiKey` setting for API calls.

#### Scenario: Saving the key
- **WHEN** the user enters a non-empty key in the "Set API Key…" command
- **THEN** the key is stored through `SecretStorage` and removed from the deprecated `ollamaBalance.apiKey` setting

#### Scenario: Reading the key for polling
- **WHEN** the extension performs a poll
- **THEN** the key is read from `SecretStorage` and passed only in the `Authorization` header

### Requirement: Deprecated plain-text key migration

When the deprecated `ollamaBalance.apiKey` setting contains a key, the extension SHALL offer a one-time move to secure storage and SHALL NOT use the plain-text value for API requests.

#### Scenario: Plain-text key found on startup
- **WHEN** the extension starts and `ollamaBalance.apiKey` holds a value not previously seen
- **THEN** it offers to move the key to `SecretStorage` and clears the setting when the user accepts

#### Scenario: Dismissing the migration
- **WHEN** the user dismisses the migration prompt
- **THEN** the plain-text key is not used for API calls and the prompt is not shown again for that value

### Requirement: API key entry

The "Set API Key…" command SHALL prompt for the key as a password. After saving a non-empty key the extension SHALL immediately start a refresh. Cancelling or submitting an empty value SHALL NOT change the stored key.

#### Scenario: Successful key entry
- **WHEN** the user enters a key and confirms the input box
- **THEN** the extension stores the key, shows a notification that it was saved, and starts "Update Now"

#### Scenario: Cancelling key entry
- **WHEN** the user closes the key input box without confirming
- **THEN** the previously stored key stays unchanged

#### Scenario: Empty key
- **WHEN** the user confirms the input box with an empty field
- **THEN** the key is not stored and no poll starts

### Requirement: No-key state

If no API key is stored, the extension SHALL NOT make network requests and SHALL show the "no key" state explaining where to create a key and which command stores it.

#### Scenario: Startup without a key
- **WHEN** the extension starts and `SecretStorage` has no key
- **THEN** the status bar item shows the Ollama icon followed by `no key` and no network requests are sent

#### Scenario: Tooltip without a key
- **WHEN** the user hovers over the status bar item in the "no key" state
- **THEN** the tooltip explains that no key is set and references `https://ollama.com/settings/keys` and "Set API Key…"

### Requirement: Key leak protection

The API key SHALL NOT appear in error messages, notifications, logs, the tooltip, the details picker, or the clipboard. Raw responses for diagnostics SHALL contain HTTP response bodies only.

#### Scenario: Auth error contains no key
- **WHEN** the API answered 401 or 403
- **THEN** the error message and the stored raw response do not contain the key value

#### Scenario: Copying raw responses
- **WHEN** the user selects "Copy Raw Response"
- **THEN** the clipboard receives URLs, HTTP statuses, receive times, and response bodies without the `Authorization` header or the key

### Requirement: Bounded raw response buffer

The extension SHALL keep in memory at most the four most recent responses for distinct URLs, truncating each response body to 8 KB. With no captured responses, "Copy Raw Response" SHALL report that there is nothing yet.

#### Scenario: Body longer than the limit
- **WHEN** the API returns a body longer than 8 KB
- **THEN** the buffer keeps only the first 8 KB with a truncation marker

#### Scenario: Copying with no captured responses
- **WHEN** the user selects "Copy Raw Response" before any HTTP response
- **THEN** the extension shows a notification that there is no data yet and does not clear the clipboard
