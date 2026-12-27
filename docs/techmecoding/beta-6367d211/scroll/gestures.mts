import {chromium,expect} from '/workspace/TMC/node_modules/@playwright/test/index.mjs'
import {rehearse} from '/workspace/core-beta/rehearse.mts'
const {server,appOrigin,chromiumArgs}=await rehearse('/workspace/scroll/configured','/tmp/pages.crt','/tmp/pages.key')
const browser=await chromium.launch({executablePath:process.env.BROWSER||'/usr/bin/chromium',ignoreDefaultArgs:["--hide-scrollbars"],args:chromiumArgs})
try{
const page=await browser.newPage({viewport:{width:1200,height:680},hasTouch:true})
const wheels:string[]=[]
page.on('response',r=>{if(r.url().endsWith('.whl'))wheels.push(r.status()+' '+r.url())})
await page.goto(appOrigin)
await page.locator('.monaco-workbench').waitFor()
const entry='/out/vs/workbench/workbench.web.main.internal.js'
	await page.evaluate(async entry => {
		const { commands } = await import(entry);
		await commands.executeCommand('workbench.view.explorer');
	}, entry);
	page.setDefaultTimeout(25000);
	const view = page.locator('.tmc-project-files:visible');
	const button = (name: string) => view.getByRole('button', { name, exact: true });
	const picker = page.locator('.quick-input-widget:visible');
	const input = picker.locator('input:visible').first();
	await button('New Project').click();
	await input.fill('Project tests');
	await input.press('Enter');
	const upload = async (data: Record<string, string>) => {
		const chooser = page.waitForEvent('filechooser');
		await button('Import Files').click();
		await (await chooser).setFiles(Object.entries(data).map(([name, source]) => ({ name, mimeType: 'text/plain', buffer: Buffer.from(source) })));
		await expect(button(Object.keys(data)[0])).toBeVisible();
	};
const fixture={version:1,title:'Modular Programming test',objective:'Break a program into modules.',steps:[{title:'Walkthrough',instruction:'Write a function.\n'.repeat(80),check:'Verify the result.\n'.repeat(50)+'End of lesson', code:'score = 2\nscore += 1\n'+'# module example\n'.repeat(45)+'print(score)',animation:{kind:'function',frames:[{line:1,caption:'Assign',variables:[{name:'score',value:'2'}]},{line:2,caption:'Add',variables:[{name:'score',value:'3'}]}]}}]}
await upload({'a.tmc.json':JSON.stringify(fixture),'analysis.py':'import numpy as np\nprint("numpy-ok",np.__version__,np.arange(7).sum())','b.py':'# scroll\n'.repeat(70)+'print("bottom")',...Object.fromEntries(Array.from({length:44},(_,i)=>['file'+i+'.txt','sample']))})
await button('Manage a.tmc.json').click()
await picker.getByText('Open as Lesson',{exact:true}).click()
const lesson=page.locator('.tmc-lesson:visible')
await lesson.waitFor()
await page.waitForTimeout(600)
console.log(browser.version())
const cd=await page.context().newCDPSession(page)
const trace=lesson.locator('.tmc-trace-lines')
for(const el of [lesson,trace,view]){
 if(el===trace)await trace.scrollIntoViewIfNeeded()

 const pos=()=>el.evaluate(e=>[e.scrollTop,e.scrollHeight-e.clientHeight,e.offsetWidth-e.clientWidth])
 const r=await el.boundingBox()
 const x=r.x+45,y=r.y+r.height/2
 const reset=async()=>{await el.evaluate(e=>{e.focus();e.scrollTop=0});await page.waitForTimeout(150)}
 const report=async(method)=>{await page.waitForTimeout(500);const [now,max,width]=await pos(); console.log(el===lesson?'lesson':el===trace?'trace':'project',method,now,max,width); expect(now).toBeGreaterThan(0); if(['end','drag','wheel-end','swipe-end'].includes(method))expect(max-now).toBeLessThanOrEqual(1)}
 await reset(); await page.mouse.move(x,y);await page.mouse.wheel(0,480);await report('wheel-step')
 await page.mouse.wheel(0,5500);await report('wheel-end')
 await reset();await page.keyboard.press('PageDown');await report('page');await page.keyboard.press('End');await report('end')
 await reset();const sx=r.x+r.width-(await pos())[2]/2
 await page.mouse.move(sx,r.y+25);await page.mouse.down();await page.mouse.move(sx,r.y+r.height-9,{steps:18});await page.mouse.up();await report('drag')
 await reset()
 for(let j=0;j<12 && (await pos())[0]<(await pos())[1]-1;j++){
  const fire=(type,cy)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y:cy}]})
  await fire('touchStart',r.y+r.height-26)
  for(let i=1;i<=6;i++)await fire('touchMove',r.y+r.height-26-(r.height-52)*i/6)
  await fire('touchEnd',0);await page.waitForTimeout(160)
  if(j===0)await report('swipe-step')
 }
 await report('swipe-end')
}
}finally{await browser.close();server.close()}
