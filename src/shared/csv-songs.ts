// Historia H5.3 · Importar y exportar CSV (Unidad 3).
//
// Adaptación a Rizumu Player:
//   La importación CSV se usa para carga masiva de canciones al catálogo
//   (por ejemplo, importar 1.000 pistas desde un archivo o lote) validando
//   cada fila y devolviendo errores con su número de línea exacto. La
//   exportación CSV genera reportes descargables/guardables del catálogo o
//   de las canciones actuales (a diferencia de la "cola" en memoria, que es
//   la estructura FIFO para reproducción inmediata).

export interface CsvSongInput {
    title: string;
    artist: string;
    album?: string;
    durationSec: number;
    genre?: string;
}

export interface CsvImportError {
    line: number; // 1-based, incluyendo cabecera
    field?: keyof CsvSongInput | 'row';
    message: string;
}

export interface CsvImportResult {
    valid: CsvSongInput[];
    errors: CsvImportError[];
    totalRows: number;
}

const EXPECTED_HEADERS = ['title', 'artist', 'album', 'durationSec', 'genre'] as const;

function parseCsvLine(line: string): string[] {
    const fields: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i += 1) {
        const ch = line[i];

        if (inQuotes) {
            if (ch === '"') {
                if (line[i + 1] === '"') {
                    current += '"';
                    i += 1;
                } else {
                    inQuotes = false;
                }
            } else {
                current += ch;
            }
        } else if (ch === '"') {
            inQuotes = true;
        } else if (ch === ',') {
            fields.push(current);
            current = '';
        } else {
            current += ch;
        }
    }

    fields.push(current);
    return fields;
}

function escapeCsvField(value: string | number | undefined): string {
    const str = value === undefined ? '' : String(value);
    if (/[",\r\n]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
}

function splitCsvRecords(csvText: string): string[] {
    const normalized = csvText.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    const records: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < normalized.length; i += 1) {
        const ch = normalized[i];

        if (inQuotes) {
            if (ch === '"') {
                if (normalized[i + 1] === '"') {
                    current += '"';
                    current += '"';
                    i += 1;
                } else {
                    inQuotes = false;
                    current += ch;
                }
            } else {
                current += ch;
            }
        } else if (ch === '"') {
            inQuotes = true;
            current += ch;
        } else if (ch === '\n') {
            records.push(current);
            current = '';
        } else {
            current += ch;
        }
    }

    if (current.length > 0 || records.length === 0) {
        records.push(current);
    }

    if (records.length > 0 && records[records.length - 1] === '') {
        records.pop();
    }

    return records;
}

export function importSongsCsv(csvText: string): CsvImportResult {
    const rawLines = splitCsvRecords(csvText);

    if (rawLines.length === 0) {
        return {
            valid: [],
            errors: [{ line: 1, field: 'row', message: 'El archivo CSV está vacío' }],
            totalRows: 0,
        };
    }

    const headerLine = rawLines[0] ?? '';
    const headers = parseCsvLine(headerLine).map((h) => h.trim());
    const hasValidHeader =
        headers.length === EXPECTED_HEADERS.length &&
        EXPECTED_HEADERS.every((expected, idx) => headers[idx] === expected);

    if (!hasValidHeader) {
        return {
            valid: [],
            errors: [
                {
                    line: 1,
                    field: 'row',
                    message: `Cabecera inválida. Se esperaba: ${EXPECTED_HEADERS.join(',')}`,
                },
            ],
            totalRows: Math.max(0, rawLines.length - 1),
        };
    }

    const valid: CsvSongInput[] = [];
    const errors: CsvImportError[] = [];

    for (let i = 1; i < rawLines.length; i += 1) {
        const lineNumber = i + 1;
        const line = rawLines[i] ?? '';

        if (line.trim() === '') {
            errors.push({ line: lineNumber, field: 'row', message: 'Fila vacía' });
            continue;
        }

        const cols = parseCsvLine(line);
        if (cols.length !== EXPECTED_HEADERS.length) {
            errors.push({
                line: lineNumber,
                field: 'row',
                message: `Número de columnas inválido (${cols.length} de ${EXPECTED_HEADERS.length})`,
            });
            continue;
        }

        const title = (cols[0] ?? '').trim();
        const artist = (cols[1] ?? '').trim();
        const album = (cols[2] ?? '').trim() || undefined;
        const durationRaw = (cols[3] ?? '').trim();
        const genre = (cols[4] ?? '').trim() || undefined;

        let rowHasError = false;

        if (!title) {
            errors.push({ line: lineNumber, field: 'title', message: 'El título es obligatorio' });
            rowHasError = true;
        }
        if (!artist) {
            errors.push({ line: lineNumber, field: 'artist', message: 'El artista es obligatorio' });
            rowHasError = true;
        }

        const durationSec = Number(durationRaw);
        if (!durationRaw || !Number.isFinite(durationSec) || durationSec <= 0) {
            errors.push({
                line: lineNumber,
                field: 'durationSec',
                message: 'durationSec debe ser un número mayor que 0',
            });
            rowHasError = true;
        }

        if (!rowHasError) {
            valid.push({ title, artist, album, durationSec, genre });
        }
    }

    return {
        valid,
        errors,
        totalRows: rawLines.length - 1,
    };
}

export function exportSongsCsv(songs: CsvSongInput[]): string {
    const header = EXPECTED_HEADERS.join(',');
    const rows = songs.map((song) =>
        [
            escapeCsvField(song.title),
            escapeCsvField(song.artist),
            escapeCsvField(song.album),
            escapeCsvField(song.durationSec),
            escapeCsvField(song.genre),
        ].join(','),
    );

    return [header, ...rows].join('\n') + (rows.length > 0 ? '\n' : '');
}
