import React, { useState } from 'react';
import './TopicCard.css';

const TopicCard = ({ 
  topic, 
  status, 
  notes, 
  onStatusChange, 
  onNotesChange, 
  onGenerateStudyPlan,
  onGenerateInterviewQuestions 
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed': return 'status-completed';
      case 'In Progress': return 'status-in-progress';
      case 'Not Started': return 'status-not-started';
      default: return 'status-not-started';
    }
  };

  const statusOptions = [
    { value: 'Not Started', label: 'Not Started' },
    { value: 'In Progress', label: 'In Progress' },
    { value: 'Completed', label: 'Completed' }
  ];

  return (
    <div className={`topic-card ${getStatusColor(status)}`}>
      {/* Main Topic Row */}
      <div className="topic-header">
        <div className="topic-info">
          <span className={`status-indicator ${getStatusColor(status)}`}></span>
          <span className="topic-name">{topic.name}</span>
        </div>
        
        <div className="topic-actions">
          {/* AI Action Buttons */}
          <button 
            className="ai-btn study-plan-btn"
            onClick={() => onGenerateStudyPlan(topic.name)}
            title="Generate Study Plan"
          >
            📚 Study Plan
          </button>
          
          <button 
            className="ai-btn interview-btn"
            onClick={() => onGenerateInterviewQuestions(topic.name)}
            title="Generate Interview Questions"
          >
            💼 Interview Prep
          </button>
          
          {/* Status Dropdown */}
          <select
            className={`status-dropdown ${getStatusColor(status)}`}
            value={status}
            onChange={(e) => onStatusChange(topic.id, e.target.value)}
          >
            {statusOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          
          {/* Expand/Collapse Button */}
          <button
            className="expand-btn"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? '▼' : '▶'}
          </button>
        </div>
      </div>

      {/* Expanded Notes Section */}
      {isExpanded && (
        <div className="topic-details">
          <div className="notes-section">
            <label htmlFor={`notes-${topic.id}`} className="notes-label">
              📝 Notes:
            </label>
            <textarea
              id={`notes-${topic.id}`}
              className="notes-textarea"
              placeholder="Add your notes, key concepts, resources, etc..."
              value={notes || ''}
              onChange={(e) => onNotesChange(topic.id, e.target.value)}
              rows={4}
            />
          </div>
          
          {/* Topic Metadata */}
          <div className="topic-metadata">
            <span className="topic-id">ID: {topic.id}</span>
            {status === 'Completed' && (
              <span className="completion-badge">✅ Completed</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TopicCard;
