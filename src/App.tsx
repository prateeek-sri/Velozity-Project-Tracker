import React from 'react';
import { useUrlSync } from './hooks/useUrlSync';
import { useCollaboration } from './hooks/useCollaboration';
import { Header } from './components/layout/Header';
import { KanbanBoard } from './components/kanban/KanbanBoard';
import { TaskTable } from './components/list/TaskTable';
import { TimelineView } from './components/timeline/TimelineView';
import { cn } from './utils/styles';
import { BoardProvider, useBoard } from './context/BoardContext';

const AppContent: React.FC = () => {
  // Mount URL and Collaboration hooks
  useUrlSync();
  useCollaboration();

  const { currentView } = useBoard();

  return (
    <div className="flex min-h-screen flex-col bg-gray-50/30">
      <Header />
      
      <main className="flex-1 p-2 md:p-8 max-w-screen-2xl mx-auto w-full">
        <div className={cn('transition-opacity duration-300')}>
          {currentView === 'kanban' && <KanbanBoard />}
          {currentView === 'list' && <TaskTable />}
          {currentView === 'timeline' && <TimelineView />}
        </div>
      </main>
      
      <footer className="py-6 border-t border-gray-100 flex items-center justify-between px-8 text-[10px] font-bold text-gray-400 tracking-widest uppercase">
         <div>© 2026 VELOZITY GLOBAL SOLUTIONS | DESIGNED FOR IMPACT</div>
         <div className="flex gap-4">
           <span>Performance Optimized</span>
           <span className="text-primary-500">500+ TASK SCALE</span>
         </div>
      </footer>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <BoardProvider>
      <AppContent />
    </BoardProvider>
  );
}

export default App;
