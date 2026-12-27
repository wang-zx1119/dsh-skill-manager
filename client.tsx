import React,{useState,useEffect} from 'react'

export const name='skill-shelf'
export const inject=['slots']
interface Slots {
 inject(key:string,fn:()=>unknown):void
 register(options:object,component:typeof Shelf):unknown
}
export function apply({slots}:{slots:Slots}){
 slots.inject('settings.section',()=>slots.register({
   name:'settings.section',id:'skill-shelf',order:45,label:()=>'技能管理'
 },Shelf))
}
interface Skill {name:string;source:string;id:string;description:string;url:string;installs?:number}
async function api(action:string,id='',confirmed=false){
 const r=await fetch('/api/skill-shelf',{method:'POST',headers:{'X-Shelf':'1','Content-Type':'application/json'},body:JSON.stringify({action,id,confirmed})})
 const data=await r.json()
 if(!r.ok) throw Error(data.error || '请使用本机管理员会话')
 return data.result
}
const labels:Record<string,string>={install:'安装',update:'更新',remove:'卸载',check:'检查更新',search:'搜索',list:'刷新'}
export function Shelf(){
 const [query,setQuery]=useState('find-skills')
 const [results,setResults]=useState<Skill[]|null>(null)
 const [local,setLocal]=useState<Skill[]>([])
 const [mine,setMine]=useState(false)
 const [busy,setBusy]=useState('')
 const [notice,setNotice]=useState('')
 const [changes,setChanges]=useState<Record<string,boolean>>({})
 async function execute(action:string,id=''){
   const overwrite=action==='install' && local.some(s=>s.id===id)
   const confirmNeeded=overwrite || action==='remove' || action==='update'
   const verb=overwrite?'覆盖':labels[action]
   if(confirmNeeded && !window.confirm('确认'+verb+' '+id+'？本地修改将丢失。')) return
   setBusy(verb+'中…')
   setNotice('')
   try{
     const value=await api(action,id,confirmNeeded)
     if(action==='search') setResults(value)
     else if(action==='check') setChanges(old=>({...old,[id]:value}))
     else{
       setLocal(await api('list'))
       setChanges({})
       if(action!=='list') setNotice(verb+'成功 · '+id.split('/').pop())
     }
   }catch(e){
     setNotice('操作失败 · '+(e instanceof Error?e.message:'请重试'))
   }finally{setBusy('')}
 }
 useEffect(()=>{void execute('list')},[])
 const rows=mine?local:results
 return <section className="shelf">
 <style>{`
 .shelf{font-size:14px;line-height:1.6;padding:22px 24px 70px;max-width:900px;margin:auto;overflow:auto;height:100%;color:inherit;box-sizing:border-box}
 .shelf h2{font-size:24px;font-weight:650;margin:4px 0 16px;letter-spacing:-.5px}
 .shelf button,.shelf input{font:inherit;color:inherit;padding:7px 14px;border-radius:9px;background:transparent;border:1px solid #8885;cursor:pointer}
 .shelf button:hover{background:#80808018}
 .shelf button:disabled{opacity:.55}
 .shelf .primary{background:#126956;color:white;border-color:#126956}
 .shelf .primary:hover{background:#0c5645}
 .shelf small{opacity:.75;font-size:12px}
 .shelf form,.shelf nav,.shelf footer{display:flex;gap:9px;align-items:center;flex-wrap:wrap;margin:12px 0}
 .shelf nav button{border:none;font-weight:600}
 .shelf input{min-width:120px;flex:1;cursor:text}
 .shelf article{border:1px solid #8884;border-radius:14px;padding:16px 19px;margin:12px 0;overflow-wrap:anywhere}
 .shelf strong{font-size:17px}
 .shelf p{margin:6px 0;opacity:.82}
 .shelf a{color:inherit;text-decoration:underline;text-underline-offset:3px}
 .shelf footer{margin-bottom:0}
 .shelf output{color:#29937a}
 `}</style>
 <small>SKILLS.SH　/　DEEPSEEK HARNESS</small>
 <h2>技能管理</h2>
 <nav><button className={!mine?'primary':''} onClick={()=>{setMine(false);setNotice('')}}>发现技能</button>
 <button className={mine?'primary':''} onClick={()=>{setMine(true);void execute('list')}} disabled={!!busy}>已安装 · {local.length}</button></nav>
 {!mine && <form onSubmit={e=>{e.preventDefault();void execute('search',query)}}>
 <input aria-label="搜索技能" value={query} maxLength={100} onChange={e=>setQuery(e.target.value)} placeholder="输入技能关键词"/>
 <button className="primary" disabled={!!busy||!query.trim()}>搜索</button></form>}
 <small>仅同步页面指令。请先审阅来源，含脚本或附件的技能可能需要手动补齐。</small>
 <div role="status">{busy || notice}</div>
 {!busy && !rows?.length && <p>{mine?'暂无托管技能':rows?'没有匹配的技能，试试其他关键词':'输入关键词，搜索 Skills.sh'}</p>}
 {rows?.map(skill=>{
   const {id,name,description,source,url,installs}=skill
   const button=(action:string,primary=false)=><button disabled={!!busy} className={primary?'primary':''} onClick={()=>execute(action,id)}>{labels[action]}</button>
   return <article key={id}><strong>{name}</strong>
   <div><small>{source} {installs!==undefined && ' · '+installs.toLocaleString()+' 次安装'}</small></div>
   <p>{description}</p>
   <footer><a href={url} target="_blank" rel="noreferrer">Skills.sh ↗</a><span style={{flex:1}}/>
   {mine?<>{id in changes && <output>{changes[id]?'内容有变化':'已是最新'}</output>}
   {button('check')}{changes[id] && button('update',true)}{button('remove')}</>:
   local.some(s=>s.id===id)?<button disabled={!!busy} onClick={()=>execute('install',id)}>覆盖安装</button>:button('install',true)}
   </footer></article>
 })}
 </section>
}
