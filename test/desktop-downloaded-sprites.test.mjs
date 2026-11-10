import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, writeFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {createRequire} from 'node:module';
const require = createRequire(import.meta.url);
const {createDownloadedSprites} = require('../desktop/downloaded-sprites.cjs');
test('desktop sprite access lists only archives and cannot read outside its folder', async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), 'downloaded-sprite-test-'));
    const api = createDownloadedSprites(root);
    await api.prepare();
    await writeFile(path.join(root, 'cat.sprite3'), new Uint8Array([80, 75]));
    await writeFile(path.join(root, 'note.txt'), 'not a sprite');
    assert.deepEqual(await api.request({op: 'list'}), ['cat.sprite3']);
    assert.deepEqual([...await api.request({op: 'read', name: 'cat.sprite3'})], [80, 75]);
    await assert.rejects(() => api.request({op: 'read', name: '../outside.sprite3'}));
    await assert.rejects(() => api.request({op: 'read', name: 'note.txt'}));
});
