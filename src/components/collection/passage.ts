// The service tunnel is an extruded octagon. Ray/plane intersections keep the
// wall joints, fixtures and their reflections attached to the structure.
const fragment = `#version 300 es
precision highp float;
uniform vec2 size;
uniform float phase;
out vec4 pixel;
float hash(vec2 v){
  vec3 p=fract(v.xyx*vec3(.1031,.1030,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float noise(vec2 v){
  vec2 i=floor(v),f=fract(v);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
    mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
}
float seam(float x){return abs(fract(x)-.5);}
float strip(float x,float w){
  return 1.-smoothstep(w,w+max(.001,fwidth(x)),abs(x));
}
vec3 glow(float x,vec3 col){
  return col*(.95*strip(x,.026)+.6*exp(-abs(x)*24.)+.21*exp(-abs(x)*4.));
}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*size)/size.y;
  float t=smoothstep(.02,.98,phase);
  float remaining=24.-29.*t;
  vec2 ray=uv*1.52;
  ray.y-=.055;
  ray.x+=sin(t*6.283)*.036;
  vec2 wall=vec2(3.25,ray.y>0.?2.65:1.25);
  vec2 k=wall/max(abs(ray),vec2(.0001));
  float bevel=(wall.x+wall.y-.52)/max(abs(ray.x)+abs(ray.y),.0001);
  float d=min(bevel,min(k.x,k.y));
  vec2 hit=ray*d;
  float z=d+29.*t;
  bool floorHit=k.y<k.x && ray.y<0.;
  float u=k.x<k.y?hit.y:hit.x;
  vec2 q=vec2(u,z);
  float g=noise(q*8.)*.55+noise(q*27.)*.28+noise(q*95.)*.17;
  float tile=hash(floor(q*vec2(1.,.4)+.5));
  float join=strip(seam(z*.4),.003)+strip(seam(u),.003);
  vec3 white=vec3(1.,.95,.87), amber=vec3(1.,.48,.115);
  float rib=seam(z*.2)*5.;
  vec3 c=vec3(.122,.116,.11)*(.5+g*.72+tile*.17)*(1.-join*.44);
  if(floorHit){
    float x=abs(u)+.035*(g-.5);
    float bounce=seam(z*.082)*12.;
    c*=.68+.3*g;
    c+=amber*.45*strip(x-2.46,.024);
    c+=glow(x-2.98,amber)*.55;
    c+=white*pow(max(0.,1.-abs(x-1.08)*1.35),4.)*(.15+.21*g)*exp(-bounce*.46);
    c+=amber*exp(-abs(x-2.4))*g*.22*exp(-rib);
  }else if(d==bevel){
    c*=.35;
    c+=glow(abs(hit.x)-2.99,ray.y>0.?white:amber);
  }else if(k.x<k.y){
    float band=abs(u-.19);
    c+=amber*(.34+.35*g)*exp(-rib*1.9)*exp(-band*.64);
    c*=1.-.6*strip(rib,.18);
    c+=glow(rib,amber)*(1.-smoothstep(1.,1.15,band));
    c+=glow(u+.92,amber)*.86;
    c+=white*.19*exp((u-2.35)*2.4);
  }else{
    c*=.42+.32*strip(seam(z*1.8),.18);
    c+=glow(abs(u)-1.64,white)*(.6+.5*smoothstep(.03,.18,rib));
    c+=white*.26*strip(rib,.06);
  }
  c*=1.-.44*smoothstep(5.,23.,d);
  c+=vec3(.24,.195,.15)*smoothstep(8.,36.,d);
  c+=vec3(.018*hash(gl_FragCoord.xy));
  float opening=smoothstep(remaining-.55,remaining+.22,d)*smoothstep(.33,.59,phase);
  c+=white*.18*exp(-abs(remaining-d)*2.);
  pixel=vec4(c,1.-opening);
}`;

// One draw call. Reuse the context between trips and stop drawing at rest.
export function createPassage(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: false,
    depth: false,
    antialias: false,
  });
  if (!gl) return;
  const program = gl.createProgram();
  if (!program) return;
  function compile(type: number, source: string) {
    const shader = gl!.createShader(type)!;
    gl!.shaderSource(shader, source);
    gl!.compileShader(shader);
    gl!.attachShader(program!, shader);
    gl!.deleteShader(shader);
  }
  compile(
    gl.VERTEX_SHADER,
    `#version 300 es
    void main(){
      vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
      gl_Position=vec4(p*2.-1.,0.,1.);
    }`,
  );
  compile(gl.FRAGMENT_SHADER, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const phase = gl.getUniformLocation(program, "phase");
  const size = gl.getUniformLocation(program, "size");
  return {
    draw(t: number) {
      const scale = Math.min(
        1.25,
        Math.sqrt(1450000 / (innerWidth * innerHeight)),
      );
      const w = Math.round(innerWidth * scale),
        h = Math.round(innerHeight * scale);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
        gl.uniform2f(size, w, h);
      }
      gl.uniform1f(phase, t);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteProgram(program);
    },
  };
}
