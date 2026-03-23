import { useEffect, useRef } from 'react';
import { useBoard } from '../context/BoardContext';
import { Priority, Status } from '../types';

export const useUrlSync = () => {
  const { currentView, activeFilters, setView, setFilter } = useBoard();
  const isInitialMount = useRef(true);

  // Load from URL on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    
    const view = params.get('view') as any;
    if (view && ['kanban', 'list', 'timeline'].includes(view)) {
      setView(view);
    }

    const search = params.get('q') || '';
    if (search) setFilter('search', search);

    const status = params.get('status')?.split(',').filter(Boolean) as Status[];
    if (status?.length) setFilter('status', status);

    const priority = params.get('priority')?.split(',').filter(Boolean) as Priority[];
    if (priority?.length) setFilter('priority', priority);

    const assignees = params.get('assignees')?.split(',').filter(Boolean);
    if (assignees?.length) setFilter('assignees', assignees);

    const start = params.get('start');
    const end = params.get('end');
    if (start || end) setFilter('dateRange', { start, end });

    isInitialMount.current = false;
  }, []);

  // Sync to URL
  useEffect(() => {
    if (isInitialMount.current) return;

    const params = new URLSearchParams();
    
    if (currentView !== 'kanban') params.set('view', currentView);
    if (activeFilters.search) params.set('q', activeFilters.search);
    if (activeFilters.status.length) params.set('status', activeFilters.status.join(','));
    if (activeFilters.priority.length) params.set('priority', activeFilters.priority.join(','));
    if (activeFilters.assignees.length) params.set('assignees', activeFilters.assignees.join(','));
    if (activeFilters.dateRange.start) params.set('start', activeFilters.dateRange.start);
    if (activeFilters.dateRange.end) params.set('end', activeFilters.dateRange.end);

    const newUrl = `${window.location.pathname}${params.toString() ? '?' + params.toString() : ''}`;
    window.history.replaceState({}, '', newUrl);
  }, [currentView, activeFilters]);
};
