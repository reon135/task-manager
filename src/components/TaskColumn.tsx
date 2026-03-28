import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { type Task, type TaskStatus, STATUS_LABELS } from '../types';
import { TaskCard } from './TaskCard';

interface Props {
  status: TaskStatus;
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

const STATUS_ICONS: Record<TaskStatus, string> = {
  'todo': '📋',
  'in-progress': '🔄',
  'done': '✅',
};

export function TaskColumn({ status, tasks, onEdit, onDelete }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div className={`task-column ${isOver ? 'column-over' : ''}`}>
      <div className={`column-header column-header-${status}`}>
        <span>{STATUS_ICONS[status]} {STATUS_LABELS[status]}</span>
        <span className="task-count">{tasks.length}</span>
      </div>
      <div ref={setNodeRef} className="column-body">
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map(task => (
            <TaskCard key={task.id} task={task} onEdit={onEdit} onDelete={onDelete} />
          ))}
        </SortableContext>
        {tasks.length === 0 && (
          <div className="column-empty">タスクをドラッグしてここに移動</div>
        )}
      </div>
    </div>
  );
}
