// ═══════════════════════════════════════════════════════
//  Statistics scope: one volume or all volumes (fork: storyline-km)
// ═══════════════════════════════════════════════════════
//
// Upstream's Statistics already count only the selected volume. Added here:
// the heading, goal and deadline for "All volumes" taken from the volumes, and
// setup/payoff links that cross volume borders.

import type { Scene } from '../models/Scene';
import { Validator } from '../services/Validator';
import type { PlotWarning } from '../services/Validator';
import type { VolumeDef } from './volumeBands';

/** Heading of the Statistics view. */
export function statsHeading(volumes: VolumeDef[], selected: VolumeDef | undefined): string {
    if (selected) return `${selected.title} statistics`;
    return volumes.length ? 'Project statistics (all volumes)' : 'Project statistics';
}

/** Goal of a volume in the unit the project counts in. */
export function volumeGoal(vol: VolumeDef, useCharacters: boolean): number | undefined {
    return useCharacters ? vol.charGoal : vol.wordGoal;
}

/** Sum of all volume goals, or undefined if no volume has a goal. */
export function totalVolumeGoal(volumes: VolumeDef[], useCharacters: boolean): number | undefined {
    const goals = volumes.map(v => volumeGoal(v, useCharacters)).filter((g): g is number => !!g);
    return goals.length ? goals.reduce((a, b) => a + b, 0) : undefined;
}

/** Latest volume deadline (YYYY-MM-DD), or undefined. */
export function latestVolumeDeadline(volumes: VolumeDef[]): string | undefined {
    const ds = volumes.map(v => v.deadline).filter((d): d is string => !!d).sort();
    return ds[ds.length - 1];
}

/**
 * Scoped scenes plus the scenes they are linked to by setup/payoff (from any
 * volume), in project order. Used for the Setup & Payoff map and the Validator
 * so links that cross volume borders are not reported as missing. Partners from
 * other volumes are copies that keep only their links into the scope, so their
 * own links elsewhere are neither drawn nor reported as broken.
 * The Setup/Payoff warnings computed from this agree exactly with the
 * Validator over the whole project (filtered to the scope) as long as scene
 * titles are unique; duplicate titles are ambiguous for links anyway.
 */
export function withLinkPartners(scoped: Scene[], project: Scene[]): Scene[] {
    if (scoped.length === project.length) return scoped;
    const inScope = new Set(scoped.map(s => s.filePath));
    const scopedTitles = new Set(scoped.map(s => s.title));
    // Exactly the Validator's match: parsed link value === raw scene title
    const byTitle = new Map(project.map(s => [s.title, s]));
    const extra = new Set<string>();
    const add = (title: string) => {
        const t = byTitle.get(title);
        if (t && !inScope.has(t.filePath)) extra.add(t.filePath);
    };
    for (const s of scoped) {
        (s.setup_scenes ?? []).forEach(add);
        (s.payoff_scenes ?? []).forEach(add);
    }
    // Scenes of other volumes that point INTO the scope
    for (const s of project) {
        if (inScope.has(s.filePath)) continue;
        if ((s.setup_scenes ?? []).some(t => scopedTitles.has(t)) || (s.payoff_scenes ?? []).some(t => scopedTitles.has(t))) extra.add(s.filePath);
    }
    return project
        .filter(s => inScope.has(s.filePath) || extra.has(s.filePath))
        .map(s => inScope.has(s.filePath) ? s : {
            ...s,
            setup_scenes: s.setup_scenes?.filter(t => scopedTitles.has(t)),
            payoff_scenes: s.payoff_scenes?.filter(t => scopedTitles.has(t)),
        });
}

/** Validator category whose warnings are computed with cross-volume link partners. */
const SETUP_PAYOFF = 'Setup/Payoff';
/** Categories the Validator reports after Setup/Payoff (Validator.validate order). */
const AFTER_SETUP_PAYOFF = ['Structure', 'Pacing'];

/**
 * Validator warnings for the scope.
 * All checks run on the scoped scenes only, so warnings without scene paths
 * ("Plotline X has no scenes in Act N", "Act imbalance") describe the volume.
 * Setup/Payoff is computed with cross-volume link partners (links into other
 * volumes are not "missing") and kept when it involves a scoped scene.
 */
export function validateForScope(
    scoped: Scene[],
    project: Scene[],
    validate: (scenes: Scene[]) => PlotWarning[] = s => Validator.validate(s),
): PlotWarning[] {
    if (scoped.length === project.length) return validate(scoped);
    const inScope = new Set(scoped.map(s => s.filePath));
    const all = validate(scoped);
    const linked = validate(withLinkPartners(scoped, project))
        .filter(w => w.category === SETUP_PAYOFF && (w.scenePaths ?? []).some(p => inScope.has(p)));
    // Keep the Validator's category order: Setup/Payoff goes where it would be
    let at = all.findIndex(w => w.category === SETUP_PAYOFF);
    if (at < 0) at = all.findIndex(w => AFTER_SETUP_PAYOFF.includes(w.category));
    const own = all.filter(w => w.category !== SETUP_PAYOFF);
    if (at < 0) return [...own, ...linked];
    const before = all.slice(0, at).filter(w => w.category !== SETUP_PAYOFF).length;
    return [...own.slice(0, before), ...linked, ...own.slice(before)];
}
