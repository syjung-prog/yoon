
import React, { useState, useEffect } from 'react';
import { TKIResults, UserData } from './types';
import TKIQuiz from './components/TKIQuiz';
import TKIResult from './components/TKIResult';
import AIConsultation from './components/AIConsultation';
import UserOnboarding from './components/UserOnboarding';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'quiz' | 'result' | 'consult'>('quiz');
  const [results, setResults] = useState<TKIResults | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);

  // Load saved results and user data from local storage on mount
  useEffect(() => {
    const savedResults = localStorage.getItem('tki_results');
    const savedUser = localStorage.getItem('tki_user_data');
    
    if (savedUser) {
      setUserData(JSON.parse(savedUser));
    }
    
    if (savedResults) {
      const parsed = JSON.parse(savedResults);
      setResults(parsed);
      setActiveTab('result');
    }
  }, []);

  const handleUserOnboardingComplete = (data: UserData) => {
    setUserData(data);
    localStorage.setItem('tki_user_data', JSON.stringify(data));
    // The view will automatically switch to TKIQuiz because activeTab is 'quiz' and userData is now set.
  };

  const handleQuizComplete = (newResults: TKIResults) => {
    setResults(newResults);
    localStorage.setItem('tki_results', JSON.stringify(newResults));
    setActiveTab('result');
  };

  const resetDiagnosis = () => {
    if (window.confirm("기존 진단 결과와 사용자 정보가 모두 삭제됩니다. 다시 진단하시겠습니까?")) {
      localStorage.removeItem('tki_results');
      localStorage.removeItem('tki_user_data');
      setResults(null);
      setUserData(null);
      setActiveTab('quiz');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 text-white p-1.5 rounded-lg shadow-sm">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
            <h1 className="text-xl font-black text-slate-800 tracking-tight whitespace-nowrap overflow-hidden text-ellipsis">
              나의 1:1 갈등관리 프로파일링
            </h1>
          </div>

          <nav className="hidden md:flex items-center gap-6 shrink-0">
            <button 
              onClick={() => setActiveTab('quiz')}
              className={`text-sm font-semibold transition-colors ${activeTab === 'quiz' ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-800'}`}
            >
              진단하기
            </button>
            <button 
              onClick={() => results && setActiveTab('result')}
              disabled={!results}
              className={`text-sm font-semibold transition-colors ${!results ? 'opacity-30 cursor-not-allowed' : activeTab === 'result' ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-800'}`}
            >
              진단결과
            </button>
            <button 
              onClick={() => results && setActiveTab('consult')}
              disabled={!results}
              className={`text-sm font-semibold transition-colors ${!results ? 'opacity-30 cursor-not-allowed' : activeTab === 'consult' ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-800'}`}
            >
              AI 상담
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            {userData && (
               <div className="hidden sm:flex flex-col items-end mr-2">
                  <span className="text-xs font-bold text-slate-800">{userData.name} 님</span>
                  <span className="text-[10px] text-slate-500">{userData.industry} · {userData.experience}</span>
               </div>
            )}
            {userData && (
              <button 
                onClick={resetDiagnosis}
                className="text-xs text-slate-400 hover:text-red-500 font-medium underline underline-offset-4 transition-colors hidden sm:block"
              >
                진단 초기화
              </button>
            )}
            <div className="w-8 h-8 rounded-full bg-slate-200 border border-slate-300 flex items-center justify-center text-slate-500 text-xs font-bold overflow-hidden">
               {userData ? userData.name.charAt(0) : 'ID'}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto pt-8 px-4">
        {activeTab === 'quiz' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {!userData ? (
              // 사용자 정보가 없으면 온보딩 화면 표시
              <UserOnboarding onComplete={handleUserOnboardingComplete} />
            ) : (
              // 사용자 정보가 있으면 진단 화면 표시
              <>
                <div className="text-center mb-12">
                  <h2 className="text-4xl font-black text-slate-900 mb-4">나의 갈등 대응 스타일 진단</h2>
                  <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                    {userData.name} 님, 갈등 상황에서 어떻게 행동하시나요? <br/>
                    TKI 테스트를 통해 당신의 성향을 파악하고 더 나은 관계를 만들어보세요.
                  </p>
                </div>
                <TKIQuiz onComplete={handleQuizComplete} />
              </>
            )}
          </div>
        )}

        {activeTab === 'result' && results && userData && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <TKIResult 
              results={results} 
              userData={userData}
              onConsultStart={() => setActiveTab('consult')} 
              onReset={resetDiagnosis}
            />
          </div>
        )}

        {activeTab === 'consult' && results && userData && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-slate-900 mb-2">AI 맞춤 갈등 코칭</h2>
              <p className="text-slate-500">{userData ? `${userData.name} 님의` : '당신의'} 스타일({results.primaryStyle})에 기반한 실질적인 솔루션을 제안합니다.</p>
            </div>
            <AIConsultation results={results} userData={userData} />
          </div>
        )}
      </main>

      {/* Footer Info */}
      <footer className="mt-24 border-t border-slate-200 py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h4 className="font-bold text-slate-900 mb-4">TKI 진단에 대하여</h4>
            <p className="text-sm text-slate-500 leading-relaxed">
              Thomas-Kilmann Conflict Mode Instrument(TKI)는 개인이 갈등 상황에서 사용하는 다섯 가지 갈등 관리 모드(경쟁, 협력, 타협, 회피, 수용)를 측정하는 세계적인 도구입니다.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-slate-900 mb-4">갈등 관리 팁</h4>
            <ul className="text-sm text-slate-500 space-y-2">
              <li>• 모든 갈등이 나쁜 것은 아닙니다.</li>
              <li>• 상황에 따라 유연하게 스타일을 변화시키세요.</li>
              <li>• 갈등 해결의 핵심은 경청과 상호 이해입니다.</li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-slate-900 mb-4">고객 지원</h4>
            <p className="text-sm text-slate-500">
              도움이 필요하신가요? <br/>
              support@leaderharmony.com
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
