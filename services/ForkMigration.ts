// ═══════════════════════════════════════════════════════
//  Move data of older fork releases to upstream's format (fork: storyline-km)
// ═══════════════════════════════════════════════════════
//
// Since StoryLine 1.11.21 upstream has its own off page plotlines and its own
// setting for Arc Points in the warnings. Up to 1.11.19-km.39 the fork kept
// both elsewhere:
//
// - project file frontmatter `offPageLines: [mark, politics]`
//     → `offPage: true` on the plotline in System/arcs.json
// - setting `statsWarningsIncludeArcPoints`
//     → `excludeArcPointsFromWarnings` (inverted)

import { TFile } from 'obsidian';
import type SceneCardsPlugin from '../main';

const OFF_PAGE_KEY = 'offPageLines';

/** The fork's plotline tag rule: lower case, spaces become dashes. */
function normalizeTag(name: string): string {
    return name.trim().toLowerCase().replace(/\s+/g, '-');
}

/** A YAML list or a comma separated string. */
export function parseOffPageLines(raw: unknown): string[] {
    const items: unknown[] = Array.isArray(raw) ? raw : typeof raw === 'string' ? raw.split(',') : [];
    const tags = items
        .filter((v): v is string | number => typeof v === 'string' || typeof v === 'number')
        .map(v => normalizeTag(String(v)))
        .filter(Boolean);
    return Array.from(new Set(tags));
}

/** Plotline names to mark: every spelling used in a scene, else the entry itself. */
export function offPagePlotlineNames(lines: string[], sceneTags: string[]): string[] {
    return lines.flatMap(line => {
        const used = sceneTags.filter(tag => normalizeTag(tag) === line);
        return used.length > 0 ? used : [line];
    });
}

/**
 * Take over `offPageLines` of the active project. Call after its scenes and
 * System/arcs.json are loaded. The old key is removed only after arcs.json
 * was read back and holds every plotline; on any error it stays and the next
 * load tries again.
 */
export async function migrateOffPageLines(plugin: SceneCardsPlugin): Promise<void> {
    const project = plugin.sceneManager.activeProject;
    if (!project) return;
    const { app, arcManager } = plugin;
    const file = app.vault.getAbstractFileByPath(project.filePath);
    if (!(file instanceof TFile)) return;
    const lines = parseOffPageLines(app.metadataCache.getFileCache(file)?.frontmatter?.[OFF_PAGE_KEY]);
    if (lines.length === 0) return;
    try {
        const names = offPagePlotlineNames(lines, plugin.sceneManager.queryService.getAllTags());
        const folder = plugin.getProjectSystemFolder();
        if (!await app.vault.adapter.exists(folder)) await app.vault.adapter.mkdir(folder);
        for (const name of names) await arcManager.setOffPage(name, true);
        await arcManager.load();
        if (!names.every(name => arcManager.getByName(name)?.offPage === true)) return;
        await app.fileManager.processFrontMatter(file, (fm: Record<string, unknown>) => {
            delete fm[OFF_PAGE_KEY];
        });
    } catch (e) {
        console.error('StoryLine: could not take over offPageLines', e);
    }
}

/** Take over the fork's Arc Point switch. Returns true if the settings must be saved. */
export function migrateForkSettings(settings: object, stored: unknown): boolean {
    if (!stored || typeof stored !== 'object') return false;
    const old = stored as Record<string, unknown>;
    if (typeof old.statsWarningsIncludeArcPoints !== 'boolean') return false;
    const target = settings as Record<string, unknown>;
    if (typeof old.excludeArcPointsFromWarnings !== 'boolean') {
        target.excludeArcPointsFromWarnings = !old.statsWarningsIncludeArcPoints;
    }
    delete target.statsWarningsIncludeArcPoints;
    return true;
}
