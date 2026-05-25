import { useState, useCallback } from 'react';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useConverter } from './hooks/useConverter';
import { ALL_CURRENCIES, CURRENCY_BY_CODE } from './data/currencies';
import { CurrencyRow, type PendingOperator } from './components/CurrencyRow';
import { OperatorBar } from './components/OperatorBar';
import { Toolbar } from './components/Toolbar';
import { AddCurrencyModal } from './components/AddCurrencyModal';

function SortableItem({ id, children }: { id: string; children: React.ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };
  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} className="group" role="listitem">
      {children}
    </div>
  );
}

export function App() {
  const conv = useConverter();
  const [editMode, setEditMode] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [pendingOp, setPendingOp] = useState<PendingOperator>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const { selectedCodes, reorder } = conv;
  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;
      const from = selectedCodes.indexOf(String(active.id));
      const to = selectedCodes.indexOf(String(over.id));
      if (from === -1 || to === -1) return;
      reorder(from, to);
    },
    [selectedCodes, reorder],
  );

  const available = ALL_CURRENCIES.filter((c) => !conv.selectedCodes.includes(c.code));

  const rows = conv.selectedCodes.map((code) => CURRENCY_BY_CODE[code]).filter(Boolean);

  return (
    <div className="max-w-md mx-auto min-h-full flex flex-col">
      <Toolbar
        editMode={editMode}
        onToggleEdit={() => setEditMode((v) => !v)}
        onRefresh={conv.refreshRates}
        isLoading={conv.isLoading}
      />
      <main className="flex-1 overflow-y-auto">
        {editMode ? (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={conv.selectedCodes} strategy={verticalListSortingStrategy}>
              <div role="list">
                {rows.map((c) => (
                  <SortableItem key={c.code} id={c.code}>
                    <CurrencyRow
                      currency={c}
                      amount={conv.amounts[c.code] ?? ''}
                      isFocused={conv.editingCode === c.code}
                      pendingOperator={conv.editingCode === c.code ? pendingOp : null}
                      onConsumePendingOperator={() => setPendingOp(null)}
                      onAmountChanged={(t) => conv.setAmount(c.code, t)}
                      onFocus={() => conv.focus(c.code)}
                      onBlur={() => conv.blur()}
                      onRemove={() => conv.removeCurrency(c.code)}
                    />
                  </SortableItem>
                ))}
              </div>
            </SortableContext>
          </DndContext>
        ) : (
          <div role="list">
            {rows.map((c) => (
              <div key={c.code} className="group" role="listitem">
                <CurrencyRow
                  currency={c}
                  amount={conv.amounts[c.code] ?? ''}
                  isFocused={conv.editingCode === c.code}
                  pendingOperator={conv.editingCode === c.code ? pendingOp : null}
                  onConsumePendingOperator={() => setPendingOp(null)}
                  onAmountChanged={(t) => conv.setAmount(c.code, t)}
                  onFocus={() => conv.focus(c.code)}
                  onBlur={() => conv.blur()}
                  onRemove={editMode ? () => conv.removeCurrency(c.code) : undefined}
                />
              </div>
            ))}
          </div>
        )}
        <div className="p-3">
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="text-blue-500 font-semibold"
          >
            + Add Currency
          </button>
        </div>
        <p className="px-3 pb-24 text-xs text-neutral-500">
          Tap × to remove. Drag to reorder in Edit mode.
        </p>
      </main>
      <OperatorBar
        visible={conv.editingCode !== null}
        onPress={(op) => setPendingOp(op)}
        onDone={() => conv.blur()}
      />
      <AddCurrencyModal
        open={showAdd}
        availableCurrencies={available}
        onAdd={(code) => conv.addCurrency(code)}
        onClose={() => setShowAdd(false)}
      />
    </div>
  );
}
