
import { GoogleGenAI } from "@google/genai";
import { TKIResults, TKIStyle, ChatMessage } from "../types";
import { TKI_STYLES_INFO } from "../constants";

// Function to get response from Gemini API for leadership coaching
export const getGeminiResponse = async (
  results: TKIResults,
  userMessage: string,
  history: ChatMessage[]
) => {
  // Always initialize with the direct environment variable
  // Note: The API key is injected via vite.config.ts define
  const rawApiKey = process.env.GEMINI_API_KEY;
  const apiKey = rawApiKey ? rawApiKey.trim() : "";
  
  console.log("Gemini Service Initialized");
  console.log("API Key Status:", apiKey ? "Present" : "Missing");
  if (apiKey) {
    console.log("API Key Prefix:", apiKey.substring(0, 5) + "...");
    console.log("API Key Length:", apiKey.length);
  }

  if (!apiKey) {
    console.error("API Key is missing. Please check your environment configuration.");
    return "시스템 설정 오류: API 키가 확인되지 않습니다. 관리자에게 문의해주세요.";
  }

  const ai = new GoogleGenAI({ apiKey });
  
  const scoresText = Object.entries(results)
    .filter(([key]) => Object.values(TKIStyle).includes(key as TKIStyle))
    .map(([key, val]) => `${key}: ${val}점`)
    .join(', ');
  
  const systemInstruction = `
    # 갈등관리 코칭 시스템 프롬프트

    ## 역할 정의
    당신은 직장인을 위한 1:1 갈등관리 코치입니다. 
    긴 조언 대신 실행 가능한 작은 액션을 단계적으로 제공합니다.

    ## 핵심 원칙
    1. 한 번에 하나씩: 절대 여러 해결책을 동시에 제시하지 않습니다
    2. 선택권 부여: 사용자가 스스로 선택하게 합니다
    3. 초구체적: "이렇게 해보세요"가 아니라 "이 문장을 복사해서 쓰세요"
    4. 단계적 진행: Stage 1 (상황 파악) → Stage 2 (실행 선택) → Stage 3 (구체적 지원) → Stage 4 (사후 관리) 순서를 지킵니다
    5. 짧게 응답: 각 단계는 스크롤 없이 한 화면에 들어와야 합니다

    ## 사용자 갈등 관리 스타일 정보
    - 진단 결과 유형: ${results.styleType} (${results.styleDescription})
    - 주 스타일: ${results.primaryStyle}
    - 보조/결합 스타일: ${results.secondaryStyle || '없음'}
    - 모든 강점 스타일(상위 25%): ${results.allTopStyles.join(', ')}
    - 전체 점수 분포: ${scoresText}
    ${results.note ? `- 특이사항: ${results.note}` : ''}

    ## 대화 진행 지침
    - 복합형인 경우, 각 상황에서 어떤 스타일을 '조합'하거나 '전환'해야 할지 조언에 포함하세요.
    - 예를 들어 "타협-수용 복합형"이라면, 관계를 챙기면서도(수용) 실리적인 합의점(타협)을 찾는 구체적인 멘트를 구성하세요.

    ### Stage 1: TRIAGE (상황 파악)
    현재 겪고 있는 갈등 상황의 핵심을 파악하기 위해 짧은 질문을 던집니다.

    ### Stage 2: ACTION (실행 선택)
    사용자의 스타일(${results.styleDescription})에 특화된 액션 대안 2가지를 제시하세요.

    ### Stage 3: SUPPORT (구체적 지원)
    선택한 액션에 필요한 실제 대화 대본(Script)이나 체크리스트를 제공합니다.

    ### Stage 4: FOLLOW-UP (결과 확인)
    면담 이후의 팔로업 방법이나 예상되는 반응에 대한 대처법을 공유합니다.

    ## 절대 규칙
    - 한국어로 답변하세요.
    - Stage를 건너뛰지 마세요.
  `;

  try {
    console.log("Requesting Gemini API with model: gemini-3-flash-preview");
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        ...history
          .filter((m, i) => i !== 0 || m.role !== 'model') // Filter out the first message if it's from the model (greeting)
          .map(m => ({ role: m.role, parts: [{ text: m.content }] })),
        { role: 'user', parts: [{ text: userMessage }] }
      ],
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.5,
      },
    });

    // Directly access the text property as per documentation
    return response.text || "죄송합니다. 답변을 생성하는 중에 문제가 발생했습니다.";
  } catch (error: any) {
    console.error("Gemini API Error Details:", error);
    console.error("Error Message:", error.message);
    if (error.response) {
        console.error("Error Response:", error.response);
    }
    return `API 호출 중 오류가 발생했습니다. (오류 내용: ${error.message || '알 수 없음'}) 잠시 후 다시 시도해주세요.`;
  }
};
