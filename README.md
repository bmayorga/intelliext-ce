# IntelliExt - Chrome extension for YouTube video summaries

![IntelliExt Logo Placeholder](https://via.placeholder.com/150x50?text=IntelliExt)

IntelliExt is a lightweight Chrome extension that generates concise summaries for YouTube videos using AI. It extracts the video transcript, sends it to a configurable AI provider (Google Gemini by default), and displays a short summary in the popup.

## Features

- **AI-powered Video Summaries** — Generates concise, structured summaries of YouTube video transcripts using Google Gemini.
- **Invisible Transcript Extraction** — Extracts the transcript without requiring the transcript panel to stay open.
- **Smart Summary Caching** — Automatically saves generated summaries and displays them when you reopen the popup for the same video. The extension maintains the last 20 summaries using an LRU (Least Recently Used) cache strategy.
- **Copy to Clipboard** — Quickly copy the generated summary.
- **Read Aloud** — Listen to the summary using the browser's Web Speech API.
- **Persistent Settings** — Store your Gemini API key locally in the browser storage (not shipped with the extension).
- **Localized UI** — UI strings available for English and Spanish via `_locales`.
- **Context Menu Integration** — Summarize videos from the right-click context menu.

## Installation

1. Clone or download this repository.
2. Open Chrome and go to `chrome://extensions`.
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** and choose the `ext-nav-assist` folder.

The extension should now appear in your extensions list.

## Configuration (Gemini API Key)

To generate summaries you need a Google Gemini API key:

1. Get a free API key from [Google AI Studio](https://aistudio.google.com/app/apikey).
2. Open the extension popup and go to the settings/options page.
3. Paste your API key in the API Key field and save it.

The API key is stored locally in the browser's storage and is used only to call the AI provider.

## Usage

1. Navigate to a YouTube video page.
2. Right-click anywhere on the page.
3. From the context menu, choose **IntelliExt → Summarize Video**.
4. A popup will appear showing progress and the generated summary.
5. Use **Copy** to copy the summary or **Read** to listen to it.

### Summary Persistence

Once a summary is generated for a video, it's automatically saved to local storage. When you close and reopen the popup on the same video, the previously generated summary will be displayed instantly without needing to regenerate it.

**How it works:**
- Summaries are identified by the video's unique ID
- The extension stores up to 20 summaries using an LRU (Least Recently Used) strategy
- Older summaries are automatically removed when the limit is reached
- Accessing a saved summary updates its timestamp, keeping frequently used summaries in cache

This feature helps you:
- Save API calls and time by not regenerating the same summary
- Quickly reference summaries for videos you've already analyzed
- Maintain a personal library of your most recent video summaries

## Contributing

Contributions are welcome. Please open issues for bugs and follow the contributing guidelines in `CONTRIBUTING.md`.

## License

This project is released under the [MIT License](LICENSE).