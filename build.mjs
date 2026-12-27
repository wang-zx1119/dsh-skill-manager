import {build} from 'esbuild'
await build({entryPoints:['host.ts'],bundle:true,platform:'node',packages:'external',outfile:'index.js',format:'esm'})
await build({entryPoints:['client.tsx'],bundle:true,format:'cjs',external:['react'],outfile:'client.js',
 banner:{js:'window.__ModuleLoader__.load({id:"dsh-skill-manager",factory:require=>{const module={exports:{}};const exports=module.exports;'},
 footer:{js:'return module.exports;}});'}})
