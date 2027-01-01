var e=.3,t=[`8e8e93`,`66d4cf`,`ff9f0a`,`ffd60a`,`0a84ff`,`ffffff`,`64d2ff`,`40c8e0`,`7d7aff`,`ff453a`,`bf5af2`,`d0703a`,`ff375f`,`30d158`,`ac8e68`,`8c99b3`].map(e=>[0,2,4].map(t=>parseInt(e.slice(t,t+2),16)/255)),n=`
uniform float hell;
uniform vec3 glut;      // Ort der Düse, geglättet
uniform float anDuese;  // 0 = druckt nicht
uniform vec2 dreh;      // Cosinus und Sinus der Kamera: das Licht steht fest im Studio, das Objekt dreht sich
vec3 raum(vec3 a) { return vec3(a.y * dreh.x - a.x * dreh.y, -a.x * dreh.x - a.y * dreh.y, a.z); } // rechts, nach hinten, oben
vec3 studio(vec3 n, vec3 v, float fuge) {
	// Großes weiches Licht von links oben, schmale Kante von rechts hinten, wie in einer Produktaufnahme.
	n = raum(n); v = raum(v);
	float fl = pow(max(dot(n, normalize(vec3(-.75, -.45, .6))) * .5 + .5, 0.), 2.4);
	float gl = pow(max(dot(n, normalize(normalize(vec3(-.8, -.35, .45)) + v)), 0.), 22.);
	float kante = pow(1. - max(dot(n, v), 0.), 2.5) * smoothstep(0., .9, dot(n, normalize(vec3(.95, .35, .1))));
	vec3 dunkel = vec3(.53, .535, .56) * fl * .85 + vec3(1., .97, .93) * gl * .38 + vec3(.66, .78, 1.) * kante * .85;
	vec3 weiss = vec3(.93, .935, .95) * (.52 + .50 * fl) + gl * .12;
	return mix(dunkel, weiss, hell) * mix(.35, 1., fuge);
}`,r=`#version 300 es
layout(location=0) in vec2 ecke;
layout(location=1) in vec4 a; layout(location=2) in vec4 b; layout(location=3) in vec4 c; layout(location=4) in vec4 d; // x, y, Zeit, Linie
layout(location=5) in vec2 art; // Linientyp, Breite
uniform mat4 kamera; uniform float zeit; uniform vec3 farben[16];
out vec3 N, P, F; out float T, V;
const vec2 form[6] = vec2[](vec2(-.32,0.), vec2(-.5,.5), vec2(-.3,1.), vec2(.3,1.), vec2(.5,.5), vec2(.32,0.));
void main() {
	if (b.w != c.w || b.z > zeit) { gl_Position = vec4(2., 2., 2., 1.); return; }
	float schicht = floor(b.z);
	vec2 e = mix(b.xy, c.xy, clamp((zeit - b.z) / max(c.z - b.z, 1e-6), 0., 1.)); // das letzte Stück wächst
	vec2 t = normalize(c.xy - b.xy + 1e-6), t0 = a.w == b.w ? normalize(b.xy - a.xy + 1e-6) : t, t1 = d.w == c.w ? normalize(d.xy - c.xy + 1e-6) : t;
	vec2 m = normalize((ecke.x < .5 ? t0 : t1) + t + 1e-5), q = form[int(ecke.y)];
	vec2 quer = vec2(-m.y, m.x);
	float lang = 1. / max(dot(m, t), .6);
	vec3 p = vec3((ecke.x < .5 ? b.xy : e) + quer * q.x * art.y * lang, (schicht + q.y) * ${e});
	N = vec3(quer * q.x * 2., (q.y - .5) * 1.5); P = p; V = q.y; F = farben[int(art.x)];
	T = mix(b.z, c.z, ecke.x);
	gl_Position = kamera * vec4(p, 1.);
}`,i=`#version 300 es
precision highp float;
in vec3 N, P, F; in float T, V; out vec4 o;
uniform vec3 auge; uniform float zeit;
${n}
void main() {
	vec3 n = normalize(N), v = normalize(auge - P);
	float alter = max(zeit - T, 0.);
	vec3 k = studio(n, v, smoothstep(0., .55, V));
	float warm = exp(-alter * .42) * anDuese, heiss = exp(-alter * 5.) * anDuese;
	k = mix(k, F * (.30 + .75 * max(n.z, 0.) + .25 * max(dot(n, v), 0.)), warm * .92);
	k += vec3(1., .62, .28) * heiss * mix(.55, .25, hell);
	vec3 l = glut - P; float r2 = dot(l, l);
	k += vec3(1., .55, .2) * max(dot(n, normalize(l)), 0.) * 10. / (r2 + 14.) * anDuese * mix(.5, .12, hell);
	o = vec4(k, 1.);
}`,a=`float rausch() { return fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) / 255.; }`,o=`#version 300 es
layout(location=0) in vec2 ecke; uniform mat4 kamera; out vec2 P;
void main() { P = (ecke - .5) * 260.; gl_Position = kamera * vec4(P, 0., 1.); }`,s=`#version 300 es
precision highp float;
in vec2 P; out vec4 o; uniform float hoehe, hell; uniform vec3 glut; uniform float anDuese;
${a}
void main() {
	float r = length(P), stand = smoothstep(0., 8., hoehe);
	float weit = exp(-r * r / 1900.), nah = exp(-r * r / 330.);
	float korn = rausch();
	vec3 schein = vec3(.145, .15, .165) * weit * (1. - .7 * nah * stand) + vec3(1., .5, .18) * .10 * anDuese * exp(-dot(P - glut.xy, P - glut.xy) / 420.) * exp(-hoehe / 14.);
	o = mix(vec4(schein + korn, 0.), vec4(vec3(0.), (.20 * nah * stand + .05 * weit) + korn), hell);
}`,c=`#version 300 es
layout(location=0) in vec2 ecke; uniform mat4 kamera; uniform vec3 glut; uniform float seite; out vec2 P;
void main() { P = ecke * 2. - 1.; gl_Position = kamera * vec4(glut, 1.); gl_Position.xy += P * vec2(seite, 1.) * .62 * gl_Position.w; }`,l=`#version 300 es
precision highp float;
in vec2 P; out vec4 o; uniform float anDuese, hell;
${a}
void main() {
	float r = length(P), s = (exp(-r * r * 9.) * .16 + exp(-r * r * 70.) * .22) * smoothstep(1., .6, r) * anDuese;
	s = max(s * mix(1., .6, hell) + (rausch() - .002) * step(.004, s), 0.);
	o = vec4(vec3(1., .56, .2) * s, s * hell);
}`,u=(e,t)=>{let n=new Float32Array(16);for(let r=0;r<4;r++)for(let i=0;i<4;i++)for(let a=0;a<4;a++)n[r*4+i]+=t[r*4+a]*e[a*4+i];return n},d=e=>(e=Math.min(1,Math.max(0,e)),e*e*(3-2*e));function f(e,t,n){let r=e.createProgram();for(let[i,a]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,n]]){let t=e.createShader(i);e.shaderSource(t,a),e.compileShader(t),e.attachShader(r,t)}if(e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw Error(e.getAttachedShaders(r).map(t=>e.getShaderInfoLog(t)).join()+e.getProgramInfoLog(r));return{p:r,u:t=>e.getUniformLocation(r,t)}}function p(e){let t=new Uint16Array(e),n=new Int16Array(e),r=[],i=[],a=0,o=0,s=-1,c=()=>{if(s>=0)for(let e=i[s];e<r.length;e+=6)r[e+2]=s+r[e+2]/o*.9999};for(let e=0;e<t.length;a++){let[l,u,d]=[t[e],t[e+1],t[e+2]];l!==s&&(c(),s=l,o=0,i[l]=r.length);for(let t=0,i=e+3;t<d;t++,i+=2)t&&(o+=Math.hypot(n[i]-n[i-2],n[i+1]-n[i-1])),r.push(n[i]/200,n[i+1]/200,o,a,u&255,(u>>8)/100);e+=3+2*d}return c(),{punkte:new Float32Array(r),anfang:i.map(e=>e/6),schichten:s+1}}var m=class extends HTMLElement{ende=()=>{};async connectedCallback(){let n=this.querySelector(`canvas`),a=this.querySelector(`button`),m=n.getContext(`webgl2`,{alpha:!0,antialias:!0,premultipliedAlpha:!0});if(!m)return;let h=await fetch(`/swiftlet-doku/_astro/druck.BCNs3IUV.bin`);if(!h.ok)return;let{punkte:g,anfang:_,schichten:v}=p(await h.arrayBuffer()),y=g.length/6,b=f(m,r,i),x=f(m,o,s),S=f(m,c,l),C=m.createBuffer(),w=m.createBuffer(),T=m.createVertexArray(),E=m.createVertexArray();m.bindVertexArray(T),m.bindBuffer(m.ARRAY_BUFFER,C),m.bufferData(m.ARRAY_BUFFER,new Float32Array([0,1,2,3,4,5].flatMap(e=>[0,e,1,e])),m.STATIC_DRAW),m.enableVertexAttribArray(0),m.vertexAttribPointer(0,2,m.FLOAT,!1,0,0),m.bindBuffer(m.ARRAY_BUFFER,w);let D=new Float32Array(g.length+18).fill(-1);D.set(g,6),m.bufferData(m.ARRAY_BUFFER,D,m.STATIC_DRAW);for(let e=0;e<4;e++)m.enableVertexAttribArray(1+e),m.vertexAttribPointer(1+e,4,m.FLOAT,!1,24,24*e),m.vertexAttribDivisor(1+e,1);m.enableVertexAttribArray(5),m.vertexAttribPointer(5,2,m.FLOAT,!1,24,40),m.vertexAttribDivisor(5,1),m.bindVertexArray(E);let O=m.createBuffer();m.bindBuffer(m.ARRAY_BUFFER,O),m.bufferData(m.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),m.STATIC_DRAW),m.enableVertexAttribArray(0),m.vertexAttribPointer(0,2,m.FLOAT,!1,0,0),m.useProgram(b.p),m.uniform3fv(b.u(`farben`),t.flat()),m.enable(m.BLEND),m.blendFunc(m.ONE,m.ONE_MINUS_SRC_ALPHA);let k=[0,0,0],A=(t,r)=>{let i=Math.round(n.clientWidth*Math.min(devicePixelRatio,2)),a=Math.round(n.clientHeight*Math.min(devicePixelRatio,2));if(!i||!a)return;(n.width!==i||n.height!==a)&&(n.width=i,n.height=a);let o=t%58.5,s=o<46,c=v*(s?o/46:o<55?1:1-d((o-46-9)/3.5)),l=s?d(o/1.5):o<55?1-d((o-46)/2.5):0,f=c*e,p=_[Math.min(v,Math.floor(c)+1)]??y,h=_[Math.min(v-1,Math.floor(c))];for(;h<p-1&&g[h*6+2]<c;)h++;let C=r<0?1:1-Math.exp(-r*3);[g[h*6],g[h*6+1],f+1.5].forEach((e,t)=>k[t]+=(e-k[t])*C);let w=n.clientWidth>=800,D=i/a,O=.6+t*.11,A=.36,j=w?158*Math.max(1,1.7/D):235*Math.max(1,.46/D),M=[Math.cos(O)*Math.cos(A)*j,Math.sin(O)*Math.cos(A)*j,21+Math.sin(A)*j],[N,P,F,I]=[Math.cos(O),Math.sin(O),Math.cos(A),Math.sin(A)],L=new Float32Array([-P,-N*I,N*F,0,N,-P*I,P*F,0,0,F,I,0,0,-21*F,-21*I-j,1]),R=1/Math.tan(.21),[z,B]=w?[D<1.7?.5:.46,D<1.1?-.3:-.02]:[0,-.42],V=u(new Float32Array([R*a/i,0,0,0,0,R,0,0,-z,-B,920/-880,-1,0,0,36e3/-880,0]),L),H=+(document.documentElement.dataset.theme===`light`);m.viewport(0,0,i,a),m.clearColor(0,0,0,0),m.clear(m.COLOR_BUFFER_BIT|m.DEPTH_BUFFER_BIT);for(let e of[x,b,S])m.useProgram(e.p),m.uniformMatrix4fv(e.u(`kamera`),!1,V),m.uniform1f(e.u(`hell`),H),m.uniform1f(e.u(`anDuese`),l),m.uniform1f(e.u(`hoehe`),f),m.uniform1f(e.u(`zeit`),c),m.uniform3fv(e.u(`glut`),k),m.uniform3fv(e.u(`auge`),M),m.uniform2f(e.u(`dreh`),N,P),m.uniform1f(e.u(`seite`),a/i),e===b?(m.enable(m.DEPTH_TEST),m.bindVertexArray(T),m.drawArraysInstanced(m.TRIANGLE_STRIP,0,12,Math.min(p,y))):(m.disable(m.DEPTH_TEST),m.bindVertexArray(E),m.drawArrays(m.TRIANGLE_STRIP,0,4))},j=19.32,M=0,N=0,P=!0,F=matchMedia(`(prefers-reduced-motion: reduce)`).matches,I=e=>{let t=Math.min((e-N)/1e3,.1);N=e,A(j+=t,t),M=requestAnimationFrame(I)},L=()=>{cancelAnimationFrame(M),P&&!F?(N=performance.now(),M=requestAnimationFrame(I)):A(j,0),a.setAttribute(`aria-label`,F?`Animation abspielen`:`Animation anhalten`),a.querySelector(`path`).setAttribute(`d`,F?`M5 3.5v9l7.5-4.5z`:`M5 3.5h2v9H5zM9 3.5h2v9H9z`)};a.onclick=()=>{F=!F,L()};let R=new IntersectionObserver(e=>{P=e[e.length-1].isIntersecting,L()}),z=new ResizeObserver(()=>A(j,0)),B=new MutationObserver(()=>A(j,0));n.addEventListener(`webglcontextlost`,()=>{this.ende(),this.classList.remove(`da`),a.hidden=!0}),A(j,-1),R.observe(n),z.observe(n),B.observe(document.documentElement,{attributeFilter:[`data-theme`]}),this.ende=()=>{cancelAnimationFrame(M),R.disconnect(),z.disconnect(),B.disconnect()},a.hidden=!1,this.classList.add(`da`)}disconnectedCallback(){this.ende()}};customElements.get(`sw-druck`)||customElements.define(`sw-druck`,m);