'use client';

import { useEffect, useId, useRef } from 'react';
import { SHORTCUTS } from '@/lib/keyboardShortcuts';
import styles from './ShortcutsHelpDialog.module.css';

/**
 * Accessible dialog listing the dashboard keyboard shortcuts.
 * Opened with Shift + ? and closed with Esc, the close button or a backdrop
 * click. Focus moves into the dialog on open and returns on close.
 */
export default function ShortcutsHelpDialog({ onClose }) {
  const titleId = useId();
  const descId = useId();
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    closeBtnRef.current?.focus();
    return () => {
      if (previouslyFocused && typeof previouslyFocused.focus === 'function') {
        previouslyFocused.focus();
      }
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      // Keep Tab focus inside the dialog.
      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll(
          'button, [href], [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div
        ref={dialogRef}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        onClick={(e) => e.stopPropagation()}
      >
        <header className={styles.header}>
          <h2 id={titleId} className={styles.title}>
            Keyboard shortcuts
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close keyboard shortcuts"
          >
            ✕
          </button>
        </header>
        <p id={descId} className={styles.hint}>
          Shortcuts work anywhere on the dashboard except while you are typing
          in a field.
        </p>
        <dl className={styles.list}>
          {SHORTCUTS.map(({ keys, description }) => (
            <div key={description} className={styles.row}>
              <dt className={styles.keys}>
                {keys.map((k, i) => (
                  <span key={k}>
                    {i > 0 && (
                      <span className={styles.plus} aria-hidden="true">
                        +
                      </span>
                    )}
                    <kbd className={styles.kbd}>{k}</kbd>
                  </span>
                ))}
              </dt>
              <dd className={styles.desc}>{description}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
