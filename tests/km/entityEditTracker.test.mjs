import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from './load.mjs';

const { EntityEditTracker } = await load('utils/entityEditTracker.ts');

function setup() {
    const events = [];
    const files = new Map([['A.md', { filePath: 'A.md', goal: 'old', relations: [] }], ['B.md', { filePath: 'B.md' }]]);
    const manager = new Map([...files].map(([k, v]) => [k, { ...v }]));
    const tracker = new EntityEditTracker((path, editing) => events.push(`${path} ${editing}`));
    const view = () => {
        const state = { focus: false, flushed: 0 };
        const session = tracker.open({
            hasFocus: () => state.focus,
            stored: path => manager.get(path),
            reload: async path => { manager.set(path, { ...files.get(path) }); },
            flush: async () => { state.flushed++; },
        });
        return { state, session };
    };
    const write = draft => { files.set(draft.filePath, { ...draft }); manager.set(draft.filePath, { ...draft }); };
    return { events, files, manager, tracker, view, write };
}

test('an open entry is not being edited', () => {
    const { events, tracker, view } = setup();
    view().session.show({ filePath: 'A.md' });
    assert.equal(tracker.isEditing('A.md'), false);
    assert.deepEqual(events, []);
});

test('focus, unsaved, saved, field left', async () => {
    const { events, tracker, view, write } = setup();
    const { state, session } = view();
    const draft = { filePath: 'A.md', goal: 'old' };
    session.show(draft);
    state.focus = true;
    tracker.update();
    draft.goal = 'new';
    session.edited(draft);
    state.focus = false;
    tracker.update();
    assert.equal(tracker.isEditing('A.md'), true, 'unsaved');
    const saved = session.saving(draft);
    write(draft);
    await saved();
    assert.equal(tracker.isEditing('A.md'), false);
    assert.deepEqual(events, ['A.md true', 'A.md false']);
    assert.equal(session.isOutdated(), false, 'own save');
});

test('typing during a save stays unsaved, a failed save too', async () => {
    const { tracker, view, write } = setup();
    const { session } = view();
    const draft = { filePath: 'A.md' };
    session.show(draft);
    session.edited(draft);
    const saved = session.saving(draft);
    session.edited(draft);
    write(draft);
    await saved();
    assert.equal(tracker.isEditing('A.md'), true);
    session.saving(draft); // never reported as done
    assert.equal(tracker.isEditing('A.md'), true);
});

test('another entry is chosen while the first is unsaved', async () => {
    const { events, tracker, view, write } = setup();
    const { state, session } = view();
    const a = { filePath: 'A.md' };
    session.show(a);
    session.edited(a);
    const saved = session.saving(a);
    session.show(null);
    session.show({ filePath: 'B.md' });
    state.focus = true;
    write(a);
    await saved();
    assert.equal(tracker.isEditing('A.md'), false);
    assert.equal(tracker.isEditing('B.md'), true);
    assert.deepEqual([...events].sort(), ['A.md false', 'A.md true', 'B.md true']);
});

test('two views of one entry count once', () => {
    const { events, tracker, view } = setup();
    const one = view();
    const two = view();
    for (const v of [one, two]) { v.session.show({ filePath: 'A.md' }); v.state.focus = true; }
    tracker.update();
    one.session.close();
    assert.equal(tracker.isEditing('A.md'), true);
    two.session.close();
    assert.deepEqual(events, ['A.md true', 'A.md false']);
});

test('renamed while editing', () => {
    const { events, tracker, view } = setup();
    const { session } = view();
    const draft = { filePath: 'A.md' };
    session.show(draft);
    session.edited(draft);
    draft.filePath = 'C.md';
    assert.equal(tracker.isEditing('C.md'), true);
    assert.deepEqual(events, ['A.md true', 'A.md false', 'C.md true']);
});

test('changed from outside: outdated only while nothing is unsaved', async () => {
    const { manager, view, write } = setup();
    const { session } = view();
    const draft = { filePath: 'A.md', goal: 'mine' };
    session.show(draft);
    session.edited(draft);
    const saved = session.saving(draft);
    write(draft);
    await saved();
    manager.set('A.md', { filePath: 'A.md', goal: 'theirs' });
    assert.equal(session.isOutdated(), true);
    session.edited(draft);
    assert.equal(session.isOutdated(), false);
});

test('view rendered a new draft before the save: outdated only if it shows something else', async () => {
    const { manager, view, write } = setup();
    const { session } = view();
    for (const [fresh, outdated] of [[{ goal: 'new', relations: [] }, false], [{ goal: 'old' }, true]]) {
        manager.set('A.md', { filePath: 'A.md', goal: 'old' });
        const draft = { filePath: 'A.md', goal: 'new' };
        session.show(draft);
        session.edited(draft);
        const saved = session.saving(draft);
        session.show({ filePath: 'A.md', ...fresh });
        write(draft);
        await saved();
        assert.equal(session.isOutdated(), outdated);
    }
});

test('stop saves, then reports the end; nothing afterwards', async () => {
    const { events, tracker, view } = setup();
    const { state, session } = view();
    const draft = { filePath: 'A.md' };
    session.show(draft);
    session.edited(draft);
    await tracker.stop();
    assert.equal(state.flushed, 1);
    session.edited(draft);
    session.close();
    assert.deepEqual(events, ['A.md true', 'A.md false']);
});
