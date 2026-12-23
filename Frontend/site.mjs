import { createServer } from 'node:http'
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'

const root = fileURLToPath(new URL('.', import.meta.url))
const action = process.argv[2] || 'dev'
const files = ['index.html', 'public/Vansh_Arora_Resume.pdf',
  ...readdirSync(join(root, 'site')).filter(name => /\.(js|css|svg|png|woff2|txt)$/.test(name)).map(name => 'site/' + name)]
const contentTypes = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.pdf': 'application/pdf', '.svg': 'image/svg+xml', '.png':'image/png', '.woff2':'font/woff2', '.txt':'text/plain' }
const aliases = { work: '#work', about: '#about', resume: '#resume', terminal: '#work', projects: '#work', archive: '#archive', lab: '#nexus', nexus: '#nexus', tools: '#archive', contact: '#contact' }

function read(file) {
  return readFileSync(join(root, file))
}

if (action === 'build' || action === 'check') {
  for (const file of files) {
    if (file.endsWith('.js')) execFileSync(process.execPath, ['--check', join(root, file)], { stdio: 'inherit' })
    const bytes = read(file)
    if (action === 'build') {
      const target = join(root, 'dist', file)
      mkdirSync(join(target, '..'), { recursive: true })
      writeFileSync(target, bytes)
    }
  }
  if (action === 'build') {
    for (const [key, hash] of Object.entries(aliases)) {
      const dir = join(root, 'dist', key)
      mkdirSync(dir, { recursive: true })
      writeFileSync(join(dir, 'index.html'), `<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=../${hash}"><a href="../${hash}">Vansh Arora</a>`)
    }
    writeFileSync(join(root, 'dist', 'Vansh_Arora_Resume.pdf'), read('public/Vansh_Arora_Resume.pdf'))
  }
  console.log(`${action} passed · ${files.length} source files`)
} else {
  const option = name => process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : null
  const port = Number(option('--port') || process.env.PORT || (action === 'preview' ? 4173 : 5173))
  const host = option('--host') || '127.0.0.1'
  const server = createServer((req, res) => {
    const path = req.url.split('?')[0].replace(/^\/|\/$/g, '')
    if (Object.hasOwn(aliases, path)) return res.writeHead(302, { Location: '/' + aliases[path] }).end()
    const file = path === 'Vansh_Arora_Resume.pdf' ? 'public/' + path : path || 'index.html'
    if (!files.includes(file)) return res.writeHead(404).end('Not found')
    try {
      const body = action === 'preview' ? readFileSync(join(root, 'dist', file)) : read(file)
      res.writeHead(200, { 'Content-Type': contentTypes[extname(file)], 'Cache-Control': 'no-cache' })
      res.end(body)
    } catch {
      res.writeHead(500).end('Build the site before previewing it.')
    }
  })
  server.listen(port, host, () => console.log('Portfolio · http://' + host + ':' + server.address().port))
}
