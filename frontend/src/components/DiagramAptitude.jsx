const DIAGRAM_KEYS = [
  'rotation-arrow',
  'matrix-dots',
  'cube-net',
  'mirror-shape',
  'shape-sides',
  'analog-grid',
];

export function extractDiagram(text = '') {
  const match = text.match(/\[diagram:([a-z0-9-]+)\]/i);
  if (!match) return { cleanText: text, diagramType: null };
  const key = match[1].toLowerCase();
  return {
    cleanText: text.replace(match[0], '').trim(),
    diagramType: DIAGRAM_KEYS.includes(key) ? key : null,
  };
}

export default function DiagramAptitude({ type }) {
  if (!type) return null;

  return (
    <div className="mb-6 rounded-2xl border border-stone-200/90 bg-[#F6F4F0] p-4 sm:p-5 flex flex-col items-center justify-center">
      {type === 'rotation-arrow' && (
        <svg viewBox="0 0 420 96" className="w-full max-w-md h-auto" aria-label="Rotation sequence diagram">
          {[0, 90, 180].map((deg, idx) => (
            <g key={deg} transform={`translate(${18 + idx * 100}, 10)`}>
              <rect width="74" height="74" rx="14" fill="#FFFFFF" stroke="#E7E5E4" strokeWidth="1.5" />
              <g transform={`translate(37, 37) rotate(${deg})`}>
                <line x1="0" y1="16" x2="0" y2="-16" stroke="#111111" strokeWidth="3.2" strokeLinecap="round" />
                <polyline points="-9,-7 0,-17 9,-7" fill="none" stroke="#FF5A1F" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            </g>
          ))}
          <g transform="translate(318, 10)">
            <rect width="74" height="74" rx="14" fill="#FFF3EE" stroke="#FF5A1F" strokeWidth="1.8" strokeDasharray="5 4" />
            <text x="37" y="45" textAnchor="middle" fill="#FF5A1F" fontSize="24" fontWeight="700">?</text>
          </g>
        </svg>
      )}

      {type === 'matrix-dots' && (
        <svg viewBox="0 0 240 240" className="w-full max-w-[210px] h-auto" aria-label="3x3 pattern matrix diagram">
          {[0, 1, 2].map((row) =>
            [0, 1, 2].map((col) => {
              const x = 12 + col * 74;
              const y = 12 + row * 74;
              const isMissing = row === 2 && col === 2;
              const count = row + col + 1;
              return (
                <g key={`${row}-${col}`} transform={`translate(${x}, ${y})`}>
                  <rect
                    width="64"
                    height="64"
                    rx="12"
                    fill={isMissing ? '#FFF3EE' : '#FFFFFF'}
                    stroke={isMissing ? '#FF5A1F' : '#E7E5E4'}
                    strokeWidth={isMissing ? '2' : '1.5'}
                    strokeDasharray={isMissing ? '5 4' : undefined}
                  />
                  {isMissing ? (
                    <text x="32" y="40" textAnchor="middle" fill="#FF5A1F" fontSize="22" fontWeight="700">?</text>
                  ) : (
                    Array.from({ length: count }).map((_, i) => {
                      const cx = count === 1 ? 32 : 16 + (i % 2) * 32;
                      const cy = count <= 2 ? 32 : 18 + Math.floor(i / 2) * 26;
                      return (
                        <circle
                          key={i}
                          cx={cx}
                          cy={cy}
                          r="5"
                          fill={i % 2 === 0 ? '#111111' : '#FF5A1F'}
                        />
                      );
                    })
                  )}
                </g>
              );
            })
          )}
        </svg>
      )}

      {type === 'cube-net' && (
        <svg viewBox="0 0 320 180" className="w-full max-w-xs h-auto" aria-label="Unfolded cube net diagram">
          {[
            { x: 110, y: 12, label: '1', fill: '#111111', text: '#FFFFFF' },
            { x: 58, y: 64, label: '2', fill: '#FFFFFF', text: '#111111' },
            { x: 110, y: 64, label: '3', fill: '#FFFFFF', text: '#111111' },
            { x: 162, y: 64, label: '4', fill: '#FFFFFF', text: '#111111' },
            { x: 214, y: 64, label: '5', fill: '#FF5A1F', text: '#FFFFFF' },
            { x: 110, y: 116, label: '6', fill: '#FFFFFF', text: '#111111' },
          ].map((face) => (
            <g key={face.label} transform={`translate(${face.x}, ${face.y})`}>
              <rect width="50" height="50" rx="8" fill={face.fill} stroke="#D6D3CD" strokeWidth="1.5" />
              <text x="25" y="31" textAnchor="middle" fill={face.text} fontSize="16" fontWeight="700">
                {face.label}
              </text>
            </g>
          ))}
        </svg>
      )}

      {type === 'mirror-shape' && (
        <svg viewBox="0 0 280 120" className="w-full max-w-xs h-auto" aria-label="Mirror reflection diagram">
          <rect x="20" y="16" width="94" height="88" rx="14" fill="#FFFFFF" stroke="#E7E5E4" strokeWidth="1.5" />
          <path d="M48 36 L86 36 L86 84 L66 84 L66 56 L48 56 Z" fill="#111111" />
          <circle cx="52" cy="76" r="7" fill="#FF5A1F" />
          <line x1="140" y1="10" x2="140" y2="110" stroke="#FF5A1F" strokeWidth="2" strokeDasharray="5 4" />
          <rect x="166" y="16" width="94" height="88" rx="14" fill="#FFF3EE" stroke="#FF5A1F" strokeWidth="1.8" strokeDasharray="5 4" />
          <text x="213" y="68" textAnchor="middle" fill="#FF5A1F" fontSize="24" fontWeight="700">?</text>
        </svg>
      )}

      {type === 'shape-sides' && (
        <svg viewBox="0 0 420 96" className="w-full max-w-md h-auto" aria-label="Polygon progression diagram">
          <g transform="translate(18, 10)">
            <rect width="74" height="74" rx="14" fill="#FFFFFF" stroke="#E7E5E4" strokeWidth="1.5" />
            <polygon points="37,16 58,56 16,56" fill="none" stroke="#111111" strokeWidth="3" strokeLinejoin="round" />
          </g>
          <g transform="translate(118, 10)">
            <rect width="74" height="74" rx="14" fill="#FFFFFF" stroke="#E7E5E4" strokeWidth="1.5" />
            <rect x="18" y="18" width="38" height="38" fill="none" stroke="#111111" strokeWidth="3" />
          </g>
          <g transform="translate(218, 10)">
            <rect width="74" height="74" rx="14" fill="#FFFFFF" stroke="#E7E5E4" strokeWidth="1.5" />
            <polygon points="37,15 58,30 50,55 24,55 16,30" fill="none" stroke="#FF5A1F" strokeWidth="3" strokeLinejoin="round" />
          </g>
          <g transform="translate(318, 10)">
            <rect width="74" height="74" rx="14" fill="#FFF3EE" stroke="#FF5A1F" strokeWidth="1.8" strokeDasharray="5 4" />
            <text x="37" y="45" textAnchor="middle" fill="#FF5A1F" fontSize="24" fontWeight="700">?</text>
          </g>
        </svg>
      )}

      {type === 'analog-grid' && (
        <svg viewBox="0 0 420 96" className="w-full max-w-md h-auto" aria-label="Visual analogy diagram">
          <g transform="translate(14, 10)">
            <rect width="72" height="72" rx="14" fill="#FFFFFF" stroke="#E7E5E4" strokeWidth="1.5" />
            <circle cx="36" cy="36" r="16" fill="#111111" />
          </g>
          <text x="98" y="52" textAnchor="middle" fill="#78716C" fontSize="18" fontWeight="700">→</text>
          <g transform="translate(110, 10)">
            <rect width="72" height="72" rx="14" fill="#FFFFFF" stroke="#E7E5E4" strokeWidth="1.5" />
            <circle cx="36" cy="36" r="16" fill="none" stroke="#FF5A1F" strokeWidth="3.5" />
          </g>
          <text x="206" y="52" textAnchor="middle" fill="#78716C" fontSize="18" fontWeight="700">::</text>
          <g transform="translate(226, 10)">
            <rect width="72" height="72" rx="14" fill="#FFFFFF" stroke="#E7E5E4" strokeWidth="1.5" />
            <rect x="20" y="20" width="32" height="32" fill="#111111" />
          </g>
          <text x="312" y="52" textAnchor="middle" fill="#78716C" fontSize="18" fontWeight="700">→</text>
          <g transform="translate(328, 10)">
            <rect width="72" height="72" rx="14" fill="#FFF3EE" stroke="#FF5A1F" strokeWidth="1.8" strokeDasharray="5 4" />
            <text x="36" y="44" textAnchor="middle" fill="#FF5A1F" fontSize="24" fontWeight="700">?</text>
          </g>
        </svg>
      )}
    </div>
  );
}
