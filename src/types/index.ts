export type Priority = 'low' | 'medium' | 'high' | 'critical';
export type Status = 'todo' | 'in-progress' | 'in-review' | 'done';

export interface User {
  id: string;
  name: string;
  initials: string;
  color: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  assigneeId: string;
  startDate?: string;
  dueDate: string;
  columnId: Status;
}

export interface BoardState {
  tasks: Record<string, Task>;
  columns: Record<Status, { id: Status; title: string; taskIds: string[] }>;
  users: Record<string, User>;
  activeFilters: {
    search: string;
    status: Status[];
    priority: Priority[];
    assignees: string[];
    dateRange: { start: string | null; end: string | null };
  };
  currentView: 'kanban' | 'list' | 'timeline';
  collaborators: Record<string, { taskId: string; userId: string }>;
}
