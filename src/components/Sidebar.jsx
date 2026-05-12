import React from 'react';
import './Sidebar.css';

const Sidebar = ({ scenarios, activeScenarioId, onSelectScenario }) => {
  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>환자 시나리오</h2>
      </div>
      <div className="sidebar-list">
        {scenarios.map((scenario) => (
          <div
            key={scenario.id}
            className={`sidebar-item ${activeScenarioId === scenario.id ? 'active' : ''}`}
            onClick={() => onSelectScenario(scenario.id)}
          >
            <div className="sidebar-item-name">{scenario.name}</div>
            <div className="sidebar-item-desc">{scenario.shortDesc}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Sidebar;
