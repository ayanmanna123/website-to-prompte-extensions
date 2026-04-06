if (!window.__THEME_EXTRACTOR_INJECTED__) {
  window.__THEME_EXTRACTOR_INJECTED__ = true;

  function extractThemeData() {
    const data = {
      colors: new Set(),
      fonts: new Set(),
      components: [],
      spacing: new Set()
    };

    // Convert RGB to HEX
    const rgbToHex = (rgb) => {
      const match = rgb.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (!match) return rgb;
      return "#" + match.slice(1).map(n => parseInt(n, 10).toString(16).padStart(2, '0')).join('');
    };

    // Traverse the DOM to collect styles
    const elements = document.querySelectorAll('*');
    let sampleCount = 0;
    
    for (let el of elements) {
      if (sampleCount > 1000) break; // Limit processing for performance

      const style = window.getComputedStyle(el);
      
      // Colors
      const bg = style.backgroundColor;
      if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
        data.colors.add(rgbToHex(bg));
      }

      const tc = style.color;
      if (tc && tc !== 'rgba(0, 0, 0, 0)') {
        data.colors.add(rgbToHex(tc));
      }

      // Fonts
      const font = style.fontFamily;
      if (font) {
        data.fonts.add(font.split(',')[0].replace(/['"]/g, '').trim());
      }
      
      // Spacing patterns (margins/paddings)
      const p = parseInt(style.paddingBottom);
      if (!isNaN(p) && p > 0 && p % 4 === 0) data.spacing.add(p + "px");

      sampleCount++;
    }

    // Attempt to identify components
    const buttons = document.querySelectorAll('button, .btn, [role="button"], a.button');
    if (buttons.length > 0) {
      const btnStyle = window.getComputedStyle(buttons[0]);
      data.components.push(`Button: bg-color ${rgbToHex(btnStyle.backgroundColor)}, text-color ${rgbToHex(btnStyle.color)}, font-weight ${btnStyle.fontWeight}, border-radius ${btnStyle.borderRadius}, padding ${btnStyle.padding}`);
    }

    const cards = document.querySelectorAll('.card, article, section');
    if (cards.length > 0) {
      const cardStyle = window.getComputedStyle(cards[0]);
      // Only include if it has some visible boundary
      if (cardStyle.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseInt(cardStyle.borderWidth) > 0 || parseInt(cardStyle.boxShadow) > 0) {
         data.components.push(`Card/Section: bg-color ${rgbToHex(cardStyle.backgroundColor)}, border-radius ${cardStyle.borderRadius}, shadow ${cardStyle.boxShadow}, padding ${cardStyle.padding}`);
      }
    }

    return {
      colors: Array.from(data.colors).slice(0, 8),
      fonts: Array.from(data.fonts).slice(0, 4),
      spacing: Array.from(data.spacing).sort((a,b) => parseInt(a) - parseInt(b)).slice(0, 5),
      components: data.components
    };
  }

  function generateAIPrompt(themeData) {
    return `Generate a UI theme and design system based on the following extracted parameters, keeping a Neo-Brutalist or highly bold, structural approach if applicable:

### 🎨 Color Palette
${themeData.colors.map(c => `- ${c}`).join('\n')}

### 📝 Typography
- Fonts: ${themeData.fonts.join(', ')}

### 📏 Layout & Structure
- Commonly Used Spacing: ${themeData.spacing.join(', ')}

### 🧩 Core Components Identified
${themeData.components.map(c => `- ${c}`).join('\n')}

### Prompt Instructions for AI
1. Act as an expert frontend engineer using Tailwind CSS.
2. Recreate the core aesthetic using the colors and typography described above.
3. Build structural layouts using the discovered spacing.
4. If asked to build specific components, emulate the extracted styles closely.`;
  }

  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "getThemeData") {
      try {
        const themeData = extractThemeData();
        const promptText = generateAIPrompt(themeData);
        sendResponse({ theme: themeData, prompt: promptText });
      } catch (e) {
        sendResponse({ error: e.message });
      }
    }
  });
}
