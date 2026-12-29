// Both the first body and the close-up car have coordinates in metres.
// The thin rear heater and moving rivulets stay on the glass when turning.
// At distance fade out features smaller than a sample.
export const glassFilm = /* glsl */ `
float rainLine(vec2 q,float clock) {
  vec2 cell = vec2(q.x*51.,q.y*2.7);
  float row = floor(cell.x);
  float seed = fract(sin(row*148.7+7.61)*1542.14);
  float phase = cell.y+clock*(.13+.21*seed)+seed*31.;
  float x = fract(cell.x)-.5 + .13*sin(phase*7.+seed*83.);
  float y = fract(phase);
  float body = exp(-x*x*104.)*(1.-smoothstep(.15,.83,y))*smoothstep(0.,.04,y);
  return body*smoothstep(.57,.84,seed);
}
vec3 glassDetail(vec3 pos,vec3 axis,float clock,float wet) {
  vec2 q=vec2(pos.x,pos.z-.53*pos.y);
  float footprint=max(length(dFdx(q)),length(dFdy(q)));
  float rear=smoothstep(.24,.57,axis.z)*smoothstep(.44,1.08,pos.z);
  float edge=1.-smoothstep(.50,.75,abs(pos.x));
  float through = 1.-smoothstep(.8,1.3,abs(axis.x));
  float fade = 1.-smoothstep(.005,.019,footprint);
  float strand=abs(fract(q.y*32.)-.5);
  float wire=(1.-smoothstep(.026,.026+max(.012,footprint*21.),strand))*rear*edge*fade;
  float drop=rainLine(q,clock)*wet*through*fade;
  return vec3(.19,.084,.03)*wire*.43+vec3(.16,.208,.242)*drop;
}`;
