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
              <div className={`scene-container ${isTyping ? 'talking-scene' : 'breathing-scene'}`}
                   style={{
                     backgroundImage: `url(${getPollinationsImage(activePatient)})`,
                     backgroundSize: 'contain',
                     backgroundRepeat: 'no-repeat',
                     backgroundPosition: 'center center',
                     width: '100%', 
                     height: '100%',
                     position: 'absolute',
                     top: 0, left: 0, right: 0, bottom: 0,
                     zIndex: 0,
                     transition: 'opacity 0.3s ease-in-out'
                   }}>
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

// Helper to load the locally pre-rendered scene based on the hardcoded patient index
function getPollinationsImage(patient) {
  // Extract the trailing index from "pt-patient-TIMESTAMP-INDEX"
  const parts = patient.id.split('-');
  const indexStr = parts[parts.length - 1];
  const index = parseInt(indexStr) || 0;
  
  // Safe bounds check
  const safeIndex = index % 4; 
  
  // Use the guaranteed local pre-baked files
  return `/scenarios/${safeIndex}.jpg`;
}

export default App;
