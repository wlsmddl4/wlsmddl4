import React from 'react';
import './PatientProfile.css';

const PatientProfile = ({ patient, onEndConsultation }) => {
  if (!patient) return null;

  return (
    <div className="patient-profile">
      <div className="profile-left" style={{ display: 'flex', gap: 'var(--spacing-xl)', flex: 1 }}>
        <div className="profile-header">
          <div className="profile-avatar">
            {patient.name.charAt(0)}
          </div>
          <div className="profile-info">
            <h2>{patient.name}</h2>
            <p>{patient.age}세 | {patient.gender}</p>
          </div>
        </div>
        <div className="profile-details">
          <div className="detail-item">
            <span className="detail-label">주호소 (CC)</span>
            <span className="detail-value">{patient.chiefComplaint}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">생체징후 (V/S)</span>
            <span className="detail-value">{patient.vitals}</span>
          </div>
        </div>
      </div>
      {onEndConsultation && (
        <div className="profile-actions" style={{ marginLeft: 'var(--spacing-lg)' }}>
          <button 
            onClick={onEndConsultation}
            style={{
              padding: '10px 16px',
              backgroundColor: 'var(--color-error)',
              color: 'white',
              border: 'none',
              borderRadius: 'var(--border-radius-md)',
              fontWeight: '600',
              cursor: 'pointer',
              whiteSpace: 'nowrap'
            }}
          >
            진료 종료
          </button>
        </div>
      )}
    </div>
  );
};

export default PatientProfile;
