


class AIService {
  constructor(apiKey, apiType = AI_CONFIG.provider, model = AI_CONFIG.model) {
    this.apiKey = apiKey;
    this.apiType = apiType;
    this.model = model;
  }

  // Método estático para contar palabras en cualquier texto
  static getWordCount(text) {
    return text.split(/\s+/).filter(word => word.length > 0).length;
  }

  getPrompt(text, summaryType) {
    const PROMPTS = {
      general: "Based on the following YouTube video transcript, generate a clear and well-structured summary. Use paragraphs and, if appropriate, lists to organize the information as best as possible. Ignore any information about video sponsors.",
      key_ideas: "Analyze the following YouTube video transcript and extract the 3 most important ideas or main conclusions. Present them clearly and concisely. Ignore any information about video sponsors.",
      bullet_points: "Read the following YouTube video transcript and create a bulleted list with the most relevant data, actions, or topics mentioned. Ignore any information about video sponsors."
    };
    let prompt = PROMPTS[summaryType] || PROMPTS.general;
    prompt += "\n\nDon't add introduction or conclusion.";
    return prompt;
  }

  /**
   * Calculate maximum words for summary using logarithmic compression.
   * The algorithm applies progressive reduction: longer texts get more aggressive compression.
   * 
   * Formula: percent = max(minPercent, basePercent - (reductionFactor * log10(wordCount)))
   * 
   * Examples:
   * - 500 words   → ~20% → ~100 word summary
   * - 1000 words  → ~18% → ~180 word summary
   * - 5000 words  → ~15% → ~750 word summary
   * - 10000 words → ~14% → 800 word summary (capped)
   * 
   * @param {string} text - The original transcript text
   * @returns {number} Maximum number of words for the summary
   */
  getMaxWords(text) {
    const wordCount = text.split(/\s+/).filter(word => word.length > 0).length;
    
    // Logarithmic reduction constants
    const BASE_PERCENT = 0.30;        // Starting percentage for very short texts
    const REDUCTION_FACTOR = 0.04;    // How much to reduce per log10 unit
    const MIN_PERCENT = 0.08;         // Floor percentage for very long texts
    
    // Calculate percentage using logarithmic decay
    // As wordCount increases, log10(wordCount) increases, reducing the final percentage
    const percent = Math.max(
      MIN_PERCENT, 
      BASE_PERCENT - (REDUCTION_FACTOR * Math.log10(wordCount))
    );
    
    let maxWords = Math.round(wordCount * percent);
    
    // Apply safety limits
    if (maxWords > 800) maxWords = 800;   // Upper limit: keep summaries concise
    if (maxWords < 50) maxWords = 50;     // Lower limit: ensure minimum context
    
    return maxWords;
  }

  async summarize(text, summaryType, summaryLanguage) {
    if (this.apiType === 'gemini') {
      return await this.callGeminiApi(text, summaryType, summaryLanguage);
    }
    throw new Error('API type not implemented: ' + this.apiType);
  }

  async callGeminiApi(text, summaryType, summaryLanguage) {
    if (!this.apiKey) {
      throw new Error(chrome.i18n.getMessage('errorNoApiKey'));
    }
    const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`;
    let prompt = this.getPrompt(text, summaryType);
    const maxWords = this.getMaxWords(text);
    prompt += `\n\nThe summary should be no more than ${maxWords} words.`;
    let languageInstructionKey;
    switch (summaryLanguage) {
      case 'en':
        languageInstructionKey = 'languageInstructionEnglish';
        break;
      case 'es':
        languageInstructionKey = 'languageInstructionSpanish';
        break;
      default:
        languageInstructionKey = 'languageInstructionEnglish';
    }
    let languageInstruction = chrome.i18n.getMessage(languageInstructionKey);
    if (languageInstruction) {
      prompt += `\n\n${languageInstruction}`;
    }
    prompt += `\n\nPlease format the summary using Markdown.`;


    prompt += ` \n\nTranscript:\n`;
    prompt  += text;

  // Prompt sent to AI service (log removed for privacy)

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    });
    if (!response.ok) {
      const errorData = await response.json();
      const errorMessage = errorData.error?.message || `Error de la API: ${response.status}`;
      throw new Error(`${chrome.i18n.getMessage('errorGeminiApi')}${response.status} ${response.statusText}. Detalles: ${errorMessage}`);
    }
    const data = await response.json();
    if (!data.candidates || !data.candidates[0] || !data.candidates[0].content || !data.candidates[0].content.parts || !data.candidates[0].content.parts[0]) {
      throw new Error(chrome.i18n.getMessage('errorUnexpectedApiResponse'));
    }
    return data.candidates[0].content.parts[0].text;
  }
}

