var e=.3,t=24,n=77,r=6.9,i=50,a=[2,4,6,8,9,10,13],o=.03,s=[[6.5,19,`Organische Stützen`,`Halten viel. Und sich zurück.`],[29.5,39.5,`Arachne`,`Mal fein. Mal breit. Immer genau.`],[62.5,71,`Beflügelt jeden Druck.`,``]],c=[`8e8e93`,`66d4cf`,`ff9f0a`,`ffd60a`,`0a84ff`,`ffffff`,`64d2ff`,`40c8e0`,`7d7aff`,`ff453a`,`bf5af2`,`d0703a`,`ff375f`,`30d158`,`ac8e68`,`8c99b3`].map(e=>[0,2,4].map(t=>parseInt(e.slice(t,t+2),16)/255)),l=`#version 300 es
precision highp float;
uniform mat4 kamera;
uniform float hell, zeit, spiegel, anDuese, hoehe, seite, fuss, aus, kuehl; // fuss: Größe des Schattens am Boden, aus: Nahaufnahme, kuehl: so schnell kühlt Material ab
uniform vec3 auge;
uniform vec3 glut;      // Ort der Düse, geglättet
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
`,u=l.replace(`precision highp float;`,``).replace(/float rausch.*\n/,``)+`
layout(location=0) in vec3 ecke; // Ende (0 oder 1), Winkel im Querschnitt, Kappe (0 = Rand, 1 = Spitze)
layout(location=1) in vec4 a; layout(location=2) in vec4 b; layout(location=3) in vec4 c; layout(location=4) in vec4 d; // x, y, Zeit, Linie
layout(location=5) in vec2 art; layout(location=6) in vec2 art1; // Linientyp, Breite; am Ende des Stücks
uniform vec3 farben[16]; uniform float stuetz, sinkt; // Stützen stehen nur bis zu dieser Schicht; so tief (mm) hat sich der Vogel schon abgesetzt
out vec3 N, P, F, M; out float T, V, S;
void main() {
	float steht = art.x == 13. ? clamp(stuetz - floor(b.z), 0., 1.) : 1.;
	if (b.w != c.w || b.z > zeit || steht == 0.) { gl_Position = vec4(2., 2., 2., 1.); return; }
	bool hinten = ecke.x > .5;
	float f = clamp((zeit - b.z) / max(c.z - b.z, 1e-6), 0., 1.); // das letzte Stück wächst
	vec2 t = normalize(c.xy - b.xy + 1e-6), t0 = a.w == b.w ? normalize(b.xy - a.xy + 1e-6) : t, t1 = d.w == c.w && f == 1. ? normalize(d.xy - c.xy + 1e-6) : t;
	vec2 m = normalize((hinten ? t1 : t0) + t + 1e-5), quer = vec2(-m.y, m.x);
	float lang = 1. / max(dot(m, t), .6), breite = mix(art.y, art1.y, hinten ? f : 0.) * steht;
	// Querschnitt: abgerundetes Rechteck; an echten Enden läuft er als halbe Kuppel aus.
	float kappe = (hinten ? d.w != c.w || f < 1. : a.w != b.w) ? ecke.z * 1.5708 : 0.;
	vec2 cs = vec2(cos(ecke.y), sin(ecke.y)), q = sign(cs) * pow(abs(cs), vec2(.62)) * cos(kappe), n = sign(cs) * pow(abs(cs), vec2(1.38)) / vec2(breite, ${e});
	float vor = sin(kappe) * (hinten ? 1. : -1.);
	P = vec3((hinten ? mix(b.xy, c.xy, f) : b.xy) + quer * q.x * breite * .5 * lang + t * vor * breite * .5, (floor(b.z) + .5 + .5 * q.y) * ${e} - (art.x == 13. ? 0. : sinkt));
	M = vec3((hinten ? mix(b.xy, c.xy, f) : b.xy) / ${r} + 3., (floor(b.z) + .5 - ${i}.) * ${e} / ${r}); // Mitte der Linie in Würfeln des Logos
	n = normalize(n) * cos(kappe);
	if (dot(m, t) < .94) quer = vec2(-t.y, t.x); // an scharfen Ecken knickt das Licht, an Bögen läuft es durch
	N = vec3(quer * n.x + t * vor, n.y); V = q.y * .5 + .5; S = art.x == 13. ? 1. : art.x == 9. ? -1. : 0.; F = farben[int(art.x)];
	T = mix(b.z, c.z, ecke.x);
	gl_Position = kamera * vec4(P.xy, spiegel > .5 ? -P.z : P.z, 1.);
}`,d=l+`
in vec3 N, P, F, M; in float T, V, S; out vec4 o; uniform float logo; // bis zu dieser Höhe (Würfel) trägt er seine Farben
vec3 gefieder(vec3 m, float deck) { // wie bird in Tools/icon.swift
	vec3 i = floor(m); float a = max(i.x, i.y), b = min(m.x, m.y);
	if (a > 4.5 || deck > .5 && i.z < 1.5) return i.z > 1.5 ? vec3(1., .66, .18) : vec3(.34, .12, .74);
	if (max(m.x, m.y) > 4.7 && b > 2.17 && b < 3.03 && m.z > 2.98 && m.z < 4.52) return vec3(.05, .05, .06);
	return i.z < 1.5 && i.x + i.y > 5.5 ? vec3(.93, .90, 1.) : vec3(.53, .25, 1.);
}
void main() {
	vec3 n = normalize(N), v = auge - P; float fern = length(v); v /= fern;
	if (dot(n, v) < 0.) n = -n; // an Kappen und engen Gehrungen kippt die Normale weg, sonst glänzte dort Kantenlicht
	float deck = max(-S, 0.), stuetze = max(S, 0.);
	n = normalize(mix(n, vec3(0., 0., 1.), deck * .7)); // Deckflächen: die Rillen nur angedeutet, sonst flimmern sie
	vec3 k = studio(n, v, max(mix(smoothstep(0., .55, V), .72, smoothstep(.2, .7, fwidth(V))), deck * .8)); // aus der Ferne verschwimmen die Fugen, sonst gibt es Moiré
	vec3 l = glut - P; float r2 = dot(l, l);
	float blick = max(dot(n, v), 0.);
	k *= mix(clamp(1. + dot(raum(P) - vec3(0., 0., 24.), vec3(-.016, -.010, .018)), .5, 1.6), 1., hell * .6); // ebene Flächen brauchen den Lichtabfall der großen Lampe
	k *= mix(1., mix(.68, .8, hell), stuetze); // Stützen in Graphit, das Teil in Titan
	float bunt = smoothstep(0., .5, logo - M.z) * (1. - stuetze);
	if (bunt > 0.) {
		vec3 fuge = abs(fract(M + .5) - .5), f = gefieder(M, deck) * mix(1., .82, float(min(fuge.x, min(fuge.y, fuge.z)) < .02));
		float licht = dot(k, vec3(.3333)) + deck * mix(.3, .08, hell); // oben am hellsten, wie im Symbol
		k = mix(k, mix(f * (.16 + 1.75 * licht) + licht * licht * .22, f * (.10 + .98 * licht) + .06, hell), bunt);
		k += vec3(.72, .55, 1.) * bunt * (1. - bunt) * 1.4; // Lichtkante, mit der die Farbe aufsteigt
	}
	float alter = max(zeit - T, 0.) * kuehl;
	float warm = exp(-alter * .42) * anDuese, heiss = exp(-alter * 5.) * anDuese;
	vec3 typ = F * (.30 + .75 * max(n.z, 0.) + .25 * blick) * mix(1., .7, aus) + pow(max(dot(n, normalize(v + vec3(0., 0., 1.))), 0.), 40.) * .22 * aus;
	k = mix(k, typ, warm * .92);
	k += vec3(1., .62, .28) * heiss * mix(.55, .25, hell);
	k += vec3(1., .55, .2) * max(dot(n, normalize(l)), 0.) * 10. / (r2 + 14.) * anDuese * mix(.5, .12, hell);
	k += vec3(1., .46, .16) * (dot(n, normalize(l)) * .5 + .5) * 90. / (r2 + 260.) * anDuese * mix(.34, .08, hell) * (1. - .72 * aus); // Schein auf den Schichten darunter
	float rest = spiegel > .5 ? pow(max(1. - P.z / ${t}., 0.), 1.6) : 1.;
	o = spiegel > .5 ? vec4(k, 1.) * rest : vec4(k + rausch(0.) - rausch(7.), kreis(fern));
}`,f=l.replace(`precision highp float;`,``).replace(/float rausch.*\n/,``)+`
layout(location=0) in vec2 ecke; uniform vec3 ort; out vec3 N, P; out float H;
const vec2 form[7] = vec2[](vec2(0.,0.), vec2(.36,0.), vec2(.44,.05), vec2(.50,.16), vec2(1.55,2.9), vec2(1.62,3.1), vec2(1.62,16.));
void main() {
	int i = int(ecke.y); vec2 q = form[i], g = i < 1 ? vec2(0., -1.) : i < 6 ? form[i + 1] - form[i - 1] : vec2(0., 1.);
	vec2 r = vec2(cos(ecke.x), sin(ecke.x)), s = normalize(vec2(g.y, -g.x));
	N = i < 1 ? vec3(0., 0., -1.) : vec3(r * s.x, s.y); P = ort + vec3(r * q.x, q.y); H = q.y;
	gl_Position = kamera * vec4(P, 1.);
}`,p=l+`
in vec3 N, P; in float H; out vec4 o;
void main() {
	vec3 n = normalize(N), v = auge - P; float fern = length(v);
	vec3 k = studio(n, v / fern, 1.); float glanz = pow(max(dot(normalize(raum(n).xy), normalize(vec2(-.62, -.78))), 0.), 60.) + .6 * pow(max(dot(normalize(raum(n).xy), normalize(vec2(.93, -.36))), 0.), 90.);
	k = mix(k * k * .9 + k * .08 + vec3(.80, .86, 1.) * glanz * .5, k * .8 + glanz * .2, hell);
	k += vec3(1., .50, .18) * exp(-H * 2.6) * mix(.85, .5, hell) * anDuese;
	o = vec4(k, kreis(fern));
}`,m=`#version 300 es
layout(location=0) in vec2 ecke; out vec2 P;
void main() { P = ecke * 2. - 1.; gl_Position = vec4(P, 0., 1.); }`,h=l+`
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
	float kontakt = exp(-dot(Q.xy, Q.xy) / fuss) * smoothstep(0., 6., hoehe) * w;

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
	o = vec4(mix(dunkel, weiss, hell) + rausch(0.) - rausch(7.), kreis(length(Q - A)));
}`,g=l+`
in vec2 P; out vec4 o; uniform sampler2D bild; uniform vec2 anteil; // so viel der Textur ist gezeichnet
vec4 hole(vec2 uv, float stufe) { return textureLod(bild, min(uv, anteil.x < 1. ? .996 : 1.) * anteil, stufe); }
void main() {
	vec2 uv = P * .5 + .5; vec4 m = hole(uv, 1.);
	float cm = m.a * 2. - 1., start = rausch(5.) * 1600., n = 1., rand = abs(cm) * 2.; vec3 s = m.rgb;
	for (int i = 0; i < 44; i++) { // innen dichter, sonst rauscht geringe Unschärfe
		float e = pow((float(i) + .5) / 44., .85), t = float(i) * 2.39996 + start;
		vec4 p = hole(uv + vec2(cos(t) * seite, sin(t)) * e * ${o}, 2.);
		float c = p.a * 2. - 1., r = c > cm ? min(abs(c), abs(cm) * 1.6) : abs(c), z = smoothstep(e - .06, e + .06, r);
		s += mix(s / n, p.rgb, z); n += 1.; if (c < 0.) rand += z * abs(c) * .12;
	}
	o = vec4(s / n, smoothstep(.03, .22, rand));
}`,_=l+`
in vec2 P; out vec4 o; uniform sampler2D bild, weichbild; uniform vec2 anteil; uniform vec3 schleier; uniform float unten; // Stärke, Richtung zum Text; Stärke hinter der Bildunterschrift
void main() {
	vec2 uv = P * .5 + .5; vec3 k = textureLod(bild, min(uv, .9995) * anteil, 0.).rgb;
	if (schaerfe.x > 0.) { vec2 e = .8 / vec2(textureSize(weichbild, 0)); uv = min(uv * anteil, anteil - 2.5 * e); /* daneben ist nichts gezeichnet */ vec4 w = (texture(weichbild, uv + e) + texture(weichbild, uv - e) + texture(weichbild, uv + e * vec2(1., -1.)) + texture(weichbild, uv - e * vec2(1., -1.))) * .25; k = mix(k, w.rgb, w.a); }
	k = mix(k, vec3(mix(.008, .97, hell)), schleier.x * smoothstep(-.3, .75, dot(P, schleier.yz))); // hinter dem Text bleibt es ruhig
	k = mix(k, vec3(mix(.008, .97, hell)), unten * smoothstep(-.45, -1., P.y) * mix(1., smoothstep(.3, -.5, P.x), -schleier.y));
	o = vec4(k + rausch(0.) - rausch(7.), 1.);
}`,v=l.replace(`precision highp float;`,``).replace(/float rausch.*\n/,``)+`
layout(location=0) in vec2 ecke; out vec2 P;
void main() { P = ecke * 2. - 1.; gl_Position = kamera * vec4(glut, 1.); gl_Position.xy += P * vec2(seite, 1.) * .62 * gl_Position.w; }`,y=l+`
in vec2 P; out vec4 o;
void main() {
	float r = length(P), s = (exp(-r * r * 9.) * .11 + exp(-r * r * 60.) * .15) * smoothstep(1., .6, r) * anDuese;
	s = max(s * mix(1., .6, hell) + (rausch(3.) - .002) * step(.004, s), 0.);
	o = vec4(vec3(1., .56, .2) * s, s * hell);
}`,b=(e,t)=>{let n=new Float32Array(16);for(let r=0;r<4;r++)for(let i=0;i<4;i++)for(let a=0;a<4;a++)n[r*4+i]+=t[r*4+a]*e[a*4+i];return n},x=(e,t=0,n=1)=>(e=Math.min(1,Math.max(0,(e-t)/(n-t))),e*e*e*(e*(6*e-15)+10)),S=(e,t,n)=>e+(t-e)*n,C=[[0,0,6],[18,100,4],[26.5,119.52209984265484,.0024],[39.5,119.5472750679445,.001],[41.5,119.5480750679445,0],[57,165,0],[71.5,165,0],[n,0,0]];function ee(e){let t=0;for(;t<C.length-2&&e>C[t+1][0];)t++;let[[n,r,i],[a,o,s]]=[C[t],C[t+1]],c=a-n,l=Math.min(1,(e-n)/c),u=1-l;return r*u*u*(1+2*l)+o*l*l*(3-2*l)+c*l*u*(i*u-s*l)}function w(e,t,n){let r=e.createProgram();for(let[i,a]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,n]]){let t=e.createShader(i);e.shaderSource(t,a),e.compileShader(t),e.attachShader(r,t)}if(e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw Error(e.getAttachedShaders(r).map(t=>e.getShaderInfoLog(t)).join()+e.getProgramInfoLog(r));let i=new Map;return{p:r,u:t=>(i.has(t)||i.set(t,e.getUniformLocation(r,t)),i.get(t))}}function T(e){let t=new Uint16Array(e),n=new Int16Array(e),r=[],i=[],a=0,o=0,s=-1,c=()=>{if(s>=0)for(let e=i[s];e<r.length;e+=6)r[e+2]=s+r[e+2]/o*.9999};for(let e=0;e<t.length;){let[l,u,d]=[t[e]&32767,t[e+1],t[e+2]],f=t[e]>32767;l!==s&&(c(),s=l,o=0,i[l]=r.length),f?r.length-=6:a++;for(let t=0,i=e+3;t<d;t++,i+=2)t&&(o+=Math.hypot(n[i]-n[i-2],n[i+1]-n[i-1])),r.push(n[i]/200,n[i+1]/200,o,a,u&255,(u>>8)/100);e+=3+2*d}return c(),{punkte:new Float32Array(r),anfang:i.map(e=>e/6),schichten:s+1}}function E(e,t){let n=t.flatMap(([t,n])=>Array.from({length:e},(r,i)=>[t,(i+.5)/e*2*Math.PI,n]).flat()),r=[];for(let n=0;n+1<t.length;n++)for(let t=0;t<e;t++){let[i,a]=[n*e+t,n*e+(t+1)%e];r.push(i,i+e,a,a,i+e,a+e)}return{ecken:new Float32Array(n),index:new Uint16Array(r)}}var D=class extends HTMLElement{ende=()=>{};async connectedCallback(){let r=this.querySelector(`canvas`),o=this.querySelector(`button`),l=this.querySelector(`p`),C=r.getContext(`webgl2`,{alpha:!1,antialias:!1});if(!C)return;let D=e=>{let t=new Float32Array(e.length+18).fill(-1),n=C.createBuffer();return t.set(e,6),C.bindBuffer(C.ARRAY_BUFFER,n),C.bufferData(C.ARRAY_BUFFER,t,C.STATIC_DRAW),n},O=await fetch(`/swiftlet-doku/_astro/vogel.DoPEsRh5.bin`).catch(()=>null);if(!O?.ok)return;let{punkte:k,anfang:A,schichten:te}=T(await O.arrayBuffer()),j=[],M=[];for(let e=0,t=0;e<k.length;e+=6)if(e/6===A[t]&&(M[t++]=j.length/6),a.includes(k[e+4]))for(let t=0;t<6;t++)j.push(k[e+t]);A.push(k.length/6),M.push(j.length/6);let ne=D(k),re=D(j),N=w(C,u,d),P=w(C,m,h),ie=w(C,v,y),ae=w(C,f,p),oe=w(C,m,g),F=w(C,m,_),I=(e,t,n)=>{let r=C.createVertexArray();return C.bindVertexArray(r),C.bindBuffer(C.ARRAY_BUFFER,C.createBuffer()),C.bufferData(C.ARRAY_BUFFER,e,C.STATIC_DRAW),C.enableVertexAttribArray(0),C.vertexAttribPointer(0,n,C.FLOAT,!1,0,0),C.bindBuffer(C.ELEMENT_ARRAY_BUFFER,C.createBuffer()),C.bufferData(C.ELEMENT_ARRAY_BUFFER,t,C.STATIC_DRAW),{vao:r,n:t.length}},L=(e,t)=>{let n=E(e,t),r=I(n.ecken,n.index,3);for(let e=1;e<7;e++)C.enableVertexAttribArray(e),C.vertexAttribDivisor(e,1);return r},se=L(8,[[0,0],[1,0]]),ce=L(14,[[0,1],[0,.6],[0,0],[1,0],[1,.6],[1,1]]),le=(e,t,n,r)=>{if(!(r<=n)){C.bindVertexArray(e.vao),C.bindBuffer(C.ARRAY_BUFFER,t);for(let e=0;e<4;e++)C.vertexAttribPointer(1+e,4,C.FLOAT,!1,24,24*(n+e));for(let e=0;e<2;e++)C.vertexAttribPointer(5+e,2,C.FLOAT,!1,24,24*(n+1+e)+16);C.drawElementsInstanced(C.TRIANGLES,e.n,C.UNSIGNED_SHORT,0,r-n)}},ue=I(new Float32Array([0,0,1,0,0,1,1,1]),new Uint16Array([0,1,2,2,1,3]),2),R=E(64,Array.from({length:7},(e,t)=>[t,0])),de=I(new Float32Array(Array.from({length:R.ecken.length/3},(e,t)=>[R.ecken[t*3+1],R.ecken[t*3]]).flat()),R.index,2);C.useProgram(N.p),C.uniform3fv(N.u(`farben`),c.flat()),C.useProgram(F.p),C.uniform1i(F.u(`weichbild`),1),C.blendFunc(C.ONE,C.ONE_MINUS_SRC_ALPHA);let fe=!!(C.getExtension(`EXT_color_buffer_float`)??C.getExtension(`EXT_color_buffer_half_float`)),z=e=>{let t=C.createTexture();return C.bindTexture(C.TEXTURE_2D,t),C.texParameteri(C.TEXTURE_2D,C.TEXTURE_MIN_FILTER,e?C.LINEAR_MIPMAP_LINEAR:C.LINEAR),C.texParameteri(C.TEXTURE_2D,C.TEXTURE_WRAP_S,C.CLAMP_TO_EDGE),C.texParameteri(C.TEXTURE_2D,C.TEXTURE_WRAP_T,C.CLAMP_TO_EDGE),{t,f:C.createFramebuffer()}},B=z(!0),pe=z(!0),V=z(!1),me=C.createFramebuffer(),[he,ge,H]=[0,1,2].map(()=>C.createRenderbuffer()),_e=(e,t)=>{r.width=e,r.height=t;for(let[n,r,i,a]of[[B,e>>1,t>>1,!1],[pe,e,t,!1],[V,e>>1,t>>1,fe]])C.bindTexture(C.TEXTURE_2D,n.t),C.texImage2D(C.TEXTURE_2D,0,a?C.RGBA16F:C.RGBA8,r,i,0,C.RGBA,a?C.HALF_FLOAT:C.UNSIGNED_BYTE,null),n!==V&&C.generateMipmap(C.TEXTURE_2D),C.bindFramebuffer(C.FRAMEBUFFER,n.f),C.framebufferTexture2D(C.FRAMEBUFFER,C.COLOR_ATTACHMENT0,C.TEXTURE_2D,n.t,0);let n=(e,t,n,r,i)=>{C.bindRenderbuffer(C.RENDERBUFFER,e),C.renderbufferStorageMultisample(C.RENDERBUFFER,i,t,n,r)};n(he,C.DEPTH_COMPONENT24,e>>1,t>>1,0),n(ge,C.RGBA8,e,t,4),n(H,C.DEPTH_COMPONENT24,e,t,4),C.bindFramebuffer(C.FRAMEBUFFER,B.f),C.framebufferRenderbuffer(C.FRAMEBUFFER,C.DEPTH_ATTACHMENT,C.RENDERBUFFER,he),C.bindFramebuffer(C.FRAMEBUFFER,me),C.framebufferRenderbuffer(C.FRAMEBUFFER,C.COLOR_ATTACHMENT0,C.RENDERBUFFER,ge),C.framebufferRenderbuffer(C.FRAMEBUFFER,C.DEPTH_ATTACHMENT,C.RENDERBUFFER,H)},U=Array.from({length:1801},(t,n)=>{let r=ee(26.5+n/120),i=Math.floor(r),[a,o]=[A[i],A[i+1]-1];for(;o-a>1;){let e=a+o>>1;k[e*6+2]>r?o=e:a=e}let[s,c]=[k[a*6+2],k[o*6+2]],l=k[a*6+3]===k[o*6+3]?Math.min(1,Math.max(0,(r-s)/(c-s||1))):0;return[S(k[a*6],k[o*6],l),S(k[a*6+1],k[o*6+1],l),(i+1)*e]}),W=(e,t)=>{let n=[0,0,0],r=(e-26.5)*120,i=t*120,a=0;for(let e=Math.ceil(r-i);e<=r+i;e++){let t=Math.cos((e-r)/i*1.5708)**2,o=U[Math.min(U.length-1,Math.max(0,e))];for(let e=0;e<3;e++)n[e]+=t*o[e];a+=t}return n.map(e=>e/a)},ve=(t,n,r)=>{let a=ee(t),o=a*e,s=x(t,21,31),c=s*(1-x(t,40,52)),l=155*(1-x(t,55.5,62)),u=e*Math.max(0,i-l),d=(r?172*Math.max(1,1.7/n):235*Math.max(1,.46/n,n/.5))*(r?S(1.08,.96,x(t,57,65)):1.25),f=r?17:21,p=d*(f/d)**c,m=[0,0,S(S(16,27.5,x(t,4,20)),r?17.5:11,x(t,56.5,63))],h=(p-f)/(d-f),g=s>0?W(t,1.1).map((e,t)=>S(e,m[t],h)):m,_=S(-.5+(t-34)*.06,Math.PI/4+.01*(t-67),x(t,39.5,61)),v=S(.2,.62,s)-.3*x(t,41,50)*(1-x(t,51,62)),y=W(t,.2),b=x(t,25,27.5)*(1-x(t,41.5,45));return{zeit:a,weg:p,ort:g,dreh:_,neig:v,auf:c,duese:y,stuetz:l,sinkt:u,logo:S(-.1,5.6,x(t,59.5,64)),glut:[S(0,y[0],b),S(0,y[1],b),S(o,y[2],b)],an:x(t,0,1.5)*(1-x(t,56,59)),schaerfe:[1.9*c,p],kuehl:S(1,24,x(t,23,28)*(1-x(t,41.5,44))),fuss:S(160,420,x(t,57,62)),ruhe:x(t,21,26.5)*(1-x(t,45,51))}},ye=45e5,be=1,G=i=>{let a=i%n,[o,c]=[r.clientWidth,r.clientHeight],u=Math.min(devicePixelRatio,2,Math.sqrt(ye/(o*c||1))),d=Math.round(o*u),f=Math.round(c*u);if(!d||!f)return;(r.width!==d||r.height!==f)&&_e(d,f);let p=Math.round(d*be),m=Math.round(f*be),h=o>=800,g=d/f,_=ve(a,g,h),{zeit:v,weg:y,ort:ee}=_,w=v*e,[T,E,D,O]=[Math.cos(_.dreh),Math.sin(_.dreh),Math.cos(_.neig),Math.sin(_.neig)],k=[-E,T,0],j=[-T*O,-E*O,D],I=[T*D,E*D,O],L=ee.map((e,t)=>e+I[t]*y),R=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],fe=new Float32Array([0,1,2].flatMap(e=>[k[e],j[e],I[e],0]).concat(-R(k,L),-R(j,L),-R(I,L),1)),z=Math.min(20,Math.max(.06,y*.12)),[he,ge]=h?[g<1.7?.5:.46,g<1.1?-.3:0]:[0,g>.5?-.42:-.34],H=S(he,h?.42:0,_.auf),U=S(ge,h?0:-.25,_.auf),W=1/Math.tan(.21),G=b(new Float32Array([W*f/d,0,0,0,0,W,0,0,-H,-U,(900+z)/(z-900),-1,0,0,1800*z/(z-900),0]),fe),K=+(document.documentElement.dataset.theme===`light`),q=(e,t=0)=>{C.useProgram(e.p),C.uniformMatrix4fv(e.u(`kamera`),!1,G);for(let[n,r]of Object.entries({hell:K,anDuese:_.an,hoehe:w,zeit:v,seite:f/d,spiegel:t,fuss:_.fuss,aus:_.auf,kuehl:_.kuehl,stuetz:_.stuetz,sinkt:_.sinkt,logo:_.logo}))C.uniform1f(e.u(n),r);C.uniform3fv(e.u(`glut`),[_.glut[0],_.glut[1],_.glut[2]+S(1.5,.1,_.auf)]),C.uniform3f(e.u(`auge`),L[0],L[1],t?-L[2]:L[2]),C.uniform2f(e.u(`anteil`),p/d,m/f),C.uniform2f(e.u(`dreh`),T,E),C.uniform2fv(e.u(`schaerfe`),_.schaerfe)},J=e=>(C.bindVertexArray(ue.vao),C.drawElements(C.TRIANGLES,ue.n,C.UNSIGNED_SHORT,0),e),Y=(e,t,n,r)=>{C.bindFramebuffer(C.FRAMEBUFFER,e),C.viewport(0,0,t,n),r&&C.clear(r)},X=Math.min(te,Math.floor(v)+1),Z=x(y,60,130)*(h?1:.7),Q=ee[2]/e,xe=8*Math.max(0,Math.floor((X-16)/8));if(C.clearColor(0,0,0,0),C.disable(C.BLEND),C.enable(C.DEPTH_TEST),Z>0&&(Y(B.f,d>>1,f>>1,C.COLOR_BUFFER_BIT|C.DEPTH_BUFFER_BIT),q(N,1),le(se,re,0,M[Math.min(X,t/e)]),C.bindTexture(C.TEXTURE_2D,B.t),C.generateMipmap(C.TEXTURE_2D)),Y(me,p,m,C.COLOR_BUFFER_BIT|C.DEPTH_BUFFER_BIT),C.disable(C.DEPTH_TEST),q(P),C.bindTexture(C.TEXTURE_2D,B.t),C.uniform3fv(P.u(`rechts`),k),C.uniform3fv(P.u(`hoch`),j),C.uniform3f(P.u(`vor`),-I[0],-I[1],-I[2]),C.uniform2f(P.u(`versatz`),H,U),C.uniform2f(P.u(`spiegelung`),f/2,Z),C.uniform1f(P.u(`linse`),W),J(P),C.enable(C.DEPTH_TEST),q(N),(()=>{for(let e=8*Math.ceil(X/8);e>0;e-=8){let[t,n]=e>xe?[ne,A]:[re,M];le(y<45&&Math.abs(e-4-Q)<15?ce:se,t,n[e-8],n[Math.min(X,e)])}})(),_.auf>.1){let e=_.duese;q(ae),C.uniform3f(ae.u(`ort`),e[0],e[1],e[2]+.03+26*(1-x(a,23,27.3))+40*x(a,41.5,46.5)),C.bindVertexArray(de.vao),C.drawElements(C.TRIANGLES,de.n,C.UNSIGNED_SHORT,0)}C.bindFramebuffer(C.READ_FRAMEBUFFER,me),C.bindFramebuffer(C.DRAW_FRAMEBUFFER,pe.f),C.blitFramebuffer(0,0,p,m,0,0,p,m,C.COLOR_BUFFER_BIT,C.NEAREST),C.invalidateFramebuffer(C.READ_FRAMEBUFFER,[C.COLOR_ATTACHMENT0,C.DEPTH_ATTACHMENT]),C.disable(C.DEPTH_TEST),C.bindTexture(C.TEXTURE_2D,pe.t),_.schaerfe[0]>0&&(C.generateMipmap(C.TEXTURE_2D),Y(V.f,p>>1,m>>1,C.COLOR_BUFFER_BIT),q(oe),J(oe)),Y(null,d,f,C.COLOR_BUFFER_BIT),C.activeTexture(C.TEXTURE1),C.bindTexture(C.TEXTURE_2D,V.t),C.activeTexture(C.TEXTURE0),q(F),C.uniform3f(F.u(`schleier`),_.ruhe*.94,h?-1:0,+!h),C.uniform1f(F.u(`unten`),.8*Math.max(...s.map(([e,t])=>x(a,e-1,e+1)*(1-x(a,t,t+1.5))))),J(F),C.enable(C.BLEND),q(ie),J(ie);let $=s.find(([e,t])=>a>e&&a<t);l.classList.toggle(`da`,!!$),$&&l.dataset.t!==$[2]&&(l.dataset.t=$[2],l.classList.toggle(`gross`,!$[3]),l.replaceChildren(Object.assign(document.createElement(`b`),{textContent:$[2]}),` ${$[3]}`))},K=0,q=1/60,J=0,Y=0,X=!0,Z=matchMedia(`(prefers-reduced-motion: reduce)`).matches,Q=Z?67:4,xe=e=>{let t=(e-Y)/1e3,n=Math.max(1,Math.round(t/q));Y=e,Q+=Math.min(n*q,.1),J=Math.max(0,J+(n>1?1:-.02)),J>3&&(be=Math.max(.6,be*.9),J=0),G(Q),K=requestAnimationFrame(xe)},$=()=>{cancelAnimationFrame(K),X&&!Z?(Y=performance.now(),K=requestAnimationFrame(xe)):G(Q),o.setAttribute(`aria-label`,Z?`Animation abspielen`:`Animation anhalten`),o.querySelector(`path`).setAttribute(`d`,Z?`M5 3.5v9l7.5-4.5z`:`M5 3.5h2v9H5zM9 3.5h2v9H9z`)};o.onclick=()=>{Z=!Z,$()};let Se=new IntersectionObserver(e=>{X=e[e.length-1].isIntersecting,$()}),Ce=new ResizeObserver(()=>G(Q)),we=new MutationObserver(()=>G(Q));r.addEventListener(`webglcontextlost`,()=>{this.ende(),this.classList.remove(`da`),o.hidden=!0});let Te=()=>{let e=performance.now();return G(45),C.readPixels(0,0,1,1,C.RGBA,C.UNSIGNED_BYTE,new Uint8Array(4)),performance.now()-e};G(67),Te();let Ee=[];for(let e=0,t=await new Promise(requestAnimationFrame);e<9;e++){let e=await new Promise(requestAnimationFrame);Ee.push(e-t),t=e}q=Math.min(.02,Math.max(.008,Ee.sort((e,t)=>e-t)[4]/1e3)),ye=Math.min(ye,Math.max(12e5,r.width*r.height*q*560/Math.min(Te(),Te(),Te()))),G(Q),Se.observe(r),Ce.observe(r),we.observe(document.documentElement,{attributeFilter:[`data-theme`]}),this.ende=()=>{cancelAnimationFrame(K),Se.disconnect(),Ce.disconnect(),we.disconnect()},o.hidden=!1,this.classList.add(`da`)}disconnectedCallback(){this.ende()}};customElements.get(`sw-druck`)||customElements.define(`sw-druck`,D);