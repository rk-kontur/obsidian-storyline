// ═══════════════════════════════════════════════════════
//  Which entity is being edited (fork: storyline-km)
// ═══════════════════════════════════════════════════════
//
// Characters, Locations and Codex keep a draft of the open entry in memory and
// save it with a delay. This is the state behind it, without Obsidian and DOM.
// "Being edited" = a field of the entry has the focus, or changes are unsaved.
// An entry that is merely open does not count.

export interface Draft { filePath: string }

export interface EntityEditHooks {
    /** True while a field of the shown entry has the focus */
    hasFocus(): boolean;
    /** The entry as the manager knows it */
    stored(path: string): unknown;
    /** Loads the entry from its file into the manager */
    reload(path: string): Promise<void>;
    /** Writes unsaved changes now */
    flush(): Promise<void>;
}

/** Comparable content; empty fields count as missing, as in the file. */
function content(entity: unknown): string {
    return JSON.stringify(entity, (_key, value: unknown) =>
        value === '' || (Array.isArray(value) && value.length === 0) ? undefined : value) ?? '';
}

/** All open views together: several views may edit the same entry. */
export class EntityEditTracker {
    private sessions = new Set<EntityEditSession<Draft>>();
    private editing = new Set<string>();
    private stopped = false;

    constructor(private readonly notify: (path: string, editing: boolean) => void) {}

    open<T extends Draft>(hooks: EntityEditHooks): EntityEditSession<T> {
        const session = new EntityEditSession<T>(hooks, () => this.update(), () => { this.sessions.delete(session); });
        if (!this.stopped) this.sessions.add(session);
        return session;
    }

    isEditing(path: string): boolean {
        this.update();
        return this.editing.has(path);
    }

    /** Compares with the last known state and reports what changed. */
    update(): void {
        const now = new Set<string>();
        for (const session of this.sessions) for (const path of session.editedPaths()) now.add(path);
        const before = this.editing;
        this.editing = now;
        for (const path of before) if (!now.has(path)) this.notify(path, false);
        for (const path of now) if (!before.has(path)) this.notify(path, true);
    }

    /** Plugin unloads: save what is unsaved, then report the end of every edit. */
    async stop(): Promise<void> {
        this.stopped = true;
        await Promise.all(Array.from(this.sessions, session => session.flush().catch(() => undefined)));
        this.sessions.clear();
        this.update();
    }
}

/** One view: the entry it shows and the entry it still has to save (usually the same). */
export class EntityEditSession<T extends Draft> {
    private shown: T | null = null;
    private shownState = '';
    private unsaved: T | null = null;
    private edits = 0;

    constructor(
        private readonly hooks: EntityEditHooks,
        private readonly changed: () => void,
        private readonly remove: () => void,
    ) {}

    /** The view rendered this draft, or the overview (null). */
    show(draft: T | null): void {
        this.shown = draft;
        this.shownState = draft ? this.storedState(draft) : '';
        this.changed();
    }

    /** The user changed the draft; it will be saved later. */
    edited(draft: T): void {
        this.unsaved = draft;
        this.edits++;
        this.changed();
    }

    /** Call when a save starts, and the returned function when it succeeded. Later edits stay unsaved. */
    saving(draft: T): () => Promise<void> {
        const edits = this.edits;
        return async () => {
            try {
                // If the form shows what was just written, this is the state to compare with.
                // (The view may have rendered a new draft since; then its content decides.)
                if (this.shows(draft)) {
                    await this.hooks.reload(draft.filePath);
                    if (this.shows(draft)) this.shownState = this.storedState(draft);
                }
            } finally {
                if (this.edits === edits) this.unsaved = null;
                this.changed();
            }
        };
    }

    /** True if the entry was changed elsewhere and the form can be rendered again without losing input. */
    isOutdated(): boolean {
        return !!this.shown && !this.unsaved && this.storedState(this.shown) !== this.shownState;
    }

    editedPaths(): string[] {
        const paths: string[] = [];
        if (this.unsaved) paths.push(this.unsaved.filePath);
        if (this.shown && this.hooks.hasFocus()) paths.push(this.shown.filePath);
        return paths;
    }

    flush(): Promise<void> {
        return this.hooks.flush();
    }

    /** The view closes. */
    close(): void {
        this.shown = null;
        this.unsaved = null;
        this.remove();
        this.changed();
    }

    private shows(draft: T): boolean {
        return this.shown === draft || content(this.shown) === content(draft);
    }

    private storedState(draft: T): string {
        return content(this.hooks.stored(draft.filePath));
    }
}
