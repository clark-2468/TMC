import { chromium, expect } from '/workspace/TMC/node_modules/@playwright/test/index.mjs'
import { rehearse } from './rollback-server.mts'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { once } from 'node:events'
import { createHash } from 'node:crypto'
const serve = mode => rehearse(resolve(mode),'/tmp/pages.crt','/tmp/pages.key')
const initial = await serve('configured')
let server=initial.server
const browser=await chromium.launch({executablePath:'/tmp/beta-browser/chrome/opt/google/chrome/chrome',args:initial.chromiumArgs})
try {
 const context=await browser.newContext()
 const page=await context.newPage()
 const app=initial.appOrigin
 const bad=[], hits=[]
 let recovery=false
 await context.route('**/*',route=>{
  const u=new URL(route.request().url())
  if(u.origin!==app || recovery && u.pathname.startsWith('/tmc-python/')) {bad.push(u.pathname);return route.abort()}
  return route.continue()
 })
 page.on('response',r=>{if(new URL(r.url()).pathname.startsWith('/node_modules/') && r.status()===200)hits.push(r.url())})
 const visit=async()=>{
  await page.goto(app)
  await page.locator('.monaco-workbench').waitFor({timeout:90000})
  expect(await page.evaluate(()=>crossOriginIsolated)).toBe(true)
 }
 await visit()
 const entry='/out/vs/workbench/workbench.web.main.internal.js'
 const fixture={version:1,title:'Local HTTPS lesson',objective:'Calculate a number.',steps:[{title:'Calculate',instruction:'Run the draft.',check:'Check the number.',code:'print(6 * 7)'}]}
 const explorer=()=>page.evaluate(async entry=>{const {commands}=await import(entry);await commands.executeCommand('workbench.view.explorer')},entry)
 await explorer()
 const project=page.locator('.tmc-project-files:visible')
 await project.getByRole('button',{name:'New Project',exact:true}).click()
 const name=page.locator('.quick-input-widget input:visible').first()
 await name.fill('Rollback fixture')
 await name.press('Enter')
 const choose=page.waitForEvent('filechooser')
 await project.getByRole('button',{name:'Import Files',exact:true}).click()
 await (await choose).setFiles({name:'local-https.tmc.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))})
 const file=project.getByRole('button',{name:'Manage local-https.tmc.json',exact:true})
 await expect(file).toBeVisible()
 const sample=await page.evaluate(async()=>{const r=await fetch('/node_modules/jschardet/dist/jschardet.min.js');return [r.status,r.redirected,Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await r.arrayBuffer())))]})
 expect(sample.slice(0,2)).toEqual([200,false])
 expect(Buffer.from(sample[2]).toString('hex')).toBe(createHash('sha256').update(await readFile('configured/app/tmc-vendor/jschardet/dist/jschardet.min.js')).digest('hex'))
 console.log('Internal 200 rewrite byte match, distinct vendor URLs',new Set(hits).size)
 await page.goto('about:blank')
 await new Promise(r=>server.close(r))
 recovery=true
 server=(await serve('recovery')).server
 await visit()
 await explorer()
 await expect(file).toBeVisible({timeout:10000})
 const backup=page.waitForEvent('download')
 await project.getByRole('button',{name:'Export ZIP',exact:true}).click()
 const archive=await (await backup).path()
 await project.getByRole('button',{name:'Close Project',exact:true}).click()
 const restore=page.waitForEvent('filechooser')
 await project.getByRole('button',{name:'Restore ZIP',exact:true}).click()
 await (await restore).setFiles({name:'project.zip',mimeType:'application/zip',buffer:await readFile(archive)})
 await expect(file).toBeVisible()
 await file.click()
 await page.locator('.quick-input-widget:visible').getByText('Open as Lesson',{exact:true}).click()
 const lesson=page.locator('.tmc-lesson:visible')
 await expect(lesson.getByRole('heading',{name:fixture.title,exact:true})).toBeVisible()
 await expect(lesson.getByRole('button',{name:'Run',exact:true})).toHaveCount(0)
 expect(bad).toEqual([])
 console.log('Configured to recovery passed at unchanged local HTTPS origin, project persisted, exported and restored. No execution.')
}finally{await browser.close(); server.close()}
