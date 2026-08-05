import type { CatalogSnapshot } from '@/domain/types'
import { publishedEntities } from '@/domain/catalog'

interface Node {
  id: string
  label: string
  kind: 'entity' | 'category'
  x: number
  y: number
}

export const RelationshipGraph = ({
  snapshot,
  focus
}: {
  snapshot: CatalogSnapshot
  focus?: string | undefined
}) => {
  const allEntities = publishedEntities(snapshot)
  const center = allEntities.find((item) => item.id === focus) ?? allEntities[0]
  const connected = snapshot.relationships
    .filter(
      (item) =>
        item.status === 'published' &&
        (item.sourceId === center?.id || item.targetId === center?.id)
    )
    .slice(0, 10)

  const categoryMap = new Map(snapshot.categories.map((item) => [`category_${item.slug}`, item.name]))
  const entityMap = new Map(allEntities.map((item) => [item.id, item.name]))
  const neighborIds = [
    ...new Set(
      connected
        .flatMap((item) => [item.sourceId, item.targetId])
        .filter((id) => id !== center?.id)
    )
  ]
  const nodes: Node[] = center
    ? [
        { id: center.id, label: center.name, kind: 'entity', x: 500, y: 320 },
        ...neighborIds.map((id, index) => {
          const angle = (index / Math.max(neighborIds.length, 1)) * Math.PI * 2 - Math.PI / 2
          return {
            id,
            label: categoryMap.get(id) ?? entityMap.get(id) ?? id.replaceAll('_', ' '),
            kind: categoryMap.has(id) ? 'category' as const : 'entity' as const,
            x: 500 + Math.cos(angle) * 320,
            y: 320 + Math.sin(angle) * 230
          }
        })
      ]
    : []
  const nodeMap = new Map(nodes.map((node) => [node.id, node]))

  return (
    <div className="graph-stage">
      <svg
        aria-label={center ? `Relacje dla ${center.name}` : 'Brak relacji'}
        className="graph-svg"
        role="img"
        viewBox="0 0 1000 640"
      >
        {connected.map((edge) => {
          const source = nodeMap.get(edge.sourceId)
          const target = nodeMap.get(edge.targetId)
          return source && target ? (
            <line key={edge.id} x1={source.x} x2={target.x} y1={source.y} y2={target.y}>
              <title>{edge.type}: {edge.description}</title>
            </line>
          ) : null
        })}
        {nodes.map((node) => (
          <g key={node.id}>
            <circle className={node.kind === 'category' ? 'category' : ''} cx={node.x} cy={node.y} r={node.id === center?.id ? 72 : 48}>
              <title>{node.label}</title>
            </circle>
            <text className={node.kind === 'category' ? 'category' : ''} x={node.x} y={node.y + 4}>
              {node.label.length > 18 ? `${node.label.slice(0, 17)}…` : node.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  )
}
