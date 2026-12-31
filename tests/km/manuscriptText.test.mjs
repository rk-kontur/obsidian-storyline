import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from './load.mjs';

const { stripTasks, stripObsidianComments, manuscriptBody } = await load('utils/manuscriptText.ts');

const cases = [
    ['at the start', '- [ ] Why?\n\nHe waits.', 'He waits.'],
    ['at the end', 'He waits.\n\n- [ ] Why?', 'He waits.'],
    ['at the end, final line break stays', 'He waits.\n\n- [ ] Why?\n', 'He waits.\n'],
    ['between two paragraphs', 'One.\n\n- [ ] Why?\n\nTwo.', 'One.\n\nTwo.'],
    ['between two lines', 'One.\n- [ ] Why?\nTwo.', 'One.\nTwo.'],
    ['only tasks', '- [ ] a\n\n- [x] b\n', ''],
    ['several blocks', 'One.\n\n- [ ] a\n\n- [ ] b\n\n\nTwo.', 'One.\n\nTwo.'],
    ['blank lines elsewhere stay', 'One.\n\n\n\nTwo.\n\n- [ ] a\n\nThree.', 'One.\n\n\n\nTwo.\n\nThree.'],
    ['all markers', '- [ ] a\n- [!] b\n- [>] c\n- [x] d\n* [ ] e\n+ [ ] f\n1. [ ] g\n2) [X] h\nText', 'Text'],
    ['empty task', '- [ ]\nText', 'Text'],
    ['nested', '- [ ] a\n\t- [ ] b\n\t\t- [x] c\n\t- plain\n\tcontinued\n  more\nText', 'Text'],
    ['nested after a blank line', '- [ ] a\n\n\t- [ ] b\n\n\tparagraph of the task\n\nText', 'Text'],
    ['below a plain item', '- a\n\t- [ ] b\n\t\t- c\n\t- d\n- e', '- a\n\t- d\n- e'],
    ['plain lists stay', '- a\n\t- b\n1. c\n- [link](x)\n- [[Note]] x\n- [^1] y', '- a\n\t- b\n1. c\n- [link](x)\n- [[Note]] x\n- [^1] y'],
    ['code block stays', '```\n- [ ] a\n\n\n- [ ] b\n```\n- [ ] c\nText', '```\n- [ ] a\n\n\n- [ ] b\n```\nText'],
    ['tilde fence, inner backticks', '~~~md\n```\n- [ ] a\n~~~\n- [ ] b', '~~~md\n```\n- [ ] a\n~~~'],
    ['unclosed code stays', 'A\n```\n- [ ] a', 'A\n```\n- [ ] a'],
    ['code inside a task goes', '- [ ] a\n\t```\n\n\tx\n\t```\nText', 'Text'],
    ['CRLF', 'One.\r\n\r\n- [ ] a\r\n\t- [ ] b\r\n\r\nTwo.\r\n', 'One.\r\n\r\nTwo.\r\n'],
    ['CRLF at the end', 'One.\r\n\r\n- [ ] a', 'One.'],
    ['in a callout', '> [!note] N\n> - [ ] a\n>   more\n> text\n\nText', '> [!note] N\n> text\n\nText'],
    ['dash dialogue and brackets', '- No, he said.\n[ ] no list', '- No, he said.\n[ ] no list'],
];
for (const [name, input, expected] of cases) {
    test(`stripTasks: ${name}`, () => {
        assert.equal(stripTasks(input), expected);
        assert.equal(stripTasks(expected), expected);
    });
}

const comments = [
    ['inline', 'He %%check%% waits.', 'He waits.'],
    ['at the line end', 'He waits. %%check%%\nTwo', 'He waits.\nTwo'],
    ['own line', 'One.\n\n%% note %%\n\nTwo.', 'One.\n\nTwo.'],
    ['block over blank lines', 'One.\n\n%%\na\n\nb\n%%\n\nTwo.', 'One.\n\nTwo.'],
    ['CRLF', 'One.\r\n\r\n%%\r\na\r\n%%\r\n\r\nTwo.', 'One.\r\n\r\nTwo.'],
    ['without an end stays', 'One %% two\nthree', 'One %% two\nthree'],
    ['percent stays', '100 % and 5%', '100 % and 5%'],
    ['code stays', '```mermaid\n%%{init: {}}%%\n```\n`%%a%%` %%b%% c ` d', '```mermaid\n%%{init: {}}%%\n```\n`%%a%%` c ` d'],
    ['no comment, spaces stay', 'a  b\n\n\nc %%', 'a  b\n\n\nc %%'],
];
for (const [name, input, expected] of comments) {
    test(`stripObsidianComments: ${name}`, () => assert.equal(stripObsidianComments(input), expected));
}

test('manuscriptBody: tasks only on request, comments never', () => {
    const body = '- [ ] Why? %%x%%\n\n%%\n- [ ] hidden\n%%\n\nText';
    assert.equal(manuscriptBody(body, false), 'Text');
    assert.equal(manuscriptBody(body, true), '- [ ] Why?\n\nText');
});

test('a long scene stays fast', () => {
    const body = ('He said `x` and waited.\n\n- [ ] a\n\t- [ ] b\n\n').repeat(3000) + '%%x%%';
    const start = Date.now();
    manuscriptBody(body, false);
    assert.ok(Date.now() - start < 1500, `${Date.now() - start} ms`);
});
