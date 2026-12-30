// ═══════════════════════════════════════════════════════
//  Volume bands and badges (fork: storyline-km)
// ═══════════════════════════════════════════════════════
//
// Volumes themselves (data model, editor, scope) are upstream's
// (utils/volumes.ts, utils/volumeScope.ts, components/VolumesEditor.ts).
// This file only adds what the fork draws on top: the titled band where a
// volume begins, its end, and the volume title in the Subway map.

import type { StoryLineProject } from '../models/StoryLineProject';
import { EPILOGUE_ACT, PROLOGUE_ACT } from './actChapter';
import { getVolumeActNumber } from './volumes';

/** An upstream volume with its optional values cleaned for display and maths. */
export interface VolumeDef {
    id: string;
    title: string;
    acts: number[];
    wordGoal?: number;
    charGoal?: number;
    deadline?: string;
}

function positiveInteger(value: unknown): number | undefined {
    const n = typeof value === 'number' || typeof value === 'string' ? Number(value) : NaN;
    return Number.isSafeInteger(n) && n > 0 ? n : undefined;
}

function isoDate(value: unknown): string | undefined {
    const text = value instanceof Date && Number.isFinite(value.getTime())
        ? value.toISOString().slice(0, 10)
        : typeof value === 'string' ? value.trim().slice(0, 10) : '';
    return /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text)) ? text : undefined;
}

/** Volumes of a project that hold at least one act. */
export function projectVolumes(project: StoryLineProject | null | undefined): VolumeDef[] {
    return (project?.volumes ?? [])
        .map((v, i) => ({
            id: v.id,
            title: v.title.trim() || `Volume ${i + 1}`,
            acts: v.acts,
            wordGoal: positiveInteger(v.wordGoal),
            charGoal: positiveInteger(v.charGoal),
            deadline: isoDate(v.deadline),
        }))
        .filter(v => v.acts.length > 0);
}

/** Volume containing the given act; Prologue, Epilogue and non-numeric acts are in none. */
export function volumeForAct(volumes: VolumeDef[], act: unknown): VolumeDef | undefined {
    const n = getVolumeActNumber(act);
    return n === undefined ? undefined : volumes.find(v => v.acts.includes(n));
}

/** Short volume badge text, e.g. "V2": the number at the end of the title, else the position. */
export function volumeBadgeText(volumes: VolumeDef[], vol: VolumeDef): string {
    const num = vol.title.match(/(\d+)\s*$/)?.[1];
    return `V${num ?? volumes.indexOf(vol) + 1}`;
}

/** Small "V2" badge in a scene card header (Kanban and Corkboard). No-op without volumes. */
export function renderVolumeBadge(parent: HTMLElement, project: StoryLineProject | null | undefined, act: unknown): void {
    const volumes = projectVolumes(project);
    const vol = volumeForAct(volumes, act);
    if (!vol) return;
    parent.createSpan({ cls: 'sl-km-volume-badge', text: volumeBadgeText(volumes, vol), attr: { title: vol.title } });
}

/**
 * Tracks the current volume while a view renders act dividers in order and
 * emits a volume band whenever a new volume starts.
 */
export class VolumeDividerTracker {
    private lastId: string | null = null;

    /**
     * `opts.bandEnd` (opt-in): an act outside every volume (Prologue,
     * Epilogue, "No Act", non-numeric or unassigned acts) after a volume
     * ends the band with an unlabelled separator, so it is not drawn inside
     * the last volume's band. A later volume act starts its band again.
     */
    constructor(private volumes: VolumeDef[], private opts: { bandEnd?: boolean } = {}) {}

    get active(): boolean {
        return this.volumes.length > 0;
    }

    /** Returns the volume if `act` starts a new volume, else undefined. */
    next(act: number | string | undefined): VolumeDef | undefined {
        if (!this.active) return undefined;
        const vol = volumeForAct(this.volumes, act);
        if (!vol || vol.id === this.lastId) return undefined;
        this.lastId = vol.id;
        return vol;
    }

    /**
     * Like next(), but with `bandEnd` returns 'end' when an act outside every
     * volume follows a volume (the band ends there).
     */
    advance(act: number | string | undefined): VolumeDef | 'end' | undefined {
        if (this.opts.bandEnd && this.active && this.lastId !== null && !volumeForAct(this.volumes, act)) {
            this.lastId = null;
            return 'end';
        }
        return this.next(act);
    }

    /** Render an HTML volume band before the act divider if a new volume starts; returns the band. */
    renderBefore(parent: HTMLElement, act: number | string | undefined, gridColumn?: string): HTMLElement | undefined {
        const step = this.advance(act);
        return step ? renderVolumeStep(parent, step, gridColumn) : undefined;
    }

    /**
     * Kanban: render a vertical volume band before an act column if a new
     * volume starts, or (with `bandEnd`) an unlabelled end band before a
     * column outside every volume.
     */
    renderColumnBefore(parent: HTMLElement, act: number | string | undefined): void {
        const step = this.advance(act);
        if (step === 'end') parent.createDiv('sl-km-volume-column sl-km-volume-end');
        else if (step) renderVolumeColumnDivider(parent, step);
    }

    /**
     * Render the band of a given volume (e.g. a volume without scenes, which
     * has no act divider) unless it is the current one; returns the band.
     */
    renderVolume(parent: HTMLElement, vol: VolumeDef, gridColumn?: string): HTMLElement | undefined {
        if (!this.active || vol.id === this.lastId) return undefined;
        this.lastId = vol.id;
        return renderVolumeStep(parent, vol, gridColumn);
    }
}

/**
 * Subway map: solid vertical line between act columns where a volume starts
 * or (band end) where an act outside every volume follows a volume. The
 * volume title itself is part of the act label (setSubwayActLabel).
 */
export function drawSubwayVolumeMarker(
    svg: SVGSVGElement,
    doc: Document,
    opts: { x: number; y1: number; y2: number },
): void {
    const line = doc.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', String(opts.x));
    line.setAttribute('y1', String(opts.y1));
    line.setAttribute('x2', String(opts.x));
    line.setAttribute('y2', String(opts.y2));
    line.setAttribute('stroke', 'var(--text-muted)');
    line.setAttribute('stroke-width', '4');
    svg.appendChild(line);
}

/** Rough width of bold upper-case text (when the SVG cannot measure, e.g. not rendered yet). */
function estimateTextWidth(text: string, fontSize: number): number {
    return text.length * fontSize * 0.68;
}

/** Width of the text element's current content: measured if possible, else estimated. */
function textWidth(el: SVGTextContentElement, text: string, fontSize: number): number {
    let measured = 0;
    try { measured = el.getComputedTextLength(); } catch { measured = 0; }
    return measured > 0 ? measured : estimateTextWidth(text, fontSize);
}

/**
 * Set `el`'s text, shortened with "…" until it fits `maxWidth`. Returns true
 * if shortened. One fit test for the full text; the cut is found by binary
 * search (few measurements, each one forces a layout).
 */
function setFittedText(el: SVGTextContentElement, text: string, maxWidth: number, fontSize: number): boolean {
    el.textContent = text;
    if (textWidth(el, text, fontSize) <= maxWidth) return false;
    const cut = (n: number) => text.slice(0, n).trimEnd() + '…';
    // Longest prefix length in [1, text.length - 1] whose shortened form fits; 1 if none does
    let lo = 1;
    let hi = text.length - 1;
    while (lo < hi) {
        const mid = Math.ceil((lo + hi) / 2);
        el.textContent = cut(mid);
        if (textWidth(el, cut(mid), fontSize) <= maxWidth) lo = mid;
        else hi = mid - 1;
    }
    el.textContent = cut(lo);
    return true;
}

/**
 * Subway act label with the volume title, e.g. "VOLUME 1 ACT 1". If the
 * label is wider than the act's columns (`maxWidth`), the volume title moves
 * onto its own line above the act label; a line that still does not fit is
 * shortened with "…" and the full label is shown as the tooltip. Acts
 * outside every volume get upstream's label unchanged.
 */
export function setSubwayActLabel(
    label: SVGTextElement,
    doc: Document,
    opts: { volumeTitle?: string; actLabel: string; maxWidth: number; fontSize: number; lineHeight: number },
): void {
    const svgNS = 'http://www.w3.org/2000/svg';
    const act = opts.actLabel.toUpperCase();
    const vol = (opts.volumeTitle ?? '').toUpperCase();
    if (!vol) {
        label.textContent = act; // act outside every volume: upstream's label, unchanged
        return;
    }
    const full = `${vol} ${act}`;
    label.textContent = full;
    if (textWidth(label, full, opts.fontSize) <= opts.maxWidth) return; // one fit test: fits on one line
    label.textContent = '';
    const x = label.getAttribute('x') ?? '0';
    const volLine = doc.createElementNS(svgNS, 'tspan');
    volLine.setAttribute('x', x);
    volLine.setAttribute('dy', String(-opts.lineHeight));
    label.appendChild(volLine);
    const actLine = doc.createElementNS(svgNS, 'tspan');
    actLine.setAttribute('x', x);
    actLine.setAttribute('dy', String(opts.lineHeight));
    label.appendChild(actLine);
    let shortened = setFittedText(volLine, vol, opts.maxWidth, opts.fontSize);
    shortened = setFittedText(actLine, act, opts.maxWidth, opts.fontSize) || shortened;
    if (shortened) {
        const title = doc.createElementNS(svgNS, 'title');
        title.textContent = full;
        label.appendChild(title);
    }
}

/**
 * Render one step of a VolumeDividerTracker: the labelled band of a volume,
 * or (for 'end') the unlabelled band end. Returns the element.
 */
export function renderVolumeStep(parent: HTMLElement, step: VolumeDef | 'end', gridColumn?: string): HTMLElement {
    const band = parent.createDiv(step === 'end' ? 'sl-km-volume-divider sl-km-volume-end' : 'sl-km-volume-divider');
    if (gridColumn) band.setCssStyles({ gridColumn });
    if (step !== 'end') band.createSpan({ cls: 'sl-km-volume-divider-label', text: step.title });
    return band;
}

/**
 * Kanban helper: a narrow vertical band with the volume title, inserted
 * between act columns where a new volume starts.
 */
export function renderVolumeColumnDivider(parent: HTMLElement, vol: VolumeDef): void {
    const band = parent.createDiv('sl-km-volume-column');
    band.setAttribute('title', vol.title);
    band.createSpan({ cls: 'sl-km-volume-column-label', text: vol.title });
}

/**
 * Act number from a Kanban act column key, as upstream's getActDisplayLabel
 * builds it: "Act 5" (also for "05"), "100", "Prologue", "Epilogue".
 * Other keys ("No Act", "Part 5", "1.1.2") are no numeric act and belong to
 * no volume, like their scenes under actNumber.
 */
export function actFromColumnKey(key: string): number | undefined {
    const k = key.trim().toLowerCase();
    if (k === 'prologue') return PROLOGUE_ACT;
    if (k === 'epilogue') return EPILOGUE_ACT;
    const m = k.match(/^(?:act\s+)?(\d+(?:\.\d+)?)$/);
    return m ? Number(m[1]) : undefined;
}
