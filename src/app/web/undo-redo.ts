import { Stack } from '../../shared/structures/stack.js';

export interface UndoableAction {
    label: string;
    undo: () => void;
    redo: () => void;
}

export class UndoRedoManager {
    #undoStack = new Stack<UndoableAction>();
    #redoStack = new Stack<UndoableAction>();

    record(action: UndoableAction): void {
        this.#undoStack.push(action);
        this.#redoStack.clear();
    }

    undo(): boolean {
        const action = this.#undoStack.pop();
        if (!action) return false;
        action.undo();
        this.#redoStack.push(action);
        return true;
    }

    redo(): boolean {
        const action = this.#redoStack.pop();
        if (!action) return false;
        action.redo();
        this.#undoStack.push(action);
        return true;
    }

    get canUndo(): boolean {
        return !this.#undoStack.isEmpty();
    }

    get canRedo(): boolean {
        return !this.#redoStack.isEmpty();
    }

    clear(): void {
        this.#undoStack.clear();
        this.#redoStack.clear();
    }
}

export function bindUndoRedoShortcuts(
    manager: UndoRedoManager,
    onAfterChange?: () => void,
): () => void {
    const handleKeyDown = (event: KeyboardEvent) => {
        const target = event.target as HTMLElement | null;
        const isEditingText =
            target?.tagName === 'INPUT' ||
            target?.tagName === 'TEXTAREA' ||
            target?.isContentEditable;

        if (isEditingText) return;

        const modifier = event.ctrlKey || event.metaKey;
        if (!modifier) return;

        const key = event.key.toLowerCase();

        if (key === 'z' && !event.shiftKey) {
            if (manager.undo()) {
                event.preventDefault();
                onAfterChange?.();
            }
            return;
        }

        if (key === 'y' || (key === 'z' && event.shiftKey)) {
            if (manager.redo()) {
                event.preventDefault();
                onAfterChange?.();
            }
        }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
}
