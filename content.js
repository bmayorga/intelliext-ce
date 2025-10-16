// content.js
chrome.runtime.sendMessage({ url: window.location.href });

// Listener para mensajes desde el popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getVideoInfo') {
    const videoInfo = extractVideoInfo();
    sendResponse({ videoInfo: videoInfo });
  }
  return true;
});

// Extrae información del video de YouTube
function extractVideoInfo() {
  try {
    // Obtener el ID del video desde la URL
    const urlParams = new URLSearchParams(window.location.search);
    const videoId = urlParams.get('v');
    
    if (!videoId) {
      return null;
    }

    // Obtener el título del video
    const titleElement = document.querySelector('h1.ytd-video-primary-info-renderer yt-formatted-string, h1.title yt-formatted-string, #title h1 yt-formatted-string');
    const title = titleElement ? titleElement.textContent.trim() : 'Sin título';

    // Obtener el nombre del canal
    const channelElement = document.querySelector('ytd-channel-name a, #channel-name a, #owner-name a');
    const channelName = channelElement ? channelElement.textContent.trim() : '';

    // Obtener la duración del video
    const videoElement = document.querySelector('video');
    const duration = videoElement ? Math.floor(videoElement.duration) : 0;

    return {
      videoId: videoId,
      title: title,
      channelName: channelName,
      duration: duration,
      url: window.location.href
    };
  } catch (error) {
    console.error('Error extracting video info:', error);
    return null;
  }
}