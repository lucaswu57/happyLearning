import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import { randomId, sha256Hex } from '../src/crypto.js';

const originalCrypto = Object.getOwnPropertyDescriptor(globalThis, 'crypto');
const vectors = [
  new TextEncoder().encode(''),
  new TextEncoder().encode('固定盐值:2468'),
  ...[55, 56, 63, 64, 65, 1024 * 1024].map(length =>
    Uint8Array.from({ length }, (_, index) => index % 256)),
];
try {
  for (const fallback of [false, true]) {
    Object.defineProperty(globalThis, 'crypto', {
      configurable: true,
      value: fallback ? { getRandomValues: webcrypto.getRandomValues.bind(webcrypto) } : webcrypto,
    });
    for (const vector of vectors) {
      const expected = createHash('sha256').update(vector).digest('hex');
      assert.equal(await sha256Hex(vector), expected);
      assert.equal(await sha256Hex(vector.buffer), expected);
    }
    const ids = Array.from({ length: 1000 }, randomId);
    assert.equal(new Set(ids).size, ids.length);
    for (const id of ids) assert.match(id, /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/);
    console.log(`PASS ${fallback ? 'HTTP fallback' : 'native crypto'}: SHA-256 compatibility and UUID v4`);
  }
} finally {
  if (originalCrypto) Object.defineProperty(globalThis, 'crypto', originalCrypto);
  else delete globalThis.crypto;
}
