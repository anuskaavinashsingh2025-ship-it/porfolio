// Brand marks come from Simple Icons, in each brand's own colour. Where a brand has no mark there
// (Java's cup, VS Code, plain SQL) or the card is an idea rather than a product, a simple drawn glyph stands in.
import {
  siAndroidstudio, siArduino, siC, siCss, siDart, siFastapi, siFlask, siFlutter, siGit, siGithub, siHtml5,
  siNextdotjs, siNodedotjs, siOpenjdk, siPostgresql, siPython, siReact, siSupabase, siTypescript, siWireshark,
} from 'simple-icons';

type Mark = { hex: string; path?: string; glyph?: React.ReactNode };

const brand = (i: { hex: string; path: string }): Mark => ({ hex: `#${i.hex}`, path: i.path });
const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

const marks: Record<string, Mark> = {
  python: brand(siPython),
  java: brand({ ...siOpenjdk, hex: 'E76F00' }), // the OpenJDK mark, in Java's orange
  c: brand({ ...siC, hex: '283593' }), // Simple Icons' C grey is too pale on paper
  dart: brand(siDart),
  typescript: brand(siTypescript),
  react: brand({ ...siReact, hex: '149ECA' }), // react.dev's darker cyan: #61DAFB vanishes on cream
  nextjs: brand(siNextdotjs),
  flutter: brand(siFlutter),
  html: brand(siHtml5),
  css: brand(siCss),
  flask: brand({ ...siFlask, hex: '1F1F1F' }),
  fastapi: brand(siFastapi),
  node: brand(siNodedotjs),
  supabase: brand({ ...siSupabase, hex: '249361' }),
  postgres: brand(siPostgresql),
  git: brand(siGit),
  github: brand(siGithub),
  androidstudio: brand({ ...siAndroidstudio, hex: '2E9D5C' }),
  wireshark: brand(siWireshark),
  arduino: brand(siArduino),
  sql: { hex: '#336791', glyph: <g {...stroke}><ellipse cx="12" cy="5.5" rx="7.5" ry="2.8" /><path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8" /></g> },
  vscode: { hex: '#007ACC', glyph: <g {...stroke}><path d="M8.5 7 3.5 12l5 5M15.5 7l5 5-5 5M13.5 4.5l-3 15" /></g> },
  dsa: { hex: '#5b3a8e', glyph: <g {...stroke}><circle cx="12" cy="4.5" r="2.2" /><circle cx="6" cy="12" r="2.2" /><circle cx="18" cy="12" r="2.2" /><circle cx="3.5" cy="19.5" r="2.2" /><circle cx="9" cy="19.5" r="2.2" /><path d="m10.6 6.2-3.2 3.9m6-3.9 3.2 3.9M5 14l-.7 3.4M7 14l1.2 3.5" /></g> },
  oop: { hex: '#c2410c', glyph: <g {...stroke}><path d="m12 3 7.5 4.2v8.6L12 20l-7.5-4.2V7.2z" /><path d="M4.5 7.2 12 11.4l7.5-4.2M12 11.4V20" /></g> },
  dbms: { hex: '#336791', glyph: <g {...stroke}><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18M3 14.5h18M9 9v11" /></g> },
  networks: { hex: '#2f7fd8', glyph: <g {...stroke}><circle cx="12" cy="12" r="2.4" /><circle cx="4" cy="5" r="2" /><circle cx="20" cy="5" r="2" /><circle cx="4" cy="19" r="2" /><circle cx="20" cy="19" r="2" /><path d="m5.6 6.4 4.6 3.9m7.8-3.9-4.6 3.9m-7.8 7.3 4.6-3.9m7.8 3.9-4.6-3.9M6 5h12" /></g> },
  security: { hex: '#2f7d4f', glyph: <g {...stroke}><path d="M12 2.8 4.5 5.6v5.9c0 4.6 3.1 8.2 7.5 9.7 4.4-1.5 7.5-5.1 7.5-9.7V5.6z" /><path d="m8.6 12 2.4 2.4 4.6-4.8" /></g> },
};

/** A technology's mark, drawn in its brand colour. */
export function Icon({ name, className }: { name: string; className?: string }) {
  const m = marks[name];
  if (!m) return null;
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" style={{ color: m.hex }}>
      {m.path ? <path d={m.path} fill="currentColor" /> : m.glyph}
    </svg>
  );
}
