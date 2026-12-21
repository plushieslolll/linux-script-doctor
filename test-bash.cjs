// Run with Node and Bash installed. Only fixed test fixtures are passed to Bash.
const assert = require('node:assert/strict')
const {execFileSync} = require('node:child_process')
const {convertBatch} = require('./core.js')

const cases = [
  ['C:/My Project', '/mnt/c/My Project'],
  ["D:/Sam's folder/$HOME", "/mnt/d/Sam's folder/$HOME"],
  ["C:/a''b/rock & roll", "/mnt/c/a''b/rock & roll"],
  ['E:/$(printf expanded)/[abc]', '/mnt/e/$(printf expanded)/[abc]'],
  ['"C:/café/資料"', '/mnt/c/café/資料'],
]

for (const [source, expected] of cases) {
  const {output, errors} = convertBatch(source, {quoteForBash: true})
  assert.deepEqual(errors, [])
  // Preserve argument boundaries so accidental word splitting fails the test.
  const command = 'set -- ' + output + '\nprintf "%s\\0" "$@"'
  const actual = execFileSync('bash', ['--noprofile', '--norc', '-c', command], {
    encoding: 'utf8',
    env: {...process.env, BASH_ENV: ''},
  })
  assert.equal(actual, expected + '\0', source)
}
console.log('Bash preserved all five paths as single literal arguments.')
