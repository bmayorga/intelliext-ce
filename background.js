// background.js

importScripts('config.js', 'ai_service.js');
// Service worker started

// --- Message Listener for Summary Generation ---

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'generateSummary') {
    handleGenerateSummaryWithResponse(request.tabId, request.videoId, request.summaryType, request.language)
      .then(result => {
        sendResponse(result);
      })
      .catch(error => {
        sendResponse({ success: false, error: error.message });
      });
    return true; // Indicates async response.
  }
});

// --- Summary Generation Logic ---


async function handleGenerateSummaryWithResponse(tabId, videoId, summaryType, summaryLanguage) {
  try {
    const [injectionResult] = await chrome.scripting.executeScript({
      target: { tabId: tabId },
      function: getTranscript,
      world: 'ISOLATED'
    });

    if (!injectionResult || !injectionResult.result) {
      throw new Error(chrome.i18n.getMessage('errorTranscriptScript') + "No se recibió resultado del script de transcripción.");
    }
    const transcriptResult = injectionResult.result;

    if (transcriptResult.error) {
      throw new Error(transcriptResult.error);
    }

    if (!transcriptResult.transcript || transcriptResult.transcript.trim().length === 0) {
      throw new Error('La transcripción está vacía o no se pudo obtener.');
    }

    const { geminiApiKey } = await chrome.storage.local.get(['geminiApiKey']);
    const aiService = new AIService(geminiApiKey, 'gemini');
    const summary = await aiService.summarize(transcriptResult.transcript, summaryType, summaryLanguage);

    // Return success with summary (no caching)
    return { success: true, summary: { content: summary } };

  } catch (error) {
    console.error(chrome.i18n.getMessage('errorSummaryProcess'), error);
    throw error;
  }
}

function getTranscript() {
  const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  const findAndClick = async (selectors, retries = 3, delay = 500) => {
    for (let i = 0; i < retries; i++) {
      for (const selector of selectors) {
        const button = document.querySelector(selector);
        if (button && !button.disabled) {
          button.click();
          return true;
        }
      }
      await sleep(delay);
    }
    return false;
  };

  const isTranscriptPanelOpen = () => {
    return document.querySelector('ytd-engagement-panel-section-list-renderer[target-id*="transcript"]');
  };

  const closeTranscriptPanel = async () => {
    const closeButtonSelectors = [
      'ytd-engagement-panel-section-list-renderer[target-id*="transcript"] #header #dismiss-button button',
      '#secondary-inner #dismiss-button button',
      'button[aria-label="Close transcript"], button[aria-label="Cerrar transcripción"]',
      '#secondary-inner #button-shape button[aria-label="Close"], #secondary-inner #button-shape button[aria-label="Cerrar"]',
    ];
    let attempts = 0;
    const maxAttempts = 10;
    while (isTranscriptPanelOpen() && attempts < maxAttempts) {
      await findAndClick(closeButtonSelectors, 5, 200);
      await sleep(500);
      attempts++;
    }
    if (isTranscriptPanelOpen()) {
      console.warn('Transcript panel failed to close after multiple attempts.');
    }
  };

  const mainLogic = async () => {
    try {
      await closeTranscriptPanel();

      const showTranscriptButtonSelectors = [
        'ytd-video-description-transcript-section-renderer button',
        'ytd-engagement-panel-title-header-renderer button[aria-label*="Transcript"]',
        'ytd-engagement-panel-title-header-renderer button[aria-label*="transcripción"]',
      ];

      const showTranscriptButtonClicked = await findAndClick(showTranscriptButtonSelectors);
      if (!showTranscriptButtonClicked) {
        return { error: 'Could not find or click "Show transcript" button.' };
      }

      const transcriptPromise = new Promise((resolveObserver) => {
        const observer = new MutationObserver((mutations, obs) => {
          const textSegments = document.querySelectorAll('ytd-transcript-segment-renderer yt-formatted-string');
          if (textSegments.length > 0) {
            obs.disconnect();
            resolveObserver({ success: true });
          }
        });
        observer.observe(document.body, { childList: true, subtree: true });
        setTimeout(() => {
          observer.disconnect();
          resolveObserver({ success: false });
        }, 7000);
      });

      const observerResult = await transcriptPromise;

      if (!observerResult.success) {
        console.warn('MutationObserver failed. Trying with longer sleep.');
        await sleep(5000);
      }

      const textSegments = document.querySelectorAll('ytd-transcript-segment-renderer yt-formatted-string');
      if (textSegments.length === 0) {
        return { error: 'Transcript opened but text could not be extracted. Try reloading the page.' };
      }
      const transcript = Array.from(textSegments).map(segment => segment.innerText).join(' ').trim();

      await closeTranscriptPanel();

      return { transcript };

    } catch (error) {
      return { error: `Page error getting transcript: ${error.message}` };
    }
  };

  return mainLogic();
}