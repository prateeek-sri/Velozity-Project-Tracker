import React, { createContext, useContext, useReducer, useCallback, useMemo } from 'react';
import { Task, User, Status, Priority, BoardState } from '../types';
import { generateSeedData } from '../utils/seed';

// Action Types
type Action = 
  | { type: 'SET_TASKS', payload: Record<string, Task> }
  | { type: 'UPDATE_TASK', payload: { id: string, updates: Partial<Task> } }
  | { type: 'MOVE_TASK', payload: { taskId: string, newStatus: Status, newIndex: number } }
  | { type: 'SET_FILTER', payload: { key: keyof BoardState['activeFilters'], value: any } }
  | { type: 'SET_VIEW', payload: BoardState['currentView'] }
  | { type: 'UPDATE_COLLABORATOR', payload: { userId: string, taskId: string | null } };

interface BoardContextType extends BoardState {
  setTasks: (tasks: Record<string, Task>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  moveTask: (taskId: string, newStatus: Status, newIndex: number) => void;
  setFilter: (key: keyof BoardState['activeFilters'], value: any) => void;
  setView: (view: BoardState['currentView']) => void;
  updateCollaborator: (userId: string, taskId: string | null) => void;
}

const BoardContext = createContext<BoardContextType | null>(null);

// Initial Data
const { tasks: initialTasks, users: initialUsers } = generateSeedData(500);

const tasksMap = initialTasks.reduce((acc, task) => {
  acc[task.id] = task;
  return acc;
}, {} as Record<string, Task>);

const columnsMap: Record<Status, { id: Status; title: string, taskIds: string[] }> = {
  'todo': { id: 'todo', title: 'To Do', taskIds: initialTasks.filter(t => t.status === 'todo').map(t => t.id) },
  'in-progress': { id: 'in-progress', title: 'In Progress', taskIds: initialTasks.filter(t => t.status === 'in-progress').map(t => t.id) },
  'in-review': { id: 'in-review', title: 'In Review', taskIds: initialTasks.filter(t => t.status === 'in-review').map(t => t.id) },
  'done': { id: 'done', title: 'Done', taskIds: initialTasks.filter(t => t.status === 'done').map(t => t.id) },
};

const usersMap = initialUsers.reduce((acc, user) => {
  acc[user.id] = user;
  return acc;
}, {} as Record<string, User>);

const initialState: BoardState = {
  tasks: tasksMap,
  columns: columnsMap,
  users: usersMap,
  activeFilters: {
    search: '',
    status: [],
    priority: [],
    assignees: [],
    dateRange: { start: null, end: null },
  },
  currentView: 'kanban',
  collaborators: {},
};

function boardReducer(state: BoardState, action: Action): BoardState {
  switch (action.type) {
    case 'UPDATE_TASK': {
      const { id, updates } = action.payload;
      const task = state.tasks[id];
      if (!task) return state;

      const updatedTask = { ...task, ...updates };
      const oldStatus = task.status;
      const newStatus = updatedTask.status;

      let newColumns = { ...state.columns };
      if (oldStatus !== newStatus) {
        newColumns[oldStatus] = {
          ...newColumns[oldStatus],
          taskIds: newColumns[oldStatus].taskIds.filter(tid => tid !== id),
        };
        newColumns[newStatus] = {
          ...newColumns[newStatus],
          taskIds: [...newColumns[newStatus].taskIds, id],
        };
      }

      return {
        ...state,
        tasks: { ...state.tasks, [id]: updatedTask },
        columns: newColumns,
      };
    }

    case 'MOVE_TASK': {
      const { taskId, newStatus, newIndex } = action.payload;
      const task = state.tasks[taskId];
      const oldStatus = task.status;
      
      const newColumns = { ...state.columns };
      
      // Remove from old column
      newColumns[oldStatus] = {
        ...newColumns[oldStatus],
        taskIds: newColumns[oldStatus].taskIds.filter(id => id !== taskId),
      };
      
      // Add to new column
      const newTaskIds = [...newColumns[newStatus].taskIds];
      newTaskIds.splice(newIndex, 0, taskId);
      
      newColumns[newStatus] = {
        ...newColumns[newStatus],
        taskIds: newTaskIds,
      };
      
      return {
        ...state,
        tasks: {
          ...state.tasks,
          [taskId]: { ...task, status: newStatus, columnId: newStatus }
        },
        columns: newColumns,
      };
    }

    case 'SET_FILTER':
      return {
        ...state,
        activeFilters: { ...state.activeFilters, [action.payload.key]: action.payload.value }
      };

    case 'SET_VIEW':
      return { ...state, currentView: action.payload };

    case 'UPDATE_COLLABORATOR': {
      const { userId, taskId } = action.payload;
      const newCollaborators = { ...state.collaborators };
      if (taskId === null) {
        delete newCollaborators[userId];
      } else {
        newCollaborators[userId] = { taskId, userId };
      }
      return { ...state, collaborators: newCollaborators };
    }

    default:
      return state;
  }
}

export const BoardProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(boardReducer, initialState);

  const setTasks = useCallback((tasks: Record<string, Task>) => dispatch({ type: 'SET_TASKS', payload: tasks }), []);
  const updateTask = useCallback((id: string, updates: Partial<Task>) => dispatch({ type: 'UPDATE_TASK', payload: { id, updates } }), []);
  const moveTask = useCallback((taskId: string, newStatus: Status, newIndex: number) => dispatch({ type: 'MOVE_TASK', payload: { taskId, newStatus, newIndex } }), []);
  const setFilter = useCallback((key: keyof BoardState['activeFilters'], value: any) => dispatch({ type: 'SET_FILTER', payload: { key, value } }), []);
  const setView = useCallback((view: BoardState['currentView']) => dispatch({ type: 'SET_VIEW', payload: view }), []);
  const updateCollaborator = useCallback((userId: string, taskId: string | null) => dispatch({ type: 'UPDATE_COLLABORATOR', payload: { userId, taskId } }), []);

  const value = useMemo(() => ({
    ...state,
    setTasks,
    updateTask,
    moveTask,
    setFilter,
    setView,
    updateCollaborator
  }), [state, setTasks, updateTask, moveTask, setFilter, setView, updateCollaborator]);

  return (
    <BoardContext.Provider value={value}>
      {children}
    </BoardContext.Provider>
  );
};

export const useBoard = () => {
  const context = useContext(BoardContext);
  if (!context) throw new Error('useBoard must be used within BoardProvider');
  return context;
};
