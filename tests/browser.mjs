import {spawn} from 'node:child_process'
import {writeFileSync,readFileSync} from 'node:fs'
import {build} from 'esbuild'
import assert from 'node:assert/strict'
import chromium from '@sparticuz/chromium'
import {chromium as playwright} from 'playwright-core'
if(process.env.VERCEL_ENV!=='preview'||process.env.CLERK_SECRET_KEY)process.exit(0)
const server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p','3033'],{stdio:'inherit'})
let browser
try{
 const host='http://127.0.0.1:3033'
 browser=await playwright.launch({args:chromium.args,executablePath:await chromium.executablePath(),headless:true})
 const page=await browser.newPage()
 page.on('pageerror',e=>console.log('Browser error',e.message.slice(0,150)))
 await page.route('**/*',route=>[host,'https://fonts.googleapis.com/','https://fonts.gstatic.com/'].some(s=>route.request().url().startsWith(s))?route.continue():route.abort())
 for(const [name,width,height] of [['mobile',390,844],['desktop',1440,900],['android',360,800]]){
 await page.setViewportSize({width,height})
 await page.goto(host,{waitUntil:'networkidle'})
 await page.waitForTimeout(1500)
 console.log('Layout',name,await page.evaluate(()=>[document.body.scrollWidth,document.querySelector('h1').innerText,document.querySelectorAll('tbody tr').length,Array.from(document.querySelectorAll('a[href^="#"]')).filter(a=>a.hash&&!document.getElementById(a.hash.slice(1))).length]))
 assert.equal(await page.locator('tbody tr').count(),30)
 assert.equal(await page.evaluate(()=>document.body.scrollWidth<=innerWidth&&Array.from(document.querySelectorAll('a[href^="#"]')).every(a=>!a.hash||!!document.getElementById(a.hash.slice(1)))),true)
 if(width<500){
 await page.getByLabel('Open menu').click({timeout:3500})
 await page.locator('a[href="#results"]:visible').click({timeout:3500})
 await page.waitForTimeout(400)
 assert.equal(new URL(page.url()).hash,'#results')
 await page.evaluate(()=>{window.scrollTo(0,0);history.replaceState(null,'','/')})
 await page.waitForTimeout(500)
 }
 await page.evaluate(()=>{document.querySelector('video')?.pause()})
 if(name!=='android')await page.screenshot({path:'public/check-'+name+'.jpg',quality:85})
 await page.evaluate(()=>document.querySelector('#results').scrollIntoView())
 await page.waitForTimeout(1100)
 assert.equal(await page.locator('.podium:visible').count(),5)
 assert.equal(await page.locator('tbody tr:visible').count(),0)
 if(name!=='android')await page.screenshot({path:'public/check-results-'+name+'.jpg',quality:85})
 await page.locator('.archive summary').click()
 assert.equal(await page.locator('tbody tr:visible').count(),30)
 await page.locator('.archive summary').click()
 await page.evaluate(()=>document.querySelector('.photo-grid').scrollIntoView({block:'center'}))
 await page.waitForTimeout(1200)
 await page.locator('.photo-grid img').evaluateAll(images=>Promise.all(images.map(img=>img.decode())))
 if(name!=='android')await page.screenshot({path:'public/check-gallery-'+name+'.jpg',quality:85})
 await page.locator('.photo-grid button').first().click()
 await page.keyboard.press('Escape')
 }
 const res=await page.request.post(host+'/api/studio',{data:{action:'publish',version:1}})
 assert.equal(res.status(),403)
 assert.equal((await page.request.get(host+'/media/00000000-0000-0000-0000-000000000000')).status(),404)
 await page.goto(host+'/admin')
 await page.waitForURL('**/login')
 console.log('Anonymous dashboard, media and publication denied')
 const bundle=await build({stdin:{contents:"import React from 'react'; import {createRoot} from 'react-dom/client';import Studio from './app/admin/Studio';import {seed} from './data/content';import {validate} from './lib/model.mjs';if(validate(seed))throw Error(validate(seed));createRoot(document.getElementById('fixture')).render(<Studio initial={{draft:seed,version:1,history:[]}}/>)",resolveDir:process.cwd(),loader:'jsx'},bundle:true,loader:{'.js':'jsx'},write:false,jsx:'automatic',define:{'process.env.NODE_ENV':'"production"'}})
 for(const id of ['gallery-mobile','gallery-desktop','mobile','results-mobile','desktop','results-desktop']){
 const file='public/check-'+id
 writeFileSync(file+'.html','<meta name="robots" content="noindex"><img src="data:image/jpeg;base64,'+readFileSync(file+'.jpg').toString('base64')+'">')
 }
 await page.evaluate(()=>{document.body.innerHTML='<div id="fixture"></div>'})
 await page.evaluate(()=>{window.process={env:{NODE_ENV:'production'}}})
 await page.addScriptTag({content:bundle.outputFiles[0].text})
 const click=name=>page.getByRole('button',{name,exact:true}).first().click({timeout:4000})
 await page.getByText('Welcome, Jaber').waitFor({timeout:4000})
 await page.screenshot({path:'public/check-studio.jpg',quality:85})
 writeFileSync('public/check-studio.html','<meta name="robots" content="noindex"><img src="data:image/jpeg;base64,'+readFileSync('public/check-studio.jpg').toString('base64')+'">')
 console.log('Seed validated and mobile studio rendered')
 await click('Edit profile')
 await page.locator('#headline').fill('Fixture test')
 await click('Back to Home')
 await click('Preview website')
 assert.ok(await page.getByText('Fixture test').count())
 await click('Back to editing')
 await click('Results')
 await page.locator('input[type=search]').fill('Thruxton')
 assert.equal(await page.locator('.entry').count(),3)
 console.log('Mobile profile, unsaved preview and result filtering passed')
}finally{await browser?.close();server.kill()}