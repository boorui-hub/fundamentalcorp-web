import fs from 'node:fs/promises'
import path from 'node:path'
import postcss from 'postcss'
import tailwindcss from '@tailwindcss/postcss'
// Compile each stylesheet independently; admin never loads them.
for(const id of ['default','minimal','dark-tech','chip-atlas']){
 const from=path.resolve(`templates/${id}/styles.css`),to=path.resolve(`public/templates/${id}/style.css`)
 const css=await fs.readFile(from,'utf8')+(['dark-tech','chip-atlas'].includes(id)?'\n'+await fs.readFile(`templates/${id}/industry.css`,'utf8'):'')
 const extra=id==='chip-atlas'?'\n'+await fs.readFile('templates/chip-atlas/atlas.css','utf8'):(id==='dark-tech'?'\n'+await fs.readFile('templates/dark-tech/about-page.css','utf8'):'')
 const result=await postcss([tailwindcss({base:process.cwd()})]).process(css+extra,{from,to})
 await fs.mkdir(path.dirname(to),{recursive:true});await fs.writeFile(to,result.css)
 console.log(`Built ${id} stylesheet (${Buffer.byteLength(result.css)} bytes)`)
}
