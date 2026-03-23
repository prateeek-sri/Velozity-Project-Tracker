import React, { useEffect, useMemo } from 'react';
import { useBoard } from '../../context/BoardContext';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { cn } from '../../utils/styles';
import { Search, LayoutGrid, List, GanttChartSquare, Users, Filter, X } from 'lucide-react';
import { Status, Priority } from '../../types';

export const Header: React.FC = () => {
  const { currentView, setView, collaborators, users, activeFilters, setFilter } = useBoard();
  
  const collaboratorCount = Object.keys(collaborators).length;
  const activeCollaborators = Object.values(collaborators).map(c => users[c.userId]);

  const hasFilters = useMemo(() => {
    return activeFilters.search || 
           activeFilters.status.length > 0 || 
           activeFilters.priority.length > 0 || 
           activeFilters.assignees.length > 0;
  }, [activeFilters]);

  const clearFilters = () => {
    setFilter('search', '');
    setFilter('status', []);
    setFilter('priority', []);
    setFilter('assignees', []);
    setFilter('dateRange', { start: null, end: null });
  };

  return (
    <div className="bg-white border-b border-gray-100 px-4 md:px-8 py-3 md:py-6 sticky top-0 z-30 shadow-[0_1px_3px_0_rgba(0,0,0,0.02)]">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 md:gap-6 max-w-screen-2xl mx-auto">
        <div className="flex flex-col sm:flex-row items-center sm:items-center gap-4 md:gap-6 w-full sm:w-auto text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2">
             <h1 className="text-xl md:text-2xl font-black text-primary-600 tracking-tight">VELOZITY</h1>
             <span className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-widest whitespace-nowrap">Global Solutions</span>
          </div>
          
          <div className="h-6 w-px bg-gray-200 hidden sm:block" />
          
          <nav className="flex items-center bg-gray-50/80 p-0.5 rounded-xl border border-gray-100/50 w-full sm:w-auto overflow-x-auto no-scrollbar scroll-smooth">
            <button 
              onClick={() => setView('kanban')}
              className={cn(
                'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200',
                currentView === 'kanban' ? 'bg-white text-primary-600 shadow-sm border border-gray-100' : 'text-gray-500 hover:text-primary-500'
              )}
            >
              <LayoutGrid size={14} /> Kanban
            </button>
            <button 
              onClick={() => setView('list')}
              className={cn(
                'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200',
                currentView === 'list' ? 'bg-white text-primary-600 shadow-sm border border-gray-100' : 'text-gray-500 hover:text-primary-500'
              )}
            >
              <List size={14} /> List View
            </button>
            <button 
              onClick={() => setView('timeline')}
              className={cn(
                'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200',
                currentView === 'timeline' ? 'bg-white text-primary-600 shadow-sm border border-gray-100' : 'text-gray-500 hover:text-primary-500'
              )}
            >
              <GanttChartSquare size={14} /> Timeline
            </button>
          </nav>
        </div>

        <div className="flex flex-col md:flex-row items-center md:items-center gap-4 md:gap-6 w-full lg:w-auto">
          {/* Active Users */}
          <div className="flex items-center gap-3 justify-center sm:justify-start">
             <div className="flex -space-x-1.5 md:-space-x-2">
                {activeCollaborators.slice(0, 3).map(user => (
                   <Avatar key={user.id} initials={user.initials} color={user.color} size="sm" className="ring-2 ring-white" />
                ))}
             </div>
             <p className="text-[10px] md:text-[11px] font-bold text-gray-400 uppercase tracking-tight whitespace-nowrap">
               {collaboratorCount > 0 ? `${collaboratorCount} viewing` : 'Board quiet'}
             </p>
          </div>

          <div className="h-6 w-px bg-gray-200 hidden md:block" />

          {/* Search */}
          <div className="relative group w-full lg:w-64">
             <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary-500 transition-colors" />
             <input 
               type="text" 
               placeholder="Search..." 
               value={activeFilters.search}
               onChange={(e) => setFilter('search', e.target.value)}
               className="w-full bg-gray-100/50 border border-gray-200 rounded-xl pl-9 pr-4 py-2 text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all text-center sm:text-left"
             />
          </div>
        </div>
      </div>
      
      {/* Filter Bar */}
      <div className="mt-4 md:mt-6 flex flex-wrap items-center justify-center sm:justify-start gap-2 md:gap-4 max-w-screen-2xl mx-auto overflow-x-auto no-scrollbar scroll-smooth">
         <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1 shrink-0">
            <Filter size={11} /> Filter
         </div>
         
         <div className="flex flex-nowrap sm:flex-wrap items-center gap-2 md:gap-3 w-full sm:w-auto overflow-x-auto no-scrollbar">
           {/* Status Multi-select */}
           <StatusFilter />
           
           {/* Priority Multi-select */}
           <PriorityFilter />
         </div>
         
         {hasFilters && (
           <button 
             onClick={clearFilters}
             className="flex items-center gap-1 text-[10px] font-bold text-red-500 bg-red-50 border border-red-100 px-3 py-1.5 rounded-lg hover:bg-red-500 hover:text-white transition-all ml-0 sm:ml-auto shrink-0 mb-2 sm:mb-0"
           >
             <X size={12} /> CLEAR
           </button>
         )}
      </div>
    </div>
  );
};

const StatusFilter = () => {
  const { activeFilters, setFilter } = useBoard();
  const options: Status[] = ['todo', 'in-progress', 'in-review', 'done'];

  return (
    <div className="flex gap-2">
       {options.map(status => (
         <button
           key={status}
           onClick={() => {
             const current = activeFilters.status;
             const next = current.includes(status) ? current.filter(s => s !== status) : [...current, status];
             setFilter('status', next);
           }}
           className={cn(
             'px-3 py-1 rounded-lg text-xs font-bold border transition-all',
             activeFilters.status.includes(status) 
               ? 'bg-primary-500 text-white border-primary-500 shadow-sm' 
               : 'bg-white text-gray-500 border-gray-100 hover:border-primary-200'
           )}
         >
           {status.toUpperCase()}
         </button>
       ))}
    </div>
  );
};

const PriorityFilter = () => {
  const { activeFilters, setFilter } = useBoard();
  const options: Priority[] = ['critical', 'high', 'medium', 'low'];

  return (
    <div className="flex gap-2">
       {options.map(priority => (
         <button
           key={priority}
           onClick={() => {
             const current = activeFilters.priority;
             const next = current.includes(priority) ? current.filter(p => p !== priority) : [...current, priority];
             setFilter('priority', next);
           }}
           className={cn(
             'px-3 py-1 rounded-lg text-xs font-bold border transition-all capitalize',
             activeFilters.priority.includes(priority) 
               ? 'bg-amber-500 text-white border-amber-500 shadow-sm' 
               : 'bg-white text-gray-500 border-gray-100 hover:border-amber-200'
           )}
         >
           {priority}
         </button>
       ))}
    </div>
  );
};
