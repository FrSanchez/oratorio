const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

function buildFixture(t, version = '1.1.0') {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'oratorio-build-'));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  for (const folder of ['scripts', 'css', 'js', 'vendor', 'images']) {
    fs.mkdirSync(path.join(directory, folder));
  }
  for (const file of ['scripts/build.js', 'index.template.html']) {
    fs.copyFileSync(path.join(__dirname, '..', file), path.join(directory, file));
  }
  fs.writeFileSync(path.join(directory, 'package.json'), JSON.stringify({ version }));
  fs.writeFileSync(path.join(directory, 'package-lock.json'), JSON.stringify({
    version, packages: { '': { version } },
  }));
  const read = file => JSON.parse(fs.readFileSync(path.join(directory, file), 'utf8'));
  const build = () => spawnSync(process.execPath, ['scripts/build.js'], { cwd: directory, encoding: 'utf8' });
  return { directory, read, build };
}

test('Each build increments only the patch and uses the same version in both languages', t => {
  const { directory, read, build } = buildFixture(t);
  for (const version of ['1.1.1', '1.1.2']) {
    const result = build();
    assert.equal(result.status, 0, result.stderr);
    assert.equal(read('package.json').version, version);
    assert.equal(read('package-lock.json').version, version);
    assert.equal(read('package-lock.json').packages[''].version, version);
    for (const page of ['dist/index.html', 'dist/en/index.html']) {
      const html = fs.readFileSync(path.join(directory, page), 'utf8');
      assert.ok(html.includes(`<meta name="app-version" content="${version}">`));
      assert.ok(!html.includes('{{VERSION}}'));
    }
  }
  fs.writeFileSync(path.join(directory, 'package.json'), JSON.stringify({ version: '2.3.9' }));
  assert.equal(build().status, 0);
  assert.equal(read('package.json').version, '2.3.10');
});

test('A failed build leaves the saved version unchanged', t => {
  const { directory, read, build } = buildFixture(t);
  fs.unlinkSync(path.join(directory, 'index.template.html'));
  assert.notEqual(build().status, 0);
  assert.equal(read('package.json').version, '1.1.0');
  assert.equal(read('package-lock.json').version, '1.1.0');
});
