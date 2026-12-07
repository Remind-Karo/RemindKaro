import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import useKeyboardShortcuts from './useKeyboardShortcuts';
import { SHORTCUT_ACTIONS } from '@/lib/keyboardShortcuts';

afterEach(cleanup);

function Harness({ handlers, enabled }) {
  useKeyboardShortcuts({ handlers, enabled });
  return (
    <div>
      <input data-testid="search" />
      <textarea data-testid="notes" />
      <button data-testid="btn">Button</button>
    </div>
  );
}

function setup(enabled = true) {
  const handlers = {
    [SHORTCUT_ACTIONS.NEW_TASK]: vi.fn(),
    [SHORTCUT_ACTIONS.FOCUS_SEARCH]: vi.fn(),
    [SHORTCUT_ACTIONS.NEXT_TASK]: vi.fn(),
    [SHORTCUT_ACTIONS.PREV_TASK]: vi.fn(),
    [SHORTCUT_ACTIONS.SHOW_HELP]: vi.fn(),
  };
  const utils = render(<Harness handlers={handlers} enabled={enabled} />);
  return { handlers, ...utils };
}

describe('useKeyboardShortcuts', () => {
  it('calls the matching handler for each shortcut', () => {
    const { handlers } = setup();
    fireEvent.keyDown(document.body, { key: 'n' });
    fireEvent.keyDown(document.body, { key: '/' });
    fireEvent.keyDown(document.body, { key: 'ArrowDown' });
    fireEvent.keyDown(document.body, { key: 'ArrowUp' });
    fireEvent.keyDown(document.body, { key: '?', shiftKey: true });

    expect(handlers.newTask).toHaveBeenCalledTimes(1);
    expect(handlers.focusSearch).toHaveBeenCalledTimes(1);
    expect(handlers.nextTask).toHaveBeenCalledTimes(1);
    expect(handlers.prevTask).toHaveBeenCalledTimes(1);
    expect(handlers.showHelp).toHaveBeenCalledTimes(1);
  });

  it('prevents the default action so "/" is not typed into the search box', () => {
    setup();
    const event = new KeyboardEvent('keydown', {
      key: '/',
      bubbles: true,
      cancelable: true,
    });
    document.body.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });

  it('does not prevent default for keys that are not shortcuts', () => {
    setup();
    const event = new KeyboardEvent('keydown', {
      key: 'a',
      bubbles: true,
      cancelable: true,
    });
    document.body.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  });

  it('ignores shortcuts typed into inputs and textareas', () => {
    const { handlers, getByTestId } = setup();
    for (const id of ['search', 'notes']) {
      const field = getByTestId(id);
      fireEvent.keyDown(field, { key: 'n' });
      fireEvent.keyDown(field, { key: '/' });
      fireEvent.keyDown(field, { key: 'ArrowDown' });
      fireEvent.keyDown(field, { key: '?', shiftKey: true });
    }
    for (const fn of Object.values(handlers)) {
      expect(fn).not.toHaveBeenCalled();
    }
  });

  it('still works when a non-text element such as a button has focus', () => {
    const { handlers, getByTestId } = setup();
    fireEvent.keyDown(getByTestId('btn'), { key: 'n' });
    expect(handlers.newTask).toHaveBeenCalledTimes(1);
  });

  it('does nothing while disabled (e.g. a modal is open)', () => {
    const { handlers } = setup(false);
    fireEvent.keyDown(document.body, { key: 'n' });
    fireEvent.keyDown(document.body, { key: '?', shiftKey: true });
    expect(handlers.newTask).not.toHaveBeenCalled();
    expect(handlers.showHelp).not.toHaveBeenCalled();
  });

  it('stops listening after unmount', () => {
    const { handlers, unmount } = setup();
    unmount();
    fireEvent.keyDown(document.body, { key: 'n' });
    expect(handlers.newTask).not.toHaveBeenCalled();
  });
});
