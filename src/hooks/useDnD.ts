import { useState, useCallback, useRef, useEffect } from 'react';
import { useBoard } from '../context/BoardContext';
import { Status } from '../types';

interface DragState {
  isDragging: boolean;
  taskId: string | null;
  initialPos: { x: number; y: number };
  currentPos: { x: number; y: number };
  ghostElement: HTMLElement | null;
  placeholder: HTMLElement | null;
  sourceColumn: Status | null;
}

export const useDnD = () => {
  const { moveTask, tasks } = useBoard();
  const stateRef = useRef<DragState>({
    isDragging: false,
    taskId: null,
    initialPos: { x: 0, y: 0 },
    currentPos: { x: 0, y: 0 },
    ghostElement: null,
    placeholder: null,
    sourceColumn: null,
  });

  const onPointerDown = useCallback((e: React.PointerEvent, taskId: string, sourceColumn: Status) => {
    const target = e.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    
    // Create Ghost
    const ghost = target.cloneNode(true) as HTMLElement;
    ghost.style.position = 'fixed';
    ghost.style.width = `${rect.width}px`;
    ghost.style.height = `${rect.height}px`;
    ghost.style.left = `${rect.left}px`;
    ghost.style.top = `${rect.top}px`;
    ghost.style.zIndex = '1000';
    ghost.style.pointerEvents = 'none';
    ghost.style.opacity = '0.8';
    ghost.style.boxShadow = '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)';
    ghost.style.transform = 'scale(1.02)';
    ghost.style.transition = 'none';
    
    // Create Placeholder
    const placeholder = document.createElement('div');
    placeholder.style.width = `${rect.width}px`;
    placeholder.style.height = `${rect.height}px`;
    placeholder.className = 'bg-primary-100/50 border-2 border-dashed border-primary-300 rounded-lg mb-4';

    stateRef.current = {
      isDragging: true,
      taskId,
      initialPos: { x: e.clientX, y: e.clientY },
      currentPos: { x: e.clientX, y: e.clientY },
      ghostElement: ghost,
      placeholder,
      sourceColumn,
    };

    document.body.appendChild(ghost);
    target.style.visibility = 'hidden';
    target.parentNode?.insertBefore(placeholder, target);

    const onPointerMove = (moveEvent: PointerEvent) => {
      const { initialPos, ghostElement } = stateRef.current;
      if (!ghostElement) return;

      const dx = moveEvent.clientX - initialPos.x;
      const dy = moveEvent.clientY - initialPos.y;

      ghostElement.style.transform = `translate(${dx}px, ${dy}px) scale(1.02)`;

      // Find potential drop target
      const elementBelow = document.elementFromPoint(moveEvent.clientX, moveEvent.clientY);
      const column = elementBelow?.closest('[data-dropzone]') as HTMLElement;
      
      if (column) {
        // Highlight logic
        const dropzones = document.querySelectorAll('[data-dropzone]');
        dropzones.forEach(dz => dz.classList.remove('bg-gray-100'));
        column.classList.add('bg-gray-100');

        // Placeholder insertion logic (find index)
        const cards = Array.from(column.querySelectorAll('[data-draggable]'));
        const nextCard = cards.find(card => {
          const cardRect = card.getBoundingClientRect();
          return moveEvent.clientY < cardRect.top + cardRect.height / 2;
        });

        if (nextCard && nextCard !== placeholder) {
          column.querySelector('.cards-container')?.insertBefore(placeholder, nextCard);
        } else if (!nextCard && !column.querySelector('.cards-container')?.contains(placeholder)) {
           column.querySelector('.cards-container')?.appendChild(placeholder);
        }
      }
    };

    const onPointerUp = (upEvent: PointerEvent) => {
      const { ghostElement, placeholder, taskId, sourceColumn } = stateRef.current;
      
      // Cleanup events
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);

      if (!ghostElement || !placeholder || !taskId || !sourceColumn) return;

      const elementBelow = document.elementFromPoint(upEvent.clientX, upEvent.clientY);
      const column = elementBelow?.closest('[data-dropzone]') as HTMLElement;
      const targetStatus = column?.dataset.dropzone as Status;

      if (targetStatus) {
        // Calculate new index
        const cards = Array.from(column.querySelectorAll('[data-draggable]'));
        const newIndex = cards.indexOf(placeholder as any);
        
        moveTask(taskId, targetStatus, newIndex !== -1 ? newIndex : 0);
        
        // Final cleanup
        ghostElement.remove();
        placeholder.remove();
        target.style.visibility = 'visible';
      } else {
        // Snap back animation
        ghostElement.style.transition = 'transform 0.2s ease-out';
        ghostElement.style.transform = 'translate(0, 0)';
        
        setTimeout(() => {
          ghostElement.remove();
          placeholder.remove();
          target.style.visibility = 'visible';
        }, 200);
      }

      stateRef.current.isDragging = false;
      document.querySelectorAll('[data-dropzone]').forEach(dz => dz.classList.remove('bg-gray-100'));
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  }, [moveTask]);

  return { onPointerDown };
};
