var e=.3,t=24,n=86,r=64,i=[-2.38,0],a=.03,o=[[32.5,42,`Arachne`,`Linien, so breit wie nötig.`],[46,53.5,`Gyroid`,`Innen leicht. Außen stark.`],[59,71,`Vorschau`,`Jede Linie im Blick.`]],s=[`8e8e93`,`66d4cf`,`ff9f0a`,`ffd60a`,`0a84ff`,`ffffff`,`64d2ff`,`40c8e0`,`7d7aff`,`ff453a`,`bf5af2`,`d0703a`,`ff375f`,`30d158`,`ac8e68`,`8c99b3`].map(e=>[0,2,4].map(t=>parseInt(e.slice(t,t+2),16)/255)),c=`#version 300 es
precision highp float;
uniform mat4 kamera;
uniform float hell, zeit, spiegel, anDuese, hoehe, seite, tief, farbe, aus; // tief: im Schacht, farbe: Linientypen wie in der Vorschau, aus: Nahaufnahme
uniform vec3 auge;
uniform vec3 glut;      // Ort der Düse, geglättet
uniform vec3 schnitt;   // Richtung und Abstand der Schnittebene, davor ist das Teil offen
uniform vec2 dreh;      // Cosinus und Sinus des Studios: das Licht steht fest zur Kamera, das Objekt dreht sich
uniform vec2 schaerfe;  // Blende, Abstand der schärfsten Ebene
float kreis(float d) { return clamp(schaerfe.x * (1. - schaerfe.y / d), -1., 1.) * .5 + .5; } // Unschärfe im Alphakanal, .5 = scharf
vec3 raum(vec3 a) { return vec3(a.y * dreh.x - a.x * dreh.y, -a.x * dreh.x - a.y * dreh.y, a.z); } // rechts, nach hinten, oben
float rausch(float k) { return fract(sin(dot(gl_FragCoord.xy + k, vec2(12.9898, 78.233))) * 43758.5453) / 255.; } // gegen Streifen im Verlauf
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
}
`,l=c.replace(`precision highp float;`,``).replace(/float rausch.*\n/,``)+`
layout(location=0) in vec3 ecke; // Ende (0 oder 1), Winkel im Querschnitt, Kappe (0 = Rand, 1 = Spitze)
layout(location=1) in vec4 a; layout(location=2) in vec4 b; layout(location=3) in vec4 c; layout(location=4) in vec4 d; // x, y, Zeit, Linie
layout(location=5) in vec2 art; layout(location=6) in vec2 art1; // Linientyp, Breite; am Ende des Stücks
uniform vec3 farben[16]; uniform float teil; // 0 = alle Stücke, 1 = nur ganz hinter der Schnittebene, 2 = nur die geschnittenen
out vec3 N, P, F; out float T, V, I;
void main() {
	float s0 = schnitt.z - dot(b.xy, schnitt.xy), s1 = schnitt.z - dot(c.xy, schnitt.xy), nah = min(s0, s1);
	if (b.w != c.w || b.z > zeit || teil == 1. && nah < .8 || teil == 2. && (nah >= .8 || max(s0, s1) < -.8)) { gl_Position = vec4(2., 2., 2., 1.); return; }
	bool hinten = ecke.x > .5;
	float f = clamp((zeit - b.z) / max(c.z - b.z, 1e-6), 0., 1.); // das letzte Stück wächst
	vec2 t = normalize(c.xy - b.xy + 1e-6), t0 = a.w == b.w ? normalize(b.xy - a.xy + 1e-6) : t, t1 = d.w == c.w && f == 1. ? normalize(d.xy - c.xy + 1e-6) : t;
	vec2 m = normalize((hinten ? t1 : t0) + t + 1e-5), quer = vec2(-m.y, m.x);
	float lang = 1. / max(dot(m, t), .6), breite = mix(art.y, art1.y, hinten ? f : 0.);
	// Querschnitt: abgerundetes Rechteck; an echten Enden läuft er als halbe Kuppel aus.
	float kappe = (hinten ? d.w != c.w || f < 1. : a.w != b.w) ? ecke.z * 1.5708 : 0.;
	vec2 cs = vec2(cos(ecke.y), sin(ecke.y)), q = sign(cs) * pow(abs(cs), vec2(.62)) * cos(kappe), n = sign(cs) * pow(abs(cs), vec2(1.38)) / vec2(breite, ${e});
	float vor = sin(kappe) * (hinten ? 1. : -1.);
	P = vec3((hinten ? mix(b.xy, c.xy, f) : b.xy) + quer * q.x * breite * .5 * lang + t * vor * breite * .5, (floor(b.z) + .5 + .5 * q.y) * ${e});
	n = normalize(n) * cos(kappe);
	N = vec3(quer * n.x + t * vor, n.y); V = q.y * .5 + .5; F = farben[int(art.x)]; I = art.x == 2. || art.x == 4. ? 0. : 1.;
	T = mix(b.z, c.z, ecke.x);
	gl_Position = kamera * vec4(P.xy, spiegel > .5 ? -P.z : P.z, 1.);
}`,u=c+`
in vec3 N, P, F; in float T, V, I; out vec4 o;
void main() {
	float innen = schnitt.z - dot(P.xy, schnitt.xy); // Abstand hinter der Schnittebene
#ifdef SCHNITT
	if (innen < 0.) discard;
#endif
	vec3 n = normalize(N), v = auge - P; float fern = length(v); v /= fern;
	float offen = step(schnitt.z, 24.), schatten = mix(1., mix(.16, 1., exp(-innen / 7.)), I * offen);
	vec3 k = studio(n, v, smoothstep(0., .55, V)) * schatten;
	vec3 l = glut - P; float r2 = dot(l, l);
	// Im Schacht reicht das Studiolicht nicht hin: ein Licht an der Kamera, kühler Dunst in der Tiefe.
	float blick = max(dot(n, v), 0.);
	vec3 drin = (vec3(.60, .63, .70) * (.10 + .90 * blick * blick) + vec3(.55, .70, 1.) * pow(1. - blick, 3.) * .5) * mix(.45, 1., V) * 1.8 / (1. + fern * fern / 55.);
	drin = mix(mix(vec3(.040, .055, .085), drin, exp(-fern / 14.)), mix(vec3(.97), vec3(.90, .905, .92) * (.45 + .55 * blick), exp(-fern / 14.)), hell);
	k = mix(k, drin, tief);

	float alter = max(zeit - T, 0.) * mix(1., 24., step(${r}., zeit) * step(zeit, 65.)); // in Zeitlupe kühlt die Linie schon auf dem Weg ab
	float warm = exp(-alter * .42) * anDuese, heiss = exp(-alter * 5.) * anDuese;
	vec3 typ = F * (.30 + .75 * max(n.z, 0.) + .25 * blick) * mix(1., .7, aus) + pow(max(dot(n, normalize(v + vec3(0., 0., 1.))), 0.), 40.) * .22 * aus;
	k = mix(k, typ, max(warm * .92 * (1. - tief), farbe * .07 * I * schatten));
	k += vec3(1., .62, .28) * heiss * mix(.55, .25, hell) * (1. - tief);
	k += vec3(1., .55, .2) * max(dot(n, normalize(l)), 0.) * 10. / (r2 + 14.) * anDuese * mix(.5, .12, hell);
	k += vec3(1., .46, .16) * (dot(n, normalize(l)) * .5 + .5) * 90. / (r2 + 260.) * anDuese * mix(.34, .08, hell) * (1. - .72 * aus); // Schein auf den Schichten darunter
#ifdef SCHNITT
	if (gl_FrontFacing && innen < 3.) k = F * mix(.95, 1., hell); // die Rückseite im Schnitt wirkt wie die Schnittfläche
#endif
	float rest = spiegel > .5 ? pow(max(1. - P.z / ${t}., 0.), 1.6) : 1.;
	o = spiegel > .5 ? vec4(k, 1.) * rest : vec4(k + rausch(0.) - rausch(7.), kreis(fern));
}`,d=c.replace(`precision highp float;`,``).replace(/float rausch.*\n/,``)+`
layout(location=0) in vec2 ecke; uniform vec3 ort; out vec3 N, P; out float H;
const vec2 form[7] = vec2[](vec2(0.,0.), vec2(.36,0.), vec2(.44,.05), vec2(.50,.16), vec2(1.55,2.9), vec2(1.62,3.1), vec2(1.62,16.));
void main() {
	int i = int(ecke.y); vec2 q = form[i], g = i < 1 ? vec2(0., -1.) : i < 6 ? form[i + 1] - form[i - 1] : vec2(0., 1.);
	vec2 r = vec2(cos(ecke.x), sin(ecke.x)), s = normalize(vec2(g.y, -g.x));
	N = i < 1 ? vec3(0., 0., -1.) : vec3(r * s.x, s.y); P = ort + vec3(r * q.x, q.y); H = q.y;
	gl_Position = kamera * vec4(P, 1.);
}`,f=c+`
in vec3 N, P; in float H; out vec4 o;
void main() {
	vec3 n = normalize(N), v = auge - P; float fern = length(v);
	vec3 k = studio(n, v / fern, 1.); float glanz = pow(max(dot(normalize(raum(n).xy), normalize(vec2(-.62, -.78))), 0.), 60.) + .6 * pow(max(dot(normalize(raum(n).xy), normalize(vec2(.93, -.36))), 0.), 90.);
	k = mix(k * k * .9 + k * .08 + vec3(.80, .86, 1.) * glanz * .5, k * .8 + glanz * .2, hell);
	k += vec3(1., .50, .18) * exp(-H * 2.6) * mix(.85, .5, hell) * anDuese;
	o = vec4(k, kreis(fern));
}`,p=`#version 300 es
layout(location=0) in vec2 ecke; out vec2 P;
void main() { P = ecke * 2. - 1.; gl_Position = vec4(P, 0., 1.); }`,m=c+`
in vec2 P; out vec4 o;
uniform vec3 rechts, hoch, vor; uniform vec2 versatz, spiegelung; uniform float linse; // spiegelung: Höhe des Bildes in Punkten, Stärke
uniform sampler2D bild;
void main() {
	vec2 q = (P - versatz) * vec2(1. / seite, 1.) / linse;
	vec3 A = raum(auge), d = raum(vor + rechts * q.x + hoch * q.y);
	float boden = d.z < -1e-4 ? -A.z / d.z : 1e5, wand = d.y > 1e-3 ? (78. - A.y) / d.y : 1e5;
	float w = clamp(.5 + .5 * (wand - boden) / 70., 0., 1.);
	vec3 Q = A + d * (mix(wand, boden, w) - 70. * w * (1. - w)), n = normalize(mix(vec3(0., -1., 0.), vec3(0., 0., 1.), w));

	vec3 l = raum(glut) - Q, k = (Q - vec3(3., 62., 16.)) / vec3(52., 46., 30.);
	float r2 = dot(l, l), kalt = exp(-dot(k, k)), teich = exp(-dot(Q.xy / vec2(58., 46.), Q.xy / vec2(58., 46.))) * w;
	float warm = max(dot(n, l) / sqrt(r2), 0.) * 560. / (r2 + 330.) * anDuese;
	float kontakt = exp(-dot(Q.xy, Q.xy) / 420.) * smoothstep(0., 6., hoehe) * w;

	// Spiegelung: am Fuß scharf, mit dem Abstand weicher. Die Unschärfe hängt nur vom Ort auf dem Boden ab: aus dem Spiegelbild
	// selbst abgeleitet, schwankte sie beim Drehen und die Spiegelung waberte.
	vec2 uv = P * .5 + .5;
	vec4 sp = vec4(0.);
	if (spiegelung.y > 0. && w > .5 && length(Q.xy) < 70.) {
		float weit = mix(.003, .028, smoothstep(8., 34., length(Q.xy))), stufe = max(log2(weit * spiegelung.x * .36), 0.), start = rausch(11.) * 1600.;
		for (int i = 0; i < 24; i++) {
			float f = float(i), e = sqrt((f + .5) / 24.) * weit, t = f * 2.39996 + start;
			sp += textureLod(bild, uv + vec2(cos(t) * seite, sin(t)) * e, stufe) / 24.;
		}
		sp *= spiegelung.y;
	}

	float ruhe = 1. - anDuese; // ohne Glut übernimmt das kühle Licht den Raum
	vec3 dunkel = vec3(.155, .195, .285) * kalt * (.78 + .42 * ruhe) + vec3(.085, .092, .112) * teich * (.55 + .7 * ruhe) + vec3(1., .50, .19) * warm * .36;
	dunkel = dunkel * (1. - .85 * kontakt) + sp.rgb * .42;
	vec3 weiss = mix(vec3(.945, .945, .955), vec3(1.), max(kalt, teich * .6)) - vec3(.035, .034, .03) * w * (1. - teich);
	weiss = mix(weiss * (1. - .30 * kontakt), vec3(1., .80, .62), min(warm * .30, .5));
	weiss = mix(weiss, sp.rgb / max(sp.a, 1e-3), sp.a * .20);
	o = vec4(mix(mix(dunkel, weiss, hell), mix(vec3(.040, .055, .085), vec3(.97), hell), tief) + rausch(0.) - rausch(7.), kreis(length(Q - A)));
}`,h=c+`
in vec2 P; out vec4 o; uniform sampler2D bild;
void main() {
	vec2 uv = P * .5 + .5; vec4 m = textureLod(bild, uv, 1.);
	float cm = m.a * 2. - 1., start = rausch(5.) * 1600., n = 1., rand = abs(cm) * 2.; vec3 s = m.rgb;
	for (int i = 0; i < 44; i++) { // innen dichter, sonst rauscht geringe Unschärfe
		float e = pow((float(i) + .5) / 44., .85), t = float(i) * 2.39996 + start;
		vec4 p = textureLod(bild, uv + vec2(cos(t) * seite, sin(t)) * e * ${a}, 2.);
		float c = p.a * 2. - 1., r = c > cm ? min(abs(c), abs(cm) * 1.6) : abs(c), z = smoothstep(e - .06, e + .06, r);
		s += mix(s / n, p.rgb, z); n += 1.; if (c < 0.) rand += z * abs(c) * .12;
	}
	o = vec4(s / n, smoothstep(.03, .22, rand));
}`,g=c+`
in vec2 P; out vec4 o; uniform sampler2D bild, weichbild; uniform vec3 schleier; uniform float unten; // Stärke, Richtung zum Text; Stärke hinter der Bildunterschrift
void main() {
	vec2 uv = P * .5 + .5; vec3 k = textureLod(bild, uv, 0.).rgb;
	if (schaerfe.x > 0.) { vec2 e = .8 / vec2(textureSize(weichbild, 0)); vec4 w = (texture(weichbild, uv + e) + texture(weichbild, uv - e) + texture(weichbild, uv + e * vec2(1., -1.)) + texture(weichbild, uv - e * vec2(1., -1.))) * .25; k = mix(k, w.rgb, w.a); }
	k = mix(k, vec3(mix(.008, .97, hell)), schleier.x * smoothstep(-.3, .75, dot(P, schleier.yz))); // hinter dem Text bleibt es ruhig
	k = mix(k, vec3(mix(.008, .97, hell)), unten * smoothstep(-.45, -1., P.y) * mix(1., smoothstep(.3, -.5, P.x), -schleier.y));
	o = vec4(k + rausch(0.) - rausch(7.), 1.);
}`,_=c.replace(`precision highp float;`,``).replace(/float rausch.*\n/,``)+`
layout(location=0) in vec2 ecke; out vec2 P;
void main() { P = ecke * 2. - 1.; gl_Position = kamera * vec4(glut, 1.); gl_Position.xy += P * vec2(seite, 1.) * .62 * gl_Position.w; }`,v=c+`
in vec2 P; out vec4 o;
void main() {
	float r = length(P), s = (exp(-r * r * 9.) * .11 + exp(-r * r * 60.) * .15) * smoothstep(1., .6, r) * anDuese * (1. - tief);
	s = max(s * mix(1., .6, hell) + (rausch(3.) - .002) * step(.004, s), 0.);
	o = vec4(vec3(1., .56, .2) * s, s * hell);
}`,ee=(e,t)=>{let n=new Float32Array(16);for(let r=0;r<4;r++)for(let i=0;i<4;i++)for(let a=0;a<4;a++)n[r*4+i]+=t[r*4+a]*e[a*4+i];return n},y=(e,t=0,n=1)=>(e=Math.min(1,Math.max(0,(e-t)/(n-t))),e*e*e*(e*(6*e-15)+10)),b=(e,t,n)=>e+(t-e)*n,x=[[0,0,2.4],[26,55.5,2.3],[32.5,64.5,.0107],[43,64.60114503816794,.008],[55,64.72,.02],[70,150,0],[82,150,0],[n,0,0]];function te(e){let t=0;for(;t<x.length-2&&e>x[t+1][0];)t++;let[[n,r,i],[a,o,s]]=[x[t],x[t+1]],c=a-n,l=Math.min(1,(e-n)/c),u=1-l;return r*u*u*(1+2*l)+o*l*l*(3-2*l)+c*l*u*(i*u-s*l)}function S(e,t,n){let r=e.createProgram();for(let[i,a]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,n]]){let t=e.createShader(i);e.shaderSource(t,a),e.compileShader(t),e.attachShader(r,t)}if(e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw Error(e.getAttachedShaders(r).map(t=>e.getShaderInfoLog(t)).join()+e.getProgramInfoLog(r));let i=new Map;return{p:r,u:t=>(i.has(t)||i.set(t,e.getUniformLocation(r,t)),i.get(t))}}function C(e){let t=new Uint16Array(e),n=new Int16Array(e),r=[],i=[],a=0,o=0,s=-1,c=()=>{if(s>=0)for(let e=i[s];e<r.length;e+=6)r[e+2]=s+r[e+2]/o*.9999};for(let e=0;e<t.length;){let[l,u,d]=[t[e]&32767,t[e+1],t[e+2]],f=t[e]>32767;l!==s&&(c(),s=l,o=0,i[l]=r.length),f?r.length-=6:a++;for(let t=0,i=e+3;t<d;t++,i+=2)t&&(o+=Math.hypot(n[i]-n[i-2],n[i+1]-n[i-1])),r.push(n[i]/200,n[i+1]/200,o,a,u&255,(u>>8)/100);e+=3+2*d}return c(),{punkte:new Float32Array(r),anfang:i.map(e=>e/6),schichten:s+1}}function w(e,t){let n=t.flatMap(([t,n])=>Array.from({length:e},(r,i)=>[t,(i+.5)/e*2*Math.PI,n]).flat()),r=[];for(let n=0;n+1<t.length;n++)for(let t=0;t<e;t++){let[i,a]=[n*e+t,n*e+(t+1)%e];r.push(i,i+e,a,a,i+e,a+e)}return{ecken:new Float32Array(n),index:new Uint16Array(r)}}var T=class extends HTMLElement{ende=()=>{};async connectedCallback(){let r=this.querySelector(`canvas`),a=this.querySelector(`button`),c=this.querySelector(`p`),x=r.getContext(`webgl2`,{alpha:!1,antialias:!1});if(!x)return;let T=await fetch(`/swiftlet-doku/_astro/druck.DIWn4i0l.bin`);if(!T.ok)return;let{punkte:E,anfang:D,schichten:ne}=C(await T.arrayBuffer()),O=[],k=[];for(let e=0,t=0;e<E.length;e+=6)e/6===D[t]&&(k[t++]=O.length/6),(E[e+4]===2||E[e+4]===4)&&O.push(...E.subarray(e,e+6));D.push(E.length/6),k.push(O.length/6);let re=S(x,l,u),ie=S(x,l,u.replace(`precision`,`#define SCHNITT
precision`)),A=S(x,p,m),ae=S(x,_,v),oe=S(x,d,f),se=S(x,p,h),j=S(x,p,g),M=e=>{let t=new Float32Array(e.length+18).fill(-1),n=x.createBuffer();return t.set(e,6),x.bindBuffer(x.ARRAY_BUFFER,n),x.bufferData(x.ARRAY_BUFFER,t,x.STATIC_DRAW),n},ce=M(E),le=M(O),N=(e,t,n)=>{let r=x.createVertexArray();return x.bindVertexArray(r),x.bindBuffer(x.ARRAY_BUFFER,x.createBuffer()),x.bufferData(x.ARRAY_BUFFER,e,x.STATIC_DRAW),x.enableVertexAttribArray(0),x.vertexAttribPointer(0,n,x.FLOAT,!1,0,0),x.bindBuffer(x.ELEMENT_ARRAY_BUFFER,x.createBuffer()),x.bufferData(x.ELEMENT_ARRAY_BUFFER,t,x.STATIC_DRAW),{vao:r,n:t.length}},P=(e,t)=>{let n=w(e,t),r=N(n.ecken,n.index,3);for(let e=1;e<7;e++)x.enableVertexAttribArray(e),x.vertexAttribDivisor(e,1);return r},ue=P(8,[[0,0],[1,0]]),de=P(14,[[0,1],[0,.6],[0,0],[1,0],[1,.6],[1,1]]),fe=(e,t,n,r)=>{if(!(r<=n)){x.bindVertexArray(e.vao),x.bindBuffer(x.ARRAY_BUFFER,t);for(let e=0;e<4;e++)x.vertexAttribPointer(1+e,4,x.FLOAT,!1,24,24*(n+e));for(let e=0;e<2;e++)x.vertexAttribPointer(5+e,2,x.FLOAT,!1,24,24*(n+1+e)+16);x.drawElementsInstanced(x.TRIANGLES,e.n,x.UNSIGNED_SHORT,0,r-n)}},pe=N(new Float32Array([0,0,1,0,0,1,1,1]),new Uint16Array([0,1,2,2,1,3]),2),F=w(64,Array.from({length:7},(e,t)=>[t,0])),me=N(new Float32Array(Array.from({length:F.ecken.length/3},(e,t)=>[F.ecken[t*3+1],F.ecken[t*3]]).flat()),F.index,2);for(let e of[re,ie])x.useProgram(e.p),x.uniform3fv(e.u(`farben`),s.flat());x.useProgram(j.p),x.uniform1i(j.u(`weichbild`),1),x.blendFunc(x.ONE,x.ONE_MINUS_SRC_ALPHA);let I=!!(x.getExtension(`EXT_color_buffer_float`)??x.getExtension(`EXT_color_buffer_half_float`)),L=e=>{let t=x.createTexture();return x.bindTexture(x.TEXTURE_2D,t),x.texParameteri(x.TEXTURE_2D,x.TEXTURE_MIN_FILTER,e?x.LINEAR_MIPMAP_LINEAR:x.LINEAR),x.texParameteri(x.TEXTURE_2D,x.TEXTURE_WRAP_S,x.CLAMP_TO_EDGE),x.texParameteri(x.TEXTURE_2D,x.TEXTURE_WRAP_T,x.CLAMP_TO_EDGE),{t,f:x.createFramebuffer()}},R=L(!0),he=L(!0),z=L(!1),ge=x.createFramebuffer(),[_e,B,V]=[0,1,2].map(()=>x.createRenderbuffer()),ve=(e,t)=>{r.width=e,r.height=t;for(let[n,r,i,a]of[[R,e>>1,t>>1,!1],[he,e,t,!1],[z,e>>1,t>>1,I]])x.bindTexture(x.TEXTURE_2D,n.t),x.texImage2D(x.TEXTURE_2D,0,a?x.RGBA16F:x.RGBA8,r,i,0,x.RGBA,a?x.HALF_FLOAT:x.UNSIGNED_BYTE,null),n!==z&&x.generateMipmap(x.TEXTURE_2D),x.bindFramebuffer(x.FRAMEBUFFER,n.f),x.framebufferTexture2D(x.FRAMEBUFFER,x.COLOR_ATTACHMENT0,x.TEXTURE_2D,n.t,0);let n=(e,t,n,r,i)=>{x.bindRenderbuffer(x.RENDERBUFFER,e),x.renderbufferStorageMultisample(x.RENDERBUFFER,i,t,n,r)};n(_e,x.DEPTH_COMPONENT24,e>>1,t>>1,0),n(B,x.RGBA8,e,t,4),n(V,x.DEPTH_COMPONENT24,e,t,4),x.bindFramebuffer(x.FRAMEBUFFER,R.f),x.framebufferRenderbuffer(x.FRAMEBUFFER,x.DEPTH_ATTACHMENT,x.RENDERBUFFER,_e),x.bindFramebuffer(x.FRAMEBUFFER,ge),x.framebufferRenderbuffer(x.FRAMEBUFFER,x.COLOR_ATTACHMENT0,x.RENDERBUFFER,B),x.framebufferRenderbuffer(x.FRAMEBUFFER,x.DEPTH_ATTACHMENT,x.RENDERBUFFER,V)},H=(t,n,r=82)=>{let i=[0,0,0],a=n>.01?24:0,o=0;for(let s=-a;s<=a;s++){let c=Math.min(te(Math.min(r,Math.max(0,t+n*s/(a||1)))),ne-.001),l=Math.floor(c),u=Math.cos(s/(a+1)*1.5708)**2,[d,f]=[D[l],D[l+1]-1];for(;f-d>1;){let e=d+f>>1;E[e*6+2]>c?f=e:d=e}let[p,m]=[E[d*6+2],E[f*6+2]],h=E[d*6+3]===E[f*6+3]?Math.min(1,Math.max(0,(c-p)/(m-p||1))):0;i[0]+=u*b(E[d*6],E[f*6],h),i[1]+=u*b(E[d*6+1],E[f*6+1],h),i[2]+=u*(l+1)*e,o+=u}return i.map(e=>e/o)},ye=(e,t,n)=>{let r=y(e,26,33.5),a=y(e,42,47.5),o=y(e,51,67),s=te(e),c=n?172*Math.max(1,1.7/t):235*Math.max(1,.46/t,t/.5),l=n?17:21,u=[0,0,21],d=(e,t,n)=>e*(t/e)**n,f=d(c,l,r),p=u;if(r>0){let t=H(e,1.1,43),n=(f-l)/(c-l);p=t.map((e,t)=>b(e,u[t],n))}if(a>0){let t=Math.min(1,(e-42)/14),n=b(21.2,10.2,t*t*(3-2*t)),r=a;f=d(l,.6,a),p=[...i,n].map((e,t)=>b(p[t],e,r))}o>0&&(f=d(.6,c,o),p=p.map((e,t)=>b(e,u[t],(f-.6)/(c-.6))));let m=a*(1-o),h=-1.55+e*.1,g=a*(1-y(e,50,56)),_=b(b(.36,.62,r),.3,y(e,50,56))*(1-g)+1.5*g+.06*y(e,58,70),v=y(e,50,53.5)*(1-y(e,71,77)),ee=b(0,1.9,r)*(1-a)+.55*m,x=[Math.cos(h),Math.sin(h)],S=y(e,0,1.5)*(1-y(e,69.5,72.5));return{zeit:s,weg:f,ort:p,dreh:h,neig:_,im:m,glut:H(e,b(.4,.2,r*(1-o))),an:S,linse:1/Math.tan(b(.21,.62,m)),nah:r,schnitt:[...x,b(25,p[0]*x[0]+p[1]*x[1]+b(1.2,0,o),v)],schaerfe:[ee,b(f,4,m)],farbe:y(e,55,62)*(1-y(e,71,77)),tief:a*(1-y(e,52,59)),ruhe:r*(1-y(e,n?61:63,n?66:68)),aus:r*(1-o)}},U=45e5,W=i=>{let[a,s]=[r.clientWidth,r.clientHeight],l=Math.min(devicePixelRatio,2,Math.sqrt(U/(a*s||1))),u=Math.round(a*l),d=Math.round(s*l);if(!u||!d)return;(r.width!==u||r.height!==d)&&ve(u,d);let f=i%n,p=a>=800,m=u/d,h=ye(f,m,p),{zeit:g,weg:_,ort:v}=h,te=g*e,[S,C,w,T]=[Math.cos(h.dreh),Math.sin(h.dreh),Math.cos(h.neig),Math.sin(h.neig)],E=[-C,S,0],O=[-S*T,-C*T,w],M=[S*w,C*w,T],N=v.map((e,t)=>e+M[t]*_),P=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],F=new Float32Array([0,1,2].flatMap(e=>[E[e],O[e],M[e],0]).concat(-P(E,N),-P(O,N),-P(M,N),1)),I=Math.min(20,Math.max(.06,_*.12)),[L,_e]=p?[m<1.7?.5:.46,m<1.1?-.3:0]:[0,m>.5?-.42:-.34],B=b(L,p?.42:0,h.aus)*(1-.6*h.im),V=b(_e,p?0:-.25,h.aus)*(1-.6*h.im),H=h.linse,W=ee(new Float32Array([H*d/u,0,0,0,0,H,0,0,-B,-V,(900+I)/(I-900),-1,0,0,1800*I/(I-900),0]),F),G=+(document.documentElement.dataset.theme===`light`),K=(e,t=0)=>{x.useProgram(e.p),x.uniformMatrix4fv(e.u(`kamera`),!1,W);for(let[n,r]of Object.entries({hell:G,anDuese:h.an,hoehe:te,zeit:g,seite:d/u,spiegel:t,tief:h.tief,farbe:h.farbe,aus:h.aus}))x.uniform1f(e.u(n),r);x.uniform3fv(e.u(`glut`),[h.glut[0],h.glut[1],h.glut[2]+b(1.5,.1,h.aus)]),x.uniform3f(e.u(`auge`),N[0],N[1],t?-N[2]:N[2]),x.uniform3fv(e.u(`schnitt`),h.schnitt),x.uniform2f(e.u(`dreh`),S,C),x.uniform2fv(e.u(`schaerfe`),h.schaerfe)},q=e=>(x.bindVertexArray(pe.vao),x.drawElements(x.TRIANGLES,pe.n,x.UNSIGNED_SHORT,0),e),J=(e,t,n,r)=>{x.bindFramebuffer(x.FRAMEBUFFER,e),x.viewport(0,0,t,n),r&&x.clear(r)},Y=Math.min(ne,Math.floor(g)+1),X=y(_,60,130)*(p?1:.7),Z=h.schnitt[2]<24,be=h.im>0||Z,xe=v[2]/e,Q=(e,t,n=0)=>{for(let[r,i]of Z?[[re,1],[ie,2]]:[[re,0]])if(K(r,n),x.uniform1f(r.u(`teil`),i),n&&!Z)fe(ue,le,0,k[t]);else{for(let n=t;n>e;n-=8)fe(_<45&&Math.abs(n-4-xe)<10?de:ue,ce,D[Math.max(e,n-8)],D[n]);fe(ue,le,0,k[e])}};if(x.clearColor(0,0,0,0),x.disable(x.BLEND),x.enable(x.DEPTH_TEST),X>0&&(J(R.f,u>>1,d>>1,x.COLOR_BUFFER_BIT|x.DEPTH_BUFFER_BIT),Q(0,Math.min(Y,t/e),1),x.bindTexture(x.TEXTURE_2D,R.t),x.generateMipmap(x.TEXTURE_2D)),J(ge,u,d,x.COLOR_BUFFER_BIT|x.DEPTH_BUFFER_BIT),x.disable(x.DEPTH_TEST),K(A),x.bindTexture(x.TEXTURE_2D,R.t),x.uniform3fv(A.u(`rechts`),E),x.uniform3fv(A.u(`hoch`),O),x.uniform3f(A.u(`vor`),-M[0],-M[1],-M[2]),x.uniform2f(A.u(`versatz`),B,V),x.uniform2f(A.u(`spiegelung`),d/2,X),x.uniform1f(A.u(`linse`),H),q(A),x.enable(x.DEPTH_TEST),Q(be?0:Math.max(0,Y-16),Y),h.nah>.5&&f<47){let e=h.glut;K(oe),x.uniform3f(oe.u(`ort`),e[0],e[1],e[2]+.03+26*(1-y(h.nah,.55,1))+30*y(f,42,46)),x.bindVertexArray(me.vao),x.drawElements(x.TRIANGLES,me.n,x.UNSIGNED_SHORT,0)}x.bindFramebuffer(x.READ_FRAMEBUFFER,ge),x.bindFramebuffer(x.DRAW_FRAMEBUFFER,he.f),x.blitFramebuffer(0,0,u,d,0,0,u,d,x.COLOR_BUFFER_BIT,x.NEAREST),x.invalidateFramebuffer(x.READ_FRAMEBUFFER,[x.COLOR_ATTACHMENT0,x.DEPTH_ATTACHMENT]),x.disable(x.DEPTH_TEST),x.bindTexture(x.TEXTURE_2D,he.t),h.schaerfe[0]>0&&(x.generateMipmap(x.TEXTURE_2D),J(z.f,u>>1,d>>1,x.COLOR_BUFFER_BIT),K(se),q(se)),J(null,u,d,x.COLOR_BUFFER_BIT),x.activeTexture(x.TEXTURE1),x.bindTexture(x.TEXTURE_2D,z.t),x.activeTexture(x.TEXTURE0),K(j),x.uniform3f(j.u(`schleier`),h.ruhe*.94,p?-1:0,+!p),x.uniform1f(j.u(`unten`),.8*Math.max(...o.map(([e,t])=>y(f,e-1,e+1)*(1-y(f,t,t+1.5))))),q(j),x.enable(x.BLEND),K(ae),q(ae);let $=o.find(([e,t])=>f>e&&f<t);c.classList.toggle(`da`,!!$),$&&c.dataset.t!==$[2]&&(c.dataset.t=$[2],c.replaceChildren(Object.assign(document.createElement(`b`),{textContent:$[2]}),` ${$[3]}`))},G=18,K=0,q=.016,J=0,Y=!0,X=matchMedia(`(prefers-reduced-motion: reduce)`).matches,Z=e=>{let t=Math.min((e-J)/1e3,.1);G+=t,J=e,q+=(t-q)*.03,q>.022&&U>15e5&&(U*=.7,q=.016),W(G),K=requestAnimationFrame(Z)},be=()=>{cancelAnimationFrame(K),Y&&!X?(J=performance.now(),K=requestAnimationFrame(Z)):W(G),a.setAttribute(`aria-label`,X?`Animation abspielen`:`Animation anhalten`),a.querySelector(`path`).setAttribute(`d`,X?`M5 3.5v9l7.5-4.5z`:`M5 3.5h2v9H5zM9 3.5h2v9H9z`)};a.onclick=()=>{X=!X,be()};let xe=new IntersectionObserver(e=>{Y=e[e.length-1].isIntersecting,be()}),Q=new ResizeObserver(()=>W(G)),$=new MutationObserver(()=>W(G));r.addEventListener(`webglcontextlost`,()=>{this.ende(),this.classList.remove(`da`),a.hidden=!0});let Se=()=>{let e=performance.now();return W(62),x.readPixels(0,0,1,1,x.RGBA,x.UNSIGNED_BYTE,new Uint8Array(4)),performance.now()-e};W(36),Se(),U=Math.min(U,Math.max(15e5,r.width*r.height*18/Math.min(Se(),Se(),Se()))),W(G),xe.observe(r),Q.observe(r),$.observe(document.documentElement,{attributeFilter:[`data-theme`]}),this.ende=()=>{cancelAnimationFrame(K),xe.disconnect(),Q.disconnect(),$.disconnect()},a.hidden=!1,this.classList.add(`da`)}disconnectedCallback(){this.ende()}};customElements.get(`sw-druck`)||customElements.define(`sw-druck`,T);