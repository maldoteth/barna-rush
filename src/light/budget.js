// Time the indirect draw across frames. Never wait for the GPU. Keep at most
// one query in flight, ignore disjoint measurements and leave other timers alone.
export class LightBudget {
  constructor(gl) {
    this.gl=gl;
    this.ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');
    this.wait=24;
    this.reset();
  }
  reset() {
    this.ms=null;
    this.fast=this.slow=this.penalty=0;
    this.wait=24;
    if(this.query) this.gl.deleteQuery(this.query);
    this.query=null;
  }
  samples(level) {
    const cap=level===0 ? 6 : level===1 ? 10 : 16;
    return Math.max(4,cap-2*this.penalty);
  }
  record(ms) {
    if(!(ms>0 && Number.isFinite(ms))) return;
    this.ms=this.ms===null ? ms : this.ms*.7+ms*.3;
    this.slow=ms>2.2 ? this.slow+1 : 0;
    this.fast=ms<1.1 ? this.fast+1 : 0;
    if(this.slow>=2) {
      this.penalty=Math.min(3,this.penalty+1);
      this.slow=0;
    } else if(this.fast>=5) {
      this.penalty=Math.max(0,this.penalty-1);
      this.fast=0;
    }
  }
  begin() {
    const {gl,ext,query}=this;
    if(!ext || --this.wait>0) return false;
    if(gl.isContextLost()) { this.query=null; this.wait=60; return false; }
    if(query) {
      if(!gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE)) {
        this.wait=4;
        return false;
      }
      if(!gl.getParameter(ext.GPU_DISJOINT_EXT)) this.record(gl.getQueryParameter(query,gl.QUERY_RESULT)*1e-6);
      gl.deleteQuery(query);
      this.query=null;
      this.wait=30;
      return false;
    }
    this.wait=6;
    if(gl.getQuery(ext.TIME_ELAPSED_EXT,gl.CURRENT_QUERY)) return false;
    this.query=gl.createQuery();
    if(!this.query) return false;
    gl.getParameter(ext.GPU_DISJOINT_EXT);
    gl.beginQuery(ext.TIME_ELAPSED_EXT,this.query);
    return true;
  }
  end() { this.gl.endQuery(this.ext.TIME_ELAPSED_EXT); }
}
