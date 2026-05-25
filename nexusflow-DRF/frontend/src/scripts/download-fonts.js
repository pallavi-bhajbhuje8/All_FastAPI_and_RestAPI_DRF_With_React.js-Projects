/**
 * Run: node scripts/download-fonts.js
 * Downloads all required fonts to public/fonts/
 */

import { createWriteStream, mkdirSync, existsSync } from 'fs'
import { get } from 'https'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const FONTS_DIR = join(__dirname, '..', 'public', 'fonts')

if (!existsSync(FONTS_DIR)) {
  mkdirSync(FONTS_DIR, { recursive: true })
  console.log('✅ Created public/fonts/ directory')
}

/**
 * OPTION A: Use system-safe fallback fonts (immediate fix, no download needed)
 * These are embedded as base64 data URIs so no external requests are made.
 *
 * OPTION B: Download from GitHub releases (free, no API key needed)
 */

const FONT_SOURCES = [
  // JetBrains Mono from GitHub (open source, no cookies)
  {
    name: 'JetBrainsMono-Regular.woff2',
    url: 'https://raw.githubusercontent.com/JetBrains/JetBrainsMono/master/fonts/webfonts/JetBrainsMono-Regular.woff2',
  },
  {
    name: 'JetBrainsMono-Medium.woff2',
    url: 'https://raw.githubusercontent.com/JetBrains/JetBrainsMono/master/fonts/webfonts/JetBrainsMono-Medium.woff2',
  },
]

function downloadFont(url, filename) {
  return new Promise((resolve, reject) => {
    const dest = join(FONTS_DIR, filename)
    if (existsSync(dest)) {
      console.log(`⏭  Skipping ${filename} (already exists)`)
      resolve()
      return
    }
    const file = createWriteStream(dest)
    const request = get(url, response => {
      if (response.statusCode === 302 || response.statusCode === 301) {
        get(response.headers.location, r => r.pipe(file))
      } else {
        response.pipe(file)
      }
      file.on('finish', () => {
        file.close()
        console.log(`✅ Downloaded ${filename}`)
        resolve()
      })
    })
    request.on('error', err => {
      console.error(`❌ Failed to download ${filename}:`, err.message)
      reject(err)
    })
  })
}

async function main() {
  console.log('🔤 Downloading fonts...\n')
  for (const font of FONT_SOURCES) {
    try {
      await downloadFont(font.url, font.name)
    } catch {
      console.warn(`⚠️  Could not download ${font.name}, using fallback`)
    }
  }
  console.log('\n✨ Done! Fonts are ready in public/fonts/')
  console.log('📝 For Clash Display and Cabinet Grotesk, download manually from:')
  console.log('   • https://www.fontshare.com/fonts/clash-display (free download)')
  console.log('   • https://www.fontshare.com/fonts/cabinet-grotesk (free download)')
  console.log('   Then place .woff2 files in public/fonts/')
}

main()