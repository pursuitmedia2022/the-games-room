// Chess pieces drawn like the Classic hub card's king and queen: thin gold outlines on black, or on ivory for white.
// Shared by the TV board and the phone board.
const BASE = "M68,146 H132 V139 Q132,132 124,131 H76 Q68,132 68,139 Z M78,131 H122 Q120,125 112,123 H88 Q80,125 78,131 Z";
const SHAPES = {
  k: `<path d="${BASE} M86,123 Q91,98 93,74 H107 Q109,98 114,123 Z M86,74 H114 Q114,68 108,66 H92 Q86,68 86,74 Z M92,66 Q85,54 89,44 H111 Q115,54 108,66 Z" class="f"/><path d="M100,44 V22 M92,30 H108" class="x"/><path d="M80,139 H120 M96,80 Q94,100 92,118" class="d"/>`,
  q: `<path d="${BASE} M86,123 Q91,98 93,74 H107 Q109,98 114,123 Z M86,74 H114 Q114,68 108,66 H92 Q86,68 86,74 Z M92,66 Q85,55 87,44 L94,51 L100,40 L106,51 L113,44 Q115,55 108,66 Z" class="f"/><circle cx="100" cy="34" r="4.5" class="f"/><circle cx="87" cy="42" r="2.6" class="g"/><circle cx="113" cy="42" r="2.6" class="g"/><path d="M80,139 H120 M96,80 Q94,100 92,118" class="d"/>`,
  r: `<path d="${BASE} M85,123 Q89,102 89,84 H111 Q111,102 115,123 Z M83,84 H117 V60 H110 V67 H104 V60 H96 V67 H90 V60 H83 Z" class="f"/><path d="M80,139 H120 M95,88 Q94,104 92,118 M86,76 H114" class="d"/>`,
  b: `<path d="${BASE} M86,123 Q91,104 93,88 H107 Q109,104 114,123 Z M86,88 H114 Q114,82 108,80 H92 Q86,82 86,88 Z M92,80 Q82,62 100,42 Q118,62 108,80 Z" class="f"/><circle cx="100" cy="37" r="4.5" class="f"/><path d="M106,54 L96,66" class="x"/><path d="M80,139 H120 M96,92 Q94,106 92,118" class="d"/>`,
  n: `<path d="${BASE} M84,123 Q85,106 93,96 Q82,94 76,88 Q72,80 80,74 L95,62 Q93,52 99,44 L104,53 Q122,56 124,82 Q125,106 116,123 Z" class="f"/><circle cx="96" cy="66" r="2.4" class="g"/><path d="M80,139 H120 M108,58 Q118,72 114,100 M80,84 L84,86" class="d"/>`,
  p: `<path d="${BASE} M88,123 Q93,108 95,100 H105 Q107,108 112,123 Z M88,100 H112 Q112,95 106,93 H94 Q88,95 88,100 Z" class="f"/><circle cx="100" cy="80" r="13" class="f"/><path d="M80,139 H120 M97,104 Q96,112 94,119" class="d"/>`,
};
export const pieceSvg = (p) => `<svg viewBox="58 14 84 136" class="cpiece ${p === p.toUpperCase() ? "w" : "bk"}" aria-hidden="true">${SHAPES[p.toLowerCase()]}</svg>`;

