import { type ReactNode, type Ref, useImperativeHandle, useRef } from "react";

export interface DialogHandle {
  open(): void;
  close(): void;
}

interface Props {
  title: string;
  ref: Ref<DialogHandle>;
  children: ReactNode;
}

export function Dialog({ title, ref, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  useImperativeHandle(ref, () => ({ open: () => dialog.current!.showModal(), close: () => dialog.current!.close() }), []);
  return (
    <dialog ref={dialog} aria-label={title} onClick={(event) => event.target === dialog.current && dialog.current.close()}>
      <div className="sheet">
        <header>
          <h2>{title}</h2>
          <button type="button" className="quiet" onClick={() => dialog.current!.close()}>Close</button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
