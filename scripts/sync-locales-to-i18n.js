// sync-locales-to-i18n.js
// Reads _locales/*/messages.json and regenerates i18n.js
// Usage: node scripts/sync-locales-to-i18n.js

const fs = require('fs');
const path = require('path');

const workspaceRoot = path.resolve(__dirname, '..');
const localesDir = path.join(workspaceRoot, '_locales');
const outFile = path.join(workspaceRoot, 'i18n.js');

function readMessagesJson(localePath) {
  try {
    const raw = fs.readFileSync(localePath, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to read', localePath, err);
    return null;
  }
}

function buildTranslations() {
  const translations = {};
  if (!fs.existsSync(localesDir)) return translations;
  const locales = fs.readdirSync(localesDir).filter(d => fs.statSync(path.join(localesDir, d)).isDirectory());
  locales.forEach(locale => {
    const messagesPath = path.join(localesDir, locale, 'messages.json');
    const msgs = readMessagesJson(messagesPath);
    if (!msgs) return;
    translations[locale] = {};
    Object.keys(msgs).forEach(k => {
      const val = msgs[k] && msgs[k].message !== undefined ? msgs[k].message : '';
      translations[locale][k] = val;
    });
  });
  return translations;
}

function generateI18nJs(translations) {
  const header = `// i18n.js - Generated from _locales/messages.json\n// Do not edit manually. Regenerate with: node scripts/sync-locales-to-i18n.js\n\n`;

  const translationsJson = JSON.stringify(translations, null, 2);
  const runtime = `(function(){\n  const translations = ${translationsJson};\n  let lang = 'en';\n\n  const I18n = {\n    init: async function() {\n      try {\n        if (typeof ConfigManager !== 'undefined') {\n          await ConfigManager.initialize();\n          const cfg = await ConfigManager.getConfig();\n          lang = cfg.uiLanguage === 'auto' ? ConfigManager.getBrowserLanguage() : (cfg.uiLanguage || 'en');\n        }\n      } catch (err) {\n        console.error('I18n init error:', err);\n      }\n    },\n    t: function(key) {\n      const dict = translations[lang] || translations.en;\n      return dict && dict[key] !== undefined ? dict[key] : (translations.en && translations.en[key]) || key;\n    },\n    getLang: function() { return lang; },\n    setLang: function(newLang) { if (translations[newLang]) lang = newLang; }\n  };\n\n  window.I18n = I18n;\n})();\n`;

  return header + runtime;
}

function main() {
  const translations = buildTranslations();
  const out = generateI18nJs(translations);
  fs.writeFileSync(outFile, out, 'utf8');
  console.log('Regenerated', outFile);
}

main();
