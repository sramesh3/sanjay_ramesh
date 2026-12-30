export function Mark() {
  return (
    <svg
      viewBox="0 0 82 32"
      width="72"
      height="30"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M2 30l5-7h23l2-4H13q-7 0-3-7l4-7q2-3 7-3h27l-5 7H21l-2 4h19q7 0 3 7l-4 7q-2 3-7 3Z" />
      <path d="M39 30l10-17h19l2-4H48l4-7h24q7 0 3 7l-4 7q-2 3-7 3h-3l8 11H62l-7-11h-1l-6 11Z" />
    </svg>
  );
}

// Custom extended capitals keep the same letterforms in both title formats.
const glyphs = {
  S: "M43 7Q43 3 37 3H10Q4 3 4 9V12Q4 18 10 18H36Q43 18 43 24V27Q43 33 37 33H10Q3 33 3 28",
  A: "M2 35L21 3H25L44 35M11 23H35",
  N: "M4 36V3H7L39 33H42V0",
  J: "M3 24V26Q3 33 11 33H34Q42 33 42 25V0",
  Y: "M2 2L23 20L44 2M23 19V36",
  R: "M4 36V3H35Q42 3 42 9V13Q42 19 35 19H4M27 19L43 34",
  M: "M3 36V3H6L23 26L40 3H43V36",
  E: "M43 3H4V33H43M4 18H39",
  H: "M4 0V36M42 0V36M4 18H42",
};

export function Wordmark() {
  return (
    <h1 className="name" aria-label="Sanjay Ramesh">
      {["SANJAY", "RAMESH"].map((word) => (
        <svg
          key={word}
          viewBox="0 0 332 38"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="5.2"
        >
          {[...word].map((letter, i) => (
            <path
              key={i}
              d={glyphs[letter as keyof typeof glyphs]}
              transform={`translate(${i * 57 + 1},1)`}
            />
          ))}
        </svg>
      ))}
    </h1>
  );
}
