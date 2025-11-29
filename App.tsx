import React, { useState } from 'react';
import { fetchDailyNews } from './services/geminiService';
import { DailyNewsResponse } from './types';
import NewsCard from './components/NewsCard';
import Loader from './components/Loader';

const App: React.FC = () => {
  // Default to today's date formatted as YYYY-MM-DD
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [data, setData] = useState<DailyNewsResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!date) return;
    
    setLoading(true);
    setError(null);
    setData(null);

    try {
      const result = await fetchDailyNews(date);
      setData(result);
    } catch (err: any) {
      setError(err.message || "Something went wrong while generating current affairs.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20 print:bg-white print:pb-0">
      {/* Sticky Header - Hidden when printing */}
      <header className="sticky top-0 z-30 bg-white border-b border-gray-200 shadow-sm print:hidden">
        <div className="max-w-5xl mx-auto px-4 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
             <div className="bg-indigo-600 text-white p-2 rounded-lg">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                </svg>
             </div>
             <div>
               <h1 className="text-xl font-bold text-gray-900 tracking-tight">Daily UPSC Current Affairs</h1>
               <p className="text-xs text-indigo-600 font-semibold uppercase tracking-wide">Hindi Edition</p>
             </div>
          </div>
          
          <div className="flex items-center gap-3 w-full md:w-auto">
             <div className="relative flex-grow md:flex-grow-0">
               <label htmlFor="date-picker" className="absolute -top-2 left-2 bg-white px-1 text-xs font-semibold text-gray-500">Select Date (IST)</label>
               <input 
                 id="date-picker"
                 type="date" 
                 value={date}
                 onChange={(e) => setDate(e.target.value)}
                 className="w-full md:w-48 px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm outline-none transition-shadow"
               />
             </div>
             <button
               onClick={handleGenerate}
               disabled={loading}
               className={`px-6 py-2.5 rounded-lg font-semibold text-white shadow-md transition-all ${
                 loading 
                 ? 'bg-indigo-400 cursor-not-allowed' 
                 : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg active:scale-95'
               }`}
             >
               {loading ? 'Generating...' : 'Generate'}
             </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 mt-8 print:mt-0 print:max-w-none print:px-0">
        
        {/* Intro / Empty State */}
        {!data && !loading && !error && (
          <div className="text-center py-20 print:hidden">
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 inline-block max-w-lg">
               <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-6">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                 </svg>
               </div>
               <h2 className="text-2xl font-bold text-gray-800 mb-2">Ready to Study?</h2>
               <p className="text-gray-500">Select a date above and click 'Generate' to get today's top UPSC topics in Hindi, complete with AI illustrations and practice questions.</p>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="print:hidden">
            <Loader message="Analyzing Global News & Generating UPSC Content..." />
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md my-8 print:hidden">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Error Generating Content</h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>{error}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Results */}
        {data && (
          <div className="animate-fade-in-up">
            {/* Header for Screen */}
            <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between border-b pb-4 gap-4 print:hidden">
               <div>
                 <h2 className="text-2xl font-bold text-gray-800">
                   Current Affairs for <span className="text-indigo-600">{data.date}</span>
                 </h2>
                 <span className="text-sm text-gray-500 font-medium mt-1 block">
                   {data.topics.length} Topics Generated
                 </span>
               </div>
               
               <button
                 onClick={() => window.print()}
                 className="flex items-center gap-2 bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors shadow-md hover:shadow-lg"
               >
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                 </svg>
                 Download A4 PDF
               </button>
            </div>

            {/* Print Only Header */}
            <div className="hidden print:block mb-8 border-b-2 border-gray-800 pb-4">
               <h1 className="text-3xl font-bold text-gray-900 mb-2">Daily UPSC Current Affairs (Hindi)</h1>
               <div className="flex justify-between items-center text-gray-600 font-medium">
                  <p>Date: {data.date}</p>
                  <p>Topics: {data.topics.length}</p>
               </div>
            </div>

            <div className="space-y-10 print:space-y-8">
              {data.topics.map((topic, index) => (
                <NewsCard key={index} topic={topic} index={index} />
              ))}
            </div>

            <div className="mt-12 text-center text-gray-400 text-sm pb-8 print:text-gray-500">
               <p>Content generated by AI (Gemini). Verify important facts with standard sources.</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;