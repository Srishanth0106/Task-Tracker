import React from 'react';
import { ListTodo, CheckCircle2, Clock, PieChart } from 'lucide-react';

export const AnalyticsCards = ({ analytics }) => {
  const { total = 0, completed = 0, pending = 0, completionPercentage = 0 } = analytics || {};

  return (
    <div className="analytics-grid">
      <div className="stat-card">
        <div className="stat-info">
          <p>Total Tasks</p>
          <h3>{total}</h3>
        </div>
        <div className="stat-icon total">
          <ListTodo size={24} />
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-info">
          <p>Completed Tasks</p>
          <h3>{completed}</h3>
        </div>
        <div className="stat-icon completed">
          <CheckCircle2 size={24} />
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-info">
          <p>Pending Tasks</p>
          <h3>{pending}</h3>
        </div>
        <div className="stat-icon pending">
          <Clock size={24} />
        </div>
      </div>

      <div className="stat-card" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="stat-info">
            <p>Completion Rate</p>
            <h3>{completionPercentage}%</h3>
          </div>
          <div className="stat-icon rate">
            <PieChart size={24} />
          </div>
        </div>
        <div className="progress-bar-container">
          <div
            className="progress-bar-fill"
            style={{ width: `${completionPercentage}%` }}
          />
        </div>
      </div>
    </div>
  );
};
