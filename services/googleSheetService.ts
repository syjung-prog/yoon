
import { TKIResults, UserData, TKIStyle } from '../types';

const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbziorgTaV0A8xP2tdJvDUAajCc9wKiqhJkONIJnC4tewHbTZjycVVw0UsBlOG2s2yDo/exec';

// 이름 익명화 (예: 김철수 -> 김**)
const anonymizeName = (name: string): string => {
  if (!name) return '익명';
  if (name.length === 1) return name + '*';
  if (name.length === 2) return name[0] + '*';
  return name[0] + '*'.repeat(name.length - 1);
};

export const saveToGoogleSheet = async (userData: UserData, results: TKIResults) => {
  try {
    // 30문항 응답 배열 (TKIStyle enum values are strings)
    const answersArray = results.answers || [];

    const payload = {
      // 1. 사용자 정보 및 메타데이터 (Research Optimized Structure)
      timestamp: new Date().toISOString(),
      user_id: anonymizeName(userData.name),
      age_group: userData.age,
      tenure: userData.experience,
      industry: userData.industry,
      team_size: userData.teamSize,
      
      // 2. 진단 결과 요약
      primary_style: results.primaryStyle,
      chat_summary: results.note || '', // 현재는 note 필드를 매핑 (추후 AI 상담 요약이 있다면 여기에 추가)

      // 3. 30문항 개별 응답 (배열로 전송하면 Apps Script에서 풀어서 저장)
      answers: answersArray
    };

    // Google Apps Script Web App은 POST 요청 시 CORS 문제 방지를 위해 'no-cors' 모드를 주로 사용하거나,
    // application/x-www-form-urlencoded 방식을 사용합니다. 
    // 여기서는 JSON.stringify 후 no-cors 모드로 전송합니다.
    await fetch(GOOGLE_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors', // Opaque response (성공 여부 확인 불가하지만 전송됨)
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    console.log('Data sent to Google Sheet');
    return true;
  } catch (error) {
    console.error('Error saving to Google Sheet:', error);
    return false;
  }
};
