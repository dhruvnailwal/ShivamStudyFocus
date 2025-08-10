import React, { useState } from 'react';
import TopicCard from '../TopicCard';
import './TopicList.css';


const TopicList = ({ 
  syllabus, 
  progressData, 
  onTopicUpdate, 
  onGenerateStudyPlan, 
  onGenerateInterviewQuestions,
  searchQuery = '',
  filter = 'all'
}) => {
  const [expandedGroups, setExpandedGroups] = useState([]);

  const toggleGroup = (groupId) => {
    setExpandedGroups(prev =>
      prev.includes(groupId)
        ? prev.filter(id => id !== groupId)
        : [...prev, groupId]
    );
  };

  const handleStatusChange = (topicId, newStatus) => {
    const currentTopic = progressData?.topics?.[topicId] || {};
    onTopicUpdate({
      topics: {
        ...progressData?.topics,
        [topicId]: {
          ...currentTopic,
          status: newStatus,
          lastRevised: newStatus === 'Completed' ? new Date().toISOString() : currentTopic.lastRevised
        }
      }
    });
  };

  const handleNotesChange = (topicId, newNotes) => {
    const currentTopic = progressData?.topics?.[topicId] || {};
    onTopicUpdate({
      topics: {
        ...progressData?.topics,
        [topicId]: {
          ...currentTopic,
          notes: newNotes
        }
      }
    });
  };

  const filterTopics = (topics) => {
    return topics.filter(topic => {
      const status = progressData?.topics?.[topic.id]?.status || 'Not Started';
      const matchesFilter = filter === 'all' || status.toLowerCase().replace(' ', '-') === filter;
      const matchesSearch = topic.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesFilter && matchesSearch;
    });
  };

  const getGroupStats = (group) => {
    const filteredTopics = filterTopics(group.topics);
    const completedCount = filteredTopics.filter(topic => 
      progressData?.topics?.[topic.id]?.status === 'Completed'
    ).length;
    return {
      completed: completedCount,
      total: filteredTopics.length,
      percentage: filteredTopics.length > 0 ? Math.round((completedCount / filteredTopics.length) * 100) : 0
    };
  };

  return (
    <div className="topic-list">
      {syllabus.map((group) => {
        const filteredTopics = filterTopics(group.topics);
        const stats = getGroupStats(group);
        const isExpanded = expandedGroups.includes(group.id);

        if (filteredTopics.length === 0) return null;

        return (
          <div key={group.id} className="topic-group">
            {/* Group Header */}
            <div className="group-header" onClick={() => toggleGroup(group.id)}>
              <div className="group-info">
                <h3 className="group-title">{group.group}</h3>
                <div className="group-stats">
                  <span className="stats-text">
                    {stats.completed} / {stats.total} topics completed
                  </span>
                  <span className="stats-percentage">({stats.percentage}%)</span>
                </div>
              </div>
              
              <div className="group-actions">
                <div className="progress-bar">
                  <div 
                    className="progress-fill" 
                    style={{ width: `${stats.percentage}%` }}
                  ></div>
                </div>
                <button className="expand-group-btn">
                  {isExpanded ? '▼' : '▶'}
                </button>
              </div>
            </div>

            {/* Group Topics */}
            {isExpanded && (
              <div className="group-topics">
                {filteredTopics.map((topic) => (
                  <TopicCard
                    key={topic.id}
                    topic={topic}
                    status={progressData?.topics?.[topic.id]?.status || 'Not Started'}
                    notes={progressData?.topics?.[topic.id]?.notes || ''}
                    onStatusChange={handleStatusChange}
                    onNotesChange={handleNotesChange}
                    onGenerateStudyPlan={onGenerateStudyPlan}
                    onGenerateInterviewQuestions={onGenerateInterviewQuestions}
                  />
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default TopicList;

