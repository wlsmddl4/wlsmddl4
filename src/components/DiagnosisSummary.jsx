import React, { useState, useEffect } from 'react';
import './DiagnosisSummary.css';
import { evaluateConsultation } from '../hooks/useConversation';

const DiagnosisSummary = ({ patient, messages, onReset }) => {
  const [feedback, setFeedback] = useState("AI 피드백을 생성 중입니다...");

  useEffect(() => {
    if (patient && messages) {
      evaluateConsultation(patient, messages).then(res => setFeedback(res));
    }
  }, [patient, messages]);

  if (!patient) return null;

  return (
    <div className="diagnosis-summary">
      <div className="summary-header">
        <h2>물리치료 문진 및 평가 결과</h2>
        <p>환자: {patient.name} ({patient.age}세, {patient.gender})</p>
      </div>

      <div className="summary-section">
        <h3>핵심 증상 리스트 (Key Symptoms)</h3>
        <ul className="symptoms-list">
          {patient.keySymptoms && patient.keySymptoms.map((symptom, idx) => (
            <li key={idx}>{symptom}</li>
          ))}
        </ul>
      </div>

      <div className="summary-section">
        <h3>권장 진단 및 치료 가이드</h3>
        <div className="guide-content">
          {patient.diagnosisGuide && patient.diagnosisGuide.split('\n').map((line, idx) => (
            <p key={idx}>{line}</p>
          ))}
        </div>
      </div>

      <div className="summary-section">
        <h3>문진 상세 피드백 (놓친 핵심 질문)</h3>
        <div className="guide-content feedback-content">
          {feedback.split('\n').map((line, idx) => (
            <p key={idx}>{line}</p>
          ))}
        </div>
      </div>

      <div className="summary-actions">
        <button className="reset-btn" onClick={onReset}>
          현재 환자 다시 진료하기
        </button>
      </div>
    </div>
  );
};

export default DiagnosisSummary;
