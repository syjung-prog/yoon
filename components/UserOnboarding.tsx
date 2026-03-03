
import React, { useState } from 'react';
import { UserData } from '../types';

interface UserOnboardingProps {
  onComplete: (data: UserData) => void;
}

const UserOnboarding: React.FC<UserOnboardingProps> = ({ onComplete }) => {
  const [formData, setFormData] = useState<UserData>({
    name: '',
    experience: '',
    industry: '',
    teamSize: '',
    age: ''
  });

  const [isCustomIndustry, setIsCustomIndustry] = useState(false);

  const handleChange = (field: keyof UserData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleIndustryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    if (value === 'custom') {
      setIsCustomIndustry(true);
      handleChange('industry', '');
    } else {
      setIsCustomIndustry(false);
      handleChange('industry', value);
    }
  };

  const isFormValid = Object.values(formData).every((val) => (val as string).trim() !== '');

  const handleSubmit = () => {
    if (isFormValid) {
      onComplete(formData);
    }
  };

  return (
    <div className="max-w-[720px] mx-auto py-12 px-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white rounded-[48px] shadow-2xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
        {/* Hero Section */}
        <div className="relative bg-slate-900 p-12 md:p-16 text-center overflow-hidden">
            {/* Gradient Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 opacity-100"></div>
            
            {/* Decorative Blurs */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-sky-500/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

            <div className="relative z-10">
                {/* Icon with Neon Glow Effect */}
                <div className="w-24 h-24 bg-white/5 rounded-[32px] flex items-center justify-center mx-auto mb-8 backdrop-blur-md border border-white/10 shadow-[0_0_30px_rgba(56,189,248,0.3)]">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-sky-300 drop-shadow-[0_0_10px_rgba(125,211,252,0.8)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </div>
                
                <h2 className="text-4xl md:text-5xl font-black text-white mb-6 tracking-tight leading-[1.2] drop-shadow-sm break-keep">
                    나를 위한<br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-300 to-blue-300">1:1 갈등 관리 프로파일링</span>
                </h2>
                
                <p className="text-slate-300 text-lg leading-relaxed font-medium break-keep max-w-xl mx-auto opacity-90">
                    30개의 문항을 통해 나만의 <span className="text-white font-bold">갈등 관리 알고리즘</span>을 분석하고,<br className="hidden md:block"/> 
                    상대방과 조화를 이루는 <span className="text-amber-300 font-bold decoration-amber-300/30 underline-offset-4 decoration-2">최적의 티키타카 전략</span>을 찾아드립니다.
                </p>
            </div>
        </div>

        {/* Form Section */}
        <div className="p-10 md:p-16 space-y-10 bg-white">
          
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-50 border border-slate-100 text-slate-600 font-bold text-sm shadow-sm">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
              정확한 진단과 맞춤형 코칭을 위해 기본 정보를 입력해 주세요.
            </div>
          </div>

          {/* 성함(닉네임) 입력 */}
          <div className="space-y-3">
            <label className="block text-sm font-bold text-slate-700 ml-1">
              성함 (또는 닉네임) <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="예: 김재원, Leo"
              className="w-full px-6 py-5 rounded-[20px] border border-slate-100 bg-slate-50/50 hover:bg-slate-50 focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-100 transition-all duration-300 outline-none font-semibold text-slate-800 placeholder:text-slate-400 text-lg shadow-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* 연차 선택 */}
            <div className="space-y-3">
              <label className="block text-sm font-bold text-slate-700 ml-1">
                연차 <span className="text-rose-500">*</span>
              </label>
              <div className="relative group">
                <select
                  value={formData.experience}
                  onChange={(e) => handleChange('experience', e.target.value)}
                  className="w-full px-6 py-5 rounded-[20px] border border-slate-100 bg-slate-50/50 hover:bg-slate-50 focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-100 transition-all duration-300 outline-none font-semibold text-slate-800 appearance-none cursor-pointer text-base shadow-sm"
                >
                  <option value="" disabled>연차를 선택해주세요</option>
                  <option value="1년 미만">1년 미만</option>
                  <option value="1-3년">1-3년</option>
                  <option value="3-5년">3-5년</option>
                  <option value="5-10년">5-10년</option>
                  <option value="10년 이상">10년 이상</option>
                </select>
                <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 group-hover:text-indigo-500 transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            {/* 연령대 선택 (New) */}
            <div className="space-y-3">
              <label className="block text-sm font-bold text-slate-700 ml-1">
                연령대 <span className="text-rose-500">*</span>
              </label>
              <div className="relative group">
                <select
                  value={formData.age}
                  onChange={(e) => handleChange('age', e.target.value)}
                  className="w-full px-6 py-5 rounded-[20px] border border-slate-100 bg-slate-50/50 hover:bg-slate-50 focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-100 transition-all duration-300 outline-none font-semibold text-slate-800 appearance-none cursor-pointer text-base shadow-sm"
                >
                  <option value="" disabled>연령대를 선택해주세요</option>
                  <option value="20대 (20-29세)">20대 (20-29세)</option>
                  <option value="30대 (30-39세)">30대 (30-39세)</option>
                  <option value="40대 (40-49세)">40대 (40-49세)</option>
                  <option value="50대 이상 (50세~)">50대 이상 (50세~)</option>
                </select>
                <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 group-hover:text-indigo-500 transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            {/* 업종 선택 */}
            <div className="space-y-3">
              <label className="block text-sm font-bold text-slate-700 ml-1">
                업종 <span className="text-rose-500">*</span>
              </label>
              <div className="space-y-3">
                <div className="relative group">
                    <select
                    value={isCustomIndustry ? 'custom' : formData.industry}
                    onChange={handleIndustryChange}
                    className="w-full px-6 py-5 rounded-[20px] border border-slate-100 bg-slate-50/50 hover:bg-slate-50 focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-100 transition-all duration-300 outline-none font-semibold text-slate-800 appearance-none cursor-pointer text-base shadow-sm"
                    >
                    <option value="" disabled>업종을 선택해주세요</option>
                    <option value="IT/소프트웨어/게임">IT/소프트웨어/게임</option>
                    <option value="제조/생산/건설">제조/생산/건설</option>
                    <option value="금융/보험/회계">금융/보험/회계</option>
                    <option value="유통/물류/서비스">유통/물류/서비스</option>
                    <option value="마케팅/광고/미디어">마케팅/광고/미디어</option>
                    <option value="컨설팅/교육/연구">컨설팅/교육/연구</option>
                    <option value="의료/제약/바이오">의료/제약/바이오</option>
                    <option value="공공기관/비영리">공공기관/비영리</option>
                    <option value="custom">기타 (직접입력)</option>
                    </select>
                    <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 group-hover:text-indigo-500 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                    </svg>
                    </div>
                </div>
                {isCustomIndustry && (
                    <input 
                        type="text"
                        value={formData.industry}
                        onChange={(e) => handleChange('industry', e.target.value)}
                        placeholder="업종을 직접 입력해주세요"
                        className="w-full px-6 py-5 rounded-[20px] border border-slate-100 bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all outline-none font-medium text-slate-800 placeholder:text-slate-400 shadow-sm animate-in fade-in slide-in-from-top-2"
                        autoFocus
                    />
                )}
              </div>
            </div>

            {/* 조직 규모 선택 */}
            <div className="space-y-3">
              <label className="block text-sm font-bold text-slate-700 ml-1">
                조직 규모 <span className="text-rose-500">*</span>
              </label>
              <div className="relative group">
                <select
                  value={formData.teamSize}
                  onChange={(e) => handleChange('teamSize', e.target.value)}
                  className="w-full px-6 py-5 rounded-[20px] border border-slate-100 bg-slate-50/50 hover:bg-slate-50 focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-100 transition-all duration-300 outline-none font-semibold text-slate-800 appearance-none cursor-pointer text-base shadow-sm"
                >
                  <option value="" disabled>조직 규모를 선택해주세요</option>
                  <option value="5명 이하">5명 이하</option>
                  <option value="6-10명">6-10명</option>
                  <option value="11-20명">11-20명</option>
                  <option value="21명 이상">21명 이상</option>
                </select>
                <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 group-hover:text-indigo-500 transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-8 flex flex-col gap-4">
            {!isFormValid && (
              <div className="text-center text-xs font-bold text-rose-500 animate-pulse bg-rose-50 py-3 rounded-2xl border border-rose-100">
                ⚠️ 모든 항목을 선택/입력해야 시작할 수 있습니다.
              </div>
            )}
            <button
              onClick={handleSubmit}
              disabled={!isFormValid}
              className={`w-full py-6 rounded-[24px] text-xl font-black tracking-tight transition-all duration-300 flex items-center justify-center gap-3 shadow-xl
                ${isFormValid 
                  ? 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:scale-[1.02] active:scale-[0.98]' 
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none border border-slate-200'
                }`}
            >
              <span>진단 시작하기</span>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </button>
            <p className="text-center text-xs text-slate-400 font-medium">
              입력하신 정보는 갈등 관리 유형 분석 외 용도로 사용되지 않습니다.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserOnboarding;
