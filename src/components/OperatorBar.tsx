import type { PendingOperator } from './CurrencyRow';

interface Props {
  visible: boolean;
  onPress: (op: PendingOperator) => void;
  onDone: () => void;
}

const BUTTONS: { op: PendingOperator; label: string }[] = [
  { op: '+', label: '+' },
  { op: '-', label: '−' },
  { op: '×', label: '×' },
  { op: '÷', label: '÷' },
  { op: '=', label: '=' },
];

export function OperatorBar({ visible, onPress, onDone }: Props) {
  if (!visible) return null;
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 flex items-center gap-2 p-2 bg-neutral-100 dark:bg-neutral-900 border-t border-neutral-300 dark:border-neutral-700">
      {BUTTONS.map((b) => (
        <button
          key={b.label}
          type="button"
          onMouseDown={(e) => e.preventDefault()} // keep focus on input
          onClick={() => onPress(b.op)}
          className="flex-1 h-10 rounded-lg bg-white dark:bg-neutral-800 font-semibold shadow-sm"
        >
          {b.label}
        </button>
      ))}
      <button
        type="button"
        onClick={onDone}
        className="h-10 px-4 rounded-lg bg-blue-500 text-white font-semibold"
      >
        Done
      </button>
    </div>
  );
}
