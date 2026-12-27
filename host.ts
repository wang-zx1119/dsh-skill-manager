import {homedir} from 'node:os'
import {join} from 'node:path'
import type {IncomingMessage,ServerResponse} from 'node:http'
import {library} from './library.ts'

export const name='skill-shelf'
export const inject=['webServer']
interface Route {
 kind:string
 path:string
 auth:string
 handler:(req:IncomingMessage,res:ServerResponse,peer?:{principal:{kind:string}})=>Promise<void>
}
interface Host {
 effect(fn:()=>unknown):void
 webServer:{register(route:Route):unknown}
}
export function apply(ctx:Host){
 const run=library(join(process.env.DSH_HOME || join(homedir(),'.dsh'),'skills'))
 ctx.effect(()=>ctx.webServer.register({
   kind:'exact',path:'/api/skill-shelf',auth:'required',
   async handler(req,res,peer){
     res.setHeader('Content-Type','application/json; charset=utf-8')
     if(peer?.principal.kind!=='owner' || req.method!=='POST' ||
        req.headers['x-shelf']!=='1' || req.headers['sec-fetch-site']!=='same-origin'){
       res.writeHead(403).end('{}')
       return
     }
     try{
       let raw=''
       for await(const chunk of req){
         raw+=chunk
         if(raw.length>2048) throw Error('请求过长')
       }
       const {action,id,confirmed}=JSON.parse(raw)
       const result=await run(action,id,confirmed)
       res.end(JSON.stringify({result}))
     }catch(e){
       res.writeHead(400).end(JSON.stringify({error:e instanceof Error?e.message:'操作失败'}))
     }
   }
 }))
}
