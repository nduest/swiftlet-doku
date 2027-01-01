var e=.3,t=21,n=24,r=[`8e8e93`,`66d4cf`,`ff9f0a`,`ffd60a`,`0a84ff`,`ffffff`,`64d2ff`,`40c8e0`,`7d7aff`,`ff453a`,`bf5af2`,`d0703a`,`ff375f`,`30d158`,`ac8e68`,`8c99b3`].map(e=>[0,2,4].map(t=>parseInt(e.slice(t,t+2),16)/255)),i=`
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
	float rand = pow(1. - max(dot(n, v), 0.), 2.5);
	float kante = rand * (smoothstep(0., .9, dot(n, normalize(vec3(.95, .35, .1)))) + .45 * smoothstep(.1, .9, dot(n, normalize(vec3(-.8, .6, .1)))));
	vec3 dunkel = vec3(.53, .535, .56) * fl * .85 + vec3(1., .97, .93) * gl * .38 + vec3(.66, .78, 1.) * kante * .85;
	vec3 weiss = vec3(.93, .935, .95) * (.52 + .50 * fl) + gl * .12;
	return mix(dunkel, weiss, hell) * mix(.35, 1., fuge);
}`,a=`#version 300 es
layout(location=0) in vec2 ecke;
layout(location=1) in vec4 a; layout(location=2) in vec4 b; layout(location=3) in vec4 c; layout(location=4) in vec4 d; // x, y, Zeit, Linie
layout(location=5) in vec2 art; // Linientyp, Breite
uniform mat4 kamera; uniform float zeit, spiegel; uniform vec3 farben[16];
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
	gl_Position = kamera * vec4(p.xy, spiegel > .5 ? -p.z : p.z, 1.);
}`,o=`#version 300 es
precision highp float;
in vec3 N, P, F; in float T, V; out vec4 o;
uniform vec3 auge; uniform float zeit, spiegel;
${i}
void main() {
	vec3 n = normalize(N), v = normalize(auge - P);
	float alter = max(zeit - T, 0.);
	vec3 k = studio(n, v, smoothstep(0., .55, V));
	float warm = exp(-alter * .42) * anDuese, heiss = exp(-alter * 5.) * anDuese;
	k = mix(k, F * (.30 + .75 * max(n.z, 0.) + .25 * max(dot(n, v), 0.)), warm * .92);
	k += vec3(1., .62, .28) * heiss * mix(.55, .25, hell);
	vec3 l = glut - P; float r2 = dot(l, l);
	k += vec3(1., .55, .2) * max(dot(n, normalize(l)), 0.) * 10. / (r2 + 14.) * anDuese * mix(.5, .12, hell);
	k += vec3(1., .46, .16) * (dot(n, normalize(l)) * .5 + .5) * 90. / (r2 + 260.) * anDuese * mix(.34, .08, hell); // Schein auf den Schichten darunter
	float rest = spiegel > .5 ? pow(max(1. - P.z / ${n}., 0.), 1.6) : 1.;
	o = vec4(k, 1.) * rest;
}`,s=`float rausch(float k) { return fract(sin(dot(gl_FragCoord.xy + k, vec2(12.9898, 78.233))) * 43758.5453) / 255.; }`,c=`#version 300 es
layout(location=0) in vec2 ecke; out vec2 P;
void main() { P = ecke * 2. - 1.; gl_Position = vec4(P, 0., 1.); }`,l=`#version 300 es
precision highp float;
in vec2 P; out vec4 o;
uniform float hoehe, hell, anDuese, seite; uniform vec2 dreh, neigung, versatz, linse; uniform vec3 glut; // linse: Brennweite, Abstand
uniform sampler2D spiegelbild;
${s}
void main() {
	vec2 q = (P - versatz) * vec2(1. / seite, 1.) / linse.x;
	vec3 A = vec3(0., -neigung.x * linse.y, ${t}. + neigung.y * linse.y);
	vec3 d = vec3(q.x, neigung.x + q.y * neigung.y, q.y * neigung.x - neigung.y);
	float boden = d.z < -1e-4 ? -A.z / d.z : 1e5, wand = (78. - A.y) / d.y;
	float w = clamp(.5 + .5 * (wand - boden) / 70., 0., 1.);
	vec3 Q = A + d * (mix(wand, boden, w) - 70. * w * (1. - w)), n = normalize(mix(vec3(0., -1., 0.), vec3(0., 0., 1.), w));

	vec3 g = vec3(glut.y * dreh.x - glut.x * dreh.y, -glut.x * dreh.x - glut.y * dreh.y, glut.z), l = g - Q, k = (Q - vec3(3., 62., 16.)) / vec3(52., 46., 30.);
	float r2 = dot(l, l), kalt = exp(-dot(k, k)), teich = exp(-dot(Q.xy / vec2(58., 46.), Q.xy / vec2(58., 46.))) * w;
	float warm = max(dot(n, l) / sqrt(r2), 0.) * 560. / (r2 + 330.) * anDuese;
	float kontakt = exp(-dot(Q.xy, Q.xy) / 420.) * smoothstep(0., 6., hoehe) * w;

	// Spiegelung: am Fuß scharf, mit dem Abstand weicher. Alpha = 1 am Fuß, 0 wo nichts mehr spiegelt.
	vec2 uv = P * .5 + .5;
	float nah = textureLod(spiegelbild, uv, 4.).a, scharf = smoothstep(.3, .95, nah), weit = mix(.026, .004, scharf), dreher = rausch(11.) * 1600.;
	vec4 bild = vec4(0.);
	if (textureLod(spiegelbild, uv, 6.).a > 0.) for (int i = 0; i < 16; i++) {
		float f = float(i), e = sqrt((f + .5) / 16.) * weit, t = f * 2.39996 + dreher;
		bild += textureLod(spiegelbild, uv + vec2(cos(t) * seite, sin(t)) * e, mix(3.2, 1.6, scharf)) / 16.;
	}

	float ruhe = 1. - anDuese; // ohne Glut übernimmt das kühle Licht den Raum
	vec3 dunkel = vec3(.155, .195, .285) * kalt * (.78 + .42 * ruhe) + vec3(.085, .092, .112) * teich * (.55 + .7 * ruhe) + vec3(1., .50, .19) * warm * .36;
	dunkel = dunkel * (1. - .85 * kontakt) + bild.rgb * .42;
	vec3 weiss = mix(vec3(.945, .945, .955), vec3(1.), max(kalt, teich * .6)) - vec3(.035, .034, .03) * w * (1. - teich);
	weiss = mix(weiss * (1. - .30 * kontakt), vec3(1., .80, .62), min(warm * .30, .5));
	weiss = mix(weiss, bild.rgb / max(bild.a, 1e-3), bild.a * .20);
	o = vec4(mix(dunkel, weiss, hell) + rausch(0.) - rausch(7.), 1.);
}`,u=`#version 300 es
layout(location=0) in vec2 ecke; uniform mat4 kamera; uniform vec3 glut; uniform float seite; out vec2 P;
void main() { P = ecke * 2. - 1.; gl_Position = kamera * vec4(glut, 1.); gl_Position.xy += P * vec2(seite, 1.) * .62 * gl_Position.w; }`,d=`#version 300 es
precision highp float;
in vec2 P; out vec4 o; uniform float anDuese, hell;
${s}
void main() {
	float r = length(P), s = (exp(-r * r * 9.) * .11 + exp(-r * r * 60.) * .15) * smoothstep(1., .6, r) * anDuese;
	s = max(s * mix(1., .6, hell) + (rausch(3.) - .002) * step(.004, s), 0.);
	o = vec4(vec3(1., .56, .2) * s, s * hell);
}`,f=(e,t)=>{let n=new Float32Array(16);for(let r=0;r<4;r++)for(let i=0;i<4;i++)for(let a=0;a<4;a++)n[r*4+i]+=t[r*4+a]*e[a*4+i];return n},p=e=>(e=Math.min(1,Math.max(0,e)),e*e*(3-2*e));function m(e,t,n){let r=e.createProgram();for(let[i,a]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,n]]){let t=e.createShader(i);e.shaderSource(t,a),e.compileShader(t),e.attachShader(r,t)}if(e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw Error(e.getAttachedShaders(r).map(t=>e.getShaderInfoLog(t)).join()+e.getProgramInfoLog(r));let i=new Map;return{p:r,u:t=>(i.has(t)||i.set(t,e.getUniformLocation(r,t)),i.get(t))}}function h(e){let t=new Uint16Array(e),n=new Int16Array(e),r=[],i=[],a=0,o=0,s=-1,c=()=>{if(s>=0)for(let e=i[s];e<r.length;e+=6)r[e+2]=s+r[e+2]/o*.9999};for(let e=0;e<t.length;a++){let[l,u,d]=[t[e],t[e+1],t[e+2]];l!==s&&(c(),s=l,o=0,i[l]=r.length);for(let t=0,i=e+3;t<d;t++,i+=2)t&&(o+=Math.hypot(n[i]-n[i-2],n[i+1]-n[i-1])),r.push(n[i]/200,n[i+1]/200,o,a,u&255,(u>>8)/100);e+=3+2*d}return c(),{punkte:new Float32Array(r),anfang:i.map(e=>e/6),schichten:s+1}}var g=class extends HTMLElement{ende=()=>{};async connectedCallback(){let i=this.querySelector(`canvas`),s=this.querySelector(`button`),g=i.getContext(`webgl2`,{alpha:!0,antialias:!0,premultipliedAlpha:!0});if(!g)return;let _=await fetch(`/swiftlet-doku/_astro/druck.BCNs3IUV.bin`);if(!_.ok)return;let{punkte:v,anfang:y,schichten:b}=h(await _.arrayBuffer()),x=[],S=[];for(let e=0,t=0;e<v.length;e+=6)e/6===y[t]&&(S[t++]=x.length/6),(v[e+4]===2||v[e+4]===4)&&x.push(...v.subarray(e,e+6));y.push(v.length/6),S.push(x.length/6);let C=m(g,a,o),w=m(g,c,l),T=m(g,u,d),E=g.createBuffer(),D=g.createVertexArray(),O=g.createVertexArray(),k=e=>{let t=new Float32Array(e.length+18).fill(-1),n=g.createBuffer();return t.set(e,6),g.bindBuffer(g.ARRAY_BUFFER,n),g.bufferData(g.ARRAY_BUFFER,t,g.STATIC_DRAW),n},A=k(v),j=k(x);g.bindVertexArray(D),g.bindBuffer(g.ARRAY_BUFFER,E),g.bufferData(g.ARRAY_BUFFER,new Float32Array([0,1,2,3,4,5].flatMap(e=>[0,e,1,e])),g.STATIC_DRAW),g.enableVertexAttribArray(0),g.vertexAttribPointer(0,2,g.FLOAT,!1,0,0);for(let e=1;e<6;e++)g.enableVertexAttribArray(e),g.vertexAttribDivisor(e,1);let M=(e,t,n)=>{g.bindBuffer(g.ARRAY_BUFFER,e);for(let e=0;e<4;e++)g.vertexAttribPointer(1+e,4,g.FLOAT,!1,24,24*(t+e));g.vertexAttribPointer(5,2,g.FLOAT,!1,24,24*(t+1)+16),g.drawArraysInstanced(g.TRIANGLE_STRIP,0,12,n-t)};g.bindVertexArray(O);let N=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,N),g.bufferData(g.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),g.STATIC_DRAW),g.enableVertexAttribArray(0),g.vertexAttribPointer(0,2,g.FLOAT,!1,0,0),g.useProgram(C.p),g.uniform3fv(C.u(`farben`),r.flat()),g.enable(g.BLEND),g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);let P=g.createTexture(),F=g.createRenderbuffer(),I=g.createFramebuffer();g.bindTexture(g.TEXTURE_2D,P),g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR),g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE),g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);let L=(e,t)=>{i.width=e,i.height=t,g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,e>>1,t>>1,0,g.RGBA,g.UNSIGNED_BYTE,null),g.bindRenderbuffer(g.RENDERBUFFER,F),g.renderbufferStorage(g.RENDERBUFFER,g.DEPTH_COMPONENT24,e>>1,t>>1),g.bindFramebuffer(g.FRAMEBUFFER,I),g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,P,0),g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,F)},R=[0,0,0],z=(r,a)=>{let[o,s]=[i.clientWidth,i.clientHeight],c=Math.min(devicePixelRatio,2,Math.sqrt(5e6/(o*s||1))),l=Math.round(o*c),u=Math.round(s*c);if(!l||!u)return;(i.width!==l||i.height!==u)&&L(l,u);let d=r%58.5,m=d<46,h=b*(m?d/46:d<55?1:1-p((d-46-9)/3.5)),_=m?p(d/1.5):d<55?1-p((d-46)/2.5):0,x=h*e,E=Math.min(b,Math.floor(h)+1),k=Math.max(0,E-16),N=y[E],P=y[Math.min(b-1,Math.floor(h))];for(;P<N-1&&v[P*6+2]<h;)P++;let F=a<0?1:1-Math.exp(-a*3);[v[P*6],v[P*6+1],x+1.5].forEach((e,t)=>R[t]+=(e-R[t])*F);let z=i.clientWidth>=800,B=l/u,V=.6+r*.11,H=.36,U=z?172*Math.max(1,1.7/B):235*Math.max(1,.46/B,B/.5),W=t,G=[Math.cos(V)*Math.cos(H)*U,Math.sin(V)*Math.cos(H)*U,W+Math.sin(H)*U],[K,q,J,Y]=[Math.cos(V),Math.sin(V),Math.cos(H),Math.sin(H)],ee=new Float32Array([-q,-K*Y,K*J,0,K,-q*Y,q*J,0,0,J,Y,0,0,-21*J,-21*Y-U,1]),X=1/Math.tan(.21),[Z,Q]=z?[B<1.7?.5:.46,B<1.1?-.3:0]:[0,B>.5?-.42:-.34],te=f(new Float32Array([X*u/l,0,0,0,0,X,0,0,-Z,-Q,920/-880,-1,0,0,36e3/-880,0]),ee),ne=+(document.documentElement.dataset.theme===`light`),$=(t,r)=>{g.useProgram(t.p),g.uniformMatrix4fv(t.u(`kamera`),!1,te);for(let[e,n]of Object.entries({hell:ne,anDuese:_,hoehe:x,zeit:h,seite:u/l,spiegel:+r}))g.uniform1f(t.u(e),n);g.uniform3fv(t.u(`glut`),R),g.uniform3f(t.u(`auge`),G[0],G[1],r?-G[2]:G[2]),g.uniform2f(t.u(`dreh`),K,q),g.uniform2f(t.u(`neigung`),J,Y),g.uniform2f(t.u(`versatz`),Z,Q),g.uniform2f(t.u(`linse`),X,U),t===C?(g.enable(g.DEPTH_TEST),g.bindVertexArray(D),r?M(j,0,S[Math.min(E,n/e)]):(M(j,0,S[k]),M(A,y[k],N))):(g.disable(g.DEPTH_TEST),g.bindVertexArray(O),g.drawArrays(g.TRIANGLE_STRIP,0,4))};g.clearColor(0,0,0,0),g.bindFramebuffer(g.FRAMEBUFFER,I),g.viewport(0,0,l>>1,u>>1),g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT),g.disable(g.BLEND),$(C,!0),g.enable(g.BLEND),g.generateMipmap(g.TEXTURE_2D),g.bindFramebuffer(g.FRAMEBUFFER,null),g.viewport(0,0,l,u),g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT),$(w,!1),$(C,!1),$(T,!1)},B=19.32,V=0,H=0,U=!0,W=matchMedia(`(prefers-reduced-motion: reduce)`).matches,G=e=>{let t=Math.min((e-H)/1e3,.1);H=e,z(B+=t,t),V=requestAnimationFrame(G)},K=()=>{cancelAnimationFrame(V),U&&!W?(H=performance.now(),V=requestAnimationFrame(G)):z(B,0),s.setAttribute(`aria-label`,W?`Animation abspielen`:`Animation anhalten`),s.querySelector(`path`).setAttribute(`d`,W?`M5 3.5v9l7.5-4.5z`:`M5 3.5h2v9H5zM9 3.5h2v9H9z`)};s.onclick=()=>{W=!W,K()};let q=new IntersectionObserver(e=>{U=e[e.length-1].isIntersecting,K()}),J=new ResizeObserver(()=>z(B,0)),Y=new MutationObserver(()=>z(B,0));i.addEventListener(`webglcontextlost`,()=>{this.ende(),this.classList.remove(`da`),s.hidden=!0}),z(B,-1),q.observe(i),J.observe(i),Y.observe(document.documentElement,{attributeFilter:[`data-theme`]}),this.ende=()=>{cancelAnimationFrame(V),q.disconnect(),J.disconnect(),Y.disconnect()},s.hidden=!1,this.classList.add(`da`)}disconnectedCallback(){this.ende()}};customElements.get(`sw-druck`)||customElements.define(`sw-druck`,g);