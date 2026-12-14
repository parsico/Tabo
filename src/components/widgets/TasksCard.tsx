import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2 } from 'lucide-react';
import { useTaboStore } from '../../store/useTaboStore';
import { t } from '../../i18n/translations';
import { formatDigits } from '../../utils/date';
import styles from './Widgets.module.css';

export const TasksCard: React.FC = () => {
  const lang = useTaboStore((s) => s.settings.language);
  const usePersian = useTaboStore((s) => s.settings.digitSystem === 'persian');
  const tasks = useTaboStore((s) => s.tasks);
  const addTask = useTaboStore((s) => s.addTask);
  const toggleTask = useTaboStore((s) => s.toggleTask);
  const editTask = useTaboStore((s) => s.editTask);
  const removeTask = useTaboStore((s) => s.removeTask);
  const reorderTasks = useTaboStore((s) => s.reorderTasks);

  const [adding, setAdding] = useState(false);
  const [newText, setNewText] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editVal, setEditVal] = useState('');
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  const dict = t(lang);
  const doneCount = tasks.filter((item) => item.done).length;
  const totalCount = tasks.length;
  const pct = totalCount === 0 ? 0 : Math.round((doneCount / totalCount) * 100);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newText.trim()) return;
    addTask(newText);
    setNewText('');
    setAdding(false);
  };

  return (
    <div className={styles.widgetCard}>
      <div>
        <div className={styles.cardHeader}>
          <span className={styles.cardTitle}>{dict.tasksTitle}</span>
          <button
            type="button"
            className={styles.cardSubtleBtn}
            onClick={() => setAdding((v) => !v)}
            aria-label={dict.addTaskPlaceholder}
          >
            <Plus size={14} />
          </button>
        </div>

        <div className={styles.hairline} />

        {adding && (
          <form onSubmit={handleAdd} style={{ marginBottom: 8 }}>
            <input
              className={styles.inlineInput}
              placeholder={dict.addTaskPlaceholder}
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
              autoFocus
            />
          </form>
        )}

        <div className={styles.tasksList}>
          {tasks.map((task, idx) => (
            <div
              key={task.id}
              className={styles.taskRow}
              draggable
              onDragStart={() => setDragIdx(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIdx !== null && dragIdx !== idx) {
                  reorderTasks(dragIdx, idx);
                }
                setDragIdx(null);
              }}
            >
              <button
                type="button"
                className={`${styles.taskCheck} ${task.done ? styles.taskCheckDone : ''}`}
                onClick={() => toggleTask(task.id)}
                role="checkbox"
                aria-checked={task.done}
                aria-label={task.text}
              >
                {task.done && (
                  <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                    <motion.path
                      d="M2.5 6.2L5 8.7L9.5 3.5"
                      stroke="#FFFFFF"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray={20}
                      initial={{ strokeDashoffset: 20 }}
                      animate={{ strokeDashoffset: 0 }}
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </svg>
                )}
              </button>

              {editingId === task.id ? (
                <input
                  className={styles.inlineInput}
                  value={editVal}
                  onChange={(e) => setEditVal(e.target.value)}
                  onBlur={() => {
                    if (editVal.trim()) editTask(task.id, editVal);
                    setEditingId(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      if (editVal.trim()) editTask(task.id, editVal);
                      setEditingId(null);
                    }
                  }}
                  autoFocus
                />
              ) : (
                <span
                  className={`${styles.taskText} ${task.done ? styles.taskTextDone : ''}`}
                  onDoubleClick={() => {
                    setEditingId(task.id);
                    setEditVal(task.text);
                  }}
                >
                  {task.text}
                </span>
              )}

              <button
                type="button"
                className={styles.taskDelBtn}
                onClick={() => removeTask(task.id)}
                aria-label={dict.remove}
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.tasksFooter}>
        <span className="tabular-nums">
          {formatDigits(doneCount, usePersian)} {dict.of} {formatDigits(totalCount, usePersian)}
        </span>
        <div className={styles.progressTrack} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div className={styles.progressFill} style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
  );
};
