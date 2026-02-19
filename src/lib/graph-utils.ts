export function findDisconnectedNodes(
  nodes: { id: string }[],
  edges: { source: string; target: string }[],
  startNodeId: string | null
): Set<string> {
  if (!startNodeId || nodes.length === 0) return new Set();

  const allNodeIds = new Set(nodes.map((n) => n.id));
  if (!allNodeIds.has(startNodeId)) return new Set();

  // Build undirected adjacency list
  const adjacency = new Map<string, Set<string>>();
  for (const id of allNodeIds) {
    adjacency.set(id, new Set());
  }
  for (const edge of edges) {
    adjacency.get(edge.source)?.add(edge.target);
    adjacency.get(edge.target)?.add(edge.source);
  }

  // BFS from start node
  const visited = new Set<string>();
  const queue = [startNodeId];
  visited.add(startNodeId);

  while (queue.length > 0) {
    const current = queue.shift()!;
    for (const neighbor of adjacency.get(current) ?? []) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push(neighbor);
      }
    }
  }

  const disconnected = new Set<string>();
  for (const id of allNodeIds) {
    if (!visited.has(id)) {
      disconnected.add(id);
    }
  }

  return disconnected;
}
