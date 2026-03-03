
import React, { useState, useRef, useEffect } from 'react';
import { TKIResults, ChatMessage, UserData } from '../types';
import { getGeminiResponse } from '../services/geminiService';

interface AIConsultationProps {
  results: TKIResults;
  userData: UserData;
}

const AIConsultation: React.FC<AIConsultationProps> = ({ results, userData }) => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      role: 'model',
      content: `방금 나온 결과를 바탕으로, ${userData.name} 님이 겪고 계신 구체적인 갈등 사례를 함께 논의 하겠습니다. 최근 어떤 갈등이 있으셨나요?`
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async (content?: string) => {
    const messageToSend = content || input;
    if (!messageToSend.trim() || isLoading) return;

    // Check for API key before sending
    if ((window as any).aistudio && (window as any).aistudio.hasSelectedApiKey) {
      const hasKey = await (window as any).aistudio.hasSelectedApiKey();
      if (!hasKey && (window as any).aistudio.openSelectKey) {
        try {
          await (window as any).aistudio.openSelectKey();
        } catch (e) {
          console.error("Key selection failed", e);
          // Continue anyway, maybe env var works
        }
      }
    }

    const userMsg: ChatMessage = { role: 'user', content: messageToSend };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    const response = await getGeminiResponse(results, messageToSend, messages);
    
    const aiMsg: ChatMessage = { role: 'model', content: response };
    setMessages(prev => [...prev, aiMsg]);
    setIsLoading(false);
  };

  /**
   * AI의 텍스트 응답을 분석하여 선택지 버튼을 렌더링하는 컴포넌트
   */
  const FormattedMessage: React.FC<{ content: string; isModel: boolean }> = ({ content, isModel }) => {
    if (!isModel) return <p className="whitespace-pre-wrap leading-relaxed text-sm">{content}</p>;

    // 1. [N번 선택] 형태의 버튼 찾기
    // 2. □ 선택지 형태의 버튼 찾기
    
    const lines = content.split('\n');
    
    return (
      <div className="space-y-3">
        {lines.map((line, idx) => {
          // [X번 선택] 패턴 매칭
          const actionMatch = line.match(/\[(.*?) 선택\]/);
          // □ 선택지 패턴 매칭 (줄 내에 여러 개 있을 수 있음)
          const choiceMatches = line.match(/□\s*([^\s□]+)/g);

          if (actionMatch) {
            const btnText = actionMatch[1] + " 선택";
            return (
              <button
                key={idx}
                onClick={() => handleSend(btnText)}
                disabled={isLoading}
                className="w-full mt-2 py-3 bg-indigo-50 hover:bg-indigo-600 hover:text-white text-indigo-700 font-bold rounded-xl border-2 border-indigo-100 transition-all text-sm active:scale-[0.98] disabled:opacity-50"
              >
                🎯 {btnText}
              </button>
            );
          }

          if (choiceMatches) {
            const otherText = line.split(/□\s*[^\s□]+/)[0];
            return (
              <div key={idx} className="space-y-2">
                {otherText && <p className="text-sm font-medium text-slate-700">{otherText}</p>}
                <div className="flex flex-wrap gap-2">
                  {choiceMatches.map((m, mIdx) => {
                    const choiceText = m.replace('□', '').trim();
                    return (
                      <button
                        key={mIdx}
                        onClick={() => handleSend(choiceText)}
                        disabled={isLoading}
                        className="px-4 py-2 bg-white hover:border-indigo-500 hover:text-indigo-600 text-slate-600 text-xs font-bold rounded-full border border-slate-200 shadow-sm transition-all active:scale-[0.95] disabled:opacity-50"
                      >
                        {choiceText}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          }

          // 일반 텍스트 라인
          return <p key={idx} className="whitespace-pre-wrap leading-relaxed text-sm">{line}</p>;
        })}
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto h-[700px] flex flex-col bg-white rounded-[32px] shadow-2xl border border-slate-200 overflow-hidden">
      {/* Header */}
      <div className="p-5 bg-slate-900 text-white flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
          </div>
          <div>
            <h3 className="font-black text-lg tracking-tight">갈등 관리 실전 코치</h3>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">{results.primaryStyle} 스타일 맞춤형</p>
            </div>
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50"
      >
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
            <div className={`max-w-[85%] p-5 rounded-3xl shadow-sm ${
              m.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-tr-none shadow-indigo-200' 
                : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none'
            }`}>
              <FormattedMessage content={m.content} isModel={m.role === 'model'} />
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start animate-in fade-in duration-300">
            <div className="bg-white p-5 rounded-3xl border border-slate-200 rounded-tl-none shadow-sm">
              <div className="flex gap-1.5">
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
              </div>
            </div>
          </div>
        )}
        
        {/* Error Recovery Action */}
        {messages.length > 0 && messages[messages.length - 1].role === 'model' && messages[messages.length - 1].content.includes("API 호출 중 오류") && (
          <div className="flex justify-center my-4">
             <button
               onClick={async () => {
                 if ((window as any).aistudio && (window as any).aistudio.openSelectKey) {
                   try {
                     await (window as any).aistudio.openSelectKey();
                     // After selection, we might need to retry. 
                     // For now, just alert user to try sending message again.
                     alert("API 키가 업데이트되었습니다. 다시 메시지를 전송해주세요.");
                   } catch (e) {
                     console.error("Key selection failed", e);
                   }
                 } else {
                   alert("이 환경에서는 API 키 재설정을 지원하지 않습니다. 페이지를 새로고침 해보세요.");
                 }
               }}
               className="px-4 py-2 bg-rose-100 text-rose-700 text-sm font-bold rounded-full hover:bg-rose-200 transition-colors flex items-center gap-2"
             >
               <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
               </svg>
               API 키 재설정 / 변경하기
             </button>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-6 bg-white border-t border-slate-100">
        <div className="flex gap-3 bg-slate-100 rounded-3xl p-2 focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="고민 중인 갈등 상황을 입력하세요..."
            className="flex-1 bg-transparent border-none px-4 py-3 text-sm focus:outline-none placeholder:text-slate-400 font-medium"
          />
          <button
            onClick={() => handleSend()}
            disabled={isLoading || !input.trim()}
            className="bg-indigo-600 hover:bg-indigo-700 text-white w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-lg shadow-indigo-600/20 disabled:opacity-40 disabled:shadow-none active:scale-[0.95]"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIConsultation;
