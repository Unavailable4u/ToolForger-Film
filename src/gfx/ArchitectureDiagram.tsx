import React from "react";
import { ArchEdge } from "./ArchEdge";
import { ArchNode } from "./ArchNode";
import { ARCH_EDGES, ARCH_NODES, PARTNER_EDGES, PARTNER_NODES } from "./archLayout";

export interface ArchitectureDiagramProps {
  frame: number;
  reveal: (id: string) => number;
  focus?: string;
  partners?: boolean;
}

const DIM = 0.25;

const clamp = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

export const ArchitectureDiagram: React.FC<ArchitectureDiagramProps> = ({ frame, reveal, focus, partners = false }) => {
  const nodes = partners ? [...ARCH_NODES, ...PARTNER_NODES] : ARCH_NODES;
  const edges = partners ? [...ARCH_EDGES, ...PARTNER_EDGES] : ARCH_EDGES;
  const nodeLit = (id: string): boolean =>
    focus === undefined || focus === id || edges.some((e) => e.id === focus && (e.from === id || e.to === id));
  const edgeLit = (id: string, from: string, to: string): boolean =>
    focus === undefined || focus === id || focus === from || focus === to;

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080 }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", left: 0, top: 0 }}>
        {edges.map((e, i) => (
          <ArchEdge
            key={e.id}
            spec={e}
            frame={frame}
            reveal={clamp(reveal(e.id))}
            dim={edgeLit(e.id, e.from, e.to) ? 1 : DIM}
            index={i}
            lit={focus !== undefined && edgeLit(e.id, e.from, e.to)}
          />
        ))}
      </svg>
      {nodes.map((n) => (
        <ArchNode key={n.id} spec={n} reveal={clamp(reveal(n.id))} dim={nodeLit(n.id) ? 1 : DIM} focused={focus === n.id} />
      ))}
    </div>
  );
};
