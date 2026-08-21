import React, { useState, useEffect, useRef } from 'react';
import { Calendar, CheckCircle2, Edit3, Trash2, ChevronDown, Check } from 'lucide-react';

export const TaskItem = ({ task, onEdit, onDelete, onToggleComplete, onStatusChange }) => {
  const [currentStatus, setCurrentStatus] = useState(task.status);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    setCurrentStatus(task.status);
  }, [task.status]);

  // Close custom status popover when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isDone = currentStatus === 'Done';

  const formatDueDate = (dateString) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getPriorityClass = (priority) => {
    switch (priority) {
      case 'High':
        return 'high';
      case 'Medium':
        return 'medium';
      case 'Low':
        return 'low';
      default:
        return 'medium';
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'Todo':
        return 'todo';
      case 'In Progress':
        return 'in-progress';
      case 'Done':
        return 'done';
      default:
        return 'todo';
    }
  };

  const handleSelectStatus = async (newStatus) => {
    setCurrentStatus(newStatus); // Optimistic UI update
    setIsOpen(false);
    if (onStatusChange) {
      await onStatusChange(task._id, newStatus, task);
    }
  };

  return (
    <div className="task-card">
      <div>
        <div className="task-top">
          <h3 className={`task-title ${isDone ? 'completed' : ''}`}>
            {task.title}
          </h3>
          <div className="badges">
            <span className={`badge ${getPriorityClass(task.priority)}`}>
              {task.priority}
            </span>
          </div>
        </div>

        {task.description && (
          <p className="task-desc">{task.description}</p>
        )}
      </div>

      <div className="task-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {/* Custom Floating Status Popover Menu */}
          <div className="status-dropdown-container" ref={dropdownRef}>
            <button
              type="button"
              className={`status-badge-pill ${getStatusClass(currentStatus)}`}
              onClick={() => setIsOpen(!isOpen)}
              title="Click to change status"
            >
              <span className={`status-dot ${getStatusClass(currentStatus)}`} />
              <span>{currentStatus}</span>
              <ChevronDown size={13} className={`status-chevron ${isOpen ? 'open' : ''}`} />
            </button>

            {isOpen && (
              <div className="status-popover-menu">
                <button
                  type="button"
                  className={`status-popover-item ${currentStatus === 'Todo' ? 'active' : ''}`}
                  onClick={() => handleSelectStatus('Todo')}
                >
                  <span className="status-dot todo" />
                  <span>Todo</span>
                  {currentStatus === 'Todo' && <Check size={14} className="check-mark" />}
                </button>

                <button
                  type="button"
                  className={`status-popover-item ${currentStatus === 'In Progress' ? 'active' : ''}`}
                  onClick={() => handleSelectStatus('In Progress')}
                >
                  <span className="status-dot in-progress" />
                  <span>In Progress</span>
                  {currentStatus === 'In Progress' && <Check size={14} className="check-mark" />}
                </button>

                <button
                  type="button"
                  className={`status-popover-item ${currentStatus === 'Done' ? 'active' : ''}`}
                  onClick={() => handleSelectStatus('Done')}
                >
                  <span className="status-dot done" />
                  <span>Done</span>
                  {currentStatus === 'Done' && <Check size={14} className="check-mark" />}
                </button>
              </div>
            )}
          </div>

          {task.dueDate && (
            <span className="due-date">
              <Calendar size={14} />
              {formatDueDate(task.dueDate)}
            </span>
          )}
        </div>

        <div className="task-actions">
          <button
            className="icon-btn complete"
            onClick={() => {
              const nextStatus = isDone ? 'In Progress' : 'Done';
              setCurrentStatus(nextStatus);
              onToggleComplete(task._id, nextStatus, task);
            }}
            title={isDone ? 'Revert to In Progress' : 'Mark as Completed'}
          >
            <CheckCircle2 size={18} style={{ color: isDone ? '#10b981' : undefined }} />
          </button>

          <button
            className="icon-btn edit"
            onClick={() => onEdit(task)}
            title="Edit Task"
          >
            <Edit3 size={18} />
          </button>

          <button
            className="icon-btn delete"
            onClick={() => onDelete(task._id)}
            title="Delete Task"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};
