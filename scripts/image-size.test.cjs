const test = require('node:test');
const assert = require('node:assert/strict');
const { Buffer } = require('node:buffer');
const sizeOf = require('image-size');
const upstream = require('image-size-upstream');
const fs = require('node:fs');

test('legacy Metro image API delegates to the patched parser', () => {
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl6nXQAAAAASUVORK5CYII=',
    'base64',
  );
  assert.equal(typeof sizeOf, 'function');
  assert.equal(sizeOf.default, sizeOf);
  const dimensions = sizeOf(png);
  assert.equal(dimensions.width, 1);
  assert.equal(dimensions.height, 1);
});

test('legacy Metro filesystem asset paths still work with the patched parser', () => {
  const filename = require.resolve('expo-router/assets/unmatched.png');
  assert.deepEqual(sizeOf(filename), upstream.imageSize(fs.readFileSync(filename)));
});
