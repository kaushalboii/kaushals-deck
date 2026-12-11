const FILE_LOGOS = {
  css: './tool-logos/css-ac208a17.svg',
  figma: './tool-logos/figma-88f097f3.svg',
  github: './tool-logos/github-df940d40.svg',
  html: './tool-logos/html5-d4dc8538.svg',
  js: './tool-logos/javascript-3691c274.svg',
  python: './tool-logos/python.svg',
  react: './tool-logos/react-5e92e61d.svg',
  threejs: './tool-logos/threedotjs-17fcc8aa.svg',
  ts: './tool-logos/typescript-icon.svg',
};

const INLINE_GLYPHS = {
  swift: { bg: '#FA7343', label: 'Sw', color: '#fff', shape: 'swift' },
  apple: { bg: '#1D1D1F', label: 'iOS', color: '#fff', shape: 'apple' },
  kotlin: { bg: '#7F52FF', label: 'Kt', color: '#fff', shape: 'kotlin' },
  androidstudio: { bg: '#3DDC84', label: 'AS', color: '#0c2919', shape: 'android' },
  flutter: { bg: '#02569B', label: 'Fl', color: '#54C5F8', shape: 'flutter' },
  dart: { bg: '#0175C2', label: 'Da', color: '#fff' },
  c: { bg: '#283593', label: 'C', color: '#fff' },
  cpp: { bg: '#00599C', label: 'C++', color: '#fff' },
  cs: { bg: '#512BD4', label: 'C#', color: '#fff' },
  java: { bg: '#ED8B00', label: 'Ja', color: '#fff' },
  nextjs: { bg: '#111111', label: 'N', color: '#fff' },
  tailwind: { bg: '#0EA5E9', label: 'Tw', color: '#fff', shape: 'wave' },
  nodejs: { bg: '#3C873A', label: 'Js', color: '#fff' },
  express: { bg: '#262626', label: 'Ex', color: '#fff' },
  fastapi: { bg: '#009688', label: 'FA', color: '#fff', shape: 'bolt' },
  postgres: { bg: '#336791', label: 'PG', color: '#fff', shape: 'db' },
  mysql: { bg: '#00758F', label: 'SQL', color: '#fff', shape: 'db' },
  mongodb: { bg: '#47A248', label: 'Mg', color: '#fff', shape: 'leaf' },
  redis: { bg: '#DC382D', label: 'Rd', color: '#fff' },
  firebase: { bg: '#FFA000', label: 'Fb', color: '#1c1c1b', shape: 'flame' },
  docker: { bg: '#2496ED', label: 'Dk', color: '#fff', shape: 'docker' },
  bash: { bg: '#293138', label: '$_', color: '#7ee787' },
  git: { bg: '#F05032', label: 'Gt', color: '#fff' },
  blender: { bg: '#EA7600', label: 'Bl', color: '#fff', shape: 'orbit' },
};

export function TechIcon({ id, name }) {
  if (FILE_LOGOS[id]) {
    return <img className="tool-logo" src={FILE_LOGOS[id]} alt={name} loading="lazy" />;
  }

  const g = INLINE_GLYPHS[id] || { bg: '#342f3a', label: id.slice(0, 2).toUpperCase(), color: '#fff' };

  return (
    <svg className="tool-logo" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="28" height="28" rx="8" fill={g.bg} />
      {g.shape === 'swift' ? (
        <path
          d="M23.5 19.6c-1.8 2.4-5.2 3.8-9.1 2.9-4.1-.9-7.1-4.1-7.6-8.4 2.3 2.1 5.4 3.5 8.5 3.8-2.5-2-4.8-5.1-5.9-8.3 2.9 2.5 6.1 4.4 9.3 5.5-1.5-2.8-3.5-5.3-5.6-7.6 4.4 2.7 8.4 7 10.4 12.1Z"
          fill={g.color}
        />
      ) : g.shape === 'apple' ? (
        <path
          d="M20.2 16.5c0-2.1 1.7-3.1 1.8-3.2-1-1.4-2.5-1.6-3-1.7-1.3-.1-2.5.8-3.1.8-.7 0-1.6-.7-2.7-.7-1.4 0-2.7.8-3.4 2-.7 1.3-.9 3.6.3 6.2.7 1.3 1.5 2.7 2.6 2.7 1 0 1.4-.7 2.7-.7 1.2 0 1.6.7 2.7.7 1.1 0 1.9-1.3 2.5-2.6.8-1.4 1.1-2.8 1.1-2.9-.1 0-1.5-.6-1.5-2.6ZM18 9.9c.6-.7 1-1.7.9-2.7-.9 0-2 .6-2.6 1.3-.5.6-1 1.6-.9 2.6 1 .1 2-.5 2.6-1.2Z"
          fill={g.color}
        />
      ) : g.shape === 'kotlin' ? (
        <polygon points="8,8 24,8 16,16 24,24 8,24" fill={g.color} />
      ) : g.shape === 'flutter' ? (
        <path d="M17.5 6L8 15.5l2.9 2.9L23.3 6h-5.8Zm0 10.4L12.6 21l4.9 5h5.8l-4.9-5 4.9-4.6h-5.8Z" fill={g.color} />
      ) : g.shape === 'android' ? (
        <g fill={g.color}>
          <path d="M10.5 14a5.5 5.5 0 0 1 11 0v8.5h-11V14Z" />
          <line x1="12.5" y1="7.5" x2="14" y2="9.5" stroke={g.color} strokeWidth="1.5" strokeLinecap="round" />
          <line x1="19.5" y1="7.5" x2="18" y2="9.5" stroke={g.color} strokeWidth="1.5" strokeLinecap="round" />
        </g>
      ) : g.shape === 'docker' ? (
        <g fill={g.color}>
          <rect x="8" y="13" width="3.5" height="3" />
          <rect x="12.5" y="13" width="3.5" height="3" />
          <rect x="17" y="13" width="3.5" height="3" />
          <rect x="12.5" y="9.3" width="3.5" height="3" />
          <path d="M7 17.5h18c-.6 3.7-3.4 6-7.6 6-4.7 0-8.8-2.2-10.4-6Z" />
        </g>
      ) : g.shape === 'wave' ? (
        <path d="M8 15c1.5-3 4.5-3 6 0s4.5 3 6 0M11 20c1.5-2.5 4.5-2.5 6 0s4.5 2.5 6 0" stroke={g.color} strokeWidth="2.2" strokeLinecap="round" />
      ) : g.shape === 'bolt' ? (
        <polygon points="17.5,7 10,17 15.5,17 14,25 22,14.5 16.5,14.5" fill={g.color} />
      ) : (
        <text
          x="16"
          y="20"
          textAnchor="middle"
          fill={g.color}
          fontFamily="-apple-system, BlinkMacSystemFont, 'DM Sans', sans-serif"
          fontWeight="700"
          fontSize={g.label.length >= 3 ? '9.5' : '11.5'}
          letterSpacing="-0.4"
        >
          {g.label}
        </text>
      )}
    </svg>
  );
}
