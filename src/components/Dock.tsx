import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { Edit2, ExternalLink, Plus, Trash2, X } from 'lucide-react';
import { useTaboStore } from '../store/useTaboStore';
import { t } from '../i18n/translations';
import type { ShortcutItem } from '../types/tabo';
import { handleGlassPointerMove } from '../utils/usePointerGlass';
import { ShortcutIcon } from './ShortcutIcons';
import styles from './Dock.module.css';

interface FloatingTooltip {
  title: string;
  x: number;
  y: number;
}

interface OpenFolderState {
  item: ShortcutItem;
  x: number;
  y: number;
}

export const Dock: React.FC = () => {
  const lang = useTaboStore((s) => s.settings.language);
  const spaces = useTaboStore((s) => s.spaces);
  const activeSpaceId = useTaboStore((s) => s.activeSpaceId);
  const addShortcut = useTaboStore((s) => s.addShortcut);
  const updateShortcut = useTaboStore((s) => s.updateShortcut);
  const removeShortcut = useTaboStore((s) => s.removeShortcut);
  const reorderShortcuts = useTaboStore((s) => s.reorderShortcuts);

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [tooltip, setTooltip] = useState<FloatingTooltip | null>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; item: ShortcutItem } | null>(null);
  const [modalState, setModalState] = useState<{ mode: 'add' | 'edit'; item?: ShortcutItem } | null>(null);
  const [openFolder, setOpenFolder] = useState<OpenFolderState | null>(null);

  const [formTitle, setFormTitle] = useState('');
  const [formUrl, setFormUrl] = useState('');
  const [formIsFolder, setFormIsFolder] = useState(false);

  const dict = t(lang);
  const activeSpace = spaces.find((s) => s.id === activeSpaceId) || spaces[0];
  const shortcuts = activeSpace?.shortcuts || [];

  useEffect(() => {
    const closeMenus = () => {
      setContextMenu(null);
      setOpenFolder(null);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModalState(null);
        setContextMenu(null);
        setOpenFolder(null);
        setTooltip(null);
      }
    };
    window.addEventListener('click', closeMenus);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('click', closeMenus);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const showTooltipForEl = (el: HTMLElement, title: string) => {
    const rect = el.getBoundingClientRect();
    const clampedX = Math.max(56, Math.min(window.innerWidth - 56, rect.left + rect.width / 2));
    const y = Math.min(window.innerHeight - 36, rect.bottom + 10);
    setTooltip({ title, x: clampedX, y });
  };

  const openAddModal = () => {
    setTooltip(null);
    setHoveredIdx(null);
    setContextMenu(null);
    setOpenFolder(null);
    setFormTitle('');
    setFormUrl('https://');
    setFormIsFolder(false);
    setModalState({ mode: 'add' });
  };

  const openEditModal = (item: ShortcutItem) => {
    setTooltip(null);
    setHoveredIdx(null);
    setContextMenu(null);
    setOpenFolder(null);
    setFormTitle(item.title);
    setFormUrl(item.url);
    setFormIsFolder(Boolean(item.isFolder));
    setModalState({ mode: 'edit', item });
  };

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    let title = formTitle.trim();
    const url = formIsFolder
      ? '#'
      : /^https?:\/\//i.test(formUrl.trim())
        ? formUrl.trim()
        : `https://${formUrl.trim()}`;
    if (!formIsFolder) {
      try {
        const hostname = new URL(url).hostname;
        if (!hostname) return;
        title ||= hostname;
      } catch {
        return;
      }
    }
    if (!title) return;
    if (modalState?.mode === 'edit' && modalState.item) {
      updateShortcut(modalState.item.id, { title, url, isFolder: formIsFolder });
    } else {
      addShortcut({ title, url, isFolder: formIsFolder, children: formIsFolder ? [] : undefined });
    }
    setModalState(null);
  };

  const getScale = (idx: number): number => {
    if (hoveredIdx === null) return 1;
    const dist = Math.abs(hoveredIdx - idx);
    if (dist === 0) return 1.15;
    if (dist === 1) return 1.07;
    return 1;
  };

  const totalItems = shortcuts.length + 1;
  const dockLayoutClass =
    totalItems <= 4
      ? styles.dockCompact
      : totalItems > 10
        ? styles.dockScrollable
        : '';

  return (
    <div className={styles.dockWrap}>
      <div
        className={`glass glass-ios-dock ${styles.dock} ${dockLayoutClass}`}
        onPointerMove={handleGlassPointerMove}
        onMouseLeave={() => {
          setHoveredIdx(null);
          setTooltip(null);
        }}
        onScroll={() => setTooltip(null)}
        role="navigation"
        aria-label="Shortcuts dock"
      >
        {shortcuts.map((item, idx) => (
          <motion.div
            key={item.id}
            animate={{ scale: getScale(idx) }}
            transition={{ type: 'spring', stiffness: 380, damping: 24 }}
            draggable
            onDragStart={() => {
              setDragIdx(idx);
              setTooltip(null);
            }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => {
              if (dragIdx !== null && dragIdx !== idx) {
                reorderShortcuts(dragIdx, idx);
              }
              setDragIdx(null);
            }}
            onMouseEnter={(e) => {
              setHoveredIdx(idx);
              showTooltipForEl(e.currentTarget, item.title);
            }}
            onMouseLeave={() => setTooltip(null)}
            onContextMenu={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setTooltip(null);
              const clampedX = Math.max(12, Math.min(window.innerWidth - 172, e.clientX));
              const clampedY = Math.max(12, Math.min(window.innerHeight - 132, e.clientY));
              setContextMenu({ x: clampedX, y: clampedY, item });
            }}
          >
            {item.isFolder ? (
              <button
                type="button"
                className={styles.tileBtn}
                onClick={(e) => {
                  e.stopPropagation();
                  setTooltip(null);
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = Math.max(115, Math.min(window.innerWidth - 115, rect.left + rect.width / 2));
                  const y = Math.min(window.innerHeight - 140, rect.bottom + 10);
                  setOpenFolder((f) => (f?.item.id === item.id ? null : { item, x, y }));
                }}
                onFocus={(e) => showTooltipForEl(e.currentTarget, item.title)}
                onBlur={() => setTooltip(null)}
                aria-label={item.title}
              >
                <ShortcutIcon item={item} />
              </button>
            ) : (
              <a
                href={item.url}
                className={styles.tileBtn}
                onFocus={(e) => showTooltipForEl(e.currentTarget, item.title)}
                onBlur={() => setTooltip(null)}
                aria-label={item.title}
              >
                <ShortcutIcon item={item} />
              </a>
            )}
          </motion.div>
        ))}

        <button
          type="button"
          className={`ios-app-tile ${styles.addBtn}`}
          onClick={openAddModal}
          onMouseEnter={(e) => showTooltipForEl(e.currentTarget, dict.addShortcut)}
          onMouseLeave={() => setTooltip(null)}
          title={dict.addShortcut}
          aria-label={dict.addShortcut}
        >
          <Plus size={18} />
        </button>
      </div>

      {tooltip &&
        !modalState &&
        !contextMenu &&
        createPortal(
          <div
            className={styles.floatingTooltip}
            style={{ top: tooltip.y, left: tooltip.x }}
            role="tooltip"
          >
            {tooltip.title}
          </div>,
          document.body
        )}

      {openFolder &&
        createPortal(
          <div
            className={styles.folderPopover}
            style={{ top: openFolder.y, left: openFolder.x }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label={openFolder.item.title}
          >
            {(openFolder.item.children || []).length === 0 ? (
              <span style={{ gridColumn: '1/-1', fontSize: 12, color: 'var(--text-2)', textAlign: 'center' }}>
                {openFolder.item.title}
              </span>
            ) : (
              (openFolder.item.children || []).map((child) => (
                <a key={child.id} href={child.url} className={styles.tileBtn} title={child.title}>
                  <ShortcutIcon item={child} />
                </a>
              ))
            )}
          </div>,
          document.body
        )}

      {contextMenu &&
        createPortal(
          <div
            className={styles.contextMenu}
            style={{ top: contextMenu.y, left: contextMenu.x }}
            onClick={(e) => e.stopPropagation()}
            role="menu"
          >
            {!contextMenu.item.isFolder && (
              <a href={contextMenu.item.url} className={styles.contextItem} role="menuitem">
                <ExternalLink size={14} />
                <span>{dict.open}</span>
              </a>
            )}
            <button
              type="button"
              className={styles.contextItem}
              role="menuitem"
              onClick={() => openEditModal(contextMenu.item)}
            >
              <Edit2 size={14} />
              <span>{dict.editShortcut}</span>
            </button>
            <button
              type="button"
              className={styles.contextItem}
              role="menuitem"
              onClick={() => {
                removeShortcut(contextMenu.item.id);
                setContextMenu(null);
              }}
            >
              <Trash2 size={14} />
              <span>{dict.remove}</span>
            </button>
          </div>,
          document.body
        )}

      {modalState &&
        createPortal(
          <div className={styles.modalBackdrop} onClick={() => setModalState(null)}>
            <form
              className={`glass ${styles.modalCard}`}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSaveModal}
              role="dialog"
              aria-modal="true"
              aria-label={modalState.mode === 'add' ? dict.addShortcut : dict.editShortcut}
            >
              <div className={styles.modalHeader}>
                <h3 className={styles.modalTitle}>
                  {modalState.mode === 'add' ? dict.addShortcut : dict.editShortcut}
                </h3>
                <button
                  type="button"
                  className={styles.modalCloseBtn}
                  onClick={() => setModalState(null)}
                  aria-label={dict.cancel}
                >
                  <X size={15} />
                </button>
              </div>

              <label className={styles.modalField}>
                <span>{dict.title}</span>
                <input
                  className={styles.modalInput}
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  required={formIsFolder}
                  autoFocus
                />
              </label>

              {!formIsFolder && (
                <label className={styles.modalField}>
                  <span>{dict.url}</span>
                  <input
                    className={styles.modalInput}
                    value={formUrl}
                    onChange={(e) => setFormUrl(e.target.value)}
                    required
                    dir="ltr"
                  />
                </label>
              )}

              <div className={styles.modalToggleRow}>
                <span className={styles.modalToggleLabel}>{dict.railFolders}</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={formIsFolder}
                  aria-label={dict.railFolders}
                  className={`${styles.iosSwitch} ${formIsFolder ? styles.iosSwitchOn : ''}`}
                  onClick={() => setFormIsFolder((v) => !v)}
                >
                  <span className={styles.iosSwitchThumb} />
                </button>
              </div>

              <div className={styles.modalActions}>
                <button type="button" className={styles.btnSecondary} onClick={() => setModalState(null)}>
                  {dict.cancel}
                </button>
                <button type="submit" className={styles.btnPrimary}>
                  {dict.save}
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}
    </div>
  );
};
