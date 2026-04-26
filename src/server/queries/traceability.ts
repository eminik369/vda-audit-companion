import 'server-only';

import { prisma } from '@/lib/db';

import { safeJsonObject } from './_shared';

export interface TraceNode {
  id: string;
  kind: string;
  refId: string;
  label: string;
  metadata: Record<string, unknown>;
}

export interface TraceEdge {
  id: string;
  fromId: string;
  toId: string;
  relation: string;
  weight: number;
}

interface TraceabilityInput {
  kind?: 'lot' | 'serial' | 'auditRun';
  id?: string;
  depth?: number;
  /** Max nodes to return when no specific root is requested. */
  limit?: number;
}

/**
 * Explore the TraceabilityNode graph up to `depth` hops outward from
 * the starting entity. Returns both nodes and edges so the UI can
 * lay them out with `recharts` Sankey / custom renderer.
 *
 * When called with no `kind`/`id`, returns a slice of the whole graph
 * (top `limit` nodes by recency) so the page is populated out-of-box.
 */
export async function getTraceabilityFor(
  input: TraceabilityInput = {},
): Promise<{ nodes: TraceNode[]; edges: TraceEdge[] }> {
  const depth = Math.min(5, Math.max(1, input.depth ?? 2));
  const limit = Math.min(200, Math.max(20, input.limit ?? 80));
  try {
    // No specific root → return a connected slice of the whole graph.
    if (!input.kind || !input.id) {
      const allNodes = await prisma.traceabilityNode.findMany({
        take: limit,
        orderBy: { createdAt: 'desc' },
      });
      const ids = allNodes.map((n) => n.id);
      const edgeRows = await prisma.traceabilityEdge.findMany({
        where: {
          AND: [{ fromId: { in: ids } }, { toId: { in: ids } }],
        },
      });
      return {
        nodes: allNodes.map(mapNode),
        edges: edgeRows.map((e) => ({
          id: e.id,
          fromId: e.fromId,
          toId: e.toId,
          relation: e.relation,
          weight: e.weight,
        })),
      };
    }

    const nodeKind =
      input.kind === 'lot'
        ? 'LOT'
        : input.kind === 'serial'
        ? 'PART'
        : 'AUDIT';
    const root = await prisma.traceabilityNode.findFirst({
      where: { kind: nodeKind, refId: input.id },
    });
    if (!root) return { nodes: [], edges: [] };

    const visited = new Set<string>([root.id]);
    const edges: TraceEdge[] = [];
    const nodes: TraceNode[] = [mapNode(root)];

    let frontier = [root.id];
    for (let hop = 0; hop < depth; hop++) {
      if (frontier.length === 0) break;
      const rows = await prisma.traceabilityEdge.findMany({
        where: {
          OR: [
            { fromId: { in: frontier } },
            { toId: { in: frontier } },
          ],
        },
        include: { from: true, to: true },
      });
      const next: string[] = [];
      for (const edge of rows) {
        edges.push({
          id: edge.id,
          fromId: edge.fromId,
          toId: edge.toId,
          relation: edge.relation,
          weight: edge.weight,
        });
        for (const end of [edge.from, edge.to]) {
          if (!visited.has(end.id)) {
            visited.add(end.id);
            nodes.push(mapNode(end));
            next.push(end.id);
          }
        }
      }
      frontier = next;
    }

    return {
      nodes,
      edges: dedupe(edges),
    };
  } catch {
    return { nodes: [], edges: [] };
  }
}

function mapNode(row: {
  id: string;
  kind: string;
  refId: string;
  label: string;
  metadata: string;
}): TraceNode & { type: string } {
  return {
    id: row.id,
    kind: row.kind,
    type: row.kind, // alias so the SVG renderer (which expects `type`) works
    refId: row.refId,
    label: row.label,
    metadata: safeJsonObject(row.metadata, {}),
  };
}

function dedupe(edges: TraceEdge[]): TraceEdge[] {
  const seen = new Set<string>();
  const out: TraceEdge[] = [];
  for (const e of edges) {
    if (seen.has(e.id)) continue;
    seen.add(e.id);
    out.push(e);
  }
  return out;
}
