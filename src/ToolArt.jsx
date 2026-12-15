import { CoinFace } from "./CoinToss";

function Shine({ x, y, scale = 1 }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${scale})`}
      d="M0-11Q1-2 8 0 1 2 0 11-2 1-8 0-1-2 0-11Z"
      fill="#ffd360" strokeWidth="2.6"
    />
  );
}

const drawings = {
  dinner: (
    <>
      <path strokeWidth="3.2" d="M43 40c-11-10 8-12 0-21m13 16c-8-9 6-10 1-19" />
      <path fill="#fff9e6" d="M55 108v11q22 9 45 0v-11Z" />
      <path fill="#f08054" d="M21 64q3 51 58 51c32 0 51-16 55-52Z" />
      <path fill="#fff9e6" d="M22 70q56 22 111-1l-3 13Q77 103 25 82Z" strokeWidth="2.8" />
      <path fill="#fff7d6" d="M20 63c0-25 113-24 115-1 2 26-115 27-115 1Z" />
      <path fill="#e09847" d="M26 68c12-24 88-22 103-1-14 15-82 16-103 1Z" strokeWidth="2.5" />
      <path fill="#548d67" d="M36 65q-22-23-1-19-1-17 13-10 15-6 13 14l-5 15Z" />
      <path fill="#fffdf3" d="M43 73C37 54 54 35 69 43c14 7 14 22 8 34-14 1-22 0-34-4Z" />
      <circle cx="61" cy="61" r="9" fill="#ffbf40" strokeWidth="2.6" />
      <path fill="#ffd470" d="M78 77c7-17-8-25-1-47l21-7c-9 26 16 34 6 52Z" />
      <path strokeWidth="2" d="M84 30c-6 21 11 30 2 46m5-48c-5 23 13 29 4 48"/>
      <path fill="#b76c4e" d="m66 32 69-26 2 5-70 24Zm3 7 72-20 1 5-72 18Z" strokeWidth="2.6" />
      <path fill="#fff9e6" d="M106 74q-6-5-1-10 0-7 7-7 5-7 11 0 9 0 6 10-7 6-23 7Z" strokeWidth="2.8" />
      <path stroke="#eb876d" d="M112 67c-6-6 9-10 8-3q0 3-4 2" strokeWidth="2.6" />
      <path stroke="#fff1bb" d="M42 94q6 6 14 8" />
      <Shine x={140} y={92} scale={0.75} />
    </>
  ),
  buy: (
    <>
      <Shine x={22} y={52} scale={0.8} />
      <Shine x={133} y={36} />
      <g transform="rotate(8 84 78)">
        <path d="M71 55c-4-46 38-56 35-7" strokeWidth="5" />
        <path fill="#f7a95e" d="m33 115 11-69 76-1 14 68-18 7Z" />
        <path fill="#ffcc78" d="m44 46 58 4 14 70-84-5Z" />
        <path d="m102 50 18-5m-5 15 5 42 11 9m-11-9-4 15" strokeWidth="2.5" />
        <path d="M56 59c-4-48 39-51 35 1" strokeWidth="5" />
        <path d="M56 59c-4-45 39-48 35 1" strokeWidth="1.7" stroke="#fff6db" />
        <path d="M54 59h4m31 2h4m-34 19v5m27-4v5" strokeWidth="4.8" />
        <path d="M67 88q5 7 11 0" strokeWidth="3" />
        <path stroke="#ed8a5c" d="M53 90h4m31 1h4" strokeWidth="5" />
        <path fill="#f78272" d="m95 67 10-10 12 3 12 25-20 9Z" strokeWidth="3" />
        <path d="M104 67h1" strokeWidth="4.5" />
        <path d="M104 67q-8-15-14-10" strokeWidth="2.5" />
        <path stroke="#fff7e6" strokeWidth="2.9" d="m108 77 1 1m8 3 1 1m-4-9-2 12" />
      </g>
    </>
  ),
  fish: (
    <>
      <path fill="#e67959" d="M24 112c-13-24 108-29 110-3 4 20-99 21-110 3Z" />
      <path stroke="#ffcc78" d="m36 114 4-5 7 8 6-5 6 7 6-5 7 6 7-6 6 5 7-6 7 5 6-7 8 5 4-6" strokeWidth="2.4" />
      <path fill="#bc7042" d="M27 79c-1-34 33-54 69-42 17 6 32 21 33 42 0 4-14 11-23 12l21-3c-9 31-106 34-100-9Z" />
      <path fill="#dc9056" stroke="none" d="M30 76c2-24 26-46 62-38 17 4 29 20 32 32-20 22-65 36-94 6Z" />
      <path fill="#ffe398" d="M41 64c11-23 46-25 49-16-19-1-33 5-41 19Z" stroke="none" />
      <path fill="#422b24" d="M128 83q-26 9-66 7c-14 10-26-9-16-18 7-6 16-3 18 5q38 5 63-1" />
      <path strokeWidth="2.6" d="M74 57q17-7 29 5M61 99q33 3 48-3" />
      <path fill="#df9859" d="m97 41 40-29q6-3 8 4t-4 8l-40 23Z" />
      <path fill="#ffefd3" d="M78 30q-2-8 7-12c10-4 26 15 25 21s-8 12-15 10c-6-2-12-11-17-19Z" />
      <path d="m31 32-6-7m22 1-1-12M20 45l-10-3" />
      <Shine x={141} y={68} scale={0.75} />
    </>
  ),
  date: (
    <>
      <path fill="#fff9df" d="M16 111 36 61l33 7 36-15 27 9 14 45-33-5-41 18-32-12Z" />
      <path fill="#ffcc69" d="m40 107 16-42 13 3 3 52Z" stroke="none" />
      <path fill="#a2cca2" d="m110 101 19-21 6 5 7 20Z" stroke="none" />
      <path fill="#a9d3e8" d="m23 100 8-22 40 19 2 12-41-13Z" stroke="none" />
      <path d="m40 107 16-42m16 55-3-52m44 34-8-49" strokeWidth="2.3" />
      <path d="M39 95c8-27 20 10 38 5q16-4 14-20" strokeDasharray="3 7" />
      <path fill="#f47d75" d="M86 90C74 80 49 56 55 35 63 8 105 5 116 37c6 17-11 41-30 53Z" />
      <path fill="#fff9e9" d="M86 63C80 56 64 46 73 37q7-6 14 2c12-13 29 2-1 24Z" strokeWidth="3" />
      <path d="m39 39-11-5m15-8-5-10m87 19 8-8" />
    </>
  ),
  fortune: (
    <>
      <path fill="#d18155" d="M47 102q31 6 65-2l12 18q-41 11-87 0Z" />
      <path fill="#ffcc66" d="M48 94q33 4 66-1c9-1 9 11 1 13q-34 6-68 1c-9-2-7-14 1-13Z" />
      <path fill="#baa1ea" d="M49 97C25 79 26 40 56 25c46-26 96 35 54 71-17 6-43 7-61 1Z" />
      <path fill="#dccaf9" stroke="none" d="M37 64C39 6 115 8 121 56c-6 16-34 44-84 8Z" />
      <path fill="#ffda72" d="M83 36c-37-1-39 49-4 49q22 0 25-21C84 74 68 54 83 36Z" />
      <path d="M64 63q4 4 7-1" strokeWidth="2.6" />
      <path d="M44 57q2-12 12-19m8-5 4-2" stroke="#fffbef" strokeWidth="5.6" />
      <Shine x={95} y={48} scale={0.85} />
      <Shine x={21} y={73} />
      <Shine x={133} y={35} scale={1.15} />
      <path d="M111 57h.2M50 75h.2m75 10h.3M45 19h.2" strokeWidth="4.5" />
    </>
  ),
  outfit: (
    <>
      <path d="M69 21c0-16 25-15 22 1-2 8-11 5-10 19m-21 3 21-9 20 9" />
      <g transform="rotate(-7 80 78)">
        <path fill="#ee9669" d="m57 40 13-3q9 12 21 0l12 3-2 34 7 46q-29 5-57 0l7-46Z" />
        <path fill="#fff9e7" d="M59 41 33 52 16 84l24 14 10-19-2 42 25 1 4-59Zm42-1 26 12 15 32-23 13-10-19 3 42-25 1-4-59Z" />
        <path fill="#9dc7a3" d="M57 36 77 60l-18 7-10-25Zm46 0L83 60l17 7 11-24Z" />
        <path strokeWidth="2.7" d="m94 76 11-1-1 11-9 1Zm-31 0v1m-3 15v1m0 14v1M22 77l21 13m73-1 20-12" />
      </g>
      <Shine x={27} y={32} scale={0.75} />
      <Shine x={134} y={108} />
    </>
  ),
  coin: (
    <>
      <g transform="translate(27 8) rotate(-15 56 55)">
        <svg width="111" height="111"><CoinFace /></svg>
      </g>
      <path d="m35 106-3 10m13-5-1 9m-19-22-5 9" />
      <Shine x={23} y={53} scale={0.85} />
      <Shine x={135} y={38} />
      <Shine x={128} y={103} scale={0.7} />
    </>
  ),
  excuse: (
    <>
      <path fill="#fffaf0" d="M29 91C3 63 25 24 72 24c41 0 60 25 53 51-6 23-37 31-65 28l-32 15 8-21Z" />
      <path fill="#accfe6" d="M77 100c-9-22 4-39 31-40 30 0 45 25 27 44l4 13-17-6c-21 6-39 0-45-11Z" />
      <path strokeWidth="7" d="M46 61h.2m17-1h.2m17-1h.2" />
      <path strokeWidth="4.5" d="m94 85 8 7 16-15" />
      <path d="m7 43 8 2m-3-19 11 6m1-19 8 9" />
    </>
  ),
  persona: (
    <>
      <path fill="#ef8e75" d="m33 41 93 3 6 73q-43 9-105 2Z" />
      <g transform="rotate(-8 80 80)">
        <rect x="21" y="36" width="116" height="79" rx="11" fill="#fff9e4" />
        <path fill="#ffc759" d="M63 47 66 20q16-7 29 0l2 27Z" />
        <path strokeWidth="4.5" d="M77 30h7" />
        <path fill="#ffc866" d="M37 98q1-17 18-17 15-1 17 17Z" />
        <path fill="#fffaf4" d="M37 65c-2-18 3-15 12-8l13-1c7-7 13-11 11 10 10 24-45 25-36-1Z" />
        <path strokeWidth="3.7" d="M48 68v1m13-1v1m-7 4h1" />
        <path d="M88 70h31m-30 12h21m-20 12h27" />
      </g>
      <Shine x={27} y={33} scale={0.88} />
      <Shine x={118} y={17} scale={0.6} />
    </>
  ),
};

export default function ToolArt({ id }) {
  return (
    <svg
      className="tool-art" viewBox="0 0 160 140" aria-hidden="true"
      fill="none" stroke="#392d27" strokeWidth="3.7" strokeLinejoin="round" strokeLinecap="round"
    >
      <ellipse cx="82" cy="121" rx="57" ry="9" fill="#8b5336" opacity=".16" stroke="none" />
      {drawings[id]}
    </svg>
  );
}
