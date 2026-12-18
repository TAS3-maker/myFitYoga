import { readdirSync } from 'node:fs'
import { spawn } from 'node:child_process'

// Explicit paths keep Windows watch mode out of dependencies and generated files.
const watchPaths = readdirSync('.').filter(name => name.endsWith('.js') && !['start.js', 'seed.js'].includes(name))
watchPaths.push('content', 'routes')
const flags = ['win32', 'darwin'].includes(process.platform)
  ? watchPaths.map(name => '--watch-path=' + name)
  : ['--watch']
const child = spawn(process.execPath, [...flags, 'index.js'], { stdio: 'inherit' })
child.on('exit', code => { process.exitCode = code ?? 0 })
