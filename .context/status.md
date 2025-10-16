# Development Status (dev-status.md)

This document tracks the current development status of the IntelliExt project.

## Last Update
Saturday, August 10, 2025

## Recently Completed Tasks
- **Centralized AI logic**: All AI-related logic (prompt construction, API calls, token/word counting) is centralized in the `AIService` class (`ai_service.js`).
- **Configurable AI provider/model**: `config.js` was added to define the provider and model used by the extension, making it easy to change providers.
- **Improved extensibility**: The architecture supports adding new AI providers/models by updating `config.js` and extending `AIService`.

## Recent Architectural Changes
- AI logic is centralized in `AIService`.
- The provider and model are configurable via `config.js`.
- To add providers/models, update `config.js` and extend `AIService`.
- **Formatted summary rendering (Markdown/HTML)**
- **Adaptive Text-to-Speech (TTS)** with Markdown cleaning synchronized to the summary language
- Tabbed UI (Summary/Settings)
- Secure storage for Gemini API key
- Copy and read-aloud features with voice detection
- Estimated reading time calculation and display
- Notification system with visual states and help links
- Full internationalization (EN/ES)
- Per-tab summary storage

