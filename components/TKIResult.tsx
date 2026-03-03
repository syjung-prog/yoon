
import React, { useRef, useState, useEffect } from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer } from 'recharts';
import { TKIResults, TKIStyle, UserData } from '../types';
import { TKI_STYLES_INFO, getTKILevel } from '../constants';
import { saveToGoogleSheet } from '../services/googleSheetService';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

interface TKIResultProps {
  results: TKIResults;
  userData: UserData;
  onConsultStart: () => void;
  onReset?: () => void;
}

const TKIResult: React.FC<TKIResultProps> = ({ results, userData, onConsultStart, onReset }) => {
  const reportRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saving' | 'saved' | 'error'>('saving');

  // Auto-save results to Google Sheet on mount
  useEffect(() => {
    const saveData = async () => {
      setSaveStatus('saving');
      // 이미 저장된 로컬 상태가 있다면 중복 저장 방지 로직을 추가할 수도 있지만,
      // 여기서는 심플하게 마운트 시 저장 시도 (no-cors라 성공여부 정확한 확인 불가)
      await saveToGoogleSheet(userData, results);
      
      // no-cors 모드 특성상 에러가 안나면 전송된 것으로 간주하고 UI 변경
      setTimeout(() => setSaveStatus('saved'), 1000); 
    };
    saveData();
  }, [userData, results]);

  const handleDownloadImage = async () => {
    if (!reportRef.current) return;
    setIsExporting(true);
    try {
      const element = reportRef.current;
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const isMobile = window.innerWidth < 768;
      const canvas = await html2canvas(element, {
        scale: isMobile ? 1 : 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
        ignoreElements: (element) => element.tagName === 'BUTTON'
      });

      const imgData = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = imgData;
      link.download = `${userData.name}_리더십진단결과.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

    } catch (err) {
      console.error('Image Export Error:', err);
      alert('이미지 저장 중 오류가 발생했습니다.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!reportRef.current) return;
    setIsExporting(true);

    try {
      // Create a clone of the element to capture full content without scrollbars
      const originalElement = reportRef.current;
      const clone = originalElement.cloneNode(true) as HTMLElement;
      
      // Style the clone to ensure full visibility
      clone.style.position = 'fixed';
      clone.style.top = '0';
      clone.style.left = '0';
      // Force a fixed width (e.g., 800px) to ensure consistent layout for PDF
      // or use the original width if it's sufficient. 
      // For mobile, forcing a desktop-like width often yields better PDF results.
      const pdfWidthPx = 800; 
      clone.style.width = `${pdfWidthPx}px`; 
      clone.style.height = 'auto';
      clone.style.zIndex = '-9999';
      clone.style.overflow = 'visible';
      
      // Append to body to render
      document.body.appendChild(clone);

      // Wait for images/fonts in clone to settle
      await new Promise(resolve => setTimeout(resolve, 500));

      const canvas = await html2canvas(clone, {
        scale: 2, // Standard scale for quality
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
        width: pdfWidthPx, // Match the forced width
        windowWidth: pdfWidthPx,
        ignoreElements: (element) => {
            return element.tagName === 'BUTTON'; 
        }
      });

      // Remove clone
      document.body.removeChild(clone);

      const imgData = canvas.toDataURL('image/jpeg', 0.9);
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfPageWidth = pdf.internal.pageSize.getWidth();
      const pdfPageHeight = pdf.internal.pageSize.getHeight();
      const imgHeight = (canvas.height * pdfPageWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 0;

      // Multi-page support if content is very long
      pdf.addImage(imgData, 'JPEG', 0, position, pdfPageWidth, imgHeight);
      heightLeft -= pdfPageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'JPEG', 0, position, pdfPageWidth, imgHeight);
        heightLeft -= pdfPageHeight;
      }
      
      const fileName = `${userData.name}_리더십진단결과.pdf`;
      const blob = pdf.output('blob');
      const file = new File([blob], fileName, { type: 'application/pdf' });

      // 1. Try Web Share API first (Best for Mobile)
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            title: '리더십 진단 결과',
            text: '나의 리더십 진단 결과 리포트입니다.',
          });
          return; 
        } catch (shareError) {
          console.warn('Share failed, falling back to download', shareError);
        }
      }

      // 2. Universal robust save method
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      
      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 100);

    } catch (err) {
      console.error('PDF Export Error:', err);
      alert('PDF 저장 중 오류가 발생했습니다. [이미지로 저장하기]를 이용해주세요.');
    } finally {
      setIsExporting(false);
    }
  };

  // --- Logic Helpers ---

  const getNormalizedValue = (style: TKIStyle, score: number) => {
    // Normalization logic for Radar Chart visualization
    const thresholds: Record<TKIStyle, [number, number]> = {
      [TKIStyle.COMPETING]: [3, 7],
      [TKIStyle.COLLABORATING]: [5, 8],
      [TKIStyle.COMPROMISING]: [4, 8],
      [TKIStyle.AVOIDING]: [4, 7],
      [TKIStyle.ACCOMMODATING]: [3, 6],
    };
    const [lowMax, normalMax] = thresholds[style];
    
    if (score <= lowMax) return (score / Math.max(1, lowMax)) * 33;
    if (score <= normalMax) return 33 + ((score - lowMax) / (normalMax - lowMax)) * 33;
    return 66 + ((score - normalMax) / (12 - normalMax)) * 34;
  };

  const chartData = [
    { subject: '경쟁', value: getNormalizedValue(TKIStyle.COMPETING, results[TKIStyle.COMPETING]) },
    { subject: '협력', value: getNormalizedValue(TKIStyle.COLLABORATING, results[TKIStyle.COLLABORATING]) },
    { subject: '타협', value: getNormalizedValue(TKIStyle.COMPROMISING, results[TKIStyle.COMPROMISING]) },
    { subject: '회피', value: getNormalizedValue(TKIStyle.AVOIDING, results[TKIStyle.AVOIDING]) },
    { subject: '수용', value: getNormalizedValue(TKIStyle.ACCOMMODATING, results[TKIStyle.ACCOMMODATING]) },
  ];

  const primaryLevel = getTKILevel(results.primaryStyle, results[results.primaryStyle]);

  const getTeamSizeAdvice = (size: string) => {
    // Updated strings matching new options: "5명 이하", "6-10명", "11-20명", "21명 이상"
    if (size.includes("5명 이하") || size.includes("5인 미만")) return "5명 이하의 소규모 팀에서는 구성원의 감정이 서로에게 즉각적으로 전달됩니다. 갈등 상황에서 개인의 정서적 안정이 팀의 분위기를 좌우한다는 점을 기억해 주세요.";
    if (size.includes("6-10명") || size.includes("5~10인")) return "6~10명 규모의 팀은 실무와 협업이 혼재되는 시기입니다. 갈등 발생 시 업무 분장의 모호함이 원인인지 먼저 파악하는 것이 중요합니다.";
    if (size.includes("11-20명") || size.includes("11~20인")) return "10명이 넘어가면 모든 갈등을 직접 해결하기 어렵습니다. 시스템과 원칙에 기반한 일관성 있는 갈등 관리 기준을 세워야 할 때입니다.";
    if (size.includes("21명 이상") || size.includes("21~30인") || size.includes("31인 이상")) return "20명 이상의 조직에서는 소통의 사각지대가 생기기 쉽습니다. 공식적인 피드백 채널을 통해 갈등이 곪지 않도록 관리하는 것이 중요합니다.";
    return "조직의 규모에 따라 개인의 영향력은 달라집니다. 공정하고 투명한 갈등 해결 프로세스를 구축하여 조직의 신뢰를 높여주세요."; 
  };

  // Icons for Styles
  const getStyleIcon = (style: TKIStyle) => {
    switch (style) {
      case TKIStyle.COMPETING: // Target
        return (
          <svg className="w-full h-full text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
        );
      case TKIStyle.COLLABORATING: // Puzzle
        return (
           <svg className="w-full h-full text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        );
      case TKIStyle.COMPROMISING: // Scale
        return (
          <svg className="w-full h-full text-teal-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
          </svg>
        );
      case TKIStyle.AVOIDING: // Shield
        return (
           <svg className="w-full h-full text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
          </svg>
        );
      case TKIStyle.ACCOMMODATING: // Heart
        return (
           <svg className="w-full h-full text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        );
      default:
        return null;
    }
  };

  // --- Contextual Feedback Generator ---
  const generateConsultantContext = () => {
    const { name, experience, industry, teamSize } = userData;
    const styleInfo = TKI_STYLES_INFO[results.primaryStyle];
    const isIntegrated = results.styleType === '통합형';
    
    let contextNote = "";
    if (teamSize.includes("21명") || teamSize.includes("21~30인") || teamSize.includes("31인")) {
      contextNote = "규모가 큰 조직에서는 개인의 스타일이 조직 전체 문화로 확산되는 경향이 강해 더욱 전략적인 접근이 필요합니다.";
    } else {
      contextNote = "소규모 팀일수록 구성원 간의 밀접한 상호작용이 일어나므로, 나의 스타일이 팀 분위기에 즉각적인 영향을 미칩니다.";
    }

    if (isIntegrated) {
      return (
        <div className="bg-slate-50 border border-slate-100 rounded-3xl p-6 mb-8 text-left shadow-sm">
          <h4 className="text-slate-800 font-bold mb-3 flex items-center gap-2 text-lg">
            <span className="text-2xl">🧐</span> [맞춤형 갈등 관리 인사이트]
          </h4>
          <p className="text-slate-700 leading-relaxed whitespace-pre-line text-[15px] break-keep">
            <span className="font-bold text-indigo-700">{industry}</span> 현장에서 <span className="font-bold text-indigo-700">{experience}</span>간 업무를 수행해오신 <span className="font-bold text-slate-900">{name} 님</span>,
            <br/><br/>
            현재 {teamSize} 규모의 조직에서 생활하시면서, <strong>상황에 따라 다양한 갈등 관리 전략을 유연하게 선택하는 [통합형 커뮤니케이터]</strong>의 면모를 보이고 있습니다.
            <br/><br/>
            현재는 특정 스타일을 고수하기보다 팀의 상황과 상대에 따라 유연하게 대응하고 계시는군요.
            각 스타일의 에너지가 균형을 이루고 있어, 특정 방식에 치우치지 않는 강점이 있습니다.
            <br/>
            {contextNote}
            <br/><br/>
            {name} 님은 상대적으로 {styleInfo.name.split('(')[0].trim()}의 성향을 가장 많이 활용하고 계시나, 이는 고정된 스타일이라기보다 상황에 맞게 꺼내 쓰는 도구 중 하나로 보입니다.
            <br/>
            아래의 상세 분석은 현재 가장 자주 사용되는 패턴을 기준으로 하되, {name} 님의 유연한 강점을 살리는 방향으로 참고해 주세요.
          </p>
        </div>
      );
    }

    // Default for Single/Mixed types
    return (
      <div className="bg-slate-50 border border-slate-100 rounded-3xl p-6 mb-8 text-left shadow-sm">
        <h4 className="text-slate-800 font-bold mb-3 flex items-center gap-2 text-lg">
          <span className="text-2xl">🧐</span> [맞춤형 갈등 관리 인사이트]
        </h4>
        <p className="text-slate-700 leading-relaxed whitespace-pre-line text-[15px] break-keep">
          <span className="font-bold text-indigo-700">{industry}</span> 현장에서 <span className="font-bold text-indigo-700">{experience}</span>간 업무를 수행해오신 <span className="font-bold text-slate-900">{name} 님</span>,
          <br/><br/>
          현재 {teamSize} 규모의 조직에서 생활하시면서 <span className="font-bold bg-indigo-100 text-indigo-800 px-1 rounded">[{styleInfo.name.split('(')[0].trim()}]</span>의 강점을 주로 발휘하고 계시는군요.
          <br/>
          {contextNote}
          <br/><br/>
          {name} 님은 갈등 상황에서 {styleInfo.description}
          <br/>
          이러한 성향은 팀의 안정을 도모하는 데 탁월하지만, 때로는 과감한 결단이나 변화가 필요한 시점에 주저하게 만들 수도 있습니다. 아래의 상세 점수와 제안을 통해 갈등 관리의 균형을 점검해보시기 바랍니다.
        </p>
      </div>
    );
  };

  const allStyles = [
    TKIStyle.COMPETING,
    TKIStyle.COLLABORATING,
    TKIStyle.COMPROMISING,
    TKIStyle.AVOIDING,
    TKIStyle.ACCOMMODATING
  ];

  const isIntegrated = results.styleType === '통합형';

  return (
    <div className="max-w-6xl mx-auto py-6 px-4">
      {/* Saving Indicator */}
      {saveStatus === 'saving' && (
        <div className="fixed top-20 right-4 bg-indigo-600 text-white text-xs font-bold px-4 py-2 rounded-full shadow-lg z-50 animate-pulse flex items-center gap-2">
          <svg className="animate-spin h-3 w-3 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          데이터 저장 중...
        </div>
      )}
      {saveStatus === 'saved' && (
        <div className="fixed top-20 right-4 bg-emerald-500 text-white text-xs font-bold px-4 py-2 rounded-full shadow-lg z-50 animate-in fade-in slide-in-from-top-2 duration-500 flex items-center gap-2">
           <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
           저장 완료
        </div>
      )}

      <div ref={reportRef} className="bg-white rounded-[40px] shadow-2xl overflow-hidden border border-slate-100 flex flex-col">
        
        {/* Header - Consultant Style */}
        <div className="px-10 py-12 bg-slate-900 text-white relative overflow-hidden">
           <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-full blur-3xl opacity-30 translate-x-1/3 -translate-y-1/3"></div>
           <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
             <div>
                <p className="text-indigo-300 font-bold text-sm tracking-widest uppercase mb-3">Conflict Management Profile Report</p>
                <h2 className="text-4xl md:text-5xl font-black tracking-tight leading-tight break-keep">
                  {userData.name} 님의<br/>
                  <span className="text-indigo-400">1:1 갈등 관리 프로파일</span>
                </h2>
             </div>
             <div className="text-right">
                <div className="text-base text-slate-300 font-medium mb-2">{new Date().toLocaleDateString()} 진단</div>
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-md rounded-full border border-white/20">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span className="text-sm font-bold text-white">{results.styleType === '통합형' ? '통합형' : results.styleType} 스타일</span>
                </div>
             </div>
           </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
          
          {/* Left Panel: Visual & Score Breakdown */}
          <div className="p-8 lg:p-10 border-b lg:border-b-0 lg:border-r border-slate-100 bg-white">
            
            {generateConsultantContext()}

            <h4 className="text-lg font-black text-slate-800 mb-5 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-500" viewBox="0 0 20 20" fill="currentColor">
                <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
              </svg>
              유형별 점수 상세 (12점 만점)
            </h4>

            <div className="space-y-4 mb-8">
              {allStyles.map((style) => {
                const score = results[style];
                const levelInfo = getTKILevel(style, score);
                const info = TKI_STYLES_INFO[style];
                const isPrimary = style === results.primaryStyle;

                // 통합형일 때는 특정 스타일 강조를 덜 하거나, 가장 높은 점수만 살짝 표시
                const highlightClass = isPrimary 
                  ? 'bg-blue-50 border-blue-300 ring-1 ring-blue-200 shadow-md transform scale-[1.02]' 
                  : 'bg-white border-slate-100';

                return (
                  <div key={style} className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${highlightClass}`}>
                    <div className="w-10 h-10 min-w-[2.5rem] p-2 bg-white rounded-xl shadow-sm border border-slate-100">
                      {getStyleIcon(style)}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-center mb-1">
                        <span className={`text-sm font-bold ${isPrimary ? 'text-blue-900' : 'text-slate-700'}`}>
                          {info.name.split('(')[0]}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-bold px-2 py-0.5 rounded ${levelInfo.color} bg-opacity-10 border ${levelInfo.border}`}>
                            {levelInfo.percentile} ({levelInfo.label})
                          </span>
                          <span className="text-sm font-black text-slate-800 w-8 text-right">{score}</span>
                        </div>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${isPrimary ? 'bg-blue-500' : 'bg-slate-400'}`} 
                          style={{ width: `${(score / 12) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="w-full h-64 opacity-90">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12, fontWeight: 700 }} />
                  <Radar name="My Style" dataKey="value" stroke="#6366f1" strokeWidth={3} fill="#818cf8" fillOpacity={0.5} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Right Panel: Action Plan */}
          <div className="p-8 lg:p-10 bg-slate-50/50 flex flex-col h-full">
            
            <h4 className="text-xl font-black text-slate-800 mb-6 flex items-center gap-2">
              <span className="w-1.5 h-8 bg-indigo-500 rounded-full"></span>
              갈등 관리 행동 가이드
            </h4>

            <div className="space-y-6 flex-grow">
               {/* Strength Card */}
               <section className="bg-white p-6 rounded-[24px] border border-emerald-100 shadow-sm">
                  <h5 className="text-emerald-800 font-bold mb-3 flex items-center gap-2 text-sm uppercase tracking-wider">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    Key Strength
                  </h5>
                  {isIntegrated ? (
                    <p className="text-slate-700 text-sm font-medium mb-3 leading-relaxed break-keep">
                      {userData.name} 님은 특정 스타일에 얽매이지 않고 균형 잡힌 접근을 하고 있습니다. 그중 상대적으로 <strong>{TKI_STYLES_INFO[results.primaryStyle].name.split('(')[0].trim()}</strong>의 특성을 활용할 때 다음과 같은 강점이 발휘될 수 있습니다.
                    </p>
                  ) : (
                    <p className="text-slate-700 text-sm font-medium mb-3 leading-relaxed break-keep">
                      {userData.name} 님은 <strong>{TKI_STYLES_INFO[results.primaryStyle].name.split('(')[0].trim()}</strong>의 특성을 바탕으로, 다음과 같은 상황에서 탁월한 역량을 발휘할 수 있습니다.
                    </p>
                  )}
                  
                  <ul className="space-y-2">
                    {TKI_STYLES_INFO[results.primaryStyle].leadershipAdvice.map((advice, i) => (
                      <li key={i} className="text-[13px] text-slate-600 leading-snug pl-3 border-l-2 border-emerald-200 break-keep">
                        {advice}
                      </li>
                    ))}
                  </ul>
               </section>

               {/* Caution Card */}
               <section className="bg-white p-6 rounded-[24px] border border-rose-100 shadow-sm">
                  <h5 className="text-rose-800 font-bold mb-3 flex items-center gap-2 text-sm uppercase tracking-wider">
                    <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                    Blind Spot
                  </h5>
                  {isIntegrated ? (
                    <p className="text-slate-700 text-sm font-medium mb-3 leading-relaxed break-keep">
                      다만, 너무 유연하게 대처하려다 보면 다음과 같은 상황에서 혼란이 생길 수 있으니 주의가 필요합니다.
                    </p>
                  ) : (
                    <p className="text-slate-700 text-sm font-medium mb-3 leading-relaxed break-keep">
                      반면, 과도하게 의존할 경우 조직 내 다음과 같은 부작용이 우려되므로 주의가 필요합니다.
                    </p>
                  )}
                  <ul className="space-y-2">
                    {TKI_STYLES_INFO[results.primaryStyle].warnings.map((warn, i) => (
                      <li key={i} className="text-[13px] text-slate-600 leading-snug pl-3 border-l-2 border-rose-200 break-keep">
                        {warn}
                      </li>
                    ))}
                  </ul>
               </section>
               
               {/* Context Advice */}
               <div className="mt-auto">
                 <div className="mb-4 p-5 bg-indigo-50 border border-indigo-100 rounded-[24px]">
                    <h5 className="text-indigo-800 font-bold mb-2 flex items-center gap-2 text-sm uppercase tracking-wider">
                      <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                      Team Context Advice
                    </h5>
                    <p className="text-slate-700 text-sm font-medium leading-relaxed break-keep">
                      {getTeamSizeAdvice(userData.teamSize)}
                    </p>
                 </div>

                 <div className="p-6 bg-slate-800 rounded-[24px] text-white shadow-lg">
                   <h5 className="font-bold text-indigo-300 mb-2 text-sm">💡 Coach's Tip</h5>
                   <p className="text-sm leading-relaxed text-slate-300 break-keep">
                     "완벽한 스타일은 없습니다. 상황에 맞게 유연하게 대처하는 것이 핵심입니다. <br/>
                     지금 가장 고민되는 갈등 상황이 있다면, 아래 AI 상담 버튼을 통해 구체적인 대화 스크립트를 받아보세요."
                   </p>
                 </div>
               </div>
            </div>

          </div>
        </div>
      </div>
      
      {/* Action Buttons */}
      <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center flex-wrap">
         <button 
           onClick={handleDownloadPDF} 
           disabled={isExporting}
           className="px-6 py-4 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-70 min-w-[200px]"
         >
           {isExporting ? (
             <span className="animate-pulse">생성 중...</span>
           ) : (
             <>
               <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
               </svg>
               PDF 리포트 저장
             </>
           )}
         </button>

         <button 
           onClick={handleDownloadImage} 
           disabled={isExporting}
           className="px-6 py-4 bg-white hover:bg-slate-50 text-slate-700 font-bold rounded-2xl border border-slate-200 shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-70 min-w-[200px]"
         >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            이미지로 저장
         </button>

         <button 
           onClick={onConsultStart} 
           className="px-6 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-lg shadow-indigo-200 transition-all flex items-center justify-center gap-2 hover:-translate-y-1 min-w-[200px]"
         >
           <span className="text-lg">🤖</span>
           AI와 실전 상담
         </button>
         
         {onReset && (
            <button 
              onClick={onReset}
              className="px-6 py-4 bg-white hover:bg-slate-50 text-slate-500 font-bold rounded-2xl border border-slate-200 transition-colors min-w-[200px]"
            >
              다시 진단하기
            </button>
         )}
      </div>

    </div>
  );
};

export default TKIResult;
