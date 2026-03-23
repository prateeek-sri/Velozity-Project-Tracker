import React, { useMemo, useRef } from 'react';
import { useBoard } from '../../context/BoardContext';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isWithinInterval, addDays } from 'date-fns';
import { cn } from '../../utils/styles';

export const TimelineView: React.FC = () => {
  const { tasks, activeFilters } = useBoard();
  const timelineRef = useRef<HTMLDivElement>(null);
  
  const today = new Date();
  const monthStart = startOfMonth(today);
  const monthEnd = endOfMonth(today);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
  
  const filteredTasks = useMemo(() => {
     return Object.values(tasks).filter(task => {
        const matchesSearch = task.title.toLowerCase().includes(activeFilters.search.toLowerCase());
        const matchesStatus = activeFilters.status.length === 0 || activeFilters.status.includes(task.status);
        const matchesPriority = activeFilters.priority.length === 0 || activeFilters.priority.includes(task.priority);
        const matchesAssignee = activeFilters.assignees.length === 0 || activeFilters.assignees.includes(task.assigneeId);
        
        // Only show if task is within current month or overlaps it
        const taskDue = new Date(task.dueDate);
        const taskStart = task.startDate ? new Date(task.startDate) : taskDue;
        
        const isVisible = (taskStart <= monthEnd && taskDue >= monthStart);
        
        return matchesSearch && matchesStatus && matchesPriority && matchesAssignee && isVisible;
     });
  }, [tasks, activeFilters, monthStart, monthEnd]);

  const getDayPosition = (date: Date) => {
    const day = date.getDate();
    return ((day - 1) * 120); // 120px per day
  };

  const dayWidth = 120;
  const totalWidth = daysInMonth.length * dayWidth;

  const PRIORITY_COLORS: Record<string, string> = {
    'critical': 'bg-red-500',
    'high': 'bg-amber-500',
    'medium': 'bg-primary-500',
    'low': 'bg-gray-400',
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col h-[calc(100vh-12rem)]">
      {/* Month Header */}
      <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between sticky top-0 z-20">
         <h3 className="font-bold text-gray-900">{format(today, 'MMMM yyyy')}</h3>
         <div className="flex gap-4 text-xs font-semibold text-gray-400 uppercase">
           <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-red-500"></span> Critical</div>
           <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-500"></span> High</div>
           <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-primary-500"></span> Medium</div>
           <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-gray-400"></span> Low</div>
         </div>
      </div>
      
      {/* Timeline Grid */}
      <div 
        ref={timelineRef}
        className="flex-1 overflow-auto no-scrollbar relative"
      >
        <div 
          className="min-h-full relative" 
          style={{ width: `${totalWidth}px` }}
        >
          {/* Day Headers Grid */}
          <div className="flex h-12 sticky top-0 bg-white/80 backdrop-blur-sm z-10 border-b border-gray-100">
            {daysInMonth.map(day => (
              <div 
                key={day.toISOString()} 
                className={cn(
                  'flex-shrink-0 w-[120px] flex flex-col items-center justify-center border-r border-gray-50',
                  isSameDay(day, today) && 'bg-primary-50'
                )}
              >
                <span className="text-[10px] font-bold text-gray-400 uppercase">{format(day, 'EEE')}</span>
                <span className={cn(
                  'text-xs font-bold leading-none mt-0.5',
                  isSameDay(day, today) ? 'text-primary-600' : 'text-gray-700'
                )}>{day.getDate()}</span>
              </div>
            ))}
          </div>

          {/* Today Line */}
          <div 
            className="absolute top-0 bottom-0 w-px bg-primary-500 z-10 pointer-events-none"
            style={{ left: `${getDayPosition(today) + dayWidth/2}px` }}
          >
            <div className="absolute top-12 -left-1.5 px-1.5 py-0.5 bg-primary-500 text-white text-[8px] font-bold rounded uppercase">
              Today
            </div>
          </div>

          {/* Task Bars */}
          <div className="py-6 space-y-3">
             {filteredTasks.slice(0, 100).map((task, i) => {
               const taskDue = new Date(task.dueDate);
               const taskStart = task.startDate ? new Date(task.startDate) : taskDue;
               
               // Clamp to current month
               const start = taskStart < monthStart ? monthStart : taskStart;
               const end = taskDue > monthEnd ? monthEnd : taskDue;
               
               const startPos = getDayPosition(start);
               const endPos = getDayPosition(end);
               const width = Math.max(24, (endPos - startPos) + dayWidth - 24); // Minimal width for visibility

               return (
                 <div 
                   key={task.id}
                   className="relative h-10 group"
                   style={{ 
                     marginLeft: `${startPos + 12}px`,
                     width: `${width}px` 
                   }}
                 >
                   <div className={cn(
                     'h-full w-full rounded-lg shadow-sm flex items-center px-4 overflow-hidden text-white text-xs font-semibold cursor-pointer hover:scale-[1.01] transition-all',
                     PRIORITY_COLORS[task.priority]
                   )}>
                      <span className="truncate">{task.title}</span>
                   </div>
                   {/* Tooltip on hover */}
                   <div className="absolute left-0 -top-8 bg-gray-900 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap z-50 pointer-events-none transition-opacity">
                      {task.title} | {format(taskDue, 'MMM d')}
                   </div>
                 </div>
               );
             })}
          </div>

          {/* Grid Background Lines */}
          <div className="absolute top-0 bottom-0 left-0 right-0 flex pointer-events-none -z-10">
            {daysInMonth.map(day => (
              <div key={`grid-${day.toISOString()}`} className="w-[120px] flex-shrink-0 border-r border-gray-50 h-full" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
