/** Independent teaching balances. No plant historian or process-control data. */
export function reflux(ratio: number) {
  if (!Number.isFinite(ratio) || ratio < 0.1 || ratio > 4)
    throw new RangeError("示例回流比 0.1–4.0");
  const feed = 100,
    top = 40,
    bottom = feed - top,
    returned = top * ratio;
  return { feed, top, bottom, returned, condensed: top + returned };
}
export function secondary(returned: number) {
  if (!Number.isFinite(returned) || returned < 0 || returned > 100)
    throw new RangeError("示例回流量 0–100 m³/h");
  const feed = 100,
    waste = 2,
    clarifier = feed + returned;
  return {
    feed,
    returned,
    clarifier,
    effluent: clarifier - returned - waste,
    waste,
  };
}
