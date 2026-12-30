// ═══════════════════════════════════════════════════════
//  Volume dropdown (fork: storyline-km)
// ═══════════════════════════════════════════════════════
//
// Upstream's toolbar dropdown "All volumes / Volume 1 / …" (ViewSwitcher),
// moved here so that it can also be used in the Navigator and stays current:
// Board, Plot Grid and Navigator do not rebuild their toolbar on refresh, so
// without this their dropdown keeps an old volume list or selection.

import type SceneCardsPlugin from '../main';
import { getVolumeScopeId, getVolumeScopeKey, setVolumeScopeId } from '../utils/volumeScope';
import { attachTooltip } from './Tooltip';

const selects = new Set<{ el: HTMLSelectElement; attached: boolean }>();

function syncSelect(plugin: SceneCardsPlugin, el: HTMLSelectElement): void {
    const project = plugin.sceneManager?.activeProject ?? null;
    const wanted = [{ value: '', text: 'All volumes' },
        ...(project?.volumes ?? []).map(v => ({ value: v.id, text: v.title || v.id }))];
    const same = el.options.length === wanted.length
        && wanted.every((w, i) => el.options[i].value === w.value && el.options[i].text === w.text);
    if (!same) {
        el.empty();
        for (const w of wanted) el.createEl('option', w);
    }
    el.value = getVolumeScopeId(plugin.app, project);
    el.toggle(wanted.length > 1);
}

/** Render the dropdown; hidden while the project has no volumes. */
export function renderVolumeScopeSelect(parent: HTMLElement, plugin: SceneCardsPlugin): void {
    const el = parent.createEl('select', {
        cls: 'dropdown storyline-volume-scope',
        attr: { 'aria-label': 'Volume scope' },
    });
    attachTooltip(el, 'Filter scene views by volume');
    el.addEventListener('change', () => {
        if (setVolumeScopeId(plugin.app, plugin.sceneManager.activeProject, el.value)) void plugin.refreshOpenViews();
        else syncSelect(plugin, el);
    });
    syncSelect(plugin, el);
    for (const entry of selects) if (entry.attached && !entry.el.isConnected) selects.delete(entry); // re-rendered views
    selects.add({ el, attached: parent.isConnected });
}

let lastKey: string | undefined;

/**
 * Bring every open dropdown up to date (called once per refresh of the open
 * views). Returns true if the selected volume changed since the last call,
 * so the views can start at the top.
 */
export function syncVolumeScopeSelects(plugin: SceneCardsPlugin): boolean {
    for (const entry of selects) {
        if (entry.el.isConnected) entry.attached = true;
        else if (entry.attached) { selects.delete(entry); continue; }
        syncSelect(plugin, entry.el);
    }
    const key = getVolumeScopeKey(plugin.app, plugin.sceneManager?.activeProject ?? null);
    const changed = lastKey !== undefined && lastKey !== key;
    lastKey = key;
    return changed;
}
