import React, { useState, useMemo } from 'react';
import { useBoard } from '../../context/BoardContext';
import { Task, Priority, Status } from '../../types';
import { VirtualList } from '../VirtualList';
import { Badge } from '../ui/Badge';
import { cn } from '../../utils/styles';
import { Avatar } from '../ui/Avatar';
import { ArrowUp, ArrowDown, ChevronDown } from 'lucide-react';
import { format } from 'date-fns';

type SortKey = 'title' | 'priority' | 'dueDate';
type SortOrder = 'asc' | 'desc';

const PRIORITY_VALUE: Record<Priority, number> = {
  'critical': 4,
  'high': 3,
  'medium': 2,
  'low': 1,
};

export const TaskTable: React.FC = () => {
  const { tasks, users, updateTask, activeFilters } = useBoard();
  const [sortKey, setSortKey] = useState<SortKey>('dueDate');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

  const filteredTasks = useMemo(() => {
    return Object.values(tasks).filter(task => {
      const matchesSearch = task.title.toLowerCase().includes(activeFilters.search.toLowerCase());
      const matchesStatus = activeFilters.status.length === 0 || activeFilters.status.includes(task.status);
      const matchesPriority = activeFilters.priority.length === 0 || activeFilters.priority.includes(task.priority);
      const matchesAssignee = activeFilters.assignees.length === 0 || activeFilters.assignees.includes(task.assigneeId);
      
      return matchesSearch && matchesStatus && matchesPriority && matchesAssignee;
    });
  }, [tasks, activeFilters]);

  const sortedTasks = useMemo(() => {
    return [...filteredTasks].sort((a, b) => {
      let result = 0;
      if (sortKey === 'title') result = a.title.localeCompare(b.title);
      if (sortKey === 'priority') result = PRIORITY_VALUE[b.priority] - PRIORITY_VALUE[a.priority];
      if (sortKey === 'dueDate') result = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      
      return sortOrder === 'asc' ? result : -result;
    });
  }, [filteredTasks, sortKey, sortOrder]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortOrder('asc');
    }
  };

  const renderHeader = (key: SortKey, label: string) => (
    <th 
      onClick={() => toggleSort(key)}
      className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-50 transition-colors group"
    >
      <div className="flex items-center gap-1.5">
        {label}
        <span className={cn(
          'opacity-0 group-hover:opacity-100 transition-opacity',
          sortKey === key && 'opacity-100 text-primary-500'
        )}>
          {sortKey === key && sortOrder === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
        </span>
      </div>
    </th>
  );

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden h-[calc(100vh-14rem)] md:h-[calc(100vh-12rem)] flex flex-col">
      <div className="min-w-[800px] flex-1 flex flex-col">
        <table className="min-w-full divide-y divide-gray-100">
          <thead className="bg-gray-50/50 sticky top-0 z-10 w-full">
            <tr className="flex">
              {renderHeader('title', 'Task Title')}
              <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider flex-1">Status</th>
              {renderHeader('priority', 'Priority')}
              <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider flex-1">Assignee</th>
              {renderHeader('dueDate', 'Due Date')}
            </tr>
          </thead>
        </table>
        
        <div className="flex-1 min-w-full overflow-hidden overflow-x-auto no-scrollbar">
        {sortedTasks.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center p-12 text-gray-500">
            <div className="text-4xl mb-3">🔍</div>
            <h4 className="text-lg font-semibold">No tasks found</h4>
            <p className="text-sm">Try adjusting your filters to see more results.</p>
          </div>
        ) : (
          <VirtualList
            items={sortedTasks}
            height={600}
            rowHeight={64}
            renderRow={(task) => (
              <div className="flex border-b border-gray-50 hover:bg-gray-50/50 transition-colors items-center px-6">
                <div className="px-0 py-4 flex-[2] truncate font-medium text-sm text-gray-900 pr-4">
                  {task.title}
                </div>
                <div className="px-0 py-4 flex-1">
                  <select 
                    value={task.status}
                    onChange={(e) => updateTask(task.id, { status: e.target.value as Status })}
                    className="text-xs font-semibold bg-gray-50 border-none rounded-lg px-2 py-1 outline-primary-500 cursor-pointer hover:bg-white transition-colors"
                  >
                    <option value="todo">To Do</option>
                    <option value="in-progress">In Progress</option>
                    <option value="in-review">In Review</option>
                    <option value="done">Done</option>
                  </select>
                </div>
                <div className="px-0 py-4 flex-1">
                  <Badge variant={task.priority === 'critical' ? 'error' : task.priority === 'high' ? 'warning' : 'default'} className="capitalize">
                    {task.priority}
                  </Badge>
                </div>
                <div className="px-0 py-4 flex-1 flex items-center gap-2">
                  <Avatar initials={users[task.assigneeId]?.initials} color={users[task.assigneeId]?.color} size="sm" />
                  <span className="text-sm font-medium text-gray-600 truncate">{users[task.assigneeId]?.name}</span>
                </div>
                <div className="px-0 py-4 flex-1 text-sm text-gray-500 font-medium">
                  {format(new Date(task.dueDate), 'MMM d, yyyy')}
                </div>
              </div>
            )}
          />
        )}
        </div>
      </div>
    </div>
  );
};
