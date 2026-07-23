/**
 * SPDX-License-Identifier: AGPL-3.0-only
 */
/**
 * MutuaZip — minimal ZIP writer (store method only, no compression).
 *
 * Purpose: dossier and ODT exports must work offline from static hosting
 * with zero external dependencies. Implements the JSZip API subset used
 * by Mutua Studio: `new MutuaZip()`, `.file(name, content)`,
 * `.generateAsync({ type: 'blob' | 'nodebuffer' | 'uint8array' })`.
 *
 * Entries are written in insertion order and never compressed, which
 * satisfies the ODF requirement that `mimetype` be the first entry,
 * stored uncompressed.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) {
    root.MutuaZip = api;
    // Drop-in for the JSZip API subset Studio uses.
    if (!root.JSZip) root.JSZip = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const CRC_TABLE = (function () {
    const table = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      table[n] = c >>> 0;
    }
    return table;
  })();

  function crc32(bytes) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) {
      c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    }
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  function toBytes(content) {
    if (content instanceof Uint8Array) return content;
    if (typeof ArrayBuffer !== 'undefined' && content instanceof ArrayBuffer) {
      return new Uint8Array(content);
    }
    return new TextEncoder().encode(String(content == null ? '' : content));
  }

  /** DOS date/time pair for ZIP headers (2-second resolution). */
  function dosDateTime(date) {
    const d = date || new Date();
    const year = Math.max(1980, d.getFullYear());
    return {
      time: (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1),
      date: ((year - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(),
    };
  }

  function MutuaZip() {
    if (!(this instanceof MutuaZip)) return new MutuaZip();
    this._entries = [];
  }

  MutuaZip.prototype.file = function (name, content, _opts) {
    if (!name) throw new Error('MutuaZip: entry name required');
    this._entries.push({ name: String(name), bytes: toBytes(content) });
    return this;
  };

  MutuaZip.prototype._build = function () {
    const encoder = new TextEncoder();
    const now = dosDateTime();
    const chunks = [];
    const central = [];
    let offset = 0;

    function u16(v) { return [v & 0xFF, (v >>> 8) & 0xFF]; }
    function u32(v) { return [v & 0xFF, (v >>> 8) & 0xFF, (v >>> 16) & 0xFF, (v >>> 24) & 0xFF]; }

    this._entries.forEach(function (entry) {
      const nameBytes = encoder.encode(entry.name);
      const crc = crc32(entry.bytes);
      const size = entry.bytes.length;
      // Local file header: store (method 0), UTF-8 name flag (bit 11).
      const local = new Uint8Array(30 + nameBytes.length + size);
      local.set([].concat(
        u32(0x04034B50), u16(20), u16(0x0800), u16(0),
        u16(now.time), u16(now.date),
        u32(crc), u32(size), u32(size),
        u16(nameBytes.length), u16(0)
      ), 0);
      local.set(nameBytes, 30);
      local.set(entry.bytes, 30 + nameBytes.length);
      chunks.push(local);
      central.push({ nameBytes: nameBytes, crc: crc, size: size, offset: offset });
      offset += local.length;
    });

    const centralStart = offset;
    central.forEach(function (rec) {
      const header = new Uint8Array(46 + rec.nameBytes.length);
      header.set([].concat(
        u32(0x02014B50), u16(20), u16(20), u16(0x0800), u16(0),
        u16(now.time), u16(now.date),
        u32(rec.crc), u32(rec.size), u32(rec.size),
        u16(rec.nameBytes.length), u16(0), u16(0), u16(0), u16(0),
        u32(0), u32(rec.offset)
      ), 0);
      header.set(rec.nameBytes, 46);
      chunks.push(header);
      offset += header.length;
    });

    const eocd = new Uint8Array(22);
    eocd.set([].concat(
      u32(0x06054B50), u16(0), u16(0),
      u16(central.length), u16(central.length),
      u32(offset - centralStart), u32(centralStart), u16(0)
    ), 0);
    chunks.push(eocd);

    const total = new Uint8Array(offset + 22);
    let cursor = 0;
    chunks.forEach(function (chunk) { total.set(chunk, cursor); cursor += chunk.length; });
    return total;
  };

  MutuaZip.prototype.generateAsync = function (options) {
    const type = (options && options.type) || 'blob';
    const bytes = this._build();
    if (type === 'uint8array') return Promise.resolve(bytes);
    if (type === 'nodebuffer') {
      return Promise.resolve(typeof Buffer !== 'undefined' ? Buffer.from(bytes) : bytes);
    }
    if (type === 'blob') {
      return Promise.resolve(new Blob([bytes], { type: 'application/zip' }));
    }
    return Promise.reject(new Error('MutuaZip: unsupported output type ' + type));
  };

  return MutuaZip;
});
