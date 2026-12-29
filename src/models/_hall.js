export const hall = id => async (k, detail) => {
  const parts = await k.scan(detail ? `${id}_far` : id), materials = k.materials();
  return { extra: parts.map(({ geo, tag }) => ({ geo: geo.clone(), mat: materials[tag] })) };
};
