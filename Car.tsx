export function Car({
  x, y, angle, color = "#8a94a6", user = false, scale = 1, reverse = false,
}: { x: number; y: number; angle: number; color?: string; user?: boolean; scale?: number; reverse?: boolean }) {
  const a = reverse ? angle + 180 : angle;
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${a.toFixed(1)}) scale(${scale})`}>
      {user && <circle r={13} fill="#1f6feb" opacity={0.16} />}
      <rect x={-7.6} y={-3.6} width={16} height={8.4} rx={2.8} fill="rgba(0,0,0,.18)" />
      <rect
        x={-8} y={-4.2} width={16} height={8.4} rx={2.8} fill={color}
        stroke={user ? "#fff" : "rgba(0,0,0,.15)"} strokeWidth={user ? 1.2 : 0.4}
      />
      <rect x={1.6} y={-3.3} width={3.2} height={6.6} rx={1.1} fill="#d7e6f7" opacity={0.95} />
      <rect x={-6.2} y={-3.1} width={2.2} height={6.2} rx={0.9} fill="#d7e6f7" opacity={0.75} />
      <rect x={-3.6} y={-3.4} width={4.8} height={6.8} rx={1} fill="rgba(255,255,255,.12)" />
      {user && <circle cx={6.6} cy={0} r={0.9} fill="#fff" />}
    </g>
  );
}
