// config.js
// Centralized configuration management for IntelliExt

// AI Provider configuration
const AI_CONFIG = {
  provider: 'gemini', // 'gemini', 'openai', 'anthropic', etc.
  model: 'gemini-2.5-flash-lite', // Model name
};

/**
 * Default configuration values
 */
const DEFAULT_CONFIG = {
  // API Configuration
  geminiApiKey: '',
  
  // Language Settings
  uiLanguage: 'auto', // 'auto', 'en', 'es'
  summaryLanguage: 'auto', // 'auto', 'en', 'es'
  
  // Summary Preferences
  defaultSummaryType: 'general', // 'general', 'key_ideas', 'bullet_points'
  defaultSummaryLength: 'medium', // 'short', 'medium', 'long'
  includeTimestamps: false,
  
  // Notification Settings
  showProgress: true,
  playSoundOnComplete: false
};

/**
 * Configuration Manager
 */
class ConfigManager {
  /**
   * Get the browser's UI language
   */
  static getBrowserLanguage() {
    const browserLang = chrome.i18n.getUILanguage();
    // Extract base language code (e.g., 'en-US' -> 'en')
    const baseLang = browserLang.split('-')[0].toLowerCase();
    
    // Map to supported languages
    if (baseLang === 'es') return 'es';
    return 'en'; // Default to English
  }

  /**
   * Get all configuration
   */
  static async getConfig() {
    try {
      const config = await chrome.storage.local.get(Object.keys(DEFAULT_CONFIG));
      
      // Merge with defaults
      const fullConfig = { ...DEFAULT_CONFIG, ...config };
      
      // Resolve 'auto' languages
      if (fullConfig.uiLanguage === 'auto') {
        fullConfig.uiLanguage = this.getBrowserLanguage();
      }
      
      if (fullConfig.summaryLanguage === 'auto') {
        fullConfig.summaryLanguage = this.getBrowserLanguage();
      }
      
      return fullConfig;
    } catch (error) {
      console.error('Error getting config:', error);
      return DEFAULT_CONFIG;
    }
  }

  /**
   * Get a specific config value
   */
  static async get(key) {
    const config = await this.getConfig();
    return config[key];
  }

  /**
   * Set a specific config value
   */
  static async set(key, value) {
    try {
      await chrome.storage.local.set({ [key]: value });
      console.log(`Config updated: ${key} = ${value}`);
      return true;
    } catch (error) {
      console.error(`Error setting config ${key}:`, error);
      return false;
    }
  }

  /**
   * Set multiple config values
   */
  static async setMultiple(configObject) {
    try {
      await chrome.storage.local.set(configObject);
      console.log('Config updated:', Object.keys(configObject));
      return true;
    } catch (error) {
      console.error('Error setting multiple config values:', error);
      return false;
    }
  }

  /**
   * Reset configuration to defaults
   */
  static async reset() {
    try {
      await chrome.storage.local.set(DEFAULT_CONFIG);
      console.log('Config reset to defaults');
      return true;
    } catch (error) {
      console.error('Error resetting config:', error);
      return false;
    }
  }

  /**
   * Initialize config on first install
   */
  static async initialize() {
    try {
      const existingConfig = await chrome.storage.local.get(Object.keys(DEFAULT_CONFIG));
      
      // Set defaults for missing values
      const configToSet = {};
      for (const key in DEFAULT_CONFIG) {
        if (existingConfig[key] === undefined) {
          configToSet[key] = DEFAULT_CONFIG[key];
        }
      }
      
      if (Object.keys(configToSet).length > 0) {
        await this.setMultiple(configToSet);
        console.log('Config initialized with defaults for missing keys');
      }
    } catch (error) {
      console.error('Error initializing config:', error);
    }
  }
}

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { ConfigManager, DEFAULT_CONFIG, AI_CONFIG };
}
