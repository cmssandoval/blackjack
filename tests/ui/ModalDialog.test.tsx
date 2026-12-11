import { useRef, useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useModalDialog } from '@/hooks/useModalDialog';

const ModalHarness = () => {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useModalDialog({
    active: open,
    containerRef: dialogRef,
    initialFocusRef: inputRef,
    onEscape: () => setOpen(false),
  });

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
      >
        Abrir
      </button>
      {open && (
        <div ref={dialogRef} role="dialog" aria-label="Prueba">
          <input ref={inputRef} aria-label="Campo" />
          <button type="button" onClick={() => setOpen(false)}>
            Cerrar
          </button>
        </div>
      )}
    </>
  );
};

describe('useModalDialog', () => {
  it('restores focus and traps forward and backward Tab navigation', () => {
    render(<ModalHarness />);

    const trigger = screen.getByRole('button', { name: 'Abrir' });
    trigger.focus();
    fireEvent.click(trigger);

    const input = screen.getByRole('textbox', { name: 'Campo' });
    const close = screen.getByRole('button', { name: 'Cerrar' });

    expect(input).toHaveFocus();
    expect(document.body.style.overflow).toBe('hidden');

    close.focus();
    fireEvent.keyDown(window, { key: 'Tab' });
    expect(input).toHaveFocus();

    fireEvent.keyDown(window, { key: 'Tab', shiftKey: true });
    expect(close).toHaveFocus();

    fireEvent.click(close);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
    expect(document.body.style.overflow).not.toBe('hidden');
  });

  it('closes with Escape', () => {
    render(<ModalHarness />);

    fireEvent.click(screen.getByRole('button', { name: 'Abrir' }));
    fireEvent.keyDown(window, { key: 'Escape' });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
