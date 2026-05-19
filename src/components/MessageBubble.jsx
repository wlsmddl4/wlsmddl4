import React, { useState, useEffect } from 'react';
import './MessageBubble.css';

const MessageBubble = ({ text, sender }) => {
  const isTherapist = sender === 'therapist' || sender === 'doctor';
  
  // 지문 파싱 로직
  let stageDirection = null;
  let mainText = text;
  
  if (!isTherapist) {
    const match = text.match(/^\((.*?)\)\s*(.*)$/);
    if (match) {
      stageDirection = `(${match[1]})`;
      mainText = match[2];
    }
  }

  const [displayedText, setDisplayedText] = useState(isTherapist ? mainText : '');
  const [currentIndex, setCurrentIndex] = useState(isTherapist ? mainText.length : 0);

  useEffect(() => {
    // 치료사 메시지거나 이미 타이핑이 끝난 경우 중단
    if (isTherapist || currentIndex >= mainText.length) return;

    // 한 글자씩 추가하는 타이머
    const timeout = setTimeout(() => {
      setDisplayedText(prev => prev + mainText[currentIndex]);
      setCurrentIndex(prev => prev + 1);
    }, 10); // 타이핑 속도 조절 (기존 40ms에서 10ms로 단축)

    return () => clearTimeout(timeout);
  }, [currentIndex, isTherapist, mainText]);

  // text props가 완전히 바뀌면(에러 메시지 등) 초기화
  useEffect(() => {
    if (!isTherapist && mainText !== displayedText && currentIndex >= mainText.length) {
      setDisplayedText('');
      setCurrentIndex(0);
    }
  }, [mainText]);

  return (
    <div className={`message-wrapper ${isTherapist ? 'therapist' : 'patient'}`}>
      <div className="message-content">
        {stageDirection && <div className="stage-direction">{stageDirection}</div>}
        <div className={`message-bubble ${isTherapist ? 'therapist-bubble' : 'patient-bubble'}`}>
          {displayedText}
          {!isTherapist && currentIndex < mainText.length && <span className="typing-cursor">|</span>}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
