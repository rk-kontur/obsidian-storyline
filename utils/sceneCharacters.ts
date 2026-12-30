// ═══════════════════════════════════════════════════════
//  Characters of a scene, including the POV character (fork: storyline-km)
// ═══════════════════════════════════════════════════════
//
// Used for the "hidden by the volume selection" notes of the Characters view.
// Names are compared case-insensitively by link target (linkKey), so
// "[[People/Anna|Annie]]" and "anna" match.

import type { Scene } from '../models/Scene';
import { linkKey } from './linkKey';

/** `characters` plus `pov`, without duplicates (first spelling wins). */
export function sceneCharacterNames(scene: Pick<Scene, 'characters' | 'pov'>): string[] {
    const out: string[] = [];
    const seen = new Set<string>();
    for (const name of [...(scene.characters ?? []), ...(scene.pov ? [scene.pov] : [])]) {
        const key = linkKey(name);
        if (!key || seen.has(key)) continue;
        seen.add(key);
        out.push(String(name).trim());
    }
    return out;
}
