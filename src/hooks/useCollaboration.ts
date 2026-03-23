import { useEffect } from 'react';
import { useBoard } from '../context/BoardContext';

export const useCollaboration = () => {
  const { updateCollaborator, tasks, users } = useBoard();
  
  const userIds = Object.keys(users);
  const taskIds = Object.keys(tasks);

  useEffect(() => {
    // Select 2-4 random users to simulate
    const simulatorCount = Math.floor(Math.random() * 3) + 2; 
    const randomUsers = [...userIds].sort(() => 0.5 - Math.random()).slice(0, simulatorCount);

    const interval = setInterval(() => {
      randomUsers.forEach(userId => {
        // 30% chance to move to a new task
        if (Math.random() > 0.7) {
          const randomTask = taskIds[Math.floor(Math.random() * taskIds.length)];
          updateCollaborator(userId, randomTask);
        } else if (Math.random() > 0.95) {
          // 5% chance to leave the board
          updateCollaborator(userId, null);
        }
      });
    }, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, [taskIds, userIds, updateCollaborator]);
};
