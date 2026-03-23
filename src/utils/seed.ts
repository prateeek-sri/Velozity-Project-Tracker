import { Task, User, Status, Priority } from '../types';
import { addDays, subDays, startOfMonth, endOfMonth, format } from 'date-fns';

const USERS: User[] = [
  { id: '1', name: 'Alice Smith', initials: 'AS', color: '#3b82f6' },
  { id: '2', name: 'Bob Johnson', initials: 'BJ', color: '#ef4444' },
  { id: '3', name: 'Charlie Davis', initials: 'CD', color: '#10b981' },
  { id: '4', name: 'Diana Ross', initials: 'DR', color: '#f59e0b' },
  { id: '5', name: 'Ethan Hunt', initials: 'EH', color: '#8b5cf6' },
  { id: '6', name: 'Fiona Gallagher', initials: 'FG', color: '#ec4899' },
];

const PRIORITIES: Priority[] = ['low', 'medium', 'high', 'critical'];
const STATUSES: Status[] = ['todo', 'in-progress', 'in-review', 'done'];

export const generateSeedData = (count: number = 500) => {
  const tasks: Task[] = [];
  const today = new Date();

  for (let i = 1; i <= count; i++) {
    const status = STATUSES[Math.floor(Math.random() * STATUSES.length)];
    const priority = PRIORITIES[Math.floor(Math.random() * PRIORITIES.length)];
    const assignee = USERS[Math.floor(Math.random() * USERS.length)];
    
    // Random dates within this month (+/- some days)
    const dueDateOffset = Math.floor(Math.random() * 40) - 10; // -10 to +30 days
    const dueDate = addDays(today, dueDateOffset);
    
    // Missing start date logic
    let startDate: string | undefined = undefined;
    if (Math.random() > 0.2) {
      const startOffset = Math.floor(Math.random() * 5) + 1;
      startDate = format(subDays(dueDate, startOffset), 'yyyy-MM-dd');
    }

    tasks.push({
      id: `task-${i}`,
      title: `Feature/Bug fix: Task #${i} - ${Math.random().toString(36).substring(7)}`,
      description: `Detailed description for task ${i}. Addressing key performance metrics or system architecture improvements as required by the sprint plan.`,
      status,
      priority,
      assigneeId: assignee.id,
      startDate,
      dueDate: format(dueDate, 'yyyy-MM-dd'),
      columnId: status,
    });
  }

  return {
    tasks,
    users: USERS,
  };
};

export const getStatusLabel = (status: Status) => {
  switch (status) {
    case 'todo': return 'To Do';
    case 'in-progress': return 'In Progress';
    case 'in-review': return 'In Review';
    case 'done': return 'Done';
  }
};
