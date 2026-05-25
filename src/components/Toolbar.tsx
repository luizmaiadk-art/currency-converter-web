interface Props {
  editMode: boolean;
  onToggleEdit: () => void;
  onRefresh: () => void;
  isLoading: boolean;
}

export function Toolbar({ editMode, onToggleEdit, onRefresh, isLoading }: Props) {
  return (
    <header className="flex items-center justify-between p-3 border-b border-neutral-200 dark:border-neutral-800">
      <button
        type="button"
        onClick={onToggleEdit}
        className="text-blue-500 font-semibold"
      >
        {editMode ? 'Done' : 'Edit'}
      </button>
      <h1 className="font-semibold">Currency Converter</h1>
      <div className="flex items-center gap-2">
        {isLoading && (
          <span className="text-xs text-neutral-500" role="status">
            Updating rates…
          </span>
        )}
        <button
          type="button"
          onClick={onRefresh}
          aria-label="Refresh rates"
          className="text-blue-500"
        >
          ↻
        </button>
      </div>
    </header>
  );
}
