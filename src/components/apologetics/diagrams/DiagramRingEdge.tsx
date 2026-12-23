// src/components/apologetics/diagrams/DiagramRingEdge.tsx
'use client';

import { memo } from 'react';
import { BaseEdge, EdgeLabelRenderer, useInternalNode, type EdgeProps } from '@xyflow/react';
import { Box, Text, useComputedColorScheme } from '@mantine/core';

interface Point {
    x: number;
    y: number;
}

interface RingEdgeData {
    edgeType?: string;
    /** Center of the ring. When set, the edge runs clockwise around it; otherwise it is a straight line. */
    ringCenter?: Point;
    dashed?: boolean;
    arrow?: boolean;
}

const SAMPLES = 120;
const ARROW_SIZE = 9;

const edgeColors: Record<string, { light: string; dark: string }> = {
    dependency: { light: '#3b82f6', dark: '#60a5fa' },
    contrast: { light: '#ef4444', dark: '#f87171' },
    derivation: { light: '#22c55e', dark: '#4ade80' }
};

// DiagramNode only has handles at its top and bottom, so this edge ignores them:
// it joins the centers of two nodes and is cut off at their borders.
export const DiagramRingEdge = memo(function DiagramRingEdge({ id, source, target, selected, label, data }: EdgeProps) {
    const sourceNode = useInternalNode(source);
    const targetNode = useInternalNode(target);
    const colorScheme = useComputedColorScheme('light');

    if (!sourceNode?.measured.width || !targetNode?.measured.width) return null;

    const { edgeType = 'default', ringCenter, dashed = false, arrow = true } = (data ?? {}) as RingEdgeData;

    const toBox = (node: typeof sourceNode, margin: number) => {
        const { x, y } = node.internals.positionAbsolute;
        const width = node.measured.width ?? 0;
        const height = node.measured.height ?? 0;
        return {
            center: { x: x + width / 2, y: y + height / 2 },
            contains: (p: Point) =>
                p.x > x - margin && p.x < x + width + margin && p.y > y - margin && p.y < y + height + margin
        };
    };
    const from = toBox(sourceNode, 2);
    const to = toBox(targetNode, 4);

    let pointAt: (t: number) => Point;
    if (ringCenter) {
        const angleOf = (p: Point) => Math.atan2(p.y - ringCenter.y, p.x - ringCenter.x);
        const radius = Math.hypot(from.center.x - ringCenter.x, from.center.y - ringCenter.y);
        const start = angleOf(from.center);
        const sweep = (angleOf(to.center) - start + 2 * Math.PI) % (2 * Math.PI);
        pointAt = (t) => ({
            x: ringCenter.x + radius * Math.cos(start + sweep * t),
            y: ringCenter.y + radius * Math.sin(start + sweep * t)
        });
    } else {
        pointAt = (t) => ({
            x: from.center.x + (to.center.x - from.center.x) * t,
            y: from.center.y + (to.center.y - from.center.y) * t
        });
    }

    const points = Array.from({ length: SAMPLES + 1 }, (_, i) => pointAt(i / SAMPLES)).filter(
        (p) => !from.contains(p) && !to.contains(p)
    );
    if (points.length < 2) return null;

    const tip = points[points.length - 1];
    const line = arrow ? points.filter((p) => Math.hypot(p.x - tip.x, p.y - tip.y) >= ARROW_SIZE - 2) : points;
    const base = line[line.length - 1] ?? points[0];
    const heading = (Math.atan2(tip.y - base.y, tip.x - base.x) * 180) / Math.PI;
    const labelPoint = points[Math.floor(points.length / 2)];

    const color = selected
        ? 'var(--apologetics-primary)'
        : (edgeColors[edgeType]?.[colorScheme] ?? 'var(--mantine-color-dimmed)');

    return (
        <>
            <BaseEdge
                id={id}
                path={line.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}
                style={{
                    stroke: color,
                    strokeWidth: selected ? 3 : 2,
                    strokeDasharray: dashed ? '5 5' : undefined
                }}
            />
            {arrow && (
                <path
                    d={`M0,0 L${-ARROW_SIZE},${-ARROW_SIZE / 2} L${-ARROW_SIZE},${ARROW_SIZE / 2} Z`}
                    transform={`translate(${tip.x},${tip.y}) rotate(${heading})`}
                    style={{ fill: color }}
                />
            )}
            {label && (
                <EdgeLabelRenderer>
                    <Box
                        style={{
                            position: 'absolute',
                            transform: `translate(-50%, -50%) translate(${labelPoint.x}px,${labelPoint.y}px)`,
                            whiteSpace: 'nowrap',
                            backgroundColor: 'var(--mantine-color-body)',
                            border: '1px solid var(--mantine-color-default-border)',
                            borderRadius: 'var(--mantine-radius-sm)',
                            padding: '2px 8px'
                        }}>
                        <Text size="xs" c="dimmed">
                            {String(label)}
                        </Text>
                    </Box>
                </EdgeLabelRenderer>
            )}
        </>
    );
});
