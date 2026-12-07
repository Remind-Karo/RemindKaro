import { describe, it, expect } from 'vitest';
import {
  SHORTCUT_ACTIONS,
  getShortcutAction,
  getNextIndex,
  isEditableTarget,
} from './keyboardShortcuts';

// Builds a minimal keydown-like event aimed at `target` (defaults to <body>).
function keyEvent(key, overrides = {}) {
  return {
    key,
    target: document.body,
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    shiftKey: false,
    repeat: false,
    isComposing: false,
    defaultPrevented: false,
    ...overrides,
  };
}

function el(html) {
  const wrapper = document.createElement('div');
  wrapper.innerHTML = html;
  document.body.appendChild(wrapper);
  return wrapper.firstElementChild;
}

describe('getShortcutAction', () => {
  it('maps N to opening the new-task modal', () => {
    expect(getShortcutAction(keyEvent('n'))).toBe(SHORTCUT_ACTIONS.NEW_TASK);
    // Caps Lock on: key is "N" without Shift.
    expect(getShortcutAction(keyEvent('N'))).toBe(SHORTCUT_ACTIONS.NEW_TASK);
  });

  it('maps / to focusing search', () => {
    expect(getShortcutAction(keyEvent('/'))).toBe(
      SHORTCUT_ACTIONS.FOCUS_SEARCH
    );
  });

  it('maps arrow keys to list navigation', () => {
    expect(getShortcutAction(keyEvent('ArrowDown'))).toBe(
      SHORTCUT_ACTIONS.NEXT_TASK
    );
    expect(getShortcutAction(keyEvent('ArrowUp'))).toBe(
      SHORTCUT_ACTIONS.PREV_TASK
    );
  });

  it('maps Shift + ? to the help dialog', () => {
    expect(getShortcutAction(keyEvent('?', { shiftKey: true }))).toBe(
      SHORTCUT_ACTIONS.SHOW_HELP
    );
  });

  it('ignores unrelated keys', () => {
    for (const key of ['a', 'Enter', 'Escape', 'Tab', 'ArrowLeft', ' ']) {
      expect(getShortcutAction(keyEvent(key))).toBeNull();
    }
  });

  it('leaves Ctrl / Cmd / Alt combinations to the browser', () => {
    expect(getShortcutAction(keyEvent('n', { metaKey: true }))).toBeNull();
    expect(getShortcutAction(keyEvent('n', { ctrlKey: true }))).toBeNull();
    expect(getShortcutAction(keyEvent('/', { altKey: true }))).toBeNull();
    expect(
      getShortcutAction(keyEvent('ArrowDown', { ctrlKey: true }))
    ).toBeNull();
  });

  it('ignores Shift+N and Shift+arrows (text selection)', () => {
    expect(getShortcutAction(keyEvent('N', { shiftKey: true }))).toBeNull();
    expect(
      getShortcutAction(keyEvent('ArrowDown', { shiftKey: true }))
    ).toBeNull();
  });

  it('does not repeat N, / or ? when the key is held, but lets arrows repeat', () => {
    expect(getShortcutAction(keyEvent('n', { repeat: true }))).toBeNull();
    expect(getShortcutAction(keyEvent('/', { repeat: true }))).toBeNull();
    expect(getShortcutAction(keyEvent('?', { repeat: true }))).toBeNull();
    expect(getShortcutAction(keyEvent('ArrowDown', { repeat: true }))).toBe(
      SHORTCUT_ACTIONS.NEXT_TASK
    );
  });

  it('ignores events already handled or mid IME composition', () => {
    expect(
      getShortcutAction(keyEvent('n', { defaultPrevented: true }))
    ).toBeNull();
    expect(getShortcutAction(keyEvent('n', { isComposing: true }))).toBeNull();
  });

  it.each([
    ['<input type="text" />'],
    ['<input type="search" />'],
    ['<textarea></textarea>'],
    ['<select><option>a</option></select>'],
    ['<div contenteditable="true">edit</div>'],
    ['<div role="textbox">custom</div>'],
  ])('does nothing while typing in %s', (html) => {
    const target = el(html);
    for (const key of ['n', '/', '?', 'ArrowDown', 'ArrowUp']) {
      expect(getShortcutAction(keyEvent(key, { target }))).toBeNull();
    }
  });
});

describe('isEditableTarget', () => {
  it('is false for the page body, buttons and task cards', () => {
    expect(isEditableTarget(document.body)).toBe(false);
    expect(isEditableTarget(el('<button>ok</button>'))).toBe(false);
    expect(isEditableTarget(el('<article tabindex="0">card</article>'))).toBe(
      false
    );
  });

  it('is true for any control inside a form', () => {
    const form = el('<form><button type="button">Save</button></form>');
    expect(isEditableTarget(form.querySelector('button'))).toBe(true);
  });

  it('is true for elements nested in a contenteditable region', () => {
    const editor = el('<div contenteditable="true"><span>hi</span></div>');
    expect(isEditableTarget(editor.querySelector('span'))).toBe(true);
  });

  it('handles null and non-element targets', () => {
    expect(isEditableTarget(null)).toBe(false);
    expect(isEditableTarget(undefined)).toBe(false);
    expect(isEditableTarget(window)).toBe(false);
  });
});

describe('getNextIndex', () => {
  it('starts at the first item when moving down with nothing focused', () => {
    expect(getNextIndex(-1, 1, 5)).toBe(0);
  });

  it('starts at the last item when moving up with nothing focused', () => {
    expect(getNextIndex(-1, -1, 5)).toBe(4);
  });

  it('moves one step in either direction', () => {
    expect(getNextIndex(2, 1, 5)).toBe(3);
    expect(getNextIndex(2, -1, 5)).toBe(1);
  });

  it('stops at the ends instead of wrapping', () => {
    expect(getNextIndex(4, 1, 5)).toBe(4);
    expect(getNextIndex(0, -1, 5)).toBe(0);
  });

  it('returns -1 for an empty list', () => {
    expect(getNextIndex(-1, 1, 0)).toBe(-1);
    expect(getNextIndex(0, -1, 0)).toBe(-1);
  });
});
