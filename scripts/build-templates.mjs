import fs from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import postcss from 'postcss'
import tailwindcss from '@tailwindcss/postcss'

const TEMPLATE_IDS = ['default', 'minimal', 'dark-tech', 'chip-atlas', 'kowin']

export async function compileTemplateStylesheet(id, root = process.cwd()) {
  const from = path.resolve(root, `templates/${id}/styles.css`)
  const to = path.resolve(root, `public/templates/${id}/style.css`)
  let css = await fs.readFile(from, 'utf8')
  if (['dark-tech', 'chip-atlas'].includes(id)) css += `\n${await fs.readFile(path.resolve(root, `templates/${id}/industry.css`), 'utf8')}`
  if (id === 'chip-atlas') css += `\n${await fs.readFile(path.resolve(root, 'templates/chip-atlas/atlas.css'), 'utf8')}`
  if (id === 'dark-tech') css += `\n${await fs.readFile(path.resolve(root, 'templates/dark-tech/about-page.css'), 'utf8')}`
  if (id === 'dark-tech') css += `\n${await fs.readFile(path.resolve(root, 'templates/dark-tech/partnership-page.css'), 'utf8')}`
  const result = await postcss([tailwindcss({ base: root })]).process(css, { from, to })
  return { file: to, css: result.css, bytes: Buffer.byteLength(result.css) }
}

export async function buildTemplateStylesheets(root = process.cwd()) {
  for (const id of TEMPLATE_IDS) {
    const result = await compileTemplateStylesheet(id, root)
    await fs.mkdir(path.dirname(result.file), { recursive: true })
    await fs.writeFile(result.file, result.css)
    console.log(`Built ${id} stylesheet (${result.bytes} bytes)`)
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await buildTemplateStylesheets()
}
