# Development Specifications (dev-specs.md)

This document contains high-level specifications and guidelines for developing the IntelliExt project.

## Coding Standards
- Follow best practices for JavaScript browser extensions (Manifest V3).
- Use `async/await` for asynchronous operations.
- Provide clear comments for complex logic or design decisions.
- Use descriptive variable and function names (camelCase).

## Project Structure

## Centralized AI Architecture
- `ai_service.js`: The `AIService` class centralizes all AI-related logic (prompt construction, token/word counting, API calls, etc.).
- `config.js`: Global configuration for the AI provider and model; allows switching providers/models by configuration.
- All AI calls from the extension should go through `AIService` for maintainability and extensibility.
- To add new providers/models, update `config.js` and extend `AIService` accordingly.

## Error Handling

## Status Notification System
- `processing` (blue): for in-progress operations
- `error` (red): for persistent errors until next action
- `success` (green): for successful operations

## Summary Language Instructions
- `languageInstructionEnglish`: "Respond ONLY in English."
- `languageInstructionSpanish`: "Responde ÚNICAMENTE en español."

## Text-to-Speech (TTS) Mapping
- `en` → `en-US` (English - United States)
- `es` → `es-ES` (Spanish - Spain)

## Summary Storage and Formatting

## Security

## Side Panel API Considerations

### Side Panel Behavior and Toggle Handling

Implementing a side panel that opens/closes reliably and conditionally enables/disables the extension action requires following Chrome's API rules, especially the requirement that `chrome.sidePanel.open()` be called in direct response to a user gesture.

Recommended approach:

1. `manifest.json`:
   - Include `sidePanel` and `tabs` permissions where needed.
   - Avoid disabling the `action` default state in a way that prevents clicks from being recognized.
   - Add `side_panel` with `default_path: "sidepanel.html"`.

2. `background.js`:
   - Use `chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true })` to rely on built-in toggle behavior.
   - Implement `updateActionStatus(tabId)` to call `chrome.action.enable(tabId)` or `chrome.action.disable(tabId)` based on the tab URL. Call this from listeners:
     - `chrome.tabs.onUpdated` (when status is `complete`)
     - `chrome.tabs.onActivated`
     - `chrome.runtime.onInstalled` (initial state setup)
   - Do not use `chrome.action.onClicked` to open the panel; this can conflict with `setPanelBehavior`.

3. `sidepanel.js`:
   - The side panel is a single document per window and should manage its own dynamic content.
   - Implement `updatePanelContent(tabId)` to fetch tab info (`chrome.tabs.get(tabId)`), validate the URL (e.g. `startsWith("https://www.youtube.com/watch")`), and render either the main UI or an appropriate error message.
   - Wire `updatePanelContent` to `DOMContentLoaded`, `chrome.tabs.onActivated`, and `chrome.tabs.onUpdated` events.

This architecture ensures the side panel behaves per-tab, opens/closes with the action click, and is available only on supported pages.

## Internationalization (i18n)
- The extension uses Chrome's i18n system (`chrome.i18n`) and `_locales/<locale>/messages.json` for visible strings.
- HTML templates and scripts should use `__MSG_messageKey__` placeholders where possible, and the code should call `chrome.i18n.getMessage()` for dynamic text.
- For injected functions (the code executed inside the page context), do not call `chrome.i18n.getMessage()`; use pre-injected or hard-coded strings instead.
- Placeholders in messages use `$1`, `$2`, ... for substitutions.

## Testing
- Perform manual tests across a variety of YouTube videos and language settings.

## Notes for AI Agents
- Do NOT run `git add` or `git commit` unless an explicit instruction is given by the user. AI agents should avoid making commits autonomously.