import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { AnalyticsCards } from '../components/Analytics/AnalyticsCards';
import { TaskFilterBar } from '../components/Tasks/TaskFilterBar';
import { TaskItem } from '../components/Tasks/TaskItem';
import { TaskModal } from '../components/Tasks/TaskModal';
import { Pagination } from '../components/Common/Pagination';
import { Plus, AlertCircle, Sparkles, Loader2, X } from 'lucide-react';

export const DashboardPage = () => {
  const [tasks, setTasks] = useState([]);
  const [analytics, setAnalytics] = useState({ total: 0, completed: 0, pending: 0, completionPercentage: 0 });
  const [initialLoading, setInitialLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState('');

  // Auto-dismiss error banner after 4 seconds
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        setError('');
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  // Filters, search, sort, pagination state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const limit = 6;

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  // Fetch task analytics
  const fetchAnalytics = useCallback(async () => {
    try {
      const res = await api.getAnalytics();
      setAnalytics(res.analytics);
    } catch (err) {
      console.error('[Analytics Error]:', err);
    }
  }, []);

  // Fetch task list without flashing skeletons on filter changes
  const fetchTasks = useCallback(async (isFirst = false) => {
    try {
      if (isFirst) {
        setInitialLoading(true);
      } else {
        setIsFetching(true);
      }

      const params = {
        page,
        limit,
        sortBy,
        sortOrder
      };

      if (statusFilter !== 'All') params.status = statusFilter;
      if (priorityFilter !== 'All') params.priority = priorityFilter;
      if (search.trim()) params.search = search.trim();

      const res = await api.getTasks(params);
      setTasks(res.tasks);
      setTotalPages(res.pages);
      setTotalItems(res.total);
    } catch (err) {
      setError(err.message || 'Failed to fetch tasks');
    } finally {
      setInitialLoading(false);
      setIsFetching(false);
    }
  }, [page, limit, sortBy, sortOrder, statusFilter, priorityFilter, search]);

  useEffect(() => {
    fetchTasks(true);
    fetchAnalytics();
  }, []); // Run initial load once

  useEffect(() => {
    fetchTasks(false);
  }, [fetchTasks]);

  // Reset page when filter / search changes
  useEffect(() => {
    setPage(1);
  }, [statusFilter, priorityFilter, search, sortBy, sortOrder]);

  const handleResetFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setPriorityFilter('All');
    setSortBy('createdAt');
    setSortOrder('desc');
    setPage(1);
  };

  const handleCreateTask = () => {
    setError('');
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const handleEditTask = (task) => {
    setError('');
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleSaveTask = async (taskData) => {
    setError('');
    if (editingTask) {
      await api.updateTask(editingTask._id, taskData);
    } else {
      await api.createTask(taskData);
    }
    fetchTasks(false);
    fetchAnalytics();
  };

  const handleToggleComplete = async (taskId, targetStatus = null, task = null) => {
    try {
      setError('');
      if (targetStatus) {
        await api.updateTask(taskId, { title: task?.title, status: targetStatus });
      } else {
        await api.toggleCompleteTask(taskId);
      }
      fetchTasks(false);
      fetchAnalytics();
    } catch (err) {
      setError(err.message || 'Failed to update task status');
    }
  };

  const handleStatusChange = async (taskId, newStatus, task = null) => {
    try {
      setError('');
      await api.updateTask(taskId, { title: task?.title, status: newStatus });
      fetchTasks(false);
      fetchAnalytics();
    } catch (err) {
      setError(err.message || 'Failed to update task status');
    }
  };

  const handleDeleteTask = async (taskId) => {
    setError('');
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await api.deleteTask(taskId);
        fetchTasks(false);
        fetchAnalytics();
      } catch (err) {
        setError(err.message || 'Failed to delete task');
      }
    }
  };

  return (
    <div>
      {/* Analytics Dashboard */}
      <AnalyticsCards analytics={analytics} />

      {/* Control & Filter Toolbar */}
      <TaskFilterBar
        search={search}
        setSearch={setSearch}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        priorityFilter={priorityFilter}
        setPriorityFilter={setPriorityFilter}
        sortBy={sortBy}
        setSortBy={setSortBy}
        sortOrder={sortOrder}
        setSortOrder={setSortOrder}
        onResetFilters={handleResetFilters}
      />

      {/* Header section with Create Button */}
      <div className="tasks-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <h2>My Tasks</h2>
          {isFetching && !initialLoading && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--primary)', fontSize: '0.85rem', fontWeight: '600' }}>
              <Loader2 size={16} className="spin-icon" />
              <span>Updating...</span>
            </div>
          )}
        </div>

        <button className="btn btn-primary" onClick={handleCreateTask}>
          <Plus size={20} />
          <span>New Task</span>
        </button>
      </div>

      {error && (
        <div className="alert-error" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
          <button
            onClick={() => setError('')}
            style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '0.2rem' }}
            title="Dismiss error"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Initial Loading Skeleton / Smooth Task Grid */}
      {initialLoading ? (
        <div className="task-grid">
          {[1, 2, 3].map((n) => (
            <div key={n} className="task-card" style={{ height: '180px', opacity: 0.6 }}>
              <div style={{ background: 'var(--bg-input)', height: '24px', width: '70%', borderRadius: '6px', marginBottom: '12px' }} />
              <div style={{ background: 'var(--bg-input)', height: '16px', width: '90%', borderRadius: '6px', marginBottom: '8px' }} />
              <div style={{ background: 'var(--bg-input)', height: '16px', width: '50%', borderRadius: '6px', marginBottom: '24px' }} />
              <div style={{ background: 'var(--bg-input)', height: '20px', width: '40%', borderRadius: '6px', marginTop: 'auto' }} />
            </div>
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon-wrapper">
            <Sparkles size={32} />
          </div>
          <h3>No tasks found</h3>
          <p>
            {search || statusFilter !== 'All' || priorityFilter !== 'All'
              ? 'No tasks match your current filter criteria. Click below to clear filters.'
              : "You haven't created any tasks yet. Create your first task to start tracking progress!"}
          </p>
          {search || statusFilter !== 'All' || priorityFilter !== 'All' ? (
            <button className="btn btn-clear-filter" onClick={handleResetFilters}>
              <Sparkles size={16} />
              <span>Clear Filters</span>
            </button>
          ) : (
            <button className="btn btn-primary" onClick={handleCreateTask}>
              <Plus size={20} />
              <span>Create First Task</span>
            </button>
          )}
        </div>
      ) : (
        <div style={{ opacity: isFetching ? 0.7 : 1, transition: 'opacity 0.2s ease' }}>
          <div className="task-grid">
            {tasks.map((task) => (
              <TaskItem
                key={task._id}
                task={task}
                onEdit={handleEditTask}
                onDelete={handleDeleteTask}
                onToggleComplete={handleToggleComplete}
                onStatusChange={handleStatusChange}
              />
            ))}
          </div>

          <Pagination
            currentPage={page}
            totalPages={totalPages}
            totalItems={totalItems}
            limit={limit}
            onPageChange={(newPage) => setPage(newPage)}
          />
        </div>
      )}

      {/* Create / Edit Modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSaveTask}
        initialTask={editingTask}
      />
    </div>
  );
};
