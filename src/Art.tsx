export default function Skyline() {
  return (
    <svg viewBox="0 0 500 190" className="sky" aria-hidden="true">
      <defs>
        <g id="pillar">
          <rect x="1" width="11" height="55" fill="#ddf2e8" />
          <path d="M5 0v55m4-55v55M0 0h13v4H0zm0 51h13v4H0z" />
        </g>
        <g id="tree">
          <path fill="#70b5a4" d="M0 42C-21 37-9 0 0 0s19 36 0 42Z" />
          <path d="M0 20v35m0-25-5-6m5 13 6-6" />
        </g>
        <g id="window">
          <path d="M0 11V0h6v11zm12 0V0h6v11zm12 0V0h6v11zm12 0V0h6v11z" />
        </g>
      </defs>
      <circle cx="323" cy="103" r="71" fill="#f5d58b" />
      <g fill="#fff" opacity=".85">
        <path d="M75 73h114q-6-12-23-9-15-31-38-9-16-7-23 10-26-2-30 8M310 62h110q-6-10-23-9-20-26-37-3-24-7-30 5-15-2-20 7" />
      </g>
      <path
        fill="#b5ded3"
        d="M0 190v-34h24v-19h22v6h14v-26h20v10h18v-24h6l3-27 4 27h7v14h41v20h17v-10h41v-24h110v22h15V88h6l4-31 5 31h7v29h16v-14h32v17h30V95h40v24h22v71Z"
      />
      <g
        stroke="#2a746b"
        strokeWidth="1.4"
        strokeLinejoin="round"
        fill="#9bd3c4"
      >
        <path d="m142 179 4-109h4l5 109zM148 70V9m-2 37h4v16h-4zm-2 3h8m-8 4h8" />
        <circle cx="148" cy="70" r="10" fill="#daeee6" />
        <path d="M138 70h20m-20 3h20m-18-7h16" />
        <path
          d="M356 179v-55h12V95h4v-8l7-11 7 11v9h4v26h10v57zm16-91h14m-7-11V65m-5 37h10v9h-10zM394 179v-58h7c-1-30 49-30 47 0h8v58z"
          fill="#cceadf"
        />
        <path d="M399 121h51m-38-2q13-39 25 0m-15-22v-9h5v9m-2-9V74" />
        <use href="#window" x="404" y="130" />
        <path d="M85 177v-41h110v41z" />
        <use href="#window" x="94" y="143" />
        <use href="#window" x="147" y="143" />
        <g fill="#e3f5e9">
          <path d="M192 175v-73h158v73z" fill="#4b9588" />
          <path d="M179 110h181v9H179zm6-7h169v7H185zm-5-5h179v5H180zm11-15h157v15H191zm44-7h68v8h-68z" />
          {Array.from({ length: 21 }, (_, i) => (
            <path
              key={i}
              d={"M" + (196 + i * 7.3) + " 87v7h3v-7z"}
              fill="#83bcaa"
            />
          ))}
          {[190, 219, 248, 277, 306, 335].map((x) => (
            <use key={x} href="#pillar" x={x} y="119" />
          ))}
          <path d="M184 174h171v4H184zm-7 4h185v5H177zM266 76v-9l-5-6 5 1 4-8 4 8 5-1-5 6v9z" />
          {[239, 250, 279, 290].map((x) => (
            <path
              key={x}
              d={"M" + x + " 76l-2-8-3-4 1-5 5 4 3 6 6 3v4Z"}
              fill="#448c79"
            />
          ))}
        </g>
        <g fill="none" strokeLinecap="round">
          <path d="M199 39q8-1 10 4 4-6 11-6M222 27q5 0 8 4 2-4 7-5M69 95q6-1 10 4 3-5 9-5" />
        </g>
        {[51, 74, 92, 123, 161, 373, 392, 416, 456, 478, 495].map((x, i) => (
          <use
            key={i}
            href="#tree"
            transform={
              "translate(" +
              x +
              " " +
              (125 + (i % 3) * 8) +
              ") scale(" +
              (1.1 - (i % 3) * 0.13) +
              ")"
            }
          />
        ))}
        <path d="M29 183h471m-440 5h403" />
      </g>
    </svg>
  );
}
