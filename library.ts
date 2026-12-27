import {join} from 'node:path'
import * as fs from 'node:fs'
import {randomUUID} from 'node:crypto'
import {load} from 'cheerio'
import Turndown from 'turndown'

const site='https://www.skills.sh/'
const markdown=new Turndown({headingStyle:'atx',codeBlockStyle:'fenced'})
function parse(id:string){
 const parts=id.split('/')
 if(parts.length!==3 || parts.some(p=> !/^[a-z0-9][a-z0-9_.-]{0,99}$/i.test(p)
 || /\.$|^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(p))) throw Error('技能路径无效')
 const [owner,repo,name]=parts
 if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) throw Error('DSH 不支持此技能名')
 return {id,name,source:owner+'/'+repo,url:site+id}
}
async function download(url:string){
 const r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(15000)})
 if(!r.ok) throw Error('来源失效或网络异常 · HTTP '+r.status)
 let text=''
 const decoder=new TextDecoder()
 for await(const chunk of r.body!){
   text+=decoder.decode(chunk,{stream:true})
   if(text.length>3000000) throw Error('页面过大')
 }
 return text+decoder.decode()
}
function directory(path:string){
 const stat=fs.lstatSync(path,{throwIfNoEntry:false})
 if(stat && !stat.isDirectory()) throw Error('拒绝链接或异常目录')
 return !!stat
}
export function library(root:string,request=download){
 async function detail(id:string){
   const skill=parse(id)
   const $=load(await request(skill.url))
   const description=$('meta[name="description"]').attr('content')?.trim()
   const html=$('.prose').first().html()
   if(!description || !html?.trim()) throw Error('来源失效或缺少正文')
   const body=markdown.turndown(html)
   if(!body) throw Error('正文为空')
   const file=['---','name: '+skill.name,'description: '+JSON.stringify(description),
   'shelf-source: '+id,'---','',body,''].join('\n')
   return {...skill,description,file}
 }
 function read(name:string){
   const dir=join(root,name)
   if(!directory(dir)) return
   const path=join(dir,'SKILL.md')
   const stat=fs.lstatSync(path,{throwIfNoEntry:false})
   if(!stat?.isFile() || stat.nlink!==1 || stat.size>4000000) throw Error('目录冲突或文件异常')
   const file=fs.readFileSync(path,'utf8')
   const [,header,desc,source]=file.split(/\r?\n/)
   if(header!=='name: '+name || !source?.startsWith('shelf-source: ')) throw Error('已有同名技能，拒绝接管')
   const skill=parse(source.slice(14))
   if(skill.name!==name) throw Error('来源与目录不符')
   return {...skill,description:String(JSON.parse(desc.slice(13))),file}
 }
 return async function run(action:string,id='',confirmed=false):Promise<any>{
   if(action==='search'){
     const q=id.trim().slice(0,100)
     if(!q) return []
     const data=JSON.parse(await request(site+'api/search?limit=6&q='+encodeURIComponent(q)))
     if(!Array.isArray(data.skills)) throw Error('搜索服务返回异常')
     return Promise.all(data.skills.filter((s:{id:string})=>{try{parse(s.id);return true}catch{return false}}).slice(0,6).map(async(row:{id:string,installs:number})=>{
       const skill=parse(row.id)
       let description
       try {description=(await detail(skill.id)).description}
       catch {description='简介暂不可用，请查看原文'}
       return {...skill,description,installs:Number(row.installs)||0}
     }))
   }
   if(action==='list'){
     if(!directory(root)) return []
     return fs.readdirSync(root).flatMap(name=>{
       try{
         parse('local/local/'+name)
         const local=read(name)
         if(local) return [{...parse(local.id),description:local.description}]
       }catch{ /* Skip unmanaged or invalid entries. */ }
       return []
     })
   }
   const {name}=parse(id)
   if(!['install','check','update','remove'].includes(action)) throw Error('操作无效')
   if(action!=='install' && action!=='check' && confirmed!==true) throw Error('请先确认操作')
   if(!directory(root)){
     if(action!=='install') throw Error('本地技能不存在')
     fs.mkdirSync(root,{recursive:true})
   }
   const dir=join(root,name)
   const path=join(dir,'SKILL.md')
   const local=read(name)
   if(local && local.id!==id) throw Error('同名技能来源冲突')
   if(!local && action!=='install') throw Error('本地技能不存在')
   if(action==='remove'){
     if(fs.readdirSync(dir).length!==1) throw Error('目录含其他文件，请先手动检查')
     fs.unlinkSync(path)
     fs.rmdirSync(dir)
     return
   }
   if(local && action==='install' && confirmed!==true) throw Error('已安装，请确认覆盖')
   const remote=await detail(id)
   if(action==='check') return remote.file!==local?.file
   if(!directory(root) || read(name)?.file!==local?.file) throw Error('本地状态变化，请刷新')
   if(!local) fs.mkdirSync(dir)
   const temp=join(dir,randomUUID()+'.tmp')
   try{
     fs.writeFileSync(temp,remote.file,{flag:'wx'})
     fs.renameSync(temp,path)
   }catch(error){
     fs.rmSync(temp,{force:true})
     if(!local && !fs.readdirSync(dir).length) fs.rmdirSync(dir)
     throw error
   }
 }
}



