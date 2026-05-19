import { useState, useMemo, useRef } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';

// 환경 변수에서 구글 제미나이 API 키를 가져옵니다. (Vite 서버 재시작 전에도 작동하도록 하드코딩 백업 추가)
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || "AIzaSyBC7wR9GL9ow7z0incAmOMto8-wNLRptgk";
const genAI = API_KEY ? new GoogleGenerativeAI(API_KEY) : null;

const LAST_NAMES = ['김', '이', '박', '최', '정', '강', '조', '윤', '장', '임', '한', '오', '서', '신'];
const FIRST_NAMES = ['철수', '영희', '민수', '지영', '상훈', '수진', '현우', '은지', '진호', '미란', '지원', '동건', '유진', '재석'];
const GENDERS = ['남성', '여성'];

const PHASES = ['S', 'O', 'A', 'P'];

const SCENARIO_TEMPLATES = [
  {
    chiefComplaint: '어깨가 굳고 쑤심 (오십견/동결견 의심)',
    initialMessage: '선생님, 오른쪽 어깨가 계속 욱신거리고 팔이 마음대로 안 올라가서 너무 답답해요.',
    keySymptoms: ['능동/수동적 어깨 관절 가동범위(ROM) 심한 제한', '팔을 밖으로 돌리거나 들어 올릴 때 극심한 통증', '수면을 방해하는 야간통 동반', '당뇨병 병력'],
    diagnosisGuide: '의심 질환: 유착성 관절낭염(오십견)'
  },
  {
    chiefComplaint: '허리 통증 및 다리 당김 (요추 추간판 탈출증 의심)',
    initialMessage: '허리가 무겁게 아프면서, 오른쪽 엉덩이부터 허벅지 뒤쪽, 종아리까지 찌릿찌릿 전기가 오는 것처럼 당깁니다.',
    keySymptoms: ['허리 굴곡 시 악화 (Flexion 유발 통증)', '엉덩이-대퇴-종아리로 뻗치는 방사통', '장시간 좌식 업무 환경'],
    diagnosisGuide: '의심 질환: 요추 추간판 탈출증 (허리 디스크)'
  },
  {
    chiefComplaint: '팔꿈치 바깥쪽 통증 (외측 상과염 의심)',
    initialMessage: '팔꿈치 바깥쪽 부근이 시큰거리고 욱신아파서 무거운 물건을 들 엄두를 못 내겠어요.',
    keySymptoms: ['팔꿈치 외상과 부근의 뚜렷한 압통점', '손의 악력 저하 및 쥐는 순간 상지 통증', '테니스 등 과사용 병력'],
    diagnosisGuide: '의심 질환: 외측 상과염 (테니스 엘보)'
  },
  {
    chiefComplaint: '발바닥 뒤꿈치 통증 (족저근막염 의심)',
    initialMessage: '아침에 자고 일어나서 첫 발을 바닥에 내디딜 때, 발뒤꿈치가 찢어질 듯이 아파서 걸을 수가 없어요.',
    keySymptoms: ['기상 후 첫 발 디딜 때 발생하는 심한 통증', '발뛰꿈치 내측 결절 부위 압통', '장시간 기립 후 심해지는 양상', '체중 증가'],
    diagnosisGuide: '의심 질환: 족저근막염'
  }
];

const getRandomItem = (array) => array[Math.floor(Math.random() * array.length)];
const getRandomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const MALE_FIRST_NAMES = ['철수', '민수', '상훈', '현우', '진호', '동건', '재석', '지훈', '성민', '우진', '준호', '태영'];
const FEMALE_FIRST_NAMES = ['영희', '지영', '수진', '은지', '미란', '지원', '유진', '지현', '수아', '민지', '윤진', '서연'];

const generateRandomScenarios = () => {
  const scenarios = [];
  
  // Base demographics (gender pattern for the 4 patients)
  const baseProfiles = [
    { gender: '남성', baseAge: 55 },
    { gender: '남성', baseAge: 35 },
    { gender: '여성', baseAge: 40 },
    { gender: '여성', baseAge: 62 }
  ];

  // Shuffle templates so the disease is randomized for each character
  const shuffledTemplates = [...SCENARIO_TEMPLATES].sort(() => Math.random() - 0.5);

  // 남성/여성 사진 인덱스 풀을 각각 섞어서 중복 없이 배정
  const malePhotoPool = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5);
  const femalePhotoPool = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5);
  let maleIdx = 0;
  let femaleIdx = 0;

  for (let i = 0; i < 4; i++) {
    const template = shuffledTemplates[i];
    const baseProfile = baseProfiles[i];
    
    const lastName = getRandomItem(LAST_NAMES);
    const firstName = getRandomItem(baseProfile.gender === '남성' ? MALE_FIRST_NAMES : FEMALE_FIRST_NAMES);
    const age = baseProfile.baseAge + getRandomInt(-4, 4);
    
    // 각 환자에게 고유한 사진 번호를 배정 (절대 중복 없음)
    let photoIndex;
    if (baseProfile.gender === '남성') {
      photoIndex = malePhotoPool[maleIdx++];
    } else {
      photoIndex = femalePhotoPool[femaleIdx++];
    }
    
    scenarios.push({
      id: `pt-patient-${Date.now()}-${i}`,
      name: `${lastName}${firstName}`,
      shortDesc: `${age}세 ${baseProfile.gender}, ${template.chiefComplaint.split(' (')[0]}`,
      age: age,
      gender: baseProfile.gender,
      chiefComplaint: template.chiefComplaint,
      initialMessage: template.initialMessage,
      keySymptoms: template.keySymptoms,
      diagnosisGuide: template.diagnosisGuide,
      photoIndex: photoIndex
    });
  }
  return scenarios;
};

export const useConversation = () => {
  const scenarios = useMemo(() => generateRandomScenarios(), []);
  
  const [activeScenarioId, setActiveScenarioId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [soapPhase, setSoapPhase] = useState('S');
  const chatSessionRef = useRef(null);

  const activePatient = scenarios.find(s => s.id === activeScenarioId);

  const selectScenario = (id) => {
    setActiveScenarioId(id);
    setSoapPhase('S');
    const patient = scenarios.find(s => s.id === id);
    
    if (patient) {
      setMessages([{
        id: Date.now().toString(),
        text: patient.initialMessage,
        sender: 'patient'
      }]);

      if (genAI) {
        const systemInstruction = `당신은 물리치료실에 방문한 가상의 환자입니다. 
당신의 이름은 ${patient.name}(${patient.age}세, ${patient.gender})이며, 주된 방문 목적은 '${patient.chiefComplaint}'입니다.

환자의 성향 및 초기 상태: "${patient.initialMessage}"
환자가 겪고 있는 구체적 증상들: ${patient.keySymptoms.join(', ')}

[절대 지켜야 할 역할 대화 수칙 5가지]
1. 반드시 사용자인 치료사의 질문에 예/아니오 등으로 먼저 확실하게 대답하고 말을 이어가세요.
2. 이전 대화 기록을 완벽히 문맥으로 기억하고, 상황에 맞게 매끄럽게 연결해서 말하세요.
3. 혼자 의학적인 설명이나 짐작을 길게 늘어놓지 마세요. 병명이나 수치보다는 답답하고 아픈 "환자의 주관적인 느낌" 위주로 2문장 이내로 짧게 작성하세요.
4. 대답의 가장 첫 부분에는 반드시 현재 환자의 표정이나 행동 지문을 괄호() 안에 넣어서 표현하세요. 예: "(얼굴을 찡그리며) 아야.. 거기를 누르니 너무 아파요."
5. **아주 중요:** 대답이 끝날 때는 반드시 치료사에게 궁금했던 점이나 걱정되는 점을 1개 포함하여 **물음표(?)로 역질문**하며 끝맺으세요! (예: "제가 이상한 걸까요?", "꼭 수술해야 하나요?", "어떻게 하는 게 좋을까요?")`;

        const model = genAI.getGenerativeModel({ 
          model: "gemini-flash-latest",
          systemInstruction: systemInstruction 
        });
        
        chatSessionRef.current = model.startChat({
          history: [
            { role: "user", parts: [{ text: "안녕하세요 환자분, 물리치료실입니다. 오늘 어떻게 불편해서 오셨나요?" }] },
            { role: "model", parts: [{ text: patient.initialMessage }] }
          ]
        });
      }
    } else {
      setMessages([]);
      chatSessionRef.current = null;
    }
  };

  const setPhase = (phase) => {
    if (PHASES.includes(phase)) {
      setSoapPhase(phase);
    }
  };

  const sendMessage = async (text) => {
    const newMsg = { id: Date.now().toString(), text, sender: 'therapist' };
    setMessages(prev => [...prev, newMsg]);
    setIsTyping(true);

    // SOAP 페이즈 자동 진전 키워드 유추 로직
    let currentPhase = soapPhase;
    const O_KEYWORDS = ['움직여', '올려', '들어', '각도', '검사', '평가', '테스트', '힘', '저항', '젖혀', '눌러', '보시겠어요'];
    const A_KEYWORDS = ['진단', '결과', '의심', '문제', '원인', '때문', '질환', '병명'];
    const P_KEYWORDS = ['치료', '계획', '앞으로', '운동', '주사', '관리', '스트레칭', '물리치료', '전기'];

    if (currentPhase === 'S' && O_KEYWORDS.some(k => text.includes(k))) {
      currentPhase = 'O';
      setSoapPhase('O');
    } else if ((currentPhase === 'S' || currentPhase === 'O') && A_KEYWORDS.some(k => text.includes(k))) {
      currentPhase = 'A';
      setSoapPhase('A');
    } else if ((currentPhase === 'O' || currentPhase === 'A') && P_KEYWORDS.some(k => text.includes(k))) {
      currentPhase = 'P';
      setSoapPhase('P');
    }

    if (!activePatient) {
      setIsTyping(false);
      return;
    }

    // 진료 종료 키워드 감지 시 고정 답변으로 대화 종료 (API 호출 방지)
    if (text.replace(/\s+/g, '').includes("진료끝났습니다")) {
      setTimeout(() => {
        setMessages(prev => [...prev, {
          id: Date.now().toString(),
          text: "(안도하며 밝은 표정을 지으며) 네 감사합니다.",
          sender: 'patient'
        }]);
        setIsTyping(false);
      }, 1000);
      return;
    }

    // 서버가 안 켜졌거나 API 통신 에러 방지
    if (!genAI || !chatSessionRef.current) {
      setTimeout(() => {
        setMessages(prev => [...prev, {
          id: Date.now().toString(),
          text: "[시스템 알림] 현재 API 키가 설정되지 않거나 초기화되지 않았습니다. .env 파일을 저장한 후 서버가 새로고침되기를 기다려주세요.",
          sender: 'patient'
        }]);
        setIsTyping(false);
      }, 1000);
      return;
    }

    try {
      const result = await chatSessionRef.current.sendMessage(text);
      const responseText = result.response.text();
      
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        text: responseText,
        sender: 'patient'
      }]);
    } catch (error) {
      console.error("Gemini API 통신 에러:", error);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        text: "[시스템 에러] 구글 AI와 통신하는 데 실패했습니다. 올바른 API 키가 맞는지 확인해 주시고 크롬 개발자 도구를 확인해 주세요.",
        sender: 'patient'
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  return {
    scenarios,
    activeScenarioId,
    activePatient,
    messages,
    isTyping,
    soapPhase,
    setSoapPhase: setPhase,
    selectScenario,
    sendMessage
  };
};

export const evaluateConsultation = async (patient, messages) => {
  if (!genAI) return "API 키가 설정되지 않아 피드백을 생성할 수 없습니다.";
  
  const therapistMessages = messages.filter(m => m.sender === 'therapist').map(m => m.text).join('\n');
  
  const prompt = `
당신은 물리치료 실습 평가 교수입니다.
환자 정보: ${patient.name}, ${patient.age}세, ${patient.chiefComplaint}
환자의 핵심 증상: ${patient.keySymptoms.join(', ')}

[치료사(학생)가 환자에게 한 질문 및 대화 내용]
${therapistMessages}

위 대화 내용을 분석하여, 치료사가 문진(SOAP) 과정에서 이 환자의 핵심 증상을 파악하기 위해 반드시 물어봤어야 하지만 **놓친 핵심 질문 3가지**를 포함한 상세 피드백을 작성해주세요.
피드백은 마크다운을 사용하지 않은 줄글 형태로 작성하되, 놓친 핵심 질문 3가지는 1. 2. 3. 번호를 매겨서 명확히 제시해주세요. 따뜻하고 전문적인 조언의 말투를 사용하세요.
`;

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    console.error("Evaluation error:", error);
    return "피드백을 생성하는 중 오류가 발생했습니다. (API 통신 에러)";
  }
};
