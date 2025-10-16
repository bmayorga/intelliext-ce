// popup.js - Main entry point for IntelliExt

let currentTab = null;
let videoInfo = null;
let currentSummary = null;
let userConfig = null;
let popupCurrentLanguage = 'en';

// Local translation dictionaries (keep minimal keys used by popup)
const popupTranslations = {
  en: {
    notYoutubeMessageTitle: 'Not a YouTube Video',
    notYoutubeMessageBody: 'Please navigate to a YouTube video page to use this extension.',
    needsConfigTitle: 'Configuration Required',
    needsConfigBody: 'To use IntelliExt, you need to configure your Gemini API Key first.',
    openConfigText: 'Open Settings',
    summaryTypeLabel: 'Summary Type',
  summaryLanguageLabel: 'Summary Language',
    generateButtonText: 'Generate Summary',
    summaryHeading: 'Summary',
    settingsButtonText: 'Settings',
    helpButtonText: 'Help',
    tooltipSelectText: 'Select text',
    tooltipCopy: 'Copy',
    tooltipReadAloud: 'Read aloud',
    // summary types
    summaryTypeGeneral: 'General Summary',
    summaryTypeKeyIdeas: '3 Key Ideas',
    summaryTypeBulletPoints: 'List of Important Points'
  },
  es: {
    notYoutubeMessageTitle: 'No es un video de YouTube',
    notYoutubeMessageBody: 'Por favor, navega a una página de video de YouTube para usar esta extensión.',
    needsConfigTitle: 'Configuración requerida',
    needsConfigBody: 'Para usar IntelliExt, necesitas configurar tu API Key de Gemini primero.',
    openConfigText: 'Abrir Configuración',
    summaryTypeLabel: 'Tipo de Resumen',
  summaryLanguageLabel: 'Idioma del Resumen',
    generateButtonText: 'Crear Resumen',
    summaryHeading: 'Resumen',
    settingsButtonText: 'Configuración',
    helpButtonText: 'Ayuda',
    tooltipSelectText: 'Seleccionar texto',
    tooltipCopy: 'Copiar',
    tooltipReadAloud: 'Leer en voz alta',
    // summary types
    summaryTypeGeneral: 'Resumen General',
    summaryTypeKeyIdeas: '3 Ideas Clave',
    summaryTypeBulletPoints: 'Lista de Puntos Importantes'
  }
};

function popupGetMessage(key) {
  const dict = popupTranslations[popupCurrentLanguage] || popupTranslations.en;
  return dict[key] || key;
}

// Initialization
document.addEventListener('DOMContentLoaded', async () => {
  await ConfigManager.initialize();
  userConfig = await ConfigManager.getConfig();
  // Determine popup language from user's UI language setting (resolves 'auto')
  popupCurrentLanguage = userConfig.uiLanguage || 'en';
  if (popupCurrentLanguage === 'auto') {
    popupCurrentLanguage = ConfigManager.getBrowserLanguage();
  }
  initializeI18n();
  await checkEnvironment();
  await loadUserPreferences();
  setupEventListeners();
});

// Load user preferences into the UI
async function loadUserPreferences() {
  try {
    // Load default summary type
    const summaryTypeSelect = document.getElementById('summary-type-select');
    if (summaryTypeSelect && userConfig.defaultSummaryType) {
      summaryTypeSelect.value = userConfig.defaultSummaryType;
    }
    
    // Load default summary language
    const summaryLangSelect = document.getElementById('summary-language-select');
    if (summaryLangSelect && userConfig.summaryLanguage) {
      summaryLangSelect.value = userConfig.summaryLanguage;
    }
  } catch (error) {
    console.error('Error loading user preferences:', error);
  }
}

// Initialize i18n texts
function initializeI18n() {
  try {
    // Not YouTube view
    const notYoutubeTitleEl = document.getElementById('not-youtube-title');
    const notYoutubeBodyEl = document.getElementById('not-youtube-body');
    if (notYoutubeTitleEl) notYoutubeTitleEl.textContent = popupGetMessage('notYoutubeMessageTitle');
    if (notYoutubeBodyEl) notYoutubeBodyEl.textContent = popupGetMessage('notYoutubeMessageBody');

    // Needs config view
    const needsConfigTitleEl = document.getElementById('needs-config-title');
    const needsConfigBodyEl = document.getElementById('needs-config-body');
    const openConfigTextEl = document.getElementById('open-config-text');
    
  if (needsConfigTitleEl) needsConfigTitleEl.textContent = popupGetMessage('needsConfigTitle');
  if (needsConfigBodyEl) needsConfigBodyEl.textContent = popupGetMessage('needsConfigBody');
  if (openConfigTextEl) openConfigTextEl.textContent = popupGetMessage('openConfigText');

    // Main view
    const summaryTypeLabelEl = document.getElementById('summary-type-label');
    const summaryLanguageLabelEl = document.getElementById('summary-language-label');
    const generateButtonTextEl = document.getElementById('generate-button-text');
    const summaryHeadingEl = document.getElementById('summary-heading');
    
  if (summaryTypeLabelEl) summaryTypeLabelEl.textContent = popupGetMessage('summaryTypeLabel');
  if (summaryLanguageLabelEl) summaryLanguageLabelEl.textContent = popupGetMessage('summaryLanguageLabel');
  if (generateButtonTextEl) generateButtonTextEl.textContent = popupGetMessage('generateButtonText');
  if (summaryHeadingEl) summaryHeadingEl.textContent = popupGetMessage('summaryHeading');

    // Footer
    const settingsButtonTextEl = document.getElementById('settings-button-text');
    const helpButtonTextEl = document.getElementById('help-button-text');
    
  if (settingsButtonTextEl) settingsButtonTextEl.textContent = popupGetMessage('settingsButtonText');
  if (helpButtonTextEl) helpButtonTextEl.textContent = popupGetMessage('helpButtonText');

    // Tooltips
    const selectButtonEl = document.getElementById('select-button');
    const copyButtonEl = document.getElementById('copy-button');
    const readButtonEl = document.getElementById('read-button');
    
    if (selectButtonEl) selectButtonEl.title = popupGetMessage('tooltipSelectText');
    if (copyButtonEl) copyButtonEl.title = popupGetMessage('tooltipCopy');
    if (readButtonEl) readButtonEl.title = popupGetMessage('tooltipReadAloud');

    // Populate summary type select with translations
    const summaryTypeSelect = document.getElementById('summary-type-select');
    if (summaryTypeSelect) {
      // Set options dynamically to ensure translations
      summaryTypeSelect.innerHTML = '';
      const optGeneral = document.createElement('option'); optGeneral.value = 'general'; optGeneral.textContent = popupGetMessage('summaryTypeGeneral');
      const optKey = document.createElement('option'); optKey.value = 'key_ideas'; optKey.textContent = popupGetMessage('summaryTypeKeyIdeas');
      const optBullet = document.createElement('option'); optBullet.value = 'bullet_points'; optBullet.textContent = popupGetMessage('summaryTypeBulletPoints');
      summaryTypeSelect.appendChild(optGeneral);
      summaryTypeSelect.appendChild(optKey);
      summaryTypeSelect.appendChild(optBullet);
    }
  } catch (error) {
    console.error('Error initializing i18n:', error);
  }
}

// Check environment and determine which view to show
async function checkEnvironment() {
  try {
    // Get active tab
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    currentTab = tabs[0];

    if (!currentTab) {
      showView('not-youtube-view');
      return;
    }

    // Check if it's YouTube
    const isYoutube = currentTab.url && currentTab.url.includes('youtube.com/watch');
    
    if (!isYoutube) {
      showView('not-youtube-view');
      return;
    }

    // Verificar configuración
    const config = await chrome.storage.local.get(['geminiApiKey']);
    
    if (!config.geminiApiKey) {
      showView('needs-config-view');
      return;
    }

    // All OK - show main view
    showView('main-view');
    await loadVideoInfo();
    
  } catch (error) {
    console.error('Error checking environment:', error);
    showNotification('Error initializing extension', 'error');
  }
}

// Show a specific view
function showView(viewId) {
  // Hide all views
  document.querySelectorAll('.view').forEach(view => {
    view.style.display = 'none';
  });
  
  // Show the requested view
  const targetView = document.getElementById(viewId);
  if (targetView) {
    targetView.style.display = 'block';
  }
}

// Load current video information
async function loadVideoInfo() {
  try {
    // Get info from storage
    const data = await chrome.storage.local.get([`videoInfo_${currentTab.id}`]);
    videoInfo = data[`videoInfo_${currentTab.id}`];

    if (!videoInfo) {
      // If no info, try to extract from content script
      const response = await chrome.tabs.sendMessage(currentTab.id, { 
        action: 'getVideoInfo' 
      });
      
      if (response && response.videoInfo) {
        videoInfo = response.videoInfo;
      }
    }

    // Display the information
    if (videoInfo) {
      document.getElementById('video-title').textContent = videoInfo.title || 'No title';
      
      const metaInfo = [];
      if (videoInfo.channelName) metaInfo.push(videoInfo.channelName);
      if (videoInfo.duration) metaInfo.push(formatDuration(videoInfo.duration));
      
      document.getElementById('video-meta').textContent = metaInfo.join(' • ');
      
      // Intentar cargar resumen guardado para esta URL
      await loadSavedSummary();
    } else {
      document.getElementById('video-title').textContent = 'YouTube Video';
      document.getElementById('video-meta').textContent = 'Information not available';
    }
    
  } catch (error) {
    console.error('Error loading video info:', error);
  }
}

// Cargar resumen guardado para el video actual
async function loadSavedSummary() {
  try {
    if (!videoInfo || !videoInfo.videoId) return;
    
    const storageKey = `summary_${videoInfo.videoId}`;
    const data = await chrome.storage.local.get([storageKey]);
    
    if (data[storageKey]) {
      // Extraer el contenido (puede ser el formato antiguo o nuevo)
      const savedData = data[storageKey];
      currentSummary = savedData.content || savedData;
      
      // Actualizar timestamp al acceder (LRU)
      if (savedData.timestamp) {
        await chrome.storage.local.set({
          [storageKey]: {
            content: currentSummary,
            timestamp: Date.now()
          }
        });
      }
      
      displaySummary(currentSummary);
    }
  } catch (error) {
    console.error('Error loading saved summary:', error);
  }
}

// Guardar resumen en storage con limpieza automática
async function saveSummary(summary) {
  try {
    if (!videoInfo || !videoInfo.videoId) return;
    
    const storageKey = `summary_${videoInfo.videoId}`;
    const timestamp = Date.now();
    
    // Guardar resumen con timestamp
    await chrome.storage.local.set({ 
      [storageKey]: {
        content: summary,
        timestamp: timestamp
      }
    });
    
    // Limpiar resúmenes antiguos (mantener solo los últimos 20)
    await cleanOldSummaries();
  } catch (error) {
    console.error('Error saving summary:', error);
  }
}

// Limpiar resúmenes antiguos para no llenar el storage
async function cleanOldSummaries() {
  try {
    const MAX_SUMMARIES = 20; // Mantener solo los últimos 20 resúmenes
    
    // Obtener todos los datos del storage
    const allData = await chrome.storage.local.get(null);
    
    // Filtrar solo las claves de resúmenes con timestamp
    const summaries = Object.entries(allData)
      .filter(([key, value]) => key.startsWith('summary_') && value?.timestamp)
      .map(([key, value]) => ({ key, timestamp: value.timestamp }))
      .sort((a, b) => b.timestamp - a.timestamp); // Ordenar por más reciente
    
    // Si hay más de MAX_SUMMARIES, eliminar los más antiguos
    if (summaries.length > MAX_SUMMARIES) {
      const toRemove = summaries.slice(MAX_SUMMARIES).map(s => s.key);
      await chrome.storage.local.remove(toRemove);
      console.log(`Cleaned ${toRemove.length} old summaries`);
    }
  } catch (error) {
    console.error('Error cleaning old summaries:', error);
  }
}

// Format duration in readable format
function formatDuration(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

// Setup event listeners
function setupEventListeners() {
  // Generate summary button
  const generateBtn = document.getElementById('generate-button');
  if (generateBtn) {
    generateBtn.addEventListener('click', generateSummary);
  }

  // Open configuration button
  const openConfigBtn = document.getElementById('open-config-button');
  if (openConfigBtn) {
    openConfigBtn.addEventListener('click', openOptionsPage);
  }

  // Summary action buttons
  const selectBtn = document.getElementById('select-button');
  const copyBtn = document.getElementById('copy-button');
  const readBtn = document.getElementById('read-button');
  
  if (selectBtn) selectBtn.addEventListener('click', selectSummary);
  if (copyBtn) copyBtn.addEventListener('click', copySummary);
  if (readBtn) readBtn.addEventListener('click', readSummary);

  // Footer buttons
  const settingsBtn = document.getElementById('settings-button');
  const helpBtn = document.getElementById('help-button');
  
  if (settingsBtn) {
    settingsBtn.addEventListener('click', openOptionsPage);
  }
  
  if (helpBtn) {
    helpBtn.addEventListener('click', openHelpPage);
  }
}

// Genera un resumen
async function generateSummary() {
  if (!videoInfo || !videoInfo.videoId) {
    showNotification('Cannot get video information', 'error');
    return;
  }

  const generateBtn = document.getElementById('generate-button');
  const summaryType = document.getElementById('summary-type-select').value;
  const language = document.getElementById('summary-language-select').value;

  try {
    // Disable button y mostrar estado
    generateBtn.disabled = true;
    generateBtn.textContent = '⏳ Generando resumen...';
    showNotification('Generando resumen, por favor espera...', 'info');

    // Send message al background para generar resumen
    const response = await chrome.runtime.sendMessage({
      action: 'generateSummary',
      tabId: currentTab.id,
      videoId: videoInfo.videoId,
      summaryType: summaryType,
      language: language
    });

    if (response.success) {
      currentSummary = response.summary;
      displaySummary(response.summary);
      // Guardar el resumen para uso futuro
      await saveSummary(response.summary);
      showNotification('Summary generated successfully!', 'success');
    } else {
      showNotification(response.error || 'Error al generar resumen', 'error');
    }

  } catch (error) {
    console.error('Error generating summary:', error);
    showNotification('Error generating summary: ' + error.message, 'error');
  } finally {
    // Re-habilitar botón
    generateBtn.disabled = false;
    generateBtn.textContent = '✨ Generar Resumen';
  }
}

// Display generated summary
function displaySummary(summary) {
  const container = document.getElementById('summary-container');
  const output = document.getElementById('summary-output');
  
  // Renderizar markdown de forma segura
  const rawHtml = marked.parse(summary.content || summary);
  const cleanHtml = DOMPurify.sanitize(rawHtml);
  output.innerHTML = cleanHtml;

  // Calcular tiempo de lectura (aprox. 200 palabras por minuto)
  const wordCount = (summary.content || summary).split(/\s+/).length;
  const readingTime = Math.ceil(wordCount / 200);
  
  document.getElementById('reading-time').textContent = `⏱️ ${readingTime} min lectura`;
  document.getElementById('word-count-info').textContent = `📝 ${wordCount} palabras`;

  // Show container
  container.style.display = 'block';

  // Smooth scroll to summary
  container.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Select all summary text
function selectSummary() {
  const summaryOutput = document.getElementById('summary-output');
  if (!summaryOutput) return;

  try {
    const range = document.createRange();
    range.selectNodeContents(summaryOutput);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    showNotification('✅ Text selected', 'success');
  } catch (error) {
    console.error('Error selecting summary:', error);
    showNotification('Error selecting text', 'error');
  }
}

// Copy summary to clipboard
async function copySummary() {
  if (!currentSummary) return;

  try {
    const textToCopy = currentSummary.content || currentSummary;
    await navigator.clipboard.writeText(textToCopy);
    showNotification('✅ Summary copied to clipboard', 'success');
  } catch (error) {
    console.error('Error copying summary:', error);
    showNotification('Error copying summary', 'error');
  }
}

// Lee el resumen en voz alta (TTS)
async function readSummary() {
  if (!currentSummary) return;

  try {
    // Cancelar cualquier lectura en curso
    speechSynthesis.cancel();

    const textToRead = currentSummary.content || currentSummary;
    const utterance = new SpeechSynthesisUtterance(textToRead);
    
    // Configure Spanish voice if available
    const voices = speechSynthesis.getVoices();
    const spanishVoice = voices.find(voice => voice.lang.startsWith('es'));
    if (spanishVoice) {
      utterance.voice = spanishVoice;
    }

    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    utterance.onstart = () => {
      showNotification('🔊 Leyendo resumen...', 'info');
    };

    utterance.onend = () => {
      showNotification('✅ Lectura completada', 'success');
    };

    utterance.onerror = (error) => {
      console.error('TTS error:', error);
      showNotification('Error al leer el resumen', 'error');
    };

    speechSynthesis.speak(utterance);

  } catch (error) {
    console.error('Error with TTS:', error);
    showNotification('Error al iniciar la lectura', 'error');
  }
}

// Open options page
// Open options page
function openOptionsPage(section = '') {
  // Close popup and open options page
  if (chrome.runtime.openOptionsPage) {
    chrome.runtime.openOptionsPage();
  } else {
    // Fallback for browsers without openOptionsPage
    window.open(chrome.runtime.getURL('options.html'));
  }
}

// Open help page
function openHelpPage() {
  chrome.tabs.create({ url: 'https://www.intelgi.com/intelliext/' });
}

// Show temporary notification
function showNotification(message, type = 'info') {
  const notification = document.getElementById('status-notification');
  notification.innerHTML = message;
  notification.className = `status-notification status-${type}`;
  notification.style.display = 'block';

  // Auto-hide after 3 seconds (excepto para info)
  if (type !== 'info') {
    setTimeout(() => {
      notification.style.display = 'none';
    }, 3000);
  }
}

// Handle messages from background
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'summaryProgress') {
    showNotification(request.message, 'info');
  } else if (request.action === 'summaryComplete') {
    currentSummary = request.summary;
    displaySummary(request.summary);
    showNotification('Summary generated successfully!', 'success');
  } else if (request.action === 'summaryError') {
    showNotification(request.error, 'error');
  }
  
  sendResponse({ received: true });
  return true;
});