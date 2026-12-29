/** The bytes of a data file of the house. They lie zipped, for no host zips a .bin on its way; whoever sends one already opened is understood too. */
export async function unpack(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`norrsken: ${url} answers ${r.status}; node tools/norrsken/bake.mjs makes it`);
  const file = await r.arrayBuffer(),
    [a, b] = new Uint8Array(file, 0, 2);
  return a === 31 && b === 139 ? new Response(new Blob([file]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : file;
}
