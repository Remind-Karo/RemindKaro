// Pure helpers for dashboard keyboard shortcuts (issue #38).
// Kept free of React so they can be unit-tested in isolation.

export const SHORTCUT_ACTIONS = {
  NEW_TASK: 'newTask',
  FOCUS_SEARCH: 'focusSearch',
  NEXT_TASK: 'nextTask',
  PREV_TASK: 'prevTask',
  SHOW_HELP: 'showHelp',
};

// Shown in the help dialog. `keys` is rendered as a list of <kbd> elements.
export const SHORTCUTS = [
  { keys: ['N'], description: 'Create a new task' },
  { keys: ['/'], description: 'Focus the search bar' },
  { keys: ['↓'], description: 'Move to the next task' },
  { keys: ['↑'], description: 'Move to the previous task' },
  { keys: ['Enter'], description: 'Open the focused task' },
  { keys: ['Shift', '?'], description: 'Show keyboard shortcuts' },
  { keys: ['Esc'], description: 'Close a dialog' },
];

const TEXT_INPUT_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT']);

/**
 * True when the event target is somewhere the user is typing or filling a
 * form, so single-key shortcuts must not fire.
 */
export function isEditableTarget(target) {
  if (!target || typeof target !== 'object') return false;
  if (TEXT_INPUT_TAGS.has(target.tagName)) return true;
  if (target.isContentEditable) return true;
  if (typeof target.closest === 'function') {
    if (target.closest('[contenteditable=""], [contenteditable="true"]'))
      return true;
    if (target.closest('[role="textbox"], [role="combobox"], form'))
      return true;
  }
  return false;
}

/**
 * Maps a keydown event to a shortcut action, or null when the key should be
 * left alone (typing in a field, browser/OS combos, IME composition, ...).
 */
export function getShortcutAction(event) {
  if (!event || event.defaultPrevented || event.isComposing) return null;
  // Leave Ctrl/Cmd/Alt combos to the browser and OS (e.g. Cmd+N, Ctrl+/).
  if (event.ctrlKey || event.metaKey || event.altKey) return null;
  if (isEditableTarget(event.target)) return null;

  switch (event.key) {
    case 'n':
    case 'N':
      if (event.shiftKey || event.repeat) return null;
      return SHORTCUT_ACTIONS.NEW_TASK;
    case '/':
      if (event.repeat) return null;
      return SHORTCUT_ACTIONS.FOCUS_SEARCH;
    case '?':
      // `?` is Shift+/ on most layouts, so Shift is expected here.
      if (event.repeat) return null;
      return SHORTCUT_ACTIONS.SHOW_HELP;
    case 'ArrowDown':
      if (event.shiftKey) return null;
      return SHORTCUT_ACTIONS.NEXT_TASK;
    case 'ArrowUp':
      if (event.shiftKey) return null;
      return SHORTCUT_ACTIONS.PREV_TASK;
    default:
      return null;
  }
}

/**
 * Index of the item to focus after moving by `delta` (+1 / -1) through a list
 * of `length` items. `currentIndex` is -1 when nothing in the list is focused:
 * moving down then starts at the first item, moving up at the last.
 * Movement stops at the ends instead of wrapping around.
 */
export function getNextIndex(currentIndex, delta, length) {
  if (!length || length < 1) return -1;
  if (currentIndex < 0 || currentIndex >= length) {
    return delta > 0 ? 0 : length - 1;
  }
  return Math.min(length - 1, Math.max(0, currentIndex + delta));
}
