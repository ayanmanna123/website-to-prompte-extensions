chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "extractTheme") {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs.length === 0) {
        sendResponse({ error: "No active tab found" });
        return;
      }
      
      const activeTabId = tabs[0].id;
      
      // Inject content script implicitly (activeTab permission allows this)
      chrome.scripting.executeScript({
        target: { tabId: activeTabId },
        files: ['content.js']
      }, () => {
        if (chrome.runtime.lastError) {
          console.error(chrome.runtime.lastError);
          sendResponse({ error: "Cannot access this page (e.g. chrome:// URLs)" });
          return;
        }

        // Wait a slight moment for listeners to bind
        setTimeout(() => {
          chrome.tabs.sendMessage(activeTabId, { action: "getThemeData" }, (response) => {
            if (chrome.runtime.lastError) {
               sendResponse({ error: chrome.runtime.lastError.message });
            } else {
               sendResponse(response || { error: "No response from script." });
            }
          });
        }, 50);
      });
    });
    
    // Return true for async response
    return true; 
  }
});
