import React from 'react';
import { Task, User, Priority } from '../../types';
import { Badge } from '../ui/Badge';
import { cn } from '../../utils/styles';
import { Avatar } from '../ui/Avatar';
import { format, isBefore, isToday, differenceInDays } from 'date-fns';
import { Calendar, Clock } from 'lucide-react';

interface TaskCardProps {
  task: Task;
  assignee: User;
  onPointerDown: (e: React.PointerEvent) => void;
  collaborators?: User[];
}

const getPriorityVariant = (priority: Priority): any => {
  switch (priority) {
    case 'critical': return 'error';
    case 'high': return 'warning';
    case 'medium': return 'default';
    case 'low': return 'outline';
  }
};

const getDueDateDisplay = (date: string) => {
  const dueDate = new Date(date);
  const now = new Date();
  
  if (isToday(dueDate)) {
    return { text: 'Due Today', isOverdue: false, isUrgent: true };
  }
  
  if (isBefore(dueDate, now)) {
    const days = differenceInDays(now, dueDate);
    if (days >= 7) {
      return { text: `${days} days overdue`, isOverdue: true, isUrgent: true };
    }
    return { text: format(dueDate, 'MMM d'), isOverdue: true, isUrgent: true };
  }
  
  return { text: format(dueDate, 'MMM d'), isOverdue: false, isUrgent: false };
};

export const TaskCard: React.FC<TaskCardProps> = ({ task, assignee, onPointerDown, collaborators = [] }) => {
  const { text, isOverdue, isUrgent } = getDueDateDisplay(task.dueDate);

  return (
    <div 
      data-draggable={task.id}
      onPointerDown={onPointerDown}
      className={cn(
        'group cursor-grab active:cursor-grabbing bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:border-primary-200 transition-all mb-4 select-none relative',
        isOverdue && 'border-red-50'
      )}
    >
      <div className="flex justify-between items-start mb-2 gap-2">
        <Badge variant={getPriorityVariant(task.priority)} className="capitalize">
          {task.priority}
        </Badge>
        
        <div className="flex -space-x-1.5 overflow-hidden">
          {collaborators.map(c => (
            <Avatar key={c.id} initials={c.initials} color={c.color} size="sm" className="ring-2 ring-white" />
          ))}
          {collaborators.length > 2 && (
             <div className="w-6 h-6 rounded-full bg-gray-100 ring-2 ring-white flex items-center justify-center text-[10px] text-gray-500 font-bold">
               +{collaborators.length - 2}
             </div>
          )}
        </div>
      </div>
      
      <h4 className="text-sm font-semibold text-gray-900 leading-tight mb-3 group-hover:text-primary-600 transition-colors">
        {task.title}
      </h4>
      
      <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-50">
        <div className={cn(
          'flex items-center gap-1.5 text-[11px] font-medium',
          isOverdue ? 'text-red-500' : isUrgent ? 'text-amber-600' : 'text-gray-500'
        )}>
          {isOverdue ? <Clock size={12} /> : <Calendar size={12} />}
          <span>{text}</span>
        </div>
        
        <div className="flex items-center gap-2">
           <span className="text-[10px] text-gray-400 font-medium">{assignee.name.split(' ')[0]}</span>
           <Avatar initials={assignee.initials} color={assignee.color} size="sm" />
        </div>
      </div>
    </div>
  );
};
