import {createServer} from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
const port=Number(process.env.PORT||4378)
const root=fs.realpathSync(process.argv.includes('--impact-preview')?'.generated/impact-preview':'dist')
const types={'.md':'text/plain','.txt':'text/plain','.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.xml':'application/xml','.tif':'image/tiff','.pdf':'application/pdf','.png':'image/png','.jpg':'image/jpeg'}
createServer((req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Robots-Tag','noindex, nofollow')
 if(req.url.endsWith('?noscript'))res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'none'; frame-ancestors 'none'")
 else res.setHeader('Content-Security-Policy',"default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'")
 try{
  const p=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname)
  const file=fs.realpathSync(path.join(root,p,p.endsWith('/')?'index.html':''))
  const type=types[path.extname(file)]
  if(!file.startsWith(root+path.sep)||!type)throw Error()
  res.setHeader('Content-Type',type+(/^(text\/|image\/svg)/.test(type)?'; charset=utf-8':''))
  res.setHeader('X-Content-Type-Options','nosniff')
  res.end(fs.readFileSync(file))
 }catch{
  // A refresh can coincide with replacing a preview directory.
  let fallback
  try{fallback=fs.readFileSync(root+'/404.html')}catch{
   res.writeHead(503,{'Retry-After':'1'});res.end();return
  }
  res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'});res.end(fallback)
 }
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/ru/biography/'))
