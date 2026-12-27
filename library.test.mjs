import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, symlinkSync, writeFileSync, readFileSync, mkdirSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { library } from './library.ts'

const id = 'demo/tools/sample'
function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'shelf-'))
  let body = 'First'
  const run = library(root, async url => {
    assert.equal(new URL(url).hostname, 'www.skills.sh')
    if (!body) throw Error('offline')
    return '<meta name="description" content="example"><div class="prose"><p>'+body+'</p></div>'
  })
  return {root, run, change(value){ body = value }}
}
test('install, detect, confirm update and uninstall', async () => {
  const {run,change,root} = fixture()
  await run('install',id)
  assert.equal((await run('list'))[0].id,id)
  await assert.rejects(run('install',id))
  assert.equal(await run('check',id),false)
  change('Second')
  assert.equal(await run('check',id),true)
  await assert.rejects(run('update',id))
  await run('update',id,true)
  assert.match(readFileSync(join(root,'sample/SKILL.md'),'utf8'),/Second/)
  await assert.rejects(run('remove',id))
  await run('remove',id,true)
  assert.deepEqual(await run('list'),[])
})
test('source failure keeps local copy',async()=>{
  const {run}=fixtureWithError()
  await assert.rejects(run('install',id))
  function fixtureWithError(){
    const f=fixture()
    f.change('')
    return f
  }
})
test('traversal, reserved names and junctions are rejected',async()=>{
  const {root,run}=fixture()
  for(const key of ['../a/b','x/y/con','a/b/c:d','a/b/x\\y','x/y/..','x/y/.','x/y/z/other'])
    await assert.rejects(run('install',key,true))
  const outside=mkdtempSync(join(tmpdir(),'outside-'))
  symlinkSync(outside,join(root,'sample'),'junction')
  await assert.rejects(run('install',id,true))
  await assert.rejects(run('remove',id,true))
  assert.ok(!existsSync(join(outside,'SKILL.md')))
})
test('never adopt manually installed skills',async()=>{
  const {root,run}=fixture()
  mkdirSync(join(root,'sample'))
  writeFileSync(join(root,'sample/SKILL.md'),'mine')
  await assert.rejects(run('install',id,true))
  assert.deepEqual(await run('list'),[])
})
