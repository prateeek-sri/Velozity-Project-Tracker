import React from 'react';
import { useBoard } from '../../context/BoardContext';
import { TaskCard } from './TaskCard';
import { useDnD } from '../../hooks/useDnD';
import { Status } from '../../types';
import { cn } from '../../utils/styles';

const COLUMN_TITLES: Record<Status, string> = {
  'todo': 'To Do',
  'in-progress': 'In Progress',
  'in-review': 'In Review',
  'done': 'Done',
};

const COLUMN_COLORS: Record<Status, string> = {
  'todo': 'border-gray-200',
  'in-progress': 'border-primary-200',
  'in-review': 'border-amber-200',
  'done': 'border-green-200',
};

export const KanbanBoard: React.FC = () => {
  const { tasks, columns, users, collaborators, activeFilters } = useBoard();
  const { onPointerDown } = useDnD();
  
  const filteredTaskIds = (status: Status) => {
    return columns[status].taskIds.filter(id => {
      const task = tasks[id];
      if (!task) return false;
      
      const matchesSearch = task.title.toLowerCase().includes(activeFilters.search.toLowerCase());
      const matchesStatus = activeFilters.status.length === 0 || activeFilters.status.includes(task.status);
      const matchesPriority = activeFilters.priority.length === 0 || activeFilters.priority.includes(task.priority);
      const matchesAssignee = activeFilters.assignees.length === 0 || activeFilters.assignees.includes(task.assigneeId);
      
      return matchesSearch && matchesStatus && matchesPriority && matchesAssignee;
    });
  };

  const statusList: Status[] = ['todo', 'in-progress', 'in-review', 'done'];

  return (
    <div className="flex gap-4 md:gap-6 h-[calc(100vh-14rem)] md:h-[calc(100vh-12rem)] overflow-x-auto pb-4 scroll-smooth min-w-full">
      {statusList.map((status) => {
        const taskIds = filteredTaskIds(status);
        
        return (
          <div 
            key={status}
            data-dropzone={status}
            className={cn(
              'flex-1 flex flex-col min-w-[260px] md:min-w-[300px] bg-gray-50/50 rounded-2xl border transition-colors duration-200',
              COLUMN_COLORS[status]
            )}
          >
            {/* Column Header */}
            <div className="p-4 flex items-center justify-between border-b border-gray-100/50">
              <div className="flex items-center gap-2">
                <span className={cn(
                  'w-2 h-2 rounded-full',
                  status === 'todo' && 'bg-gray-400',
                  status === 'in-progress' && 'bg-primary-500',
                  status === 'in-review' && 'bg-amber-500',
                  status === 'done' && 'bg-green-500',
                )} />
                <h3 className="text-sm font-bold text-gray-700">{COLUMN_TITLES[status]}</h3>
                <span className="text-xs font-semibold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{taskIds.length}</span>
              </div>
            </div>

            {/* Tasks Container */}
            <div className="cards-container flex-1 overflow-y-auto p-3 no-scrollbar">
              {taskIds.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-400 opacity-60 py-10">
                   <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-3">
                      <span className="text-xl">📭</span>
                   </div>
                   <p className="text-xs font-medium">No tasks yet</p>
                </div>
              ) : (
                taskIds.map((taskId) => (
                  <TaskCard 
                    key={taskId} 
                    task={tasks[taskId]} 
                    assignee={users[tasks[taskId].assigneeId]}
                    onPointerDown={(e) => onPointerDown(e, taskId, status)}
                    collaborators={Object.values(collaborators).filter(c => c.taskId === taskId).map(c => users[c.userId])}
                  />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
