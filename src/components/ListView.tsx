import { type Task, STATUS_LABELS, PRIORITY_LABELS } from '../types';
import { format } from 'date-fns';
import { ja } from 'date-fns/locale';

interface Props {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

export function ListView({ tasks, onEdit, onDelete }: Props) {
  const sorted = [...tasks].sort((a, b) => {
    if (a.scheduledDate && b.scheduledDate) return a.scheduledDate.localeCompare(b.scheduledDate);
    if (a.scheduledDate) return -1;
    if (b.scheduledDate) return 1;
    return b.createdAt.localeCompare(a.createdAt);
  });

  return (
    <div className="list-view">
      <table>
        <thead>
          <tr>
            <th>カラー</th>
            <th>タイトル</th>
            <th>ステータス</th>
            <th>優先度</th>
            <th>予定日</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map(task => (
            <tr key={task.id} onClick={() => onEdit(task)}>
              <td><span className="list-color" style={{ backgroundColor: task.color }} /></td>
              <td>
                <div className="list-title">{task.title}</div>
                {task.description && <div className="list-desc">{task.description}</div>}
              </td>
              <td><span className={`status-badge status-${task.status}`}>{STATUS_LABELS[task.status]}</span></td>
              <td><span className={`priority-badge priority-${task.priority}`}>{PRIORITY_LABELS[task.priority]}</span></td>
              <td>
                {task.scheduledDate
                  ? format(new Date(task.scheduledDate), 'M/d (E)', { locale: ja }) + (task.scheduledTime ? ` ${task.scheduledTime}` : '')
                  : '-'}
              </td>
              <td>
                <button className="btn-icon" onClick={e => { e.stopPropagation(); onEdit(task); }}>✏️</button>
                <button className="btn-icon" onClick={e => { e.stopPropagation(); onDelete(task.id); }}>🗑️</button>
              </td>
            </tr>
          ))}
          {sorted.length === 0 && (
            <tr><td colSpan={6} className="empty-row">タスクがありません</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
