/**
 * The sign-in sheet's drawing (review round 2026-12-05, note 16): the front elevation of a residential block drawn
 * like a sheet in the Blueprint language. Hairlines that stay 1 px at any size; the building's outline stronger than
 * its details; floor levels marked at the reading start; a dimension chain under the ground line with the "paid"
 * segment in gold; one unit picked out in gold (the find); a hatched ground, two trees, a scale bar. Static, decorative,
 * hidden from screen readers. Numbers only, no words, so it reads the same in both languages.
 */
export function SignInDrawing() {
  const hair = { vectorEffect: "non-scaling-stroke" as const, strokeWidth: 1 };
  const FLOOR = 38;
  const GROUND = 430;
  const FIRST = 380;
  const ROOF = FIRST - FLOOR * 7;
  const levels = Array.from({ length: 8 }, (_, i) => FIRST - FLOOR * i);
  const tick = (x: number, y: number) => <path key={`t${x}-${y}`} d={`M${x - 3.5} ${y + 3.5}L${x + 3.5} ${y - 3.5}`} {...hair} />;
  // The find: the fourth floor's two left bays.
  const unit = { x: 90, y: FIRST - FLOOR * 4, w: 100, h: FLOOR };

  return (
    <svg aria-hidden="true" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid meet" fill="none" stroke="currentColor" className="size-full text-text-2">
      {/* ground, its hatch, and the trees */}
      <g opacity="0.55">
        <path d={`M18 ${GROUND}H382`} {...hair} />
      </g>
      <g opacity="0.22">
        {Array.from({ length: 30 }, (_, i) => 24 + i * 12).map((x) => (
          <path key={x} d={`M${x} ${GROUND + 9}L${x + 7} ${GROUND + 2}`} {...hair} />
        ))}
        <circle cx="46" cy="392" r="20" {...hair} />
        <circle cx="38" cy="400" r="13" {...hair} />
        <path d={`M46 412V${GROUND}`} {...hair} />
        <circle cx="364" cy="398" r="16" {...hair} />
        <path d={`M364 414V${GROUND}`} {...hair} />
      </g>

      {/* the annex at the reading end */}
      <g opacity="0.4">
        <path d={`M290 ${FIRST - FLOOR * 2}H346V${GROUND}H290`} {...hair} />
        <path d={`M286 ${FIRST - FLOOR * 2}H350`} {...hair} />
      </g>
      <g opacity="0.2">
        {[FIRST, FIRST - FLOOR].map((y) => (
          <path key={y} d={`M290 ${y}H346`} {...hair} />
        ))}
        {[FIRST - FLOOR * 2, FIRST - FLOOR, FIRST].map((y) => [300, 322].map((x) => <rect key={`${x}-${y}`} x={x} y={y + 9} width="16" height="20" {...hair} />))}
      </g>

      {/* the block: outline, roof slab, stair core and pergola */}
      <g opacity="0.78">
        <path d={`M90 ${ROOF}H290V${GROUND}H90Z`} {...hair} />
        <path d={`M84 ${ROOF - 4}H296V${ROOF}H84Z`} {...hair} />
        <path d={`M206 ${ROOF - 4}V${ROOF - 30}H246V${ROOF - 4}`} {...hair} />
      </g>
      <g opacity="0.38">
        <path d={`M112 ${ROOF - 20}H196`} {...hair} />
        {[116, 136, 156, 176, 194].map((x) => (
          <path key={x} d={`M${x} ${ROOF - 20}V${ROOF - 4}`} {...hair} />
        ))}
        {levels.slice(1).map((y) => (
          <path key={y} d={`M90 ${y}H290`} {...hair} />
        ))}
        <path d={`M90 ${FIRST}H290`} {...hair} />
      </g>

      {/* the upper floors: balconies on the left bays, windows with mullions, fins on the right */}
      <g opacity="0.26">
        {levels.slice(1).map((top) => {
          const y = top;
          return (
            <g key={y}>
              {[96, 146].map((x) => (
                <g key={x}>
                  <rect x={x} y={y + 6} width="38" height="20" {...hair} />
                  <path d={`M${x + 19} ${y + 6}V${y + 26}`} {...hair} />
                </g>
              ))}
              <path d={`M92 ${y + FLOOR - 10}H188M92 ${y + FLOOR - 10}V${y + FLOOR}M188 ${y + FLOOR - 10}V${y + FLOOR}`} {...hair} />
              {[196, 222].map((x) => (
                <rect key={x} x={x} y={y + 7} width="20" height="24" {...hair} />
              ))}
            </g>
          );
        })}
        {[250, 262, 274, 286].map((x) => (
          <path key={x} d={`M${x} ${ROOF}V${FIRST}`} {...hair} />
        ))}
      </g>

      {/* the ground floor: glazing and the entrance canopy */}
      <g opacity="0.34">
        {[96, 122, 148, 220, 246].map((x) => (
          <rect key={x} x={x} y={FIRST + 10} width="20" height={GROUND - FIRST - 10} {...hair} />
        ))}
        <path d={`M172 ${GROUND}V${FIRST + 12}H208V${GROUND}M190 ${FIRST + 12}V${GROUND}`} {...hair} />
        <path d={`M164 ${FIRST + 8}H216`} {...hair} />
      </g>

      {/* the find: one unit in gold, with its marker */}
      <g className="text-gold">
        <rect x={unit.x} y={unit.y} width={unit.w} height={unit.h} fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeOpacity="0.75" {...hair} />
        <path d={`M${unit.x + unit.w} ${unit.y + unit.h / 2}H${unit.x + unit.w + 18}L${unit.x + unit.w + 26} ${unit.y + unit.h / 2 - 8}`} stroke="currentColor" strokeOpacity="0.6" {...hair} />
        <path d={`M${unit.x + unit.w + 26} ${unit.y + unit.h / 2 - 12}l4 4-4 4-4-4z`} fill="currentColor" fillOpacity="0.7" stroke="none" />
      </g>

      {/* levels at the reading start: a tick and the height at each floor */}
      <g opacity="0.5">
        <path d={`M66 ${GROUND}V${ROOF}`} {...hair} />
        {[GROUND, ...levels.slice(1), ROOF].map((y) => (
          <g key={`l${y}`}>
            <path d={`M62 ${y}H84`} {...hair} opacity="0.6" />
            {tick(66, y)}
          </g>
        ))}
      </g>
      <g opacity="0.55" fill="currentColor" stroke="none" className="font-mono" fontSize="7" textAnchor="end">
        {[GROUND, FIRST, ...levels.slice(2).filter((_, i) => i % 2 === 1), ROOF].map((y) => (
          <text key={`v${y}`} x="58" y={y + 2.5} direction="ltr">
            {`+${((GROUND - y) / 12.5).toFixed(2)}`}
          </text>
        ))}
      </g>

      {/* the dimension chain under the ground: the bays, the "paid" segment in gold */}
      <g opacity="0.45">
        <path d={`M90 ${GROUND + 16}V${GROUND + 32}M290 ${GROUND + 16}V${GROUND + 32}`} {...hair} />
        <path d={`M90 ${GROUND + 26}H290`} {...hair} />
        {[90, 140, 190, 240, 290].map((x) => tick(x, GROUND + 26))}
      </g>
      <path d={`M90 ${GROUND + 26}H190`} vectorEffect="non-scaling-stroke" strokeWidth={2} className="text-gold" stroke="currentColor" opacity="0.7" />

      {/* the section mark and the scale bar */}
      <g opacity="0.45">
        <circle cx="352" cy="74" r="11" {...hair} />
        <path d="M341 74H363M352 85V98" {...hair} />
      </g>
      <g opacity="0.5">
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={262 + i * 22} y="476" width="22" height="4" fill={i % 2 === 0 ? "currentColor" : "none"} fillOpacity="0.5" {...hair} />
        ))}
      </g>
      <g opacity="0.5" fill="currentColor" stroke="none" className="font-mono" fontSize="7" textAnchor="middle">
        {[
          [262, 0],
          [306, 4],
          [350, 8],
        ].map(([x, n]) => (
          <text key={n} x={x} y="472" direction="ltr">
            {n}
          </text>
        ))}
      </g>
    </svg>
  );
}
