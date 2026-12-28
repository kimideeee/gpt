import { cp, readdir } from 'node:fs/promises'
import { site } from './site.js'
import './pages.js'

// 仓库 Pages 使用 /gpt/ 子路径，仅调整发布目录内的站内地址。
const base = '/gpt'
const address = 'https://kimideeee.github.io' + base
for (const path of new Bun.Glob('**/*.{html,xml,txt}').scanSync({ cwd: 'dist/pages' })) {
  const file = 'dist/pages/' + path
  const content = (await Bun.file(file).text())
    .replaceAll(site.domain + '/', address + '/')
    .replace(/(href|src)="\/(?!\/)/g, '$1="' + base + '/')
  await Bun.write(file, content)
}
// 只覆盖生成的同名文件，保留源码和仓库配置。
for (const name of await readdir('dist/pages')) {
  await cp('dist/pages/' + name, name, { recursive: true })
}
