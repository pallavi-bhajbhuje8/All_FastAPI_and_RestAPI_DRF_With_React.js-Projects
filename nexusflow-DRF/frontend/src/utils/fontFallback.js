/**
 * Font Fallback System
 * 
 * If custom fonts aren't downloaded yet, this provides
 * beautiful system font stacks that work immediately.
 * 
 * Apply by adding data-fonts="system" to <html> tag
 * until custom fonts are downloaded.
 */

export const FONT_STACKS = {
  display: [
    'Clash Display',
    // macOS / iOS
    '-apple-system',
    'SF Pro Display',
    // Windows
    'Segoe UI',
    // Android
    'Roboto',
    // Linux
    'Ubuntu',
    'Cantarell',
    // Generic
    'system-ui',
    'sans-serif',
  ].join(', '),

  body: [
    'Cabinet Grotesk',
    // macOS / iOS
    '-apple-system',
    'BlinkMacSystemFont',
    'SF Pro Text',
    // Windows
    'Segoe UI',
    // Android
    'Roboto',
    // Linux
    'Ubuntu',
    // Generic
    'system-ui',
    'sans-serif',
  ].join(', '),

  mono: [
    'JetBrains Mono',
    // macOS
    'SF Mono',
    'Monaco',
    // Windows
    'Cascadia Code',
    'Consolas',
    // Linux
    'Liberation Mono',
    'Courier New',
    // Generic
    'monospace',
  ].join(', '),
}

/**
 * Detects if custom fonts are loaded
 */
export async function checkFontsLoaded() {
  if (!document.fonts) return false
  try {
    await document.fonts.ready
    const clashLoaded  = document.fonts.check('16px "Clash Display"')
    const cabinetLoaded = document.fonts.check('16px "Cabinet Grotesk"')
    return clashLoaded && cabinetLoaded
  } catch {
    return false
  }
}

/**
 * Inject CSS variables with best available fonts
 */
export function applyFontStack() {
  const style = document.createElement('style')
  style.id = 'nexusflow-font-stack'
  style.textContent = `
    :root {
      --font-display: ${FONT_STACKS.display};
      --font-body:    ${FONT_STACKS.body};
      --font-mono:    ${FONT_STACKS.mono};
    }
  `
  // Remove existing if any
  document.getElementById('nexusflow-font-stack')?.remove()
  document.head.appendChild(style)
}