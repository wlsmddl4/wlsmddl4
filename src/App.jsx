import React, { useState, useEffect } from 'react';
import './App.css';
import Sidebar from './components/Sidebar';
import PatientProfile from './components/PatientProfile';
import ChatInterface from './components/ChatInterface';
import DiagnosisSummary from './components/DiagnosisSummary';
import { useConversation } from './hooks/useConversation';

function App() {
  const {
    scenarios,
    activeScenarioId,
    activePatient,
    messages,
    isTyping,
    soapPhase,
    selectScenario,
    sendMessage
  } = useConversation();

  const [showSummary, setShowSummary] = useState(false);

  // Auto-select first scenario on mount if not selected
  useEffect(() => {
    if (!activeScenarioId && scenarios.length > 0) {
      handleSelectScenario(scenarios[0].id);
    }
  }, [activeScenarioId, scenarios]);

  const handleSelectScenario = (id) => {
    setShowSummary(false);
    selectScenario(id);
  };

  const handleEndConsultation = () => {
    setShowSummary(true);
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>가상환자 물리치료 문진 시뮬레이터 <span style={{fontSize: '0.8rem', fontWeight: 'normal', opacity: 0.8}}>(PT Edition)</span></h1>
      </header>
      
      <main className="app-main flex-row">
        <Sidebar 
          scenarios={scenarios}
          activeScenarioId={activeScenarioId}
          onSelectScenario={handleSelectScenario}
        />
        
        {/* MAIN Layout Container */}
        <div className="flex-1" style={{ display: 'flex', flexDirection: 'row', backgroundColor: '#e2e8f0', overflow: 'hidden', width: '100%', height: '100%' }}>
          
          {/* Left Column: Scene */}
          <div className="scene-column" style={{ flex: 1, position: 'relative', borderRight: '2px solid var(--color-border)', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            {activePatient ? (
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 0 }}>
                {/* 로딩 텍스트 (이미지가 로드되기 전까지 보임) */}
                <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: '#94a3b8', zIndex: -1 }}>
                  AI 환자 사진을 생성 중입니다 (5~10초)...
                </div>
                
                {/* 얼굴 윗부분 (머리/눈/코) */}
                <div className={`scene-container ${!isTyping ? 'breathing-scene' : ''}`}
                     style={{
                       backgroundImage: `url(${getPollinationsImage(activePatient)})`,
                       backgroundSize: 'contain',
                       backgroundRepeat: 'no-repeat',
                       backgroundPosition: 'center center',
                       width: '100%', height: '100%', position: 'absolute', top: 0, left: 0,
                       clipPath: 'polygon(0 0, 100% 0, 100% 62%, 0 62%)'
                     }}>
                </div>
                
                {/* 얼굴 아랫부분 (입/턱 - 말할 때 움직임) */}
                <div className={`scene-container ${isTyping ? 'jaw-talking-scene' : 'breathing-scene'}`}
                     style={{
                       backgroundImage: `url(${getPollinationsImage(activePatient)})`,
                       backgroundSize: 'contain',
                       backgroundRepeat: 'no-repeat',
                       backgroundPosition: 'center center',
                       width: '100%', height: '100%', position: 'absolute', top: 0, left: 0,
                       clipPath: 'polygon(0 62%, 100% 62%, 100% 100%, 0 100%)'
                     }}>
                </div>
              </div>
            ) : (
              <div className="placeholder-overlay">
                <h2>환자를 선택하면 이곳에 씬이 나타납니다.</h2>
              </div>
            )}
          </div>

          {/* Right Column: Chat Interface */}
          <div className="chat-column" style={{ 
            width: '450px', 
            display: 'flex', 
            flexDirection: 'column', 
            backgroundColor: 'white', 
            zIndex: 10,
            boxShadow: '-5px 0 15px rgba(0,0,0,0.05)'
          }}>
            {activePatient ? (
              <>
                <PatientProfile patient={activePatient} onEndConsultation={!showSummary ? handleEndConsultation : null} />
                
                {showSummary ? (
                  <DiagnosisSummary 
                    patient={activePatient} 
                    messages={messages}
                    onReset={() => setShowSummary(false)} 
                  />
                ) : (
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                    <ChatInterface 
                      messages={messages} 
                      onSendMessage={sendMessage}
                      disabled={isTyping}
                      soapPhase={soapPhase}
                      activePatient={activePatient}
                    />
                  </div>
                )}
              </>
            ) : (
              <div className="flex-1 flex-col items-center justify-center placeholder-overlay" style={{ backgroundColor: 'white' }}>
                <div style={{padding: '40px', textAlign: 'center'}}>
                  <h2 style={{color: 'var(--color-text-main)'}}>대화창 영역</h2>
                  <p style={{color: 'var(--color-text-muted)'}}>좌측에서 시나리오를 선택하세요.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

// Helper to load realistic Korean patient photos instantly using pre-downloaded images
function getPollinationsImage(patient) {
  const genderPrefix = patient.gender === '남성' ? 'm' : 'f';
  // photoIndex가 있으면 사용, 없으면 이름 해시 기반 fallback
  const idx = patient.photoIndex !== undefined ? patient.photoIndex : 0;
  // png 파일이 있으면 png, 없으면 jpg (기존 m0~m3은 png, 새로 추가된 것은 jpg)
  if (idx <= 3 && genderPrefix === 'm') return `/scenarios/${genderPrefix}${idx}.png`;
  if (idx <= 1 && genderPrefix === 'f') return `/scenarios/${genderPrefix}${idx}.png`;
  return `/scenarios/${genderPrefix}${idx}.jpg`;
}

export default App;
