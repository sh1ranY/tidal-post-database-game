import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
import {existsSync,mkdirSync} from 'node:fs'
const require=createRequire(import.meta.url)
const {chromium,webkit,firefox}=require('playwright')
const mac='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const executablePath=process.env.CHROME_BIN||(existsSync(mac)?mac:undefined)
mkdirSync('qa/shots',{recursive:true})
export const gameURL=pathToFileURL(path.resolve(process.env.TIDAL_FILE||'docs/index.html')).href
export async function start(w=1366,h=830,opts={}){
 const engine=process.env.PW_BROWSER||'chromium'
 const browser=await (engine==='webkit'?webkit.launch({headless:true}):engine==='firefox'?firefox.launch({headless:true}):chromium.launch({executablePath,headless:true,args:['--disable-background-networking','--disable-sync','--enable-unsafe-swiftshader','--disable-component-update',...(opts.args||[])]}))
 const p=await browser.newPage({viewport:{width:w,height:h},deviceScaleFactor:opts.scale||1,hasTouch:opts.touch??false})
 const errors=[]
 if(engine!=='chromium'&&opts.args?.includes('--disable-webgl'))await p.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){if(k==='webgl2')return null;return get.call(this,k,...a)}})
 p.on('pageerror',e=>{console.error('JS ERROR',e.stack?.slice(0,1000)||String(e));errors.push(String(e))})
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text()); console.error(m.text().slice(0,1450))}else if(m.type()==='warning'&&!m.text().includes('GPU stall'))console.warn(m.text().slice(0,230))})
 await p.route(/^https?:\/\//,route=>{errors.push('Unexpected outgoing network');console.error('Unexpected outgoing network',route.request().url().slice(0,100));route.abort()})
 const capture=async(name,wait=100)=>{await p.waitForTimeout(wait);await p.screenshot({path:'qa/shots/'+name+'.png',timeout:12000})}
 return {browser,p,capture,errors}
}

