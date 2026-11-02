const test = require('node:test');
const assert = require('node:assert/strict');
const queryString = require('query-string');
const decode = require('decode-uri-component');

test('legacy query-string can use the patched URI decoder through the bridge', () => {
  assert.equal(typeof decode, 'function');
  assert.equal(decode('caf%C3%A9'), 'café');
  const result = queryString.parse('token=a%2B%2F%3D&email=user%40example.test');
  assert.equal(result.token, 'a+/=');
  assert.equal(result.email, 'user@example.test');
});

test('malformed invitation query encoding does not crash parsing', () => {
  assert.doesNotThrow(() => queryString.parse('token=%E0%A4%A'));
});
