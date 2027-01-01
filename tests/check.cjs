const fs = require('node:fs');
const assert = require('node:assert/strict');
const yaml = require('yaml');
const file = 'bilibili-search-purify-plus.user.js';
const read = path => fs.readFileSync(path, 'utf8');
const source = read(file);
new (require('node:vm').Script)(source, { filename: file });
const meta = Object.fromEntries([...source.matchAll(/^\/\/ @(\w+)\s+(.+)$/gm)].map(m => [m[1], m[2].trim()]));
const { version } = require('../package.json');
assert.equal(meta.version, version);
assert.ok(read('CHANGELOG.md').includes(`## ${version}`));
const raw = `https://raw.githubusercontent.com/kaaiyuki117/BiliSift/main/${file}`;
assert.equal(meta.updateURL, raw);
assert.equal(meta.downloadURL, raw);
assert.ok(read('README.md').includes(`](${raw})`));
assert.ok(source.replaceAll('\r','').includes(read('LICENSE').replaceAll('\r','').trim()));
const workflow = yaml.parse(read('.github/workflows/ci.yml'));
assert.equal(workflow.permissions.contents, 'read');
assert.ok(workflow.jobs.check.steps.length);
for (const name of ['bug_report', 'feature_request']) {
  const form = yaml.parse(read(`.github/ISSUE_TEMPLATE/${name}.yml`));
  assert.ok(form.name && form.description && form.body.length);
  const ids = form.body.map(field => field.id).filter(Boolean);
  assert.equal(new Set(ids).size, ids.length);
}
console.log(`PASS: BiliSift ${version}, metadata, MIT notice, YAML`);
