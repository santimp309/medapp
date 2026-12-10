#!/usr/bin/env node
/**
 * Comprueba que los enlaces relativos de la documentación resuelven y que los
 * documentos referenciados por el resumen interactivo de la guía existen.
 *
 * Uso:
 *   node scripts/check-docs.mjs
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = resolve(fileURLToPath(new URL('..', import.meta.url)))
const ignoredDirectories = new Set(['.git', 'node_modules', 'dist', 'coverage'])

function walk(directory) {
  const files = []

  for (const entry of readdirSync(directory)) {
    if (ignoredDirectories.has(entry)) continue

    const fullPath = join(directory, entry)
    const stats = statSync(fullPath)

    if (stats.isDirectory()) {
      files.push(...walk(fullPath))
    } else if (entry.endsWith('.md')) {
      files.push(fullPath)
    }
  }

  return files
}

function isExternal(target) {
  return /^(https?:|mailto:|tel:|#)/.test(target)
}

function checkMarkdownLinks() {
  const errors = []
  const markdownFiles = walk(repoRoot)
  let linkCount = 0

  for (const file of markdownFiles) {
    const content = readFileSync(file, 'utf8')
    const linkPattern = /\[[^\]]*\]\(([^)]+)\)/g
    let match

    while ((match = linkPattern.exec(content)) !== null) {
      const rawTarget = match[1].trim()
      if (!rawTarget || isExternal(rawTarget)) continue

      const target = rawTarget.split('#')[0].split(/\s+/)[0]
      if (!target) continue

      linkCount += 1
      const fullPath = target.startsWith('/')
        ? resolve(repoRoot, `.${target}`)
        : resolve(dirname(file), target)

      if (!existsSync(fullPath)) {
        errors.push(
          `${relative(repoRoot, file)}: enlace roto -> ${rawTarget}`
        )
      }
    }
  }

  return { errors, linkCount, fileCount: markdownFiles.length }
}

function checkGuideDocuments() {
  const errors = []
  const dataFile = join(repoRoot, 'frontend/src/data/guiaIA.js')

  if (!existsSync(dataFile)) {
    return { errors: ['No existe frontend/src/data/guiaIA.js'], count: 0 }
  }

  const content = readFileSync(dataFile, 'utf8')
  const docPattern = /doc:\s*'([^']+)'/g
  const docs = [...content.matchAll(docPattern)].map((match) => match[1])

  if (docs.length !== 7) {
    errors.push(`La guía interactiva debe referenciar 7 documentos; hay ${docs.length}`)
  }

  for (const doc of docs) {
    if (!existsSync(resolve(repoRoot, doc))) {
      errors.push(`frontend/src/data/guiaIA.js: documento inexistente -> ${doc}`)
    }
  }

  return { errors, count: docs.length }
}

const links = checkMarkdownLinks()
const guide = checkGuideDocuments()
const errors = [...links.errors, ...guide.errors]

if (errors.length > 0) {
  console.error('❌ Documentación con problemas:\n')
  for (const error of errors) console.error(`- ${error}`)
  process.exit(1)
}

console.log(
  `✅ Documentación OK: ${links.linkCount} enlaces en ${links.fileCount} archivos ` +
  `y ${guide.count} documentos de la guía interactiva.`
)
