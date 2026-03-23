import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';

interface Props<T> {
  items: T[];
  height: number;
  rowHeight: number;
  renderRow: (item: T, index: number) => React.ReactNode;
  overscan?: number;
}

export const VirtualList = <T,>({ 
  items, 
  height, 
  rowHeight, 
  renderRow, 
  overscan = 5 
}: Props<T>) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);

  const onScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  const totalHeight = items.length * rowHeight;
  
  const startIndex = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
  const endIndex = Math.min(items.length, Math.floor((scrollTop + height) / rowHeight) + overscan);

  const visibleItems = useMemo(() => {
    return items.slice(startIndex, endIndex).map((item, index) => {
      const realIndex = startIndex + index;
      return (
        <div 
          key={realIndex} 
          style={{ 
            position: 'absolute', 
            top: `${realIndex * rowHeight}px`, 
            height: `${rowHeight}px`,
            width: '100%' 
          }}
        >
          {renderRow(item, realIndex)}
        </div>
      );
    });
  }, [items, startIndex, endIndex, rowHeight, renderRow]);

  return (
    <div 
      ref={containerRef}
      onScroll={onScroll}
      className="overflow-auto relative no-scrollbar"
      style={{ height: `${height}px` }}
    >
      <div style={{ height: `${totalHeight}px`, position: 'relative' }}>
        {visibleItems}
      </div>
    </div>
  );
};
