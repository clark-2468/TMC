import {chromium,expect} from '/workspace/TMC/node_modules/@playwright/test/index.mjs'
import {rehearse} from '/workspace/core-beta/rehearse.mts'
const {server,appOrigin,chromiumArgs}=await rehearse('/workspace/scroll/configured','/tmp/pages.crt','/tmp/pages.key')
const browser=await chromium.launch({executablePath:process.env.BROWSER||'/usr/bin/chromium',ignoreDefaultArgs:["--hide-scrollbars"],args:chromiumArgs})
try{
const page=await browser.newPage({viewport:{width:1200,height:680},hasTouch:false})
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
await button("b.py").click()
const ed=page.locator('.monaco-editor[data-uri$="/b.py"]:visible').first()
await ed.waitFor({timeout:6000})
await page.waitForTimeout(700)
const er=await ed.boundingBox()
console.log(er,await page.evaluate(({x,y})=>document.elementFromPoint(x+125,y+105).outerHTML.slice(0,150),er))
await page.mouse.move(er.x+125,er.y+105)
for(let j=0;j<26;j++){await page.mouse.wheel(0,450);await page.waitForTimeout(120)}
console.log(await ed.locator(".line-numbers").allTextContents())
await expect(ed.locator('.view-lines')).toContainText('bottom')
console.log('ordinary editor bottom')
const output=page.locator('.monaco-editor[data-uri^="tmc-python-output:"] .view-lines:visible').first()
for(const science of [false,true]){
 await button(science?'Run with Libraries':'Run Project').click()
 await picker.getByText('analysis.py',{exact:true}).click()
 await expect(picker.locator('.monaco-checkbox').first()).toBeVisible()
 await input.press('Enter')
 if(science){
  const row=picker.locator('.monaco-list-row').filter({hasText:'numpy'})
  await row.locator('.monaco-checkbox').click()
  await expect(row).toHaveAttribute('aria-checked','true')
  await input.press('Enter')
 }
 await expect(output).toContainText(science?/numpy-ok\s+2\.4\.6\s+21/:/ModuleNotFoundError/,{timeout:35000})
 await expect(view.locator('.project-python')).toContainText(science?'Python finished':'Run with Libraries')
 expect(wheels.length).toBe(science?1:0)
 console.log(await view.locator('.project-python').innerText(),wheels)
}
}finally{await browser.close();server.close()}
