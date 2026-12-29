(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))o(i);new MutationObserver(i=>{for(const s of i)if(s.type==="childList")for(const c of s.addedNodes)c.tagName==="LINK"&&c.rel==="modulepreload"&&o(c)}).observe(document,{childList:!0,subtree:!0});function e(i){const s={};return i.integrity&&(s.integrity=i.integrity),i.referrerPolicy&&(s.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?s.credentials="include":i.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function o(i){if(i.ep)return;i.ep=!0;const s=e(i);fetch(i.href,s)}})();const l=56,A=`#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`,R=`#version 300 es
precision highp float; precision highp int;
out vec4 outColor; uniform int ss;
uniform vec2 res; uniform float time; uniform int n; uniform vec2 shift; uniform float zoom;
uniform vec4 d[${l}]; uniform vec2 e[${l}];
uniform vec3 ink, cA, cB, cC;
vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return -1.+2.*fract(sin(p)*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);
 return mix(mix(dot(h2(i),f),dot(h2(i+vec2(1,0)),f-vec2(1,0)),u.x),mix(dot(h2(i+vec2(0,1)),f-vec2(0,1)),dot(h2(i+1.),f-1.),u.x),u.y);}
vec3 lin(vec3 c){return c*c;}
vec4 sumi(vec2 at){
  vec2 p=(at-.5*res)/min(res.x,res.y)/zoom-shift;
  float t=time*.035;
  // 息を吹きかけたような、ゆるいゆがみ
  vec2 q=p;
  p+=.11*vec2(ns(q*1.25+vec2(0.,t)),ns(q*1.25+vec2(7.3,-t)));
  p+=.035*vec2(ns(q*3.4+vec2(3.1,t)),ns(q*3.4+vec2(-t,9.2)));
  p+=.012*vec2(ns(q*8.+4.),ns(q*8.+17.));
  p+=.0035*vec2(ns(q*26.+4.),ns(q*26.+17.));
  vec3 col=vec3(0.); float a=0.;
  // 1 画素が、もとのしずくの中でどれだけの幅にあたるか（外の輪ほど押しつぶされて細い）
  float fw=1.25/(min(res.x,res.y)*zoom);
  for(int k=0;k<${l};k++){
    int i=n-1-k; if(i<0) break;
    vec4 o=d[i]; vec2 g=e[i];
    if(o.z<=0.0001) continue;
    vec2 v=p-o.xy; float l2=dot(v,v), r2=o.z*o.z;
    if(l2<r2){
      float s=sqrt(l2)/o.z, px=clamp(fw/o.z,.002,.6);
      float edge=smoothstep(0.,px*1.5,1.-s);
      vec2 dir=v/(sqrt(l2)+1e-5);
      // 紙に吸われたむら。輪に沿って伸びる
      float grain=ns(p*38.+g.y)*.5+ns(p*90.-g.y)*.35;
      if(o.w<.5){ // 水: 縁にだけ細い線
        a=.42*smoothstep(1.-px*3.,1.-px,s)*edge*(1.-smoothstep(.08,.35,px))*(.6+.8*ns(dir*2.+g.y)+.3); col=ink;
      } else if(o.w<1.5){ // 墨: 1 滴の中に細い輪が何本もでき、どの輪も外側の縁が濃い
        float rings=2.+floor(fract(g.y*.37)*4.);
        float w=s+ns(dir*1.6+g.y)*.10*s+ns(v*14.+g.y)*.02;
        float f=fract(w*rings), aa=clamp(px*rings,.01,.5), flat_=smoothstep(.25,.9,px*rings);
        float line=pow(f,2.+3.*fract(g.y*.71))*(1.-smoothstep(1.-aa,1.,f));
        line=mix(line,.34,flat_);
        float body=mix(.05,1.,line)*mix(.6,1.,fract(floor(w*rings)*.618+g.y));
        a=clamp(body*mix(.55,1.3,g.x)+grain*.10*(.3+body),0.,1.)*edge; col=ink;
      } else { // 色: 藍から茜へ。縁に色がたまる
        float ang=dot(dir,vec2(.6,-.8))*.5*s;
        float m=clamp(g.x+ang+ns(v*4.+g.y)*.35,0.,1.);
        vec3 c=m<.5?mix(lin(cA),lin(cB),m*2.):mix(lin(cB),lin(cC),m*2.-1.);
        float f=fract((s+ns(dir*1.4+g.y)*.12*s)*(1.+floor(fract(g.y*.53)*2.)));
        col=sqrt(c); a=clamp(mix(.34,1.,pow(f,1.8))+grain*.16,0.,1.)*edge;
      }
      break;
    }
    float m=sqrt(1.-r2/l2);
    p=o.xy+v*m; fw/=max(m,.08);
  }
  return vec4(col*a,a);
}
void main(){
  if(ss<2){outColor=sumi(gl_FragCoord.xy);return;}
  outColor=.5*(sumi(gl_FragCoord.xy+vec2(.25,.25))+sumi(gl_FragCoord.xy-vec2(.25,.25)));
}`;function d(r){const t=parseInt(r.slice(1),16);return[(t>>16)/255,(t>>8&255)/255,(t&255)/255]}const v=1500,L=r=>1-(1-r)**4;class w{constructor(t,e,o=!0){if(this.canvas=t,this.drift=o,this.colors=e,this.gl=t.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,preserveDrawingBuffer:!0}),!!this.gl){if(!this.setup()){this.gl=null;return}this.ro=new ResizeObserver(()=>this.resize()),this.ro.observe(t),this.io=new IntersectionObserver(i=>{this.visible=i[i.length-1].isIntersecting,this.visible&&this.wake()}),this.io.observe(t),t.addEventListener("webglcontextlost",this.onLost),t.addEventListener("webglcontextrestored",this.onRestored),this.resize()}}canvas;drift;gl;u={};drops=[];raf=0;last=0;visible=!0;colors;ro;io;calm=matchMedia("(prefers-reduced-motion: reduce)").matches;shift=[0,0];zoom=1;onLost=t=>{t.preventDefault(),cancelAnimationFrame(this.raf),this.raf=0};onRestored=()=>{this.setup()&&this.resize()};get ok(){return!!this.gl}setup(){const t=this.gl,e=(s,c)=>{const n=t.createShader(s);return t.shaderSource(n,c),t.compileShader(n),t.getShaderParameter(n,t.COMPILE_STATUS)||console.warn(t.getShaderInfoLog(n)),n},o=t.createProgram();if(t.attachShader(o,e(t.VERTEX_SHADER,A)),t.attachShader(o,e(t.FRAGMENT_SHADER,R)),t.linkProgram(o),!t.getProgramParameter(o,t.LINK_STATUS))return!1;t.useProgram(o),t.bindBuffer(t.ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW);const i=t.getAttribLocation(o,"a");t.enableVertexAttribArray(i),t.vertexAttribPointer(i,2,t.FLOAT,!1,0,0);for(const s of["ss","res","time","n","d","e","ink","cA","cB","cC","shift","zoom"])this.u[s]=t.getUniformLocation(o,s);return!0}setColors(t){this.colors=t,this.wake()}resize(){if(!this.gl)return;const t=this.canvas.getBoundingClientRect();if(!t.width||!t.height)return;const e=Math.min(devicePixelRatio||1,2,Math.sqrt(15e5/(t.width*t.height)));this.canvas.width=Math.round(t.width*e),this.canvas.height=Math.round(t.height*e),this.wake()}toLocal(t,e){const o=this.canvas.getBoundingClientRect(),i=Math.min(o.width,o.height)*this.zoom;return[(t-o.width/2)/i-this.shift[0],(o.height/2-e)/i-this.shift[1]]}drop(t,e=0){this.drops.push({...t,at:this.calm?-1e9:performance.now()+e,seed:this.drops.length*7.13%50}),this.drops.length>l&&this.drops.shift(),this.wake()}set(t){this.drops=t.slice(-l).map((e,o)=>({...e,at:-1e9,seed:o*7.13%50})),this.wake()}clear(){this.drops=[],this.wake()}wake(){this.gl&&!this.raf&&this.visible&&(this.raf=requestAnimationFrame(this.frame))}frame=t=>{if(this.raf=0,!this.gl||!this.visible)return;const o=this.drops.some(i=>t-i.at<v);(o||t-this.last>32||!this.last)&&(this.draw(t),this.last=t),(o||this.drift&&!this.calm)&&this.wake()};draw(t=performance.now()){const e=this.gl;if(!e)return;const{width:o,height:i}=this.canvas,s=this.drops.length,c=new Float32Array(l*4),n=new Float32Array(l*2);this.drops.forEach((a,h)=>{const k=Math.max(0,Math.min(1,(t-a.at)/v));c.set([a.x,a.y,a.r*L(k),a.kind],h*4),n.set([a.tone,a.seed],h*2)}),e.viewport(0,0,o,i),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.uniform2f(this.u.res,o,i),e.uniform1f(this.u.time,this.drift&&!this.calm?t/1e3:0),e.uniform1i(this.u.n,s),e.uniform1i(this.u.ss,o/(this.canvas.clientWidth||o)<1.4?2:1),e.uniform2f(this.u.shift,this.shift[0],this.shift[1]),e.uniform1f(this.u.zoom,this.zoom),e.uniform4fv(this.u.d,c),e.uniform2fv(this.u.e,n),e.uniform3fv(this.u.ink,d(this.colors.ink)),e.uniform3fv(this.u.cA,d(this.colors.from)),e.uniform3fv(this.u.cB,d(this.colors.mid)),e.uniform3fv(this.u.cC,d(this.colors.to)),e.drawArrays(e.TRIANGLES,0,3)}destroy(){cancelAnimationFrame(this.raf),this.visible=!1,this.ro?.disconnect(),this.io?.disconnect(),this.canvas.removeEventListener("webglcontextlost",this.onLost),this.canvas.removeEventListener("webglcontextrestored",this.onRestored)}}const u=matchMedia("(prefers-color-scheme: dark)"),x=()=>u.matches?"#dfe1e2":"#10151c",g=()=>({ink:x(),from:u.matches?"#2f6fc4":"#174a92",mid:"#b23a5e",to:"#f0793f"}),E={kotoba:["#174a92","#b23a5e","#f0793f"],kagaku:["#0d5c63","#2f9d74","#d9c04a"],juken:["#252f7a","#2a7fb8","#7fd0c8"],asobi:["#a01f45","#ec5a3c","#f6b545"]};function C(r){return()=>{r=r+1831565813|0;let t=Math.imul(r^r>>>15,1|r);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}function y(r,t,e,o=1){const i=C(r),s=[1,0,1,2,0,1,0,2];return Array.from({length:t},(c,n)=>{const a=e[Math.floor(i()**1.6*e.length)],h=s[n%s.length];return{x:a[0]+(i()-.5)*.07*o,y:a[1]+(i()-.5)*.07*o,r:(h===0?.07+i()*.07:h===2?.1+i()*.1:.06+i()*.11)*o,kind:h,tone:h===2?i()*.8+.1:.35+i()*.65}})}const p=self!==top;document.documentElement.classList.toggle("framed",p);const m=document.querySelector("#water"),f=new w(m,g(),!p);if(f.ok){const t=innerWidth>innerHeight?[[-.42,-.02],[.12,.2],[-.95,.3],[.2,-.42]]:[[-.3,.02],[.24,-.55],[-.5,.8]],e=y(41,38,t,1.05);p?f.set(e):e.forEach((i,s)=>f.drop(i,150+s*110));let o=0;m.addEventListener("pointerdown",i=>{const s=m.getBoundingClientRect(),[c,n]=f.toLocal(i.clientX-s.left,i.clientY-s.top),a=o++%3;f.drop({x:c,y:n,r:.13,kind:a===1?2:1,tone:a===1?Math.random():.9}),f.drop({x:c,y:n,r:.075,kind:0,tone:0},260),f.drop({x:c,y:n,r:.05,kind:a===1?1:2,tone:Math.random()},520)})}function b(){const r=document.createElement("canvas");r.style.cssText="position:fixed;left:-2000px;width:450px;height:450px",document.body.append(r);const t=new w(r,g(),!1);t.ok&&(r.width=r.height=900,document.querySelectorAll(".stain").forEach((e,o)=>{const[i,s,c]=E[e.dataset.shelf];t.setColors({ink:x(),from:i,mid:s,to:c}),t.set(y(90+o*17,13,[[0,0],[.08,-.1]],.72)),t.draw();const n=e.getContext("2d");n.clearRect(0,0,900,900),n.drawImage(r,0,0,900,900)})),t.destroy(),r.remove()}b();u.addEventListener("change",()=>{f.setColors(g()),b()});if(!matchMedia("(hover: hover)").matches){const r=new IntersectionObserver(t=>t.forEach(e=>e.target.classList.toggle("lit",e.isIntersecting)),{rootMargin:"-38% 0px -38% 0px"});document.querySelectorAll(".shelf li:not(.plain), .top > a").forEach(t=>r.observe(t))}
