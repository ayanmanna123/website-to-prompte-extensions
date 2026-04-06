import { useState } from 'react';
import { Loader2, Palette } from 'lucide-react';
import ThemePromptResult from './components/ThemePromptResult';
import { SYSTEM_PROMPT_TEMPLATE } from './lib/promptTemplate';
import './App.css';

function App() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const generateWithGemini = async (themeData) => {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("Missing VITE_GEMINI_API_KEY in .env");
    }

    const payload = {
      contents: [{
        parts: [{
          text: SYSTEM_PROMPT_TEMPLATE + JSON.stringify(themeData, null, 2)
        }]
      }],
      systemInstruction: {
        parts: [{
          text: "You are a specialized AI prompt generator. Format your output as a comprehensive, strictly structured Markdown document matching the required schema exactly."
        }]
      }
    };

    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const errData = await res.json();
      throw new Error(errData?.error?.message || "Failed to generate prompt from Gemini");
    }

    const data = await res.json();
    return data.candidates[0].content.parts[0].text;
  };

  const handleExtractTheme = async () => {
    setLoading(true);
    setError('');
    setResult(null);
    
    if (typeof chrome !== 'undefined' && chrome.tabs && chrome.runtime.sendMessage) {
      chrome.runtime.sendMessage({ action: "extractTheme" }, async (response) => {
        if (chrome.runtime.lastError) {
          setError(chrome.runtime.lastError.message);
          setLoading(false);
          return;
        }
        if (response && response.error) {
          setError(response.error);
          setLoading(false);
        } else if (response && response.theme) {
          // We got the raw theme data from the content script. Time to pass to Gemini
          try {
            const finalPrompt = await generateWithGemini(response.theme);
            setResult({
              theme: response.theme,
              prompt: finalPrompt
            });
          } catch (geminiError) {
            setError(geminiError.message);
          } finally {
            setLoading(false);
          }
        } else {
          setError("Failed to extract theme from this page.");
          setLoading(false);
        }
      });
    } else {
      // Mock for standard browser testing
      try {
        const mockTheme = { 
          colors: ['#FF3B30', '#000000', '#ffffff'],
          fonts: ['Inter', 'sans-serif'],
          spacing: ['4px', '8px', '16px'],
          components: ['Button: red bg', 'Card: flat white']
        };
        const mockPrompt = await generateWithGemini(mockTheme);
        setResult({
          theme: mockTheme,
          prompt: mockPrompt
        });
      } catch (geminiError) {
         setError(geminiError.message);
      } finally {
         setLoading(false);
      }
    }
  };

  return (
    <div className="w-[400px] min-h-[500px] max-h-[600px] overflow-y-auto bg-[#FF3366] p-5 font-sans">
      <div className="border-neo shadow-neo bg-white p-6 relative overflow-hidden">
        <div className="absolute -top-4 -right-4 w-16 h-16 bg-[#00E676] border-neo rotate-12" />
        
        <h1 className="text-3xl font-black uppercase mb-2 relative z-10 leading-tight">
          Theme<br/><span className="bg-black text-white px-2 mt-1 inline-block rotate-[-2deg]">Extractor</span>
        </h1>
        
        <p className="text-sm font-bold text-gray-800 mb-6 uppercase tracking-wide mt-4">
          Powered by Gemini 2.5 Flash
        </p>
        
        {error && (
          <div className="bg-[#FF3B30] text-black border-neo shadow-neo p-3 mb-6 font-black uppercase text-sm">
            Error: {error}
          </div>
        )}
        
        <button
          onClick={handleExtractTheme}
          disabled={loading}
          className="w-full bg-[#FFD500] text-black border-neo shadow-neo py-4 px-4 font-black uppercase tracking-widest text-lg flex justify-center items-center gap-3 transition-all hover-shadow-neo active-press-neo cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin" size={24} color="black" />
              Generating...
            </>
          ) : (
            <>
              <Palette size={24} color="black" />
              Grab AI Theme
            </>
          )}
        </button>
      </div>

      {result && <ThemePromptResult promptText={result.prompt} themeData={result.theme} />}
    </div>
  );
}

export default App;
