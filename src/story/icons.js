const paths = {
  close:'M6 6L18 18M6 18L18 6',
  left:'M14 5L7 12L14 19',
  right:'M9 5L16 12L9 19',
};
export function icon(parent, name, size=20) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns,'svg'), path = document.createElementNS(ns,'path');
  svg.setAttribute('viewBox','0 0 24 24');
  svg.setAttribute('width',size);
  svg.setAttribute('height',size);
  svg.setAttribute('aria-hidden','true');
  path.setAttribute('d',paths[name]);
  path.setAttribute('fill','none');
  path.setAttribute('stroke','currentColor');
  path.setAttribute('stroke-width','2');
  path.setAttribute('stroke-linecap','round');
  path.setAttribute('stroke-linejoin','round');
  svg.append(path);
  parent.append(svg);
}
