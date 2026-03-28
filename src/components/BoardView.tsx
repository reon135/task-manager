import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
} from '@dnd-kit/core';
import { useState } from 'react';
import { type Task, type TaskStatus } from '../types';
import { TaskColumn } from './TaskColumn';
import { TaskCard } from './TaskCard';

interface Props {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onMove: (id: string, status: TaskStatus) => void;
  onReorder: (activeId: string, overId: string) => void;
}

const COLUMNS: TaskStatus[] = ['todo', 'in-progress', 'done'];

export function BoardView({ tasks, onEdit, onDelete, onMove, onReorder }: Props) {
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find(t => t.id === event.active.id);
    if (task) setActiveTask(task);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    // If dragging over a column
    if (COLUMNS.includes(overId as TaskStatus)) {
      const task = tasks.find(t => t.id === activeId);
      if (task && task.status !== overId) {
        onMove(activeId, overId as TaskStatus);
      }
      return;
    }

    // If dragging over another task
    const overTask = tasks.find(t => t.id === overId);
    const activeTaskItem = tasks.find(t => t.id === activeId);
    if (overTask && activeTaskItem && overTask.status !== activeTaskItem.status) {
      onMove(activeId, overTask.status);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    if (activeId !== overId && !COLUMNS.includes(overId as TaskStatus)) {
      onReorder(activeId, overId);
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="board">
        {COLUMNS.map(status => (
          <TaskColumn
            key={status}
            status={status}
            tasks={tasks.filter(t => t.status === status)}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
      <DragOverlay>
        {activeTask ? (
          <TaskCard task={activeTask} onEdit={() => {}} onDelete={() => {}} overlay />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
