import { useState } from 'react';
import { type Task, type ViewMode } from './types';
import { useTasks } from './hooks/useTasks';
import { BoardView } from './components/BoardView';
import { CalendarView } from './components/CalendarView';
import { ListView } from './components/ListView';
import { TaskModal } from './components/TaskModal';
import './App.css';

function App() {
  const { tasks, addTask, updateTask, deleteTask, moveTask, reorderTasks } = useTasks();
  const [viewMode, setViewMode] = useState<ViewMode>('board');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTasks = searchQuery
    ? tasks.filter(t =>
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : tasks;

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleNew = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const handleSave = (data: Parameters<typeof addTask>[0] & { color: string }) => {
    if (editingTask) {
      updateTask(editingTask.id, data);
    } else {
      addTask(data);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm('このタスクを削除しますか？')) {
      deleteTask(id);
    }
  };

  const handleUpdateDate = (id: string, date: string) => {
    updateTask(id, { scheduledDate: date });
  };

  const todoCount = tasks.filter(t => t.status === 'todo').length;
  const inProgressCount = tasks.filter(t => t.status === 'in-progress').length;
  const doneCount = tasks.filter(t => t.status === 'done').length;

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-left">
          <h1>📝 TaskFlow</h1>
          <div className="stats">
            <span className="stat stat-todo">{todoCount} 未着手</span>
            <span className="stat stat-progress">{inProgressCount} 進行中</span>
            <span className="stat stat-done">{doneCount} 完了</span>
          </div>
        </div>
        <div className="header-right">
          <div className="search-box">
            <input
              type="text"
              placeholder="タスクを検索..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="view-tabs">
            <button
              className={`tab ${viewMode === 'board' ? 'active' : ''}`}
              onClick={() => setViewMode('board')}
            >
              📋 ボード
            </button>
            <button
              className={`tab ${viewMode === 'calendar' ? 'active' : ''}`}
              onClick={() => setViewMode('calendar')}
            >
              📅 カレンダー
            </button>
            <button
              className={`tab ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
            >
              📃 リスト
            </button>
          </div>
          <button className="btn btn-primary btn-add" onClick={handleNew}>
            ＋ 新規タスク
          </button>
        </div>
      </header>

      <main className="app-main">
        {viewMode === 'board' && (
          <BoardView
            tasks={filteredTasks}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onMove={moveTask}
            onReorder={reorderTasks}
          />
        )}
        {viewMode === 'calendar' && (
          <CalendarView
            tasks={filteredTasks}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onUpdateDate={handleUpdateDate}
          />
        )}
        {viewMode === 'list' && (
          <ListView
            tasks={filteredTasks}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}
      </main>

      <TaskModal
        task={editingTask}
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditingTask(null); }}
        onSave={handleSave}
      />
    </div>
  );
}

export default App;
