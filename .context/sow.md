# Statement of Work (SOW) - IntelliExt

## Purpose
This document describes the scope and objectives for the IntelliExt Chrome extension project.

## Objectives
- Provide lightweight intelligent tools to improve user interaction with YouTube video content.

## Key Features
- Video Summary: Generate concise summaries from YouTube video transcripts using AI, optionally formatted as Markdown.
- Summary Interaction: Copy the summary to clipboard, display it rendered as HTML, and read it aloud with cleaned text.
- User Interface: Context menu integration on YouTube and a popup UI for summaries and settings.
- Persisted Configuration: Secure storage for Gemini API key and user preferences.
- Internationalization: Support for multiple UI languages via `_locales`.

## Scope
Initial focus is on YouTube videos. Future expansions may include other platforms or content types.

## Key Technologies
- JavaScript (Chrome Extension Manifest V3)
- Web Speech API (speechSynthesis)
- Google Gemini API (or other configurable AI providers)

## AI Architecture and Extensibility
- AI logic is centralized in `AIService` (`ai_service.js`).
- The AI provider and model are configurable via `config.js`.
- The architecture allows adding new providers/models by updating `config.js` and extending `AIService`.

