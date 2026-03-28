import { useState } from 'react';
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
  isToday,
} from 'date-fns';
import { ja } from 'date-fns/locale';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
  type DragStartEvent,
  type DragEndEvent,
} from '@dnd-kit/core';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { type Task, STATUS_LABELS } from '../types';

interface Props {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onUpdateDate: (id: string, date: string) => void;
}

function DraggableCalendarTask({ task, onEdit }: { task: Task; onEdit: (task: Task) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    borderLeft: `3px solid ${task.color}`,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="calendar-task"
      {...attributes}
      {...listeners}
      onClick={(e) => { e.stopPropagation(); onEdit(task); }}
    >
      <span className={`cal-status cal-status-${task.status}`} title={STATUS_LABELS[task.status]} />
      <span className="cal-task-title">{task.title}</span>
      {task.scheduledTime && <span className="cal-task-time">{task.scheduledTime}</span>}
    </div>
  );
}

function CalendarCell({ date, tasks, currentMonth, onEdit, onClickDate }: {
  date: Date;
  tasks: Task[];
  currentMonth: Date;
  onEdit: (task: Task) => void;
  onClickDate: (date: string) => void;
}) {
  const dateStr = format(date, 'yyyy-MM-dd');
  const { setNodeRef, isOver } = useDroppable({ id: `date-${dateStr}` });

  return (
    <div
      ref={setNodeRef}
      className={`calendar-cell ${!isSameMonth(date, currentMonth) ? 'other-month' : ''} ${isToday(date) ? 'today' : ''} ${isOver ? 'cell-over' : ''}`}
      onClick={() => onClickDate(dateStr)}
    >
      <span className="cell-date">{format(date, 'd')}</span>
      <div className="cell-tasks">
        {tasks.map(task => (
          <DraggableCalendarTask key={task.id} task={task} onEdit={onEdit} />
        ))}
      </div>
    </div>
  );
}

export function CalendarView({ tasks, onEdit, onDelete: _onDelete, onUpdateDate }: Props) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: calStart, end: calEnd });

  const weekDays = ['月', '火', '水', '木', '金', '土', '日'];

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find(t => t.id === event.active.id);
    if (task) setActiveTask(task);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);
    if (!over) return;

    const overId = over.id as string;
    if (overId.startsWith('date-')) {
      const newDate = overId.replace('date-', '');
      onUpdateDate(active.id as string, newDate);
    }
  };

  const handleClickDate = (_dateStr: string) => {
    // Reserved for future use
  };

  return (
    <div className="calendar-view">
      <div className="calendar-nav">
        <button className="btn btn-secondary" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}>
          ◀ 前月
        </button>
        <h2>{format(currentMonth, 'yyyy年 M月', { locale: ja })}</h2>
        <button className="btn btn-secondary" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}>
          翌月 ▶
        </button>
      </div>
      <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="calendar-grid">
          {weekDays.map(day => (
            <div key={day} className="calendar-header-cell">{day}</div>
          ))}
          {days.map(day => {
            const dateStr = format(day, 'yyyy-MM-dd');
            const dayTasks = tasks.filter(t => t.scheduledDate && isSameDay(new Date(t.scheduledDate), day));
            return (
              <CalendarCell
                key={dateStr}
                date={day}
                tasks={dayTasks}
                currentMonth={currentMonth}
                onEdit={onEdit}
                onClickDate={handleClickDate}
              />
            );
          })}
        </div>
        <DragOverlay>
          {activeTask ? (
            <div className="calendar-task task-card-overlay" style={{ borderLeft: `3px solid ${activeTask.color}` }}>
              {activeTask.title}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
