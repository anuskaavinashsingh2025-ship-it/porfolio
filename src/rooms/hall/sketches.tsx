// Line drawings for the pinned wall of smaller projects. Keys match `sketch` in content.ts.
export const sketches: Record<string, React.ReactNode> = {
  history: <path d="M46 46m-26 0a26 26 0 1 1 52 0a26 26 0 1 1-52 0M65 65l18 18M46 30v17l12 7M12 22l6 12 12-6" />,
  sort: <path d="M12 84V62h12v22M32 84V34h12v50M56 84V50h12v34M76 84V42h12v42M6 84h88M38 26c4-14 20-14 24 14M56 34l6 7 6-7" />,
  health: <path d="M50 84C22 64 12 50 12 36c0-12 9-20 19-20 8 0 15 5 19 12 4-7 11-12 19-12 10 0 19 8 19 20 0 14-10 28-38 48zM8 50h26l6-13 10 26 8-18 4 5h30" />,
  shield: <path d="M50 10l34 11v25c0 22-15 36-34 44C31 82 16 68 16 46V21zM32 38h36M32 50h36M32 62h22M62 62l4 4 8-9" />,
  spark: <path d="M40 14v24L20 78c-3 6 1 10 7 10h46c6 0 10-4 7-10L60 38V14M34 14h32M29 62h42M44 74h.1M57 70h.1M52 52h.1M80 16v12M74 22h12M16 30v8M12 34h8" />,
};
