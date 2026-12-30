// ═══════════════════════════════════════════════════════
//  Commands added by the fork (storyline-km)
// ═══════════════════════════════════════════════════════
//
// Registered with one call from main.ts onload: registerForkCommands(this).
// "Manage story structure" is an upstream command since 1.11.21.

import type SceneCardsPlugin from '../main';
import { openVolumesEditor } from '../components/VolumesEditor';

export function registerForkCommands(plugin: SceneCardsPlugin): void {
    plugin.addCommand({
        id: 'manage-volumes',
        name: 'Manage volumes',
        callback: () => openVolumesEditor(plugin),
    });
}
