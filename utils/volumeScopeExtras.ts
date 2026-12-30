// ═══════════════════════════════════════════════════════
//  Volume scope helpers (fork: storyline-km)
// ═══════════════════════════════════════════════════════
//
// The selected volume is upstream's (utils/volumeScope.ts), and so is the
// rule which scenes belong to it: scenes in one of its acts, plus scenes
// without a numbered act (no act, Prologue, Epilogue) unless a caller leaves
// them out. These helpers apply that rule in places upstream does not cover.

import type { App } from 'obsidian';
import type SceneCardsPlugin from '../main';
import type { Scene } from '../models/Scene';
import type { StoryLineProject } from '../models/StoryLineProject';
import { getVolumeActNumber } from './volumes';
import { projectVolumes, type VolumeDef } from './volumeBands';
import { filterScenesByVolume, getVolumeScopeId, getVolumeScopeKey } from './volumeScope';

/** The selected volume, undefined for "All volumes" (and for a volume without acts). */
export function scopedVolume(app: App, project: StoryLineProject | null): VolumeDef | undefined {
    const id = getVolumeScopeId(app, project);
    return id ? projectVolumes(project).find(v => v.id === id) : undefined;
}

/** Upstream's membership rule for one act (see filterScenesByVolume). */
export function actInVolume(vol: VolumeDef, act: unknown, includeUnassigned = true): boolean {
    const n = getVolumeActNumber(act);
    return n === undefined ? includeUnassigned : vol.acts.includes(n);
}

/** Scenes of the selected volume (all scenes without a selection). */
export function scopeScenes<T extends Scene>(plugin: SceneCardsPlugin, scenes: T[]): T[] {
    return filterScenesByVolume(plugin.app, plugin.sceneManager.activeProject, scenes);
}

/**
 * "Referenced by" lists: drop scene references outside the selected volume.
 * References from characters, locations and codex entries are kept.
 */
export function scopeSceneRefs<T extends { type: string; filePath: string }>(plugin: SceneCardsPlugin, refs: T[]): T[] {
    const vol = scopedVolume(plugin.app, plugin.sceneManager.activeProject);
    if (!vol) return refs;
    return refs.filter(ref => {
        if (ref.type !== 'scene') return true;
        const scene = plugin.sceneManager.getScene(ref.filePath);
        return !scene || actInVolume(vol, scene.act);
    });
}

/** Restrict a list of act numbers to the selected volume. */
export function scopeActs(app: App, project: StoryLineProject | null, acts: number[]): number[] {
    const vol = scopedVolume(app, project);
    return vol ? acts.filter(a => vol.acts.includes(a)) : acts;
}

/** First act of the selected volume: default act for scenes created while a volume is selected. */
export function defaultActForScope(app: App, project: StoryLineProject | null): number | undefined {
    return scopedVolume(app, project)?.acts[0];
}

/**
 * Reorder helper for views that renumber a global counter from a filtered list
 * (Timeline chronological order): moves `moved` inside the FULL list to the
 * position it got in the filtered list (before `next`, else after `prev`).
 */
export function placeInFullList<T extends { filePath: string }>(full: T[], moved: T, prev: T | undefined, next: T | undefined): T[] {
    const list = full.filter(s => s.filePath !== moved.filePath);
    let idx = list.length;
    if (next) {
        const i = list.findIndex(s => s.filePath === next.filePath);
        if (i >= 0) idx = i;
    } else if (prev) {
        const i = list.findIndex(s => s.filePath === prev.filePath);
        if (i >= 0) idx = i + 1;
    }
    list.splice(idx, 0, moved);
    return list;
}

/**
 * True if the volume selection changed since the last call for this owner (a
 * view), and records the current one. Called in renderView (records what was
 * rendered) and in refresh(), which then bypasses its "just saved" grace
 * window. The first call only records.
 */
const lastScopeKeys = new WeakMap<object, string>();
export function volumeScopeChanged(owner: object, plugin: SceneCardsPlugin): boolean {
    const key = getVolumeScopeKey(plugin.app, plugin.sceneManager.activeProject);
    const prev = lastScopeKeys.get(owner);
    lastScopeKeys.set(owner, key);
    return prev !== undefined && prev !== key;
}
