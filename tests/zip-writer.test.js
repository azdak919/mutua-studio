// SPDX-License-Identifier: AGPL-3.0-only
// Structural verification of the store-only ZIP writer used for
// dossier and ODT exports. The reader below is written independently
// of the writer so the test does not verify the code with itself.
'use strict';

const test = require('node:test');
const assert = require('node:assert');
const MutuaZip = require('../web/vendor/mutua-zip.js');

function readU16(bytes, at) { return bytes[at] | (bytes[at + 1] << 8); }
function readU32(bytes, at) {
  return (bytes[at] | (bytes[at + 1] << 8) | (bytes[at + 2] << 16) | (bytes[at + 3] << 24)) >>> 0;
}

/** Minimal independent ZIP reader for store-only archives. */
function parseZip(bytes) {
  const eocdAt = bytes.length - 22;
  assert.strictEqual(readU32(bytes, eocdAt), 0x06054B50, 'EOCD signature');
  const count = readU16(bytes, eocdAt + 10);
  const centralAt = readU32(bytes, eocdAt + 16);
  const entries = [];
  let at = centralAt;
  for (let i = 0; i < count; i++) {
    assert.strictEqual(readU32(bytes, at), 0x02014B50, 'central header signature');
    const method = readU16(bytes, at + 10);
    const crc = readU32(bytes, at + 16);
    const size = readU32(bytes, at + 20);
    const nameLen = readU16(bytes, at + 28);
    const localAt = readU32(bytes, at + 42);
    const name = Buffer.from(bytes.slice(at + 46, at + 46 + nameLen)).toString('utf8');
    assert.strictEqual(readU32(bytes, localAt), 0x04034B50, 'local header signature');
    const localNameLen = readU16(bytes, localAt + 26);
    const localExtraLen = readU16(bytes, localAt + 28);
    const dataAt = localAt + 30 + localNameLen + localExtraLen;
    entries.push({
      name, method, crc, size, localAt,
      data: Buffer.from(bytes.slice(dataAt, dataAt + size)),
    });
    at += 46 + nameLen + readU16(bytes, at + 30) + readU16(bytes, at + 32);
  }
  return entries;
}

/** Reference CRC-32 computed bytewise from the polynomial directly. */
function referenceCrc32(buf) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c & 1) ? ((c >>> 1) ^ 0xEDB88320) : (c >>> 1);
  }
  return (c ^ 0xFFFFFFFF) >>> 0;
}

test('round-trips files with correct content and CRC', async () => {
  const zip = new MutuaZip();
  zip.file('mimetype', 'application/vnd.oasis.opendocument.text', { compression: 'STORE' });
  zip.file('docs/statuts.md', '# Statuts\n\nAccents: coopérative, régie interne. — ✓');
  zip.file('META-INF/manifest.xml', '<?xml version="1.0"?><manifest/>');
  const bytes = await zip.generateAsync({ type: 'uint8array' });
  const entries = parseZip(bytes);

  assert.strictEqual(entries.length, 3);
  assert.strictEqual(entries[0].name, 'mimetype');
  assert.strictEqual(entries[0].localAt, 0, 'ODF: mimetype must be the first entry');
  for (const entry of entries) {
    assert.strictEqual(entry.method, 0, entry.name + ' must be stored, not compressed');
    assert.strictEqual(entry.crc, referenceCrc32(entry.data), entry.name + ' CRC');
  }
  const statuts = entries.find((e) => e.name === 'docs/statuts.md');
  assert.match(statuts.data.toString('utf8'), /coopérative, régie interne/);
});

test('produces a nodebuffer and an empty archive is still well-formed', async () => {
  const buf = await new MutuaZip().generateAsync({ type: 'nodebuffer' });
  assert.ok(Buffer.isBuffer(buf));
  assert.strictEqual(parseZip(new Uint8Array(buf)).length, 0);
});

test('handles UTF-8 entry names', async () => {
  const zip = new MutuaZip();
  zip.file('règlement-régie.md', 'contenu');
  const entries = parseZip(await zip.generateAsync({ type: 'uint8array' }));
  assert.strictEqual(entries[0].name, 'règlement-régie.md');
});
