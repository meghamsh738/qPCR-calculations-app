import type { ReactNode } from 'react'

export type ActionGlyphName = 'open' | 'save' | 'export' | 'undo' | 'import' | 'copy'

const drawings: Record<ActionGlyphName, ReactNode> = {
  open: <><path d="M5 13V6h12l3 3h11v5" /><path d="M5 13h31l-4 17H9L5 13Z" /></>,
  save: <><path d="M7 5h27l5 5v29H7V5Z" /><path d="M13 5v12h18V5M14 39V25h18v14" /></>,
  export: <><path d="M24 29V6m0 0-8 8m8-8 8 8" /><path d="M10 23v14h28V23" /></>,
  undo: <><path d="M13 14 6 8v13h13" /><path d="M8 19a16 16 0 1 1 3 16" /></>,
  import: <><path d="M24 6v23m0 0-8-8m8 8 8-8" /><path d="M10 25v12h28V25" /></>,
  copy: <><rect x="15" y="14" width="25" height="28" rx="3" /><path d="M33 14V8a3 3 0 0 0-3-3H8a3 3 0 0 0-3 3v25a3 3 0 0 0 3 3h7" /></>,
}

export function ActionGlyph({ name }: { name: ActionGlyphName }) {
  return <span className="action-glyph" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">{drawings[name]}</svg></span>
}
