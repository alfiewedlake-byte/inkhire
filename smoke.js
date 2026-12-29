(()=>{var x=`#version 300 es
precision highp float;
out vec4 O; uniform float time, u_most; uniform vec2 resolution; uniform vec3 u_color;
#define FC gl_FragCoord.xy
#define R resolution
#define T (time+660.)
float rnd(vec2 p){p=fract(p*vec2(12.9898,78.233));p+=dot(p,p+34.56);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(rnd(i),rnd(i+vec2(1,0)),u.x),mix(rnd(i+vec2(0,1)),rnd(i+1.),u.x),u.y);}
float fbm(vec2 p){float t=.0,a=1.;for(int i=0;i<5;i++){t+=a*noise(p);p*=mat2(1,-1.2,.2,1.2)*2.;a*=.5;}return t;}
void main(){
  vec2 uv=(FC-.5*R)/R.y; uv.x+=.25; uv*=vec2(2,1);
  float n=fbm(uv*.28-vec2(T*.01,0)); n=noise(uv*3.+n*2.);
  float s=1.28-fbm(uv+vec2(0,T*.015)+n);
  s=clamp(s*1.25,0.,1.)*u_most;
  O=vec4(u_color*s,s);
}`,F=`#version 300 es
precision highp float;
in vec4 position;
void main(){gl_Position=position;}`;function A(r,a,u){let e=r.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,powerPreference:"low-power"});if(!e)return()=>{};let d=(t,n)=>{let l=e.createShader(t);return e.shaderSource(l,n),e.compileShader(l),l},o=e.createProgram();if(e.attachShader(o,d(e.VERTEX_SHADER,F)),e.attachShader(o,d(e.FRAGMENT_SHADER,x)),e.linkProgram(o),!e.getProgramParameter(o,e.LINK_STATUS))return()=>{};e.useProgram(o),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,1,-1,-1,1,1,1,-1]),e.STATIC_DRAW);let p=e.getAttribLocation(o,"position");e.enableVertexAttribArray(p),e.vertexAttribPointer(p,2,e.FLOAT,!1,0,0);let s=t=>e.getUniformLocation(o,t);e.uniform3fv(s("u_color"),[1,3,5].map(t=>parseInt(a.slice(t,t+2),16)/255)),e.uniform1f(s("u_most"),u);let R=s("time"),b=s("resolution"),c=matchMedia("(prefers-reduced-motion: reduce)"),m=0,h=-99,f=!1,E=()=>{let t=Math.max(1,Math.round(r.clientWidth*.6)),n=Math.max(1,Math.round(r.clientHeight*.6));(r.width!==t||r.height!==n)&&(r.width=t,r.height=n,e.viewport(0,0,t,n),e.uniform2f(b,t,n))},_=t=>{E(),e.uniform1f(R,t/1e3),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.drawArrays(e.TRIANGLE_STRIP,0,4)},v=t=>{f||(t-h>31&&(h=t,_(c.matches?0:t)),m=c.matches||document.hidden?0:requestAnimationFrame(v))},i=()=>{!m&&!f&&(m=requestAnimationFrame(v))},g=new ResizeObserver(i);return g.observe(r),document.addEventListener("visibilitychange",i),c.addEventListener("change",i),i(),()=>{f=!0,cancelAnimationFrame(m),g.disconnect(),document.removeEventListener("visibilitychange",i),c.removeEventListener("change",i),e.getExtension("WEBGL_lose_context")?.loseContext()}}document.querySelectorAll("canvas[data-smoke]").forEach(r=>{let[a,u]=r.dataset.smoke.split(" ");/^#[0-9a-f]{6}$/.test(a)&&A(r,a,Math.min(.9,Number(u)||0))});})();
