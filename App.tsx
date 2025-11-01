// FIX: Add type declaration for the 'chrome' extension API object to resolve TypeScript errors.
declare const chrome: any;

import React, { useState, useCallback } from 'react';
import { summarizeText } from './services/geminiService';
import Spinner from './components/Spinner';
import ErrorDisplay from './components/ErrorDisplay';

const App: React.FC = () => {
  const [summary, setSummary] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState<boolean>(false);

  const handleSummarize = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setSummary('');
    setIsCopied(false);

    try {
      if (typeof chrome === 'undefined' || !chrome.tabs || !chrome.scripting) {
        throw new Error('This app must be run as a Chrome extension.');
      }
      
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab || !tab.id) {
        throw new Error('Could not identify the active tab.');
      }

      const injectionResults = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => document.body.innerText,
      });

      const pageText = injectionResults[0]?.result as string;
      if (!pageText || pageText.trim().length === 0) {
        throw new Error('Could not retrieve content from the page. It might be empty or restricted.');
      }

      const result = await summarizeText(pageText);
      setSummary(result);
    } catch (e: any) {
      setError(e.message || 'An unknown error occurred. Please check your API key and try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);
  
  const handleCopy = useCallback(() => {
    if (summary) {
      navigator.clipboard.writeText(summary);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  }, [summary]);

  return (
    <div className="flex flex-col h-full bg-gray-900 text-gray-100 p-4 font-sans">
      <header className="flex items-center mb-4">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-purple-400 mr-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Z"/>
            <path d="M12 18a6 6 0 1 0 0-12"/>
        </svg>
        <h1 className="text-xl font-bold text-gray-50">AI Research Summarizer</h1>
      </header>

      <div className="flex-grow overflow-y-auto pr-2 bg-gray-800 rounded-lg shadow-inner">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-full">
            <Spinner />
            <p className="mt-4 text-gray-400">Analyzing page content...</p>
          </div>
        ) : error ? (
          <ErrorDisplay message={error} />
        ) : summary ? (
          <div className="p-4">
            <div className="flex justify-between items-center mb-2">
                <h2 className="text-lg font-semibold text-purple-300">Summary</h2>
                <button 
                  onClick={handleCopy}
                  className="px-3 py-1 text-sm bg-gray-700 hover:bg-purple-600 rounded-md transition-colors duration-200"
                >
                  {isCopied ? 'Copied!' : 'Copy'}
                </button>
            </div>
            <div className="text-gray-300 whitespace-pre-wrap text-sm leading-relaxed">{summary}</div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center text-gray-400">
             <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="mb-4 text-gray-500"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><line x1="10" y1="9" x2="8" y2="9"></line></svg>
            <p>Click the button below to summarize the current web page.</p>
          </div>
        )}
      </div>

      <footer className="mt-4 pt-4 border-t border-gray-700">
        <button
          onClick={handleSummarize}
          disabled={isLoading}
          className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-50 flex items-center justify-center"
        >
          {isLoading ? (
            'Summarizing...'
          ) : (
            <>
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"></path><path d="M5 3v4"></path><path d="M19 17v4"></path><path d="M3 5h4"></path><path d="M17 19h4"></path></svg>
                Summarize Page
            </>
          )}
        </button>
      </footer>
    </div>
  );
};

export default App;