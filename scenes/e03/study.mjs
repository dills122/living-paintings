// Run in check mode by default. Only --write replaces the three review PNGs.
// The approved first.png is never a target.
import {createRequire} from 'node:module'
import {readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import manifest from './manifest.json' with {type:'json'}

const [playwright,base,mode]=process.argv.slice(2)
if(new URL(base).hostname!=='127.0.0.1') throw Error('Use the local preview URL')
const {chromium}=createRequire(import.meta.url)(playwright)
const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
const file=name=>new URL('./evidence/'+name+'.png',import.meta.url)
assert.equal(hash(await readFile(file('first'))),'ed52291d9cc7e301bcc898eb9d05029ac32b791b8f9e515668c6c5f33704ce2d')
const browser=await chromium.launch({headless:true})
try {
  const page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const fingerprints=new Set()
  for(const [i,name] of ['before','during','after'].entries()) {
    const url=new URL(base)
    const at=manifest.reviewUTC[i]
    url.searchParams.set('at',at)
    await page.goto(url.href)
    await page.waitForFunction(()=>{
      const c=document.querySelector('canvas')
      return c && c.width===1280 && c.height===800
    })
    const png=await page.evaluate(async () => {
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
      return document.querySelector('canvas').toDataURL().split(',')[1]
    })
    assert.deepEqual(errors,[])
    const bytes=Buffer.from(png,'base64')
    fingerprints.add(hash(bytes))
    if(mode==='--write') await writeFile(file(name),bytes)
    else assert(bytes.equals(await readFile(file(name))),name+' differs from saved PNG')
    console.log(mode==='--write'?'Saved':'Matched',name+'.png',at,bytes.length,'bytes')
  }
  assert.equal(fingerprints.size,3)
  console.log('PASS three distinct 1280x800 images, first.png preserved')
} finally { await browser.close() }
