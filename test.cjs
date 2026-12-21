const assert=require('node:assert/strict')
const {repair,convert,convertBatch}=require('./core.js')
const encode=s=>new TextEncoder().encode(s)
const source=encode('\ufeff#!/bin/bash\r\necho café\r\nlast\r')
const copy=source.slice()
const fixed=repair(source)
assert.deepEqual(source,copy)
assert.equal(fixed.pairs,2)
assert.ok(fixed.shebang && fixed.bom)
assert.deepEqual(fixed.data,encode('#!/bin/bash\necho café\nlast\r'))
assert.deepEqual(repair(fixed.data).data,fixed.data)
assert.throws(()=>repair(Uint8Array.of(0)))
assert.throws(()=>repair(Uint8Array.of(255)))
assert.equal(convert('C:\\a b\\x'),'/mnt/c/a b/x')
assert.equal(convert('/mnt/d'),'D:\\')
for(const s of ['C:\\','D:\\資料\\a b','Z:\\a\\b\\'])assert.equal(convert(convert(s)),s)
for(const s of ['a','C:foo','/home/user','/mnt/cat/a'])assert.throws(()=>convert(s))
assert.equal(convert('"C:\\My Folder\\file.txt"'),'/mnt/c/My Folder/file.txt')
assert.equal(convert('"d:/資料/a b"'),'/mnt/d/資料/a b')
assert.equal(convert('"Z:\\"'),'/mnt/z/')
for (const bad of ['"C:/missing', 'C:/extra"', '"C:/a" "D:/b"', '"relative"']) {
  assert.throws(()=>convert(bad))
}
for (const path of ['/mnt/c/../d/file','C:/../tmp','"D:\\a\\..\\..\\x"','/mnt/z/a//./../../b']) {
  assert.throws(()=>convert(path), /drive root/)
}
assert.equal(convert('C:/work/../tmp'), '/mnt/c/work/../tmp')
assert.equal(convert('/mnt/d/.../../tmp'), 'D:\\...\\..\\tmp')
const classic=repair(encode('#!/bin/sh\recho hello\r'))
assert.equal(classic.loneCR,2)
assert.equal(classic.pairs,0)
assert.deepEqual(classic.data,encode('#!/bin/sh\recho hello\r'))
const mixed=repair(encode('a\rb\r\nc\n'))
assert.equal(mixed.loneCR,1)
assert.deepEqual(mixed.data,encode('a\rb\nc\n'))
assert.equal(repair(encode('a\r\n')).loneCR,0)


for (const name of ['a*b', 'a?b', 'a:b', 'a|b', '<file>', 'a\tb', 'a\0b']) {
  for (const path of ['C:/' + name, '"D:/' + name + '"', '/mnt/c/' + name]) {
    assert.throws(() => convert(path))
  }
}
assert.equal(convert('C:/docs/a & b (1).txt'), '/mnt/c/docs/a & b (1).txt')

const paths = 'C:/\u{1f680}\n  \nbad\n/mnt/c/ok\nD:/bad*'
const batch = convertBatch(paths)
assert.equal(batch.canCopy, false)
assert.deepEqual(batch.errors.map(e => e.line), [3, 5])
assert.deepEqual(batch.errors.map(e => paths.slice(e.start, e.end)), ['bad', 'D:/bad*'])
assert.match(batch.output, /^Line 3: /m)
assert.equal(convertBatch(' \n\t').canCopy, false)
assert.deepEqual(convertBatch('C:/One Two\n  \nD:/ok'), {
  output: '/mnt/c/One Two\n\n/mnt/d/ok', errors: [], canCopy: true
})
console.log('All checks passed')

const bash = {quoteForBash: true}
const tricky = "C:/Sam's folder/$HOME & (notes)"
assert.equal(convertBatch(tricky, bash).output, "'/mnt/c/Sam'\\''s folder/$HOME & (notes)'")
assert.equal(convertBatch(tricky).output, "/mnt/c/Sam's folder/$HOME & (notes)")
assert.equal(convertBatch('C:/a b\n\n/mnt/d/x', bash).output, "'/mnt/c/a b'\n\nD:\\x")
assert.equal(convertBatch('C:/ok\nbad', bash).canCopy, false)
