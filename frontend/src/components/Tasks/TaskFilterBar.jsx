import React, { useState, useEffect, useRef } from 'react';
import { Search, Filter, RotateCcw, X, SlidersHorizontal, ChevronDown, Check } from 'lucide-react';

export const TaskFilterBar = ({
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  priorityFilter,
  setPriorityFilter,
  sortBy,
  setSortBy,
  onResetFilters
}) => {
  const [isPriorityOpen, setIsPriorityOpen] = useState(false);
  const [isSortOpen, setIsSortOpen] = useState(false);

  const priorityRef = useRef(null);
  const sortRef = useRef(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (priorityRef.current && !priorityRef.current.contains(event.target)) {
        setIsPriorityOpen(false);
      }
      if (sortRef.current && !sortRef.current.contains(event.target)) {
        setIsSortOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const priorityLabels = {
    All: 'All Priorities',
    High: 'High Priority',
    Medium: 'Medium Priority',
    Low: 'Low Priority'
  };

  const sortLabels = {
    createdAt: 'Date Created',
    dueDate: 'Due Date',
    priority: 'Priority Rank'
  };

  const isFiltered = search || statusFilter !== 'All' || priorityFilter !== 'All' || sortBy !== 'createdAt';

  return (
    <div className="toolbar-card">
      <div className="search-input-wrapper">
        <Search className="search-icon" size={18} />
        <input
          type="text"
          placeholder="Search tasks by title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            className="search-clear-btn"
            title="Clear search"
          >
            <X size={15} />
          </button>
        )}
      </div>

      <div className="filter-row">
        <div className="status-pills">
          {['All', 'Todo', 'In Progress', 'Done'].map((st) => (
            <button
              key={st}
              className={`pill-btn ${statusFilter === st ? 'active' : ''}`}
              onClick={() => setStatusFilter(st)}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="select-group">
          {/* Custom Priority Dropdown */}
          <div className="custom-dropdown-container" ref={priorityRef}>
            <button
              type="button"
              className={`filter-dropdown-btn ${isPriorityOpen ? 'open' : ''}`}
              onClick={() => {
                setIsPriorityOpen(!isPriorityOpen);
                setIsSortOpen(false);
              }}
            >
              <Filter size={15} className="filter-btn-icon" />
              <span>{priorityLabels[priorityFilter] || 'All Priorities'}</span>
              <ChevronDown size={14} className={`chevron-icon ${isPriorityOpen ? 'open' : ''}`} />
            </button>

            {isPriorityOpen && (
              <div className="custom-popover-menu">
                {Object.entries(priorityLabels).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    className={`custom-popover-item ${priorityFilter === key ? 'active' : ''}`}
                    onClick={() => {
                      setPriorityFilter(key);
                      setIsPriorityOpen(false);
                    }}
                  >
                    <span>{label}</span>
                    {priorityFilter === key && <Check size={14} className="check-mark" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Custom Sort Dropdown */}
          <div className="custom-dropdown-container" ref={sortRef}>
            <button
              type="button"
              className={`filter-dropdown-btn ${isSortOpen ? 'open' : ''}`}
              onClick={() => {
                setIsSortOpen(!isSortOpen);
                setIsPriorityOpen(false);
              }}
            >
              <SlidersHorizontal size={15} className="filter-btn-icon" />
              <span>{sortLabels[sortBy] || 'Date Created'}</span>
              <ChevronDown size={14} className={`chevron-icon ${isSortOpen ? 'open' : ''}`} />
            </button>

            {isSortOpen && (
              <div className="custom-popover-menu">
                {Object.entries(sortLabels).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    className={`custom-popover-item ${sortBy === key ? 'active' : ''}`}
                    onClick={() => {
                      setSortBy(key);
                      setIsSortOpen(false);
                    }}
                  >
                    <span>{label}</span>
                    {sortBy === key && <Check size={14} className="check-mark" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {isFiltered && (
            <button
              className="btn btn-clear-filter"
              onClick={onResetFilters}
              title="Reset all filters"
            >
              <RotateCcw size={15} />
              <span>Clear Filters</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
