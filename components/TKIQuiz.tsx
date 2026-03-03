
import React, { useState, useEffect } from 'react';
import { TKI_QUESTIONS } from '../constants';
import { TKIStyle, TKIResults } from '../types';

interface TKIQuizProps {
  onComplete: (results: TKIResults) => void;
}

const TKIQuiz: React.FC<TKIQuizProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<TKIStyle[]>([]);

  // Prevent accidental page refresh or close
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = ''; // Chrome requires returnValue to be set
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  const handleSelect = (style: TKIStyle) => {
    const newAnswers = [...answers, style];
    if (currentStep < TKI_QUESTIONS.length - 1) {
      setAnswers(newAnswers);
      setCurrentStep(currentStep + 1);
      // Smooth scroll to top for next question
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      calculateResults(newAnswers);
    }
  };

  const calculateResults = (finalAnswers: TKIStyle[]) => {
    const counts: Record<TKIStyle, number> = {
      [TKIStyle.COMPETING]: 0,
      [TKIStyle.COLLABORATING]: 0,
      [TKIStyle.COMPROMISING]: 0,
      [TKIStyle.AVOIDING]: 0,
      [TKIStyle.ACCOMMODATING]: 0,
    };

    finalAnswers.forEach(style => {
      counts[style]++;
    });

    // 1단계: 상위 25% 기준표 (High Thresholds) - 엄격 적용
    const topThresholds: Record<TKIStyle, number> = {
      [TKIStyle.COMPETING]: 8,
      [TKIStyle.COLLABORATING]: 9,
      [TKIStyle.COMPROMISING]: 9,
      [TKIStyle.AVOIDING]: 8,
      [TKIStyle.ACCOMMODATING]: 7,
    };

    const styleNamesKr: Record<TKIStyle, string> = {
      [TKIStyle.COMPETING]: "경쟁형",
      [TKIStyle.COLLABORATING]: "협력형",
      [TKIStyle.COMPROMISING]: "타협형",
      [TKIStyle.AVOIDING]: "회피형",
      [TKIStyle.ACCOMMODATING]: "수용형",
    };

    // 알파벳 순서(Accommodating > Avoiding > Collaborating > Competing > Compromising)
    const styleOrder = [
      TKIStyle.ACCOMMODATING,
      TKIStyle.AVOIDING,
      TKIStyle.COLLABORATING,
      TKIStyle.COMPETING,
      TKIStyle.COMPROMISING
    ];

    // 2단계: 상위 25% 필터링
    let topStyles = Object.entries(counts)
      .filter(([style, score]) => score >= topThresholds[style as TKIStyle])
      .map(([style, score]) => ({
        style: style as TKIStyle,
        score
      }))
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return styleOrder.indexOf(a.style) - styleOrder.indexOf(b.style);
      });

    let resultData: Partial<TKIResults> = {
      ...counts,
      answers: finalAnswers, // 30문항 전체 응답 저장
      timestamp: new Date().toISOString(),
    };

    // 예외 처리: 상위 25%가 하나도 없는 경우 -> 통합형 (Integrated)
    if (topStyles.length === 0) {
      // 가장 점수가 높은 것을 primaryStyle로 설정하되, 타입은 통합형으로 분류
      const maxEntry = Object.entries(counts)
        .sort((a, b) => b[1] - a[1])[0];
      const bestStyle = maxEntry[0] as TKIStyle;
      
      onComplete({
        ...resultData as TKIResults,
        primaryStyle: bestStyle,
        styleType: '통합형',
        allTopStyles: [bestStyle], // 참조용으로 가장 높은 것 저장
        styleDescription: "상황 적응적 통합형",
        note: "모든 스타일이 상위 기준 미달 - 유연한 통합형 리더십"
      });
      return;
    }

    // 3단계: 점수 차이(2점 이내) 확인 및 복합형 판단
    const maxScore = topStyles[0].score;
    const filteredStyles = topStyles.filter(s => maxScore - s.score <= 2);

    if (filteredStyles.length === 1) {
      // 단일형
      const primary = filteredStyles[0].style;
      onComplete({
        ...resultData as TKIResults,
        primaryStyle: primary,
        styleType: '단일형',
        allTopStyles: [primary],
        styleDescription: `${styleNamesKr[primary]} (단일형)`
      });
    } else {
      // 복합형
      const primary = filteredStyles[0].style;
      const secondary = filteredStyles[1].style;
      const allTop = filteredStyles.map(s => s.style);
      const desc = filteredStyles.map(s => styleNamesKr[s.style]).join('-') + " 복합형";
      
      onComplete({
        ...resultData as TKIResults,
        primaryStyle: primary,
        secondaryStyle: secondary,
        styleType: '복합형',
        allTopStyles: allTop,
        styleDescription: desc,
        note: filteredStyles.length >= 3 ? "3개 이상의 스타일을 활용하는 매우 유연한 리더" : undefined
      });
    }
  };

  const question = TKI_QUESTIONS[currentStep];
  const progress = ((currentStep + 1) / TKI_QUESTIONS.length) * 100;

  return (
    <div className="max-w-2xl mx-auto py-6 px-4">
      {/* Progress Bar Section */}
      <div className="mb-6 sticky top-4 bg-slate-50/95 backdrop-blur-sm py-4 z-10 transition-all">
        <div className="flex justify-between items-end mb-3">
          <span className="text-2xl font-black text-indigo-600">
            Q{currentStep + 1}
            <span className="text-lg text-slate-400 font-normal ml-1">/ {TKI_QUESTIONS.length}</span>
          </span>
          <span className="text-xs font-bold text-slate-500 bg-slate-200 px-2 py-1 rounded-md">
            {Math.round(progress)}% 완료
          </span>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden shadow-inner">
          <div 
            className="bg-gradient-to-r from-indigo-500 to-purple-600 h-full rounded-full transition-all duration-500 ease-out shadow-lg" 
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Question Section */}
      <div className="text-center mb-10 animate-in slide-in-from-bottom-2 fade-in duration-500">
        <h2 className="text-2xl md:text-3xl font-black text-slate-800 leading-snug break-keep">
          갈등 상황에서 당신은<br/>어떻게 행동하시나요?
        </h2>
        <p className="text-slate-500 mt-3 text-sm font-medium">
          두 가지 진술 중, 평소의 당신과 더 가까운 것을 선택해 주세요.
        </p>
      </div>

      <div className="space-y-4" key={currentStep}>
        <button
          onClick={() => handleSelect(question.optionA.style)}
          className="w-full p-6 text-left border-2 border-slate-200 rounded-2xl hover:border-indigo-500 hover:bg-indigo-50 hover:shadow-xl hover:-translate-y-1 transition-all duration-200 group bg-white active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          <div className="flex items-start md:items-center">
            <div className="w-10 h-10 min-w-[2.5rem] rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 font-black mr-5 group-hover:bg-indigo-500 group-hover:text-white transition-colors text-lg shadow-sm">A</div>
            <p className="text-lg font-bold text-slate-700 leading-snug group-hover:text-indigo-900">{question.optionA.text}</p>
          </div>
        </button>

        <button
          onClick={() => handleSelect(question.optionB.style)}
          className="w-full p-6 text-left border-2 border-slate-200 rounded-2xl hover:border-indigo-500 hover:bg-indigo-50 hover:shadow-xl hover:-translate-y-1 transition-all duration-200 group bg-white active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          <div className="flex items-start md:items-center">
            <div className="w-10 h-10 min-w-[2.5rem] rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 font-black mr-5 group-hover:bg-indigo-500 group-hover:text-white transition-colors text-lg shadow-sm">B</div>
            <p className="text-lg font-bold text-slate-700 leading-snug group-hover:text-indigo-900">{question.optionB.text}</p>
          </div>
        </button>
      </div>

      <div className="text-center mt-12">
         <p className="text-xs text-slate-400 font-medium bg-slate-100 inline-block px-3 py-1 rounded-full">
           ⚠️ 새로고침하거나 뒤로가면 진행 상황이 초기화됩니다.
         </p>
      </div>
    </div>
  );
};

export default TKIQuiz;
