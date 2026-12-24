import { useMemo, useState } from 'react';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  Dices,
  GripVertical,
  Play,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type { MoveItem } from '../types/game';
import {
  createRandomMove,
  getDefaultMoves,
  getMoveRelations,
  getPresetMoves,
  hslAccent,
  pickIconForName,
  pickNiceMoveName,
  validateMoves,
} from '../game/rules';
import { MoveIcon } from './MoveIcon';
import { RulesWheel } from './RulesWheel';

interface SettingsViewProps {
  activeMoves: MoveItem[];
  onApply: (nextMoves: MoveItem[]) => void;
  onCancel: () => void;
}

interface SortableMoveRowProps {
  move: MoveItem;
  index: number;
  total: number;
  allMoves: MoveItem[];
  isValidOdd: boolean;
  isHighlighted: boolean;
  onHover: (idx: number | null) => void;
  onRename: (id: string, name: string) => void;
  onRerollName: (id: string) => void;
  onRemove: (id: string) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
}

function SortableMoveRow({
  move,
  index,
  total,
  allMoves,
  isValidOdd,
  isHighlighted,
  onHover,
  onRename,
  onRerollName,
  onRemove,
  onMoveUp,
  onMoveDown,
}: SortableMoveRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: move.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 40 : undefined,
  };

  const relations = isValidOdd ? getMoveRelations(allMoves, index) : null;

  return (
    <div
      ref={setNodeRef}
      style={style}
      onMouseEnter={() => onHover(index)}
      onMouseLeave={() => onHover(null)}
      className={`group rounded-2xl border p-2.5 transition ${
        isDragging
          ? 'border-cyan-400 bg-slate-800/95 shadow-2xl shadow-cyan-500/25 scale-[1.01]'
          : isHighlighted
            ? 'border-cyan-500/50 bg-slate-900/90'
            : 'border-slate-800/90 bg-slate-900/65 hover:border-slate-700'
      }`}
    >
      <div className="flex items-center gap-2.5">
        {/* Drag handle */}
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="flex h-9 w-7 cursor-grab touch-none items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-800 hover:text-cyan-300 active:cursor-grabbing"
          title="Drag to reorder"
          aria-label={`Drag ${move.name}`}
        >
          <GripVertical className="h-4 w-4" />
        </button>

        {/* Slot badge */}
        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-slate-100"
          style={{
            borderColor: hslAccent(move.hue, 0.55),
            backgroundColor: hslAccent(move.hue, 0.14),
            color: hslAccent(move.hue, 1),
          }}
        >
          <MoveIcon icon={move.icon} className="h-4.5 w-4.5" />
        </div>

        {/* Name input */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10.5px] font-bold text-slate-500">
              #{index + 1}
            </span>
            <input
              type="text"
              value={move.name}
              onChange={(e) => onRename(move.id, e.target.value)}
              placeholder="Move name"
              maxLength={24}
              className="w-full min-w-0 rounded-lg border border-transparent bg-slate-950/50 px-2 py-1 text-sm font-bold text-white outline-none transition focus:border-cyan-400/70 focus:bg-slate-950"
            />
          </div>
          {relations && (
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 pl-6 text-[10.5px]">
              <span className="text-emerald-400/90">
                Beats:{' '}
                <span className="text-emerald-200/90 font-medium">
                  {relations.beats.slice(0, 3).map((m) => m.name).join(', ')}
                  {relations.beats.length > 3 ? ` +${relations.beats.length - 3}` : ''}
                </span>
              </span>
              <span className="text-slate-700">|</span>
              <span className="text-rose-400/90">
                Loses to:{' '}
                <span className="text-rose-200/90 font-medium">
                  {relations.losesTo.slice(0, 3).map((m) => m.name).join(', ')}
                  {relations.losesTo.length > 3 ? ` +${relations.losesTo.length - 3}` : ''}
                </span>
              </span>
            </div>
          )}
        </div>

        {/* Quick actions */}
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => onRerollName(move.id)}
            title="Generate random nice name"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-transparent text-slate-400 transition hover:border-slate-700 hover:bg-slate-800 hover:text-cyan-300"
            aria-label={`Reroll name for ${move.name}`}
          >
            <Dices className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onMoveUp(index)}
            disabled={index === 0}
            title="Move up"
            className="flex h-8 w-7 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-25"
            aria-label={`Move ${move.name} up`}
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onMoveDown(index)}
            disabled={index === total - 1}
            title="Move down"
            className="flex h-8 w-7 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-25"
            aria-label={`Move ${move.name} down`}
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onRemove(move.id)}
            disabled={total <= 2}
            title="Delete move"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-25"
            aria-label={`Remove ${move.name}`}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function SettingsView({ activeMoves, onApply, onCancel }: SettingsViewProps) {
  const [draft, setDraft] = useState<MoveItem[]>(() => activeMoves.map((m) => ({ ...m })));
  const [highlightedIdx, setHighlightedIdx] = useState<number | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const validation = useMemo(() => validateMoves(draft), [draft]);
  const isValidOdd = draft.length >= 3 && draft.length % 2 === 1;

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setDraft((items) => {
      const oldIdx = items.findIndex((x) => x.id === active.id);
      const newIdx = items.findIndex((x) => x.id === over.id);
      if (oldIdx === -1 || newIdx === -1) return items;
      return arrayMove(items, oldIdx, newIdx);
    });
  };

  const addMoves = (count: number) => {
    setDraft((prev) => {
      const next = [...prev];
      for (let i = 0; i < count; i++) {
        next.push(createRandomMove(next));
      }
      return next;
    });
  };

  const handleRename = (id: string, name: string) => {
    setDraft((prev) =>
      prev.map((m, idx) =>
        m.id === id ? { ...m, name, icon: pickIconForName(name, idx) } : m,
      ),
    );
  };

  const handleRerollName = (id: string) => {
    setDraft((prev) => {
      const otherNames = prev.filter((m) => m.id !== id).map((m) => m.name);
      const newName = pickNiceMoveName(otherNames);
      return prev.map((m, idx) =>
        m.id === id
          ? { ...m, name: newName, icon: pickIconForName(newName, idx) }
          : m,
      );
    });
  };

  const handleRemove = (id: string) => {
    setDraft((prev) => (prev.length <= 2 ? prev : prev.filter((m) => m.id !== id)));
  };

  const swapIndex = (from: number, to: number) => {
    setDraft((prev) => {
      if (to < 0 || to >= prev.length) return prev;
      return arrayMove(prev, from, to);
    });
  };

  return (
    <div className="animate-slide-in-up mx-auto max-w-6xl space-y-6">
      {/* Header row */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-500/30 bg-purple-500/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-purple-300">
            Arena Forge
          </span>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-white">
            Customize Moves & Rules Order
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Drag and drop moves to shape the nontransitive cycle. Every move beats the{' '}
            <strong className="text-slate-200">{isValidOdd ? (draft.length - 1) / 2 : '(N-1)/2'}</strong>{' '}
            moves immediately above it (wrapping around the ring).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="cursor-pointer rounded-xl border border-slate-700/80 bg-slate-900/70 px-4 py-2.5 text-sm font-semibold text-slate-300 transition hover:border-slate-500 hover:text-white"
          >
            Back to Arena
          </button>
          <button
            type="button"
            disabled={!validation.valid}
            onClick={() => onApply(draft.map((m) => ({ ...m, name: m.name.trim() })))}
            className="flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-cyan-500/25 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Play className="h-4 w-4 fill-current" />
            Apply &amp; Play ({draft.length})
          </button>
        </div>
      </div>

      {/* Validation Banner */}
      {!validation.valid ? (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
          <div className="flex-1 space-y-1">
            {validation.errors.map((err) => (
              <p key={err} className="font-medium">
                {err}
              </p>
            ))}
          </div>
          {draft.length >= 2 && draft.length % 2 === 0 && (
            <button
              type="button"
              onClick={() => addMoves(1)}
              className="shrink-0 cursor-pointer rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-amber-300"
            >
              + Add 1 Move
            </button>
          )}
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-500/25 bg-emerald-500/8 px-4 py-2.5 text-xs text-emerald-200">
          <div className="flex items-center gap-2">
            <Check className="h-4 w-4 text-emerald-400" />
            <span>
              Valid balanced ring: <strong>{draft.length} moves</strong> — each beats{' '}
              <strong>{(draft.length - 1) / 2}</strong> and loses to{' '}
              <strong>{(draft.length - 1) / 2}</strong>.
            </span>
          </div>
          <span className="font-mono text-[10.5px] text-emerald-300/80">
            Ready to launch
          </span>
        </div>
      )}

      {/* Main split layout */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Sortable List */}
        <section className="glass-panel rounded-3xl p-4 sm:p-5 lg:col-span-7">
          {/* Quick toolbar */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => addMoves(2)}
                className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-cyan-500/15 px-3.5 py-2 text-xs font-bold text-cyan-200 border border-cyan-500/30 transition hover:bg-cyan-500/25"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Pair (+2)
              </button>
              <button
                type="button"
                onClick={() => addMoves(1)}
                className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-800/70 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-500"
              >
                <Plus className="h-3.5 w-3.5" />
                Add 1 Move
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[10.5px] font-mono uppercase tracking-wider text-slate-500">
                Presets:
              </span>
              {([3, 5, 7, 9] as const).map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setDraft(getPresetMoves(size))}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1 font-mono text-xs font-bold transition ${
                    draft.length === size
                      ? 'border-purple-400/60 bg-purple-500/20 text-purple-200'
                      : 'border-slate-700/70 bg-slate-900/60 text-slate-400 hover:border-slate-500 hover:text-white'
                  }`}
                >
                  {size}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setDraft(getDefaultMoves())}
                title="Reset to Rock / Paper / Scissors"
                className="ml-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-slate-700/70 text-slate-400 transition hover:border-slate-500 hover:text-white"
                aria-label="Reset default moves"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Sortable items */}
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={draft.map((m) => m.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="max-h-[540px] space-y-2.5 overflow-y-auto pr-1">
                {draft.map((move, idx) => (
                  <SortableMoveRow
                    key={move.id}
                    move={move}
                    index={idx}
                    total={draft.length}
                    allMoves={draft}
                    isValidOdd={isValidOdd}
                    isHighlighted={highlightedIdx === idx}
                    onHover={setHighlightedIdx}
                    onRename={handleRename}
                    onRerollName={handleRerollName}
                    onRemove={handleRemove}
                    onMoveUp={(i) => swapIndex(i, i - 1)}
                    onMoveDown={(i) => swapIndex(i, i + 1)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </section>

        {/* Right: Live Nontransitive Graph */}
        <aside className="glass-panel flex flex-col justify-between rounded-3xl p-5 lg:col-span-5">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-200">
                Live Rules Wheel
              </h2>
              <span className="rounded-full bg-slate-800 px-2.5 py-0.5 font-mono text-[10.5px] text-cyan-300">
                Real-time SVG
              </span>
            </div>
            <RulesWheel moves={draft} highlightedIndex={highlightedIdx} />
          </div>

          <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/60 p-3.5 text-xs text-slate-400">
            <p className="font-semibold text-slate-200">How the order decides the rules:</p>
            <p className="mt-1 leading-relaxed">
              In a ring of <strong className="text-white">{draft.length}</strong> moves, move{' '}
              <span className="font-mono text-cyan-300">
                #2 {draft[1]?.name?.trim() || 'Paper'}
              </span>{' '}
              sits right after{' '}
              <span className="font-mono text-slate-200">
                #1 {draft[0]?.name?.trim() || 'Rock'}
              </span>
              , so {draft[1]?.name?.trim() || 'Paper'} beats {draft[0]?.name?.trim() || 'Rock'}. Drag
              any row to rewrite every matchup immediately!
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
