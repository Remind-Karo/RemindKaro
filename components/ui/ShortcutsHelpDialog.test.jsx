import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import ShortcutsHelpDialog from './ShortcutsHelpDialog';
import { SHORTCUTS } from '@/lib/keyboardShortcuts';

afterEach(cleanup);

describe('ShortcutsHelpDialog', () => {
  it('is an accessible, labelled modal dialog', () => {
    const { getByRole } = render(<ShortcutsHelpDialog onClose={() => {}} />);
    const dialog = getByRole('dialog', { name: 'Keyboard shortcuts' });
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.getAttribute('aria-describedby')).toBeTruthy();
  });

  it('lists every shortcut', () => {
    const { getByText } = render(<ShortcutsHelpDialog onClose={() => {}} />);
    for (const { description } of SHORTCUTS) {
      expect(getByText(description)).toBeTruthy();
    }
  });

  it('moves focus into the dialog and restores it on close', () => {
    const opener = document.createElement('button');
    document.body.appendChild(opener);
    opener.focus();

    const { getByRole, unmount } = render(
      <ShortcutsHelpDialog onClose={() => {}} />
    );
    expect(document.activeElement).toBe(
      getByRole('button', { name: 'Close keyboard shortcuts' })
    );

    unmount();
    expect(document.activeElement).toBe(opener);
    opener.remove();
  });

  it('closes on Escape, the close button and a backdrop click', () => {
    const onClose = vi.fn();
    const { getByRole } = render(<ShortcutsHelpDialog onClose={onClose} />);

    fireEvent.keyDown(window, { key: 'Escape' });
    fireEvent.click(getByRole('button', { name: 'Close keyboard shortcuts' }));
    fireEvent.click(getByRole('dialog').parentElement);
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it('does not close when clicking inside the dialog', () => {
    const onClose = vi.fn();
    const { getByRole } = render(<ShortcutsHelpDialog onClose={onClose} />);
    fireEvent.click(getByRole('dialog'));
    expect(onClose).not.toHaveBeenCalled();
  });

  it('keeps Tab focus inside the dialog', () => {
    const { getByRole } = render(<ShortcutsHelpDialog onClose={() => {}} />);
    const closeBtn = getByRole('button', { name: 'Close keyboard shortcuts' });
    for (const shiftKey of [false, true]) {
      const tab = new KeyboardEvent('keydown', {
        key: 'Tab',
        shiftKey,
        bubbles: true,
        cancelable: true,
      });
      window.dispatchEvent(tab);
      // The browser's own Tab move is cancelled and focus is wrapped by us.
      expect(tab.defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(closeBtn);
    }
  });
});
