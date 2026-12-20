// Punto de entrada del frontend. Solo arranca las pantallas de cada funcionalidad;
// la lógica de cada una vive en su propia carpeta (src/tasks, src/sales, src/products…).
import { UndoRedoManager, bindUndoRedoShortcuts } from './undo-redo.js';

interface QueueTrack {
    id: string;
    title: string;
    artist: string;
}

const history = new UndoRedoManager();

let queue: QueueTrack[] = [
    { id: 't-1', title: 'Neon Grid', artist: 'Kana Loop' },
    { id: 't-2', title: 'Midnight Bus', artist: 'Sora 88' },
    { id: 't-3', title: 'Glass Rain', artist: 'Rizumu Lab' },
];

let trackCounter = 4;

const root =
    document.querySelector<HTMLElement>('#app') ??
    (() => {
        const el = document.createElement('div');
        el.id = 'app';
        document.body.appendChild(el);
        return el;
    })();

function insertTrackAt(track: QueueTrack, index: number): void {
    const safeIndex = Math.max(0, Math.min(index, queue.length));
    queue = [...queue.slice(0, safeIndex), track, ...queue.slice(safeIndex)];
}

function removeTrackById(id: string): QueueTrack | undefined {
    const index = queue.findIndex((item) => item.id === id);
    if (index === -1) return undefined;
    const [removed] = queue.splice(index, 1);
    queue = [...queue];
    return removed;
}

function addTrack(): void {
    const newTrack: QueueTrack = {
        id: `t-${trackCounter++}`,
        title: `Demo Track ${trackCounter - 1}`,
        artist: 'Rizumu Player',
    };
    const targetIndex = queue.length;

    insertTrackAt(newTrack, targetIndex);

    history.record({
        label: `Agregar ${newTrack.title}`,
        undo: () => {
            removeTrackById(newTrack.id);
        },
        redo: () => {
            insertTrackAt(newTrack, targetIndex);
        },
    });

    render();
}

function removeTrack(id: string): void {
    const previousIndex = queue.findIndex((item) => item.id === id);
    if (previousIndex === -1) return;

    const removed = queue[previousIndex];
    removeTrackById(id);

    history.record({
        label: `Quitar ${removed.title}`,
        undo: () => {
            insertTrackAt(removed, previousIndex);
        },
        redo: () => {
            removeTrackById(removed.id);
        },
    });

    render();
}

function render(): void {
    root.innerHTML = '';

    const heading = document.createElement('h1');
    heading.textContent = 'Rizumu Player — Cola (H3.2 Undo/Redo)';

    const controls = document.createElement('div');
    controls.style.display = 'flex';
    controls.style.gap = '8px';
    controls.style.marginBottom = '12px';

    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.textContent = '+ Agregar canción';
    addBtn.addEventListener('click', addTrack);

    const undoBtn = document.createElement('button');
    undoBtn.type = 'button';
    undoBtn.textContent = 'Deshacer (Ctrl+Z)';
    undoBtn.disabled = !history.canUndo;
    undoBtn.addEventListener('click', () => {
        if (history.undo()) render();
    });

    const redoBtn = document.createElement('button');
    redoBtn.type = 'button';
    redoBtn.textContent = 'Rehacer (Ctrl+Y)';
    redoBtn.disabled = !history.canRedo;
    redoBtn.addEventListener('click', () => {
        if (history.redo()) render();
    });

    controls.append(addBtn, undoBtn, redoBtn);

    const list = document.createElement('ul');
    for (const track of queue) {
        const item = document.createElement('li');
        item.style.marginBottom = '6px';

        const label = document.createElement('span');
        label.textContent = `${track.title} — ${track.artist} `;

        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.textContent = 'Quitar';
        removeBtn.addEventListener('click', () => removeTrack(track.id));

        item.append(label, removeBtn);
        list.appendChild(item);
    }

    root.append(heading, controls, list);
}

bindUndoRedoShortcuts(history, render);
render();
