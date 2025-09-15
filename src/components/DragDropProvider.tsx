import React from 'react';
import { DndContext, DragOverlay, closestCorners, useSensor, useSensors, PointerSensor, KeyboardSensor } from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { DraggableActivityCard } from './DraggableActivityCard';

interface DragDropProviderProps {
  children: React.ReactNode;
  onDragEnd?: (event: any) => void;
  onDragStart?: (event: any) => void;
  onDragOver?: (event: any) => void;
  draggedItem?: any;
}

export const DragDropProvider: React.FC<DragDropProviderProps> = ({
  children,
  onDragEnd,
  onDragStart,
  onDragOver,
  draggedItem
}) => {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
    >
      {children}
      
      <DragOverlay>
        {draggedItem && draggedItem.type === 'activity' && (
          <DraggableActivityCard
            item={draggedItem.item}
            onRemove={() => {}}
            showTime={true}
            showRemoveButton={false}
            isDragOverlay={true}
            day={draggedItem.item.day}
          />
        )}
        {draggedItem && draggedItem.type === 'new-activity' && (
          <div className="professional-card p-4 rotate-3 shadow-2xl ring-2 ring-accent-500 max-w-sm">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{draggedItem.activity.icon}</span>
              <div>
                <h4 className="text-white font-medium">{draggedItem.activity.name}</h4>
                <p className="text-dark-300 text-sm">{draggedItem.activity.duration}h • {draggedItem.activity.category}</p>
              </div>
            </div>
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
};
