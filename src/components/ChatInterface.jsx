import React, { useState, useRef, useEffect } from 'react';
import MessageBubble from './MessageBubble';
import './ChatInterface.css';

const ChatInterface = ({ messages, onSendMessage, disabled, soapPhase, activePatient }) => {
  const [inputValue, setInputValue] = useState('');
  const endOfMessagesRef = useRef(null);

  const scrollToBottom = () => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputValue.trim() && !disabled) {
      onSendMessage(inputValue);
      setInputValue('');
    }
  };

  const placeholders = {
    'S': '환자의 증상이나 통증 양상에 대해 문진해 보세요...',
    'O': '운동 가동범위나 통증 위치 등 객관적 평가를 지시하세요...',
    'A': '환자에게 평가 결과 및 진단명을 설명해 주세요...',
    'P': '앞으로의 치료 계획 및 주의사항을 안내해 주세요...'
  };

  return (
    <div className="chat-interface">
      <div className="soap-progress-bar">
        <div className={`soap-step ${soapPhase === 'S' ? 'active' : (['O','A','P'].includes(soapPhase) ? 'done' : '')}`}>[S] 주관적 문진</div>
        <div className="soap-line"></div>
        <div className={`soap-step ${soapPhase === 'O' ? 'active' : (['A','P'].includes(soapPhase) ? 'done' : '')}`}>[O] 객관적 평가</div>
        <div className="soap-line"></div>
        <div className={`soap-step ${soapPhase === 'A' ? 'active' : (['P'].includes(soapPhase) ? 'done' : '')}`}>[A] 상태 진단</div>
        <div className="soap-line"></div>
        <div className={`soap-step ${soapPhase === 'P' ? 'active' : ''}`}>[P] 치료 계획</div>
      </div>
      <div className="chat-messages">
        {messages.length === 0 ? (
          <div className="chat-empty">
            <p>환자와의 대화를 시작해보세요.</p>
          </div>
        ) : (
          messages.map((msg) => (
            <MessageBubble key={msg.id} text={msg.text} sender={msg.sender} patient={activePatient} />
          ))
        )}
        <div ref={endOfMessagesRef} />
      </div>
      <div className="chat-input-area">
        <form onSubmit={handleSubmit} className="chat-form">
          <input
            type="text"
            className="chat-input"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={placeholders[soapPhase] || "환자에게 메시지를 입력해 보세요..."}
            disabled={disabled}
          />
          <button type="submit" className="chat-send-btn" disabled={disabled || !inputValue.trim()}>
            전송
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatInterface;
