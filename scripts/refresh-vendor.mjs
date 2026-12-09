#!/usr/bin/env node
/**
 * Refresh vendored everything-sdk + lemmy/mbin/piefed adapter builds.
 * Expects sibling checkouts at ../everything-sdk, ../lemmy-for-everything,
 * ../kbin-for-everything (mbin package), and ../piefed-for-everything.
 * Keeps Vercel installs off npm publish and off GitHub package fetches.
 */
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execSync } from 'node:child_process'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const vendor = join(root, 'vendor')
const sdkSrc = join(root, '..', 'everything-sdk')
const lemmySrc = join(root, '..', 'lemmy-for-everything')
const mbinSrc = join(root, '..', 'kbin-for-everything')
const piefedSrc = join(root, '..', 'piefed-for-everything')

function stripScripts(pkgPath, rewriteDeps) {
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
  delete pkg.scripts?.prepare
  delete pkg.scripts?.publish
  if (rewriteDeps) Object.assign(pkg.dependencies, rewriteDeps)
  writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`)
}

execSync('npm run build', { cwd: sdkSrc, stdio: 'inherit' })
execSync('npm run build', { cwd: lemmySrc, stdio: 'inherit' })
execSync('npm run build', { cwd: mbinSrc, stdio: 'inherit' })
execSync('npm run build', { cwd: piefedSrc, stdio: 'inherit' })

rmSync(vendor, { recursive: true, force: true })
mkdirSync(join(vendor, 'everything-sdk'), { recursive: true })
mkdirSync(join(vendor, 'lemmy-for-everything'), { recursive: true })
mkdirSync(join(vendor, 'mbin-for-everything'), { recursive: true })
mkdirSync(join(vendor, 'piefed-for-everything'), { recursive: true })

cpSync(join(sdkSrc, 'package.json'), join(vendor, 'everything-sdk', 'package.json'))
cpSync(join(sdkSrc, 'lib'), join(vendor, 'everything-sdk', 'lib'), { recursive: true })
stripScripts(join(vendor, 'everything-sdk', 'package.json'))

cpSync(join(lemmySrc, 'package.json'), join(vendor, 'lemmy-for-everything', 'package.json'))
cpSync(join(lemmySrc, 'lib'), join(vendor, 'lemmy-for-everything', 'lib'), { recursive: true })
stripScripts(join(vendor, 'lemmy-for-everything', 'package.json'), {
  'everything-sdk': 'file:../everything-sdk',
})

cpSync(join(mbinSrc, 'package.json'), join(vendor, 'mbin-for-everything', 'package.json'))
cpSync(join(mbinSrc, 'lib'), join(vendor, 'mbin-for-everything', 'lib'), { recursive: true })
stripScripts(join(vendor, 'mbin-for-everything', 'package.json'), {
  'everything-sdk': 'file:../everything-sdk',
})

cpSync(join(piefedSrc, 'package.json'), join(vendor, 'piefed-for-everything', 'package.json'))
cpSync(join(piefedSrc, 'lib'), join(vendor, 'piefed-for-everything', 'lib'), { recursive: true })
stripScripts(join(vendor, 'piefed-for-everything', 'package.json'), {
  'everything-sdk': 'file:../everything-sdk',
})

console.log('Vendored everything-sdk, lemmy, mbin, and piefed adapters into vendor/')
