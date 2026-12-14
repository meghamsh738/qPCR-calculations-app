import { useRef, useState } from 'react'

type Well = { Gene: string; Type: string; Label: string; Replicate: number; Group?: string }
type PlateProps = {
  rows: string[]
  cols: number[]
  plate: string
  cells: Map<string, Well>
  color: (cell?: Well) => string
  stale: boolean
}

// The well map reads the calculated layout. Changing focus never edits a plan.
export function WellExplorer({ rows, cols, plate, cells, color, stale }: PlateProps) {
  const [selected, setSelected] = useState(0)
  const [hovered, setHovered] = useState<number | null>(null)
  const grid = useRef<HTMLDivElement>(null)
  const position = hovered ?? selected
  const address = rows[Math.floor(position / cols.length)] + cols[position % cols.length]
  const detail = cells.get(address)
  const move = (key: string, index: number) => {
    const rowStart = index - index % cols.length
    const verticalLimit = (rows.length - 1) * cols.length
    const next: Record<string, number> = {
      ArrowLeft: Math.max(rowStart, index - 1),
      ArrowRight: Math.min(rowStart + cols.length - 1, index + 1),
      ArrowUp: index >= cols.length ? index - cols.length : index,
      ArrowDown: index < verticalLimit ? index + cols.length : index,
      Home: rowStart, End: rowStart + cols.length - 1,
    }
    if (!Object.hasOwn(next, key)) return false
    setHovered(null)
    grid.current?.querySelectorAll<HTMLElement>('[role="gridcell"]')[next[key]]?.focus()
    return true
  }
  return (
    <div className="well-explorer">
      <div className="plate-tray" data-well-count={rows.length * cols.length} onPointerLeave={() => setHovered(null)}>
        <div className="tray-grid" ref={grid} role="grid" aria-label={plate + ' well assignments'} aria-readonly="true"
          style={{ gridTemplateColumns: `24px repeat(${cols.length}, minmax(0, 1fr))` }}>
          <div className="tray-line" role="row">
            <span aria-hidden="true" />
            {cols.map(c => <span key={c} role="columnheader">{c}</span>)}
          </div>
          {rows.map((r, ri) => <div className="tray-line" role="row" key={r}>
              <span role="rowheader">{r}</span>
              {cols.map((c, ci) => {
                const index = ri * cols.length + ci
                const id = r + c
                const cell = cells.get(id)
                const description = cell ? [cell.Gene, cell.Type, cell.Label, cell.Group, 'replicate ' + cell.Replicate].filter(Boolean).join(' · ') : 'Empty'
                return <div key={id} role="gridcell" tabIndex={selected === index ? 0 : -1}
                  data-testid={`well-${id}`} aria-selected={position === index}
                  aria-label={id + ' · ' + description} title={id + ' · ' + description}
                  className="well-square" data-filled={Boolean(cell)} data-inspected={position === index}
                  onFocus={() => { setHovered(null); setSelected(index) }}
                  onPointerEnter={() => setHovered(index)}
                  onClick={event => event.currentTarget.focus()}
                  onKeyDown={event => { if (move(event.key, index)) event.preventDefault() }}
                  style={cell ? { backgroundColor: color(cell) } : undefined} />
              })}
            </div>)}
        </div>
      </div>
      <div className="well-readout" data-testid="well-readout">
        <strong>{address}</strong>
        <div>{detail ? <>
          <b>{detail.Label || detail.Type} · {detail.Gene}</b>
          <span>{[detail.Type, detail.Group, 'Replicate ' + detail.Replicate].filter(Boolean).join(' · ')}</span>
        </> : <><b>{cells.size ? 'Empty well' : 'No layout yet'}</b>
          <span>{cells.size ? 'Use the arrow keys to inspect nearby wells.' : 'Enter your samples and compute the layout to fill the plate.'}</span></>}
        </div>
        {stale && <em>Previous layout</em>}
      </div>
    </div>
  )
}
