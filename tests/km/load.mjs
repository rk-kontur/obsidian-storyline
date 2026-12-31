// Bundles a TypeScript module without Obsidian imports in memory and imports it.
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

export async function load(path) {
    const result = await build({
        entryPoints: [fileURLToPath(new URL(`../../${path}`, import.meta.url))],
        bundle: true,
        format: 'esm',
        write: false,
    });
    return import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString('base64')}`);
}
