import test from 'node:test';
import assert from 'node:assert/strict';
import {hasDownloadedSprites, loadDownloadedSprites, addDownloadedSprite} from '../src/lib/downloaded-sprites.js';

test('downloaded sprites use only the native Android host and pass the archive bytes to VM', async () => {
    globalThis.window = {location: {origin: 'http://localhost'}, AndroidProjectSaver: {}};
    let requests = [];
    globalThis.fetch = async url => { requests.push(url); return {ok: true, json: async () => [], arrayBuffer: async () => new Uint8Array([80, 75]).buffer}; };
    assert.equal(hasDownloadedSprites(), false);
    assert.deepEqual(await loadDownloadedSprites(), []);
    assert.equal(requests.length, 0);
    window.location.origin = 'https://appassets.androidplatform.net';
    assert.equal(hasDownloadedSprites(), true);
    await loadDownloadedSprites();
    let archive;
    await addDownloadedSprite({addSprite: async bytes => { archive = bytes; }}, {name: 'Sprite', downloadedSpriteUrl: 'https://appassets.androidplatform.net/downloaded-sprites/sprite/test.sprite3'});
    assert.deepEqual([...new Uint8Array(archive)], [80, 75]);
    assert.equal(requests[0], 'https://appassets.androidplatform.net/downloaded-sprites/catalog.json');
    globalThis.fetch = async () => ({ok: false, status: 404});
    await assert.rejects(() => addDownloadedSprite({addSprite: () => assert.fail('VM must not receive an HTTP error')}, {name: 'Missing', downloadedSpriteUrl: 'missing'}));
    delete globalThis.window;
});
