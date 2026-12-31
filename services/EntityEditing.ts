// ═══════════════════════════════════════════════════════
//  Connects the entity views with the edit tracker (fork: storyline-km)
// ═══════════════════════════════════════════════════════
//
// For other plugins: `isEntityBeingEdited(path)` on the plugin instance and the
// workspace event "storyline-km:entity-editing" (path: string, editing: boolean).

import { TFile, type ItemView } from 'obsidian';
import type { Draft, EntityEditSession, EntityEditTracker } from '../utils/entityEditTracker';

export { EntityEditTracker, type EntityEditSession } from '../utils/entityEditTracker';

export const ENTITY_EDITING_EVENT = 'storyline-km:entity-editing';

const FIELDS = 'input, textarea, select, [contenteditable="true"]';

/** Starts watching one view. `formSelector` is the part with the fields of the entry (not search, sorting or toolbar). */
export function watchEntityEditing<T extends Draft>(
    view: ItemView,
    tracker: EntityEditTracker,
    root: HTMLElement,
    formSelector: string,
    manager: { updateFile(content: string, filePath: string): boolean },
    stored: (path: string) => unknown,
    flush: () => Promise<void>,
): EntityEditSession<T> {
    const session = tracker.open<T>({
        hasFocus: () => {
            // The view can sit in a window of its own. A window in the background
            // keeps its active element, but nobody is typing there.
            const doc = root.ownerDocument;
            const field = doc.activeElement;
            return !!field && doc.hasFocus() && root.contains(field) && field.matches(FIELDS) && !!field.closest(formSelector);
        },
        stored,
        reload: async path => {
            const file = view.app.vault.getAbstractFileByPath(path);
            if (file instanceof TFile) manager.updateFile(await view.app.vault.read(file), path);
        },
        flush,
    });
    view.registerDomEvent(root, 'focusin', () => tracker.update());
    // Wait until the next field has the focus, so moving between fields is one edit.
    view.registerDomEvent(root, 'focusout', () => { window.setTimeout(() => tracker.update(), 0); });
    view.registerEvent(view.app.workspace.on('active-leaf-change', () => tracker.update()));
    return session;
}
