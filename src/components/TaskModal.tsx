import { useState, useEffect } from 'react';
import { type Task, type TaskStatus, type TaskPriority, STATUS_LABELS, PRIORITY_LABELS, TASK_COLORS } from '../types';

interface Props {
  task: Task | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: {
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    scheduledDate: string | null;
    scheduledTime: string | null;
    color: string;
  }) => void;
}

export function TaskModal({ task, isOpen, onClose, onSave }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [color, setColor] = useState(TASK_COLORS[0]);

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description);
      setStatus(task.status);
      setPriority(task.priority);
      setScheduledDate(task.scheduledDate || '');
      setScheduledTime(task.scheduledTime || '');
      setColor(task.color);
    } else {
      setTitle('');
      setDescription('');
      setStatus('todo');
      setPriority('medium');
      setScheduledDate('');
      setScheduledTime('');
      setColor(TASK_COLORS[Math.floor(Math.random() * TASK_COLORS.length)]);
    }
  }, [task, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({
      title: title.trim(),
      description: description.trim(),
      status,
      priority,
      scheduledDate: scheduledDate || null,
      scheduledTime: scheduledTime || null,
      color,
    });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{task ? 'タスクを編集' : '新しいタスク'}</h2>
          <button className="btn-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>タイトル *</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="タスク名を入力..."
              autoFocus
              required
            />
          </div>
          <div className="form-group">
            <label>説明</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="詳細を入力..."
              rows={3}
            />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>ステータス</label>
              <select value={status} onChange={e => setStatus(e.target.value as TaskStatus)}>
                {(Object.entries(STATUS_LABELS) as [TaskStatus, string][]).map(([val, label]) => (
                  <option key={val} value={val}>{label}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>優先度</label>
              <select value={priority} onChange={e => setPriority(e.target.value as TaskPriority)}>
                {(Object.entries(PRIORITY_LABELS) as [TaskPriority, string][]).map(([val, label]) => (
                  <option key={val} value={val}>{label}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>予定日</label>
              <input
                type="date"
                value={scheduledDate}
                onChange={e => setScheduledDate(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>時間</label>
              <input
                type="time"
                value={scheduledTime}
                onChange={e => setScheduledTime(e.target.value)}
              />
            </div>
          </div>
          <div className="form-group">
            <label>カラー</label>
            <div className="color-picker">
              {TASK_COLORS.map(c => (
                <button
                  key={c}
                  type="button"
                  className={`color-option ${c === color ? 'active' : ''}`}
                  style={{ backgroundColor: c }}
                  onClick={() => setColor(c)}
                />
              ))}
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              キャンセル
            </button>
            <button type="submit" className="btn btn-primary">
              {task ? '更新' : '作成'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
