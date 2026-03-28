import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { type Task, PRIORITY_LABELS } from '../types';
import { format } from 'date-fns';
import { ja } from 'date-fns/locale';

interface Props {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  overlay?: boolean;
}

export function TaskCard({ task, onEdit, onDelete, overlay }: Props) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    borderLeft: `4px solid ${task.color}`,
  };

  const priorityClass = `priority-${task.priority}`;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`task-card ${overlay ? 'task-card-overlay' : ''}`}
      {...attributes}
      {...listeners}
    >
      <div className="task-card-header">
        <span className={`priority-badge ${priorityClass}`}>
          {PRIORITY_LABELS[task.priority]}
        </span>
        <div className="task-card-actions">
          <button
            className="btn-icon"
            onClick={(e) => { e.stopPropagation(); onEdit(task); }}
            title="編集"
          >
            ✏️
          </button>
          <button
            className="btn-icon"
            onClick={(e) => { e.stopPropagation(); onDelete(task.id); }}
            title="削除"
          >
            🗑️
          </button>
        </div>
      </div>
      <h4 className="task-card-title">{task.title}</h4>
      {task.description && (
        <p className="task-card-desc">{task.description}</p>
      )}
      {task.scheduledDate && (
        <div className="task-card-schedule">
          📅 {format(new Date(task.scheduledDate), 'M/d (E)', { locale: ja })}
          {task.scheduledTime && ` ${task.scheduledTime}`}
        </div>
      )}
    </div>
  );
}
