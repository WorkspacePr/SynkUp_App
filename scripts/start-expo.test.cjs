const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

test('Expo startup preserves proxy and certificate configuration', () => {
  const environment = {
    HTTP_PROXY: 'http://127.0.0.1:9',
    HTTPS_PROXY: 'http://127.0.0.1:9',
    ALL_PROXY: 'http://127.0.0.1:9',
    NODE_EXTRA_CA_CERTS: 'missing-test-certificate.pem',
  };
  const original = { ...environment };
  let captured;
  const localRequire = (name) => {
    assert.equal(name, 'node:child_process');
    return {
      spawn: (...args) => {
        captured = args;
        return { on: () => {} };
      },
    };
  };
  localRequire.resolve = (name) => {
    assert.equal(name, 'expo/bin/cli');
    return 'fixture-expo-cli';
  };
  vm.runInNewContext(fs.readFileSync(require.resolve('./start-expo.cjs'), 'utf8'), {
    require: localRequire,
    process: { env: environment, execPath: 'fixture-node', argv: ['node', 'start-expo.cjs', '--web'] },
  });
  assert.deepEqual(environment, original);
  assert.equal(captured[0], 'fixture-node');
  assert.deepEqual(Array.from(captured[1]), ['fixture-expo-cli', 'start', '--web']);
  assert.equal(captured[2].env, environment);
  assert.equal(captured[2].windowsHide, true);
});
