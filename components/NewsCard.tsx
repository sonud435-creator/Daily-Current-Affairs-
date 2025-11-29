import React, { useState, useEffect } from 'react';
import { NewsTopic } from '../types';
import { generateTopicImage } from '../services/geminiService';

interface NewsCardProps {
  topic: NewsTopic;
  index: number;
}

const NewsCard: React.FC<NewsCardProps> = ({ topic, index }) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageLoading, setImageLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    
    const fetchImage = async () => {
      if (!topic.image_prompt) {
        setImageLoading(false);
        return;
      }
      
      try {
        const url = await generateTopicImage(topic.image_prompt);
        if (isMounted) {
          setImageUrl(url);
        }
      } catch (e) {
        console.error("Image generation failed", e);
      } finally {
        if (isMounted) {
          setImageLoading(false);
        }
      }
    };

    fetchImage();

    return () => {
      isMounted = false;
    };
  }, [topic.image_prompt]);

  // Helper to render article with bold headings for numbered sections
  const renderArticle = (text: string) => {
    return text.split('\n').map((para, i) => {
      // Check if paragraph starts with number + dot (e.g. "1. ")
      if (/^\d+\.\s/.test(para)) {
         return <p key={i} className="mb-2 mt-5 font-bold text-gray-900 text-lg print:text-black">{para}</p>;
      }
      return <p key={i} className="mb-4 text-justify">{para}</p>;
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden mb-8 transition-transform duration-300 hover:shadow-xl print:shadow-none print:border-gray-300 print:mb-6 print:break-inside-avoid">
      {/* Header Image Area */}
      <div className="w-full h-64 bg-gray-200 relative overflow-hidden group print:h-56 print:border-b print:border-gray-200">
        {imageLoading ? (
           <div className="absolute inset-0 flex items-center justify-center bg-gray-100 text-gray-500">
             <div className="flex flex-col items-center">
                <div className="animate-spin h-6 w-6 border-2 border-indigo-500 rounded-full border-t-transparent mb-2 print:hidden"></div>
                <span className="text-xs">Generating AI Illustration...</span>
             </div>
           </div>
        ) : imageUrl ? (
          <img 
            src={imageUrl} 
            alt={topic.title} 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 print:scale-100" 
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100 text-gray-400">
            <span>No Image Available</span>
          </div>
        )}
        
        {/* Category Badges Overlay */}
        <div className="absolute top-4 left-4 flex flex-wrap gap-2">
           {topic.category.map((cat, idx) => (
             <span key={idx} className="bg-indigo-600/90 text-white text-xs font-bold px-3 py-1 rounded-full backdrop-blur-sm shadow-sm print:bg-gray-800 print:text-white print:shadow-none">
               {cat}
             </span>
           ))}
        </div>
      </div>

      <div className="p-6 md:p-8 hindi-text print:p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
           <h2 className="text-2xl md:text-3xl font-bold text-gray-800 leading-tight print:text-2xl">
             <span className="text-indigo-600 mr-2 print:text-black">#{index + 1}</span>
             {topic.title}
           </h2>
        </div>

        {/* Summary */}
        <div className="bg-indigo-50 border-l-4 border-indigo-500 p-4 mb-6 rounded-r-md print:bg-gray-100 print:border-gray-600">
           <p className="text-gray-700 font-medium leading-relaxed print:text-black">{topic.summary_hindi}</p>
        </div>

        {/* Full Article */}
        <div className="mb-8 text-gray-800 leading-loose text-lg border-b border-gray-100 pb-6 print:text-base print:leading-normal print:text-justify print:text-black">
           {renderArticle(topic.article_hindi)}
        </div>

        {/* Key Points Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
           <div className="bg-orange-50 p-5 rounded-lg border border-orange-100 print:bg-white print:border-gray-300">
              <h3 className="text-orange-800 font-bold text-lg mb-3 flex items-center print:text-black">
                <span>🔥 Prelims Focus</span>
              </h3>
              <ul className="list-disc list-outside ml-4 space-y-2 text-gray-700 text-sm md:text-base print:text-black">
                 {topic.prelims_points.map((pt, i) => (
                   <li key={i} className="pl-1">{pt}</li>
                 ))}
              </ul>
           </div>
           
           <div className="bg-teal-50 p-5 rounded-lg border border-teal-100 print:bg-white print:border-gray-300">
              <h3 className="text-teal-800 font-bold text-lg mb-3 flex items-center print:text-black">
                <span>📝 Mains Perspective</span>
              </h3>
               <ul className="list-disc list-outside ml-4 space-y-2 text-gray-700 text-sm md:text-base print:text-black">
                 {topic.mains_points.map((pt, i) => (
                   <li key={i} className="pl-1">{pt}</li>
                 ))}
              </ul>
           </div>
        </div>

        {/* Mains Practice Questions */}
        {topic.mains_questions && topic.mains_questions.length > 0 && (
           <div className="bg-blue-50 p-5 rounded-lg border border-blue-100 mb-8 print:bg-white print:border-gray-300">
             <h3 className="text-blue-900 font-bold text-lg mb-3 flex items-center print:text-black">
                <span>✍️ मुख्य परीक्षा प्रश्न (Mains Questions)</span>
             </h3>
             <ul className="list-decimal list-outside ml-5 space-y-3 text-gray-800 text-base md:text-lg print:text-black print:text-sm">
                {topic.mains_questions.map((q, i) => (
                  <li key={i} className="pl-2">{q}</li>
                ))}
             </ul>
           </div>
        )}

        {/* MCQs */}
        {topic.mcq_questions && topic.mcq_questions.length > 0 && (
          <div className="bg-gray-50 rounded-xl p-6 border border-gray-200 print:bg-white print:border-gray-300 print:p-4">
             <h3 className="text-gray-900 font-bold text-xl mb-4 border-b pb-2">Practice Question (MCQ)</h3>
             {topic.mcq_questions.map((mcq, i) => (
               <div key={i} className="mb-4 last:mb-0">
                 <p className="font-semibold text-gray-800 mb-3 text-lg print:text-base">Q. {mcq.question}</p>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                   {mcq.options.map((opt, optIdx) => (
                     <div key={optIdx} className="bg-white px-4 py-3 rounded border border-gray-300 text-gray-700 hover:bg-gray-50 cursor-default print:py-2 print:text-sm">
                       {opt}
                     </div>
                   ))}
                 </div>
                 <div className="inline-block bg-green-100 text-green-800 px-4 py-2 rounded-md font-bold text-sm print:bg-gray-100 print:text-black print:border print:border-gray-300">
                   Correct Answer: {mcq.answer}
                 </div>
               </div>
             ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NewsCard;