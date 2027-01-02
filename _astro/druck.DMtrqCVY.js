import{t as e}from"./symbole.CXc7jC76.js";var t=`/swiftlet-doku/_astro/vogel.DoPEsRh5.bin`,n=.3,r=24,i=16,a=4,o=67,s=6.9,c=50,l=[2,4,6,7,8,9,10,13],u=.03,d=[[6.5,19,`Organische Stützen`,`Halten viel. Und sich zurück.`],[29.5,39.5,`Arachne`,`Mal fein. Mal breit. Immer genau.`]],f=[`8e8e93`,`66d4cf`,`ff9f0a`,`ffd60a`,`0a84ff`,`ffffff`,`64d2ff`,`40c8e0`,`7d7aff`,`ff453a`,`bf5af2`,`d0703a`,`ff375f`,`30d158`,`ac8e68`,`8c99b3`].map(e=>[0,2,4].map(t=>parseInt(e.slice(t,t+2),16)/255)),p=`#version 300 es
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
`,m=p.replace(`precision highp float;`,``).replace(/float rausch.*\n/,``)+`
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
	vec2 cs = vec2(cos(ecke.y), sin(ecke.y)), q = sign(cs) * pow(abs(cs), vec2(.62)) * cos(kappe), n = sign(cs) * pow(abs(cs), vec2(1.38)) / vec2(breite, ${n});
	float vor = sin(kappe) * (hinten ? 1. : -1.);
	P = vec3((hinten ? mix(b.xy, c.xy, f) : b.xy) + quer * q.x * breite * .5 * lang + t * vor * breite * .5, (floor(b.z) + .5 + .5 * q.y) * ${n} - (art.x == 13. ? 0. : sinkt));
	M = vec3((hinten ? mix(b.xy, c.xy, f) : b.xy) / ${s} + 3., (floor(b.z) + .5 - ${c}.) * ${n} / ${s}); // Mitte der Linie in Würfeln des Logos
	n = normalize(n) * cos(kappe);
	if (dot(m, t) < .94) quer = vec2(-t.y, t.x); // an scharfen Ecken knickt das Licht, an Bögen läuft es durch
	N = vec3(quer * n.x + t * vor, n.y); V = q.y * .5 + .5; S = art.x == 13. ? 1. : art.x == 9. ? -1. : 0.; F = farben[int(art.x)];
	T = mix(b.z, c.z, ecke.x);
	gl_Position = kamera * vec4(P.xy, spiegel > .5 ? -P.z : P.z, 1.);
}`,h=p+`
in vec3 N, P, F, M; in float T, V, S; out vec4 o; uniform float logo; // bis zu dieser Höhe (Würfel) trägt er seine Farben
vec3 gefieder(vec3 m, float deck) { // wie bird in Tools/icon.swift
	vec3 i = floor(m); float a = max(i.x, i.y), b = min(m.x, m.y);
	bool schnabel = i.z == 2. && b > 4. && max(m.x, m.y) > 4.7; // bis unter die Kopfwand: schräge Bahnen endeten dort sonst in lila Zacken
	if (a > 4.5 || schnabel || deck > .5 && i.z < 1.5) return i.z > 1.5 ? vec3(1., .66, .18) : vec3(.34, .12, .74);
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
	float rest = spiegel > .5 ? pow(max(1. - P.z / ${r}., 0.), 1.6) : 1.;
	o = spiegel > .5 ? vec4(k, 1.) * rest : vec4(k + rausch(0.) - rausch(7.), kreis(fern));
}`,g=p.replace(`precision highp float;`,``).replace(/float rausch.*\n/,``)+`
layout(location=0) in vec2 ecke; uniform vec3 ort; out vec3 N, P; out float H;
const vec2 form[7] = vec2[](vec2(0.,0.), vec2(.36,0.), vec2(.44,.05), vec2(.50,.16), vec2(1.55,2.9), vec2(1.62,3.1), vec2(1.62,16.));
void main() {
	int i = int(ecke.y); vec2 q = form[i], g = i < 1 ? vec2(0., -1.) : i < 6 ? form[i + 1] - form[i - 1] : vec2(0., 1.);
	vec2 r = vec2(cos(ecke.x), sin(ecke.x)), s = normalize(vec2(g.y, -g.x));
	N = i < 1 ? vec3(0., 0., -1.) : vec3(r * s.x, s.y); P = ort + vec3(r * q.x, q.y); H = q.y;
	gl_Position = kamera * vec4(P, 1.);
}`,_=p+`
in vec3 N, P; in float H; out vec4 o;
void main() {
	vec3 n = normalize(N), v = auge - P; float fern = length(v);
	vec3 k = studio(n, v / fern, 1.); float glanz = pow(max(dot(normalize(raum(n).xy), normalize(vec2(-.62, -.78))), 0.), 60.) + .6 * pow(max(dot(normalize(raum(n).xy), normalize(vec2(.93, -.36))), 0.), 90.);
	k = mix(k * k * .9 + k * .08 + vec3(.80, .86, 1.) * glanz * .5, k * .8 + glanz * .2, hell);
	k += vec3(1., .50, .18) * exp(-H * 2.6) * mix(.85, .5, hell) * anDuese;
	o = vec4(k, kreis(fern));
}`,v=`#version 300 es
layout(location=0) in vec2 ecke; out vec2 P;
void main() { P = ecke * 2. - 1.; gl_Position = vec4(P, 0., 1.); }`,y=p+`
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
}`,b=p+`
in vec2 P; out vec4 o; uniform sampler2D bild; uniform vec2 anteil; // so viel der Textur ist gezeichnet
vec4 hole(vec2 uv, float stufe) { return textureLod(bild, min(uv, anteil.x < 1. ? .996 : 1.) * anteil, stufe); }
void main() {
	vec2 uv = P * .5 + .5; vec4 m = hole(uv, 1.);
	float cm = m.a * 2. - 1., start = rausch(5.) * 1600., n = 1., rand = abs(cm) * 2.; vec3 s = m.rgb;
	for (int i = 0; i < 44; i++) { // innen dichter, sonst rauscht geringe Unschärfe
		float e = pow((float(i) + .5) / 44., .85), t = float(i) * 2.39996 + start;
		vec4 p = hole(uv + vec2(cos(t) * seite, sin(t)) * e * ${u}, 2.);
		float c = p.a * 2. - 1., r = c > cm ? min(abs(c), abs(cm) * 1.6) : abs(c), z = smoothstep(e - .06, e + .06, r);
		s += mix(s / n, p.rgb, z); n += 1.; if (c < 0.) rand += z * abs(c) * .12;
	}
	o = vec4(s / n, smoothstep(.03, .22, rand));
}`,x=p+`
in vec2 P; out vec4 o; uniform sampler2D bild, weichbild; uniform vec2 anteil; uniform vec3 schleier; uniform float unten; // Stärke, Richtung zum Text; Stärke hinter der Bildunterschrift
void main() {
	vec2 uv = P * .5 + .5; vec3 k = textureLod(bild, min(uv, .9995) * anteil, 0.).rgb;
	if (schaerfe.x > 0.) { vec2 e = .8 / vec2(textureSize(weichbild, 0)); uv = min(uv * anteil, anteil - 2.5 * e); /* daneben ist nichts gezeichnet */ vec4 w = (texture(weichbild, uv + e) + texture(weichbild, uv - e) + texture(weichbild, uv + e * vec2(1., -1.)) + texture(weichbild, uv - e * vec2(1., -1.))) * .25; k = mix(k, w.rgb, w.a); }
	k = mix(k, vec3(mix(.008, .97, hell)), schleier.x * smoothstep(-.3, .75, dot(P, schleier.yz))); // hinter dem Text bleibt es ruhig
	k = mix(k, vec3(mix(.008, .97, hell)), unten * smoothstep(-.45, -1., P.y) * mix(1., smoothstep(.3, -.5, P.x), -schleier.y));
	o = vec4(k + rausch(0.) - rausch(7.), 1.);
}`,S=p.replace(`precision highp float;`,``).replace(/float rausch.*\n/,``)+`
layout(location=0) in vec2 ecke; out vec2 P;
void main() { P = ecke * 2. - 1.; gl_Position = kamera * vec4(glut, 1.); gl_Position.xy += P * vec2(seite, 1.) * .62 * gl_Position.w; }`,C=p+`
in vec2 P; out vec4 o;
void main() {
	float r = length(P), s = (exp(-r * r * 9.) * .11 + exp(-r * r * 60.) * .15) * smoothstep(1., .6, r) * anDuese;
	s = max(s * mix(1., .6, hell) + (rausch(3.) - .002) * step(.004, s), 0.);
	o = vec4(vec3(1., .56, .2) * s, s * hell);
}`,ee=(e,t)=>{let n=new Float32Array(16);for(let r=0;r<4;r++)for(let i=0;i<4;i++)for(let a=0;a<4;a++)n[r*4+i]+=t[r*4+a]*e[a*4+i];return n},w=(e,t=0,n=1)=>(e=Math.min(1,Math.max(0,(e-t)/(n-t))),e*e*e*(e*(6*e-15)+10)),T=(e,t,n)=>e+(t-e)*n,E=[[0,0,6],[18,100,4],[26.5,119.52209984265484,.0024],[39.5,119.5472750679445,.001],[41.5,119.5480750679445,0],[57,165,0],[o,165,0]];function D(e){let t=0;for(;t<E.length-2&&e>E[t+1][0];)t++;let[[n,r,i],[a,o,s]]=[E[t],E[t+1]],c=a-n,l=Math.min(1,(e-n)/c),u=1-l;return r*u*u*(1+2*l)+o*l*l*(3-2*l)+c*l*u*(i*u-s*l)}function O(e,t,n){let r=e.createProgram();for(let[i,a]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,n]]){let t=e.createShader(i);e.shaderSource(t,a),e.compileShader(t),e.attachShader(r,t)}if(e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw Error(e.getAttachedShaders(r).map(t=>e.getShaderInfoLog(t)).join()+e.getProgramInfoLog(r));let i=new Map;return{p:r,u:t=>(i.has(t)||i.set(t,e.getUniformLocation(r,t)),i.get(t))}}function te(e){let t=new Uint16Array(e),n=new Int16Array(e),r=[],i=[],a=0,o=0,s=-1,c=()=>{if(s>=0)for(let e=i[s];e<r.length;e+=6)r[e+2]=s+r[e+2]/o*.9999};for(let e=0;e<t.length;){let[l,u,d]=[t[e]&32767,t[e+1],t[e+2]],f=t[e]>32767;l!==s&&(c(),s=l,o=0,i[l]=r.length),f?r.length-=6:a++;for(let t=0,i=e+3;t<d;t++,i+=2)t&&(o+=Math.hypot(n[i]-n[i-2],n[i+1]-n[i-1])),r.push(n[i]/200,n[i+1]/200,o,a,u&255,(u>>8)/100);e+=3+2*d}return c(),{punkte:new Float32Array(r),anfang:i.map(e=>e/6),schichten:s+1}}function k(e,t){let n=t.flatMap(([t,n])=>Array.from({length:e},(r,i)=>[t,(i+.5)/e*2*Math.PI,n]).flat()),r=[];for(let n=0;n+1<t.length;n++)for(let t=0;t<e;t++){let[i,a]=[n*e+t,n*e+(t+1)%e];r.push(i,i+e,a,a,i+e,a+e)}return{ecken:new Float32Array(n),index:new Uint16Array(r)}}var A=class extends HTMLElement{ende=()=>{};async connectedCallback(){let s=this.querySelector(`canvas`),u=this.querySelector(`button`),p=this.querySelector(`p`),E=s.getContext(`webgl2`,{alpha:!1,antialias:!1});if(!E)return;let A=e=>{let t=new Float32Array(e.length+18).fill(-1),n=E.createBuffer();return t.set(e,6),E.bindBuffer(E.ARRAY_BUFFER,n),E.bufferData(E.ARRAY_BUFFER,t,E.STATIC_DRAW),n},j=await fetch(t).catch(()=>null);if(!j?.ok)return;let{punkte:M,anfang:N,schichten:ne}=te(await j.arrayBuffer()),P=[],F=[];for(let e=0,t=0;e<M.length;e+=6)if(e/6===N[t]&&(F[t++]=P.length/6),l.includes(M[e+4]))for(let t=0;t<6;t++)P.push(M[e+t]);N.push(M.length/6),F.push(P.length/6);let re=A(M),ie=A(P),I=O(E,m,h),L=O(E,v,y),ae=O(E,S,C),oe=O(E,g,_),se=O(E,v,b),R=O(E,v,x),ce=(e,t,n)=>{let r=E.createVertexArray();return E.bindVertexArray(r),E.bindBuffer(E.ARRAY_BUFFER,E.createBuffer()),E.bufferData(E.ARRAY_BUFFER,e,E.STATIC_DRAW),E.enableVertexAttribArray(0),E.vertexAttribPointer(0,n,E.FLOAT,!1,0,0),E.bindBuffer(E.ELEMENT_ARRAY_BUFFER,E.createBuffer()),E.bufferData(E.ELEMENT_ARRAY_BUFFER,t,E.STATIC_DRAW),{vao:r,n:t.length}},le=(e,t)=>{let n=k(e,t),r=ce(n.ecken,n.index,3);for(let e=1;e<7;e++)E.enableVertexAttribArray(e),E.vertexAttribDivisor(e,1);return r},ue=le(8,[[0,0],[1,0]]),de=le(14,[[0,1],[0,.6],[0,0],[1,0],[1,.6],[1,1]]),fe=(e,t,n,r)=>{if(!(r<=n)){E.bindVertexArray(e.vao),E.bindBuffer(E.ARRAY_BUFFER,t);for(let e=0;e<4;e++)E.vertexAttribPointer(1+e,4,E.FLOAT,!1,24,24*(n+e));for(let e=0;e<2;e++)E.vertexAttribPointer(5+e,2,E.FLOAT,!1,24,24*(n+1+e)+16);E.drawElementsInstanced(E.TRIANGLES,e.n,E.UNSIGNED_SHORT,0,r-n)}},pe=ce(new Float32Array([0,0,1,0,0,1,1,1]),new Uint16Array([0,1,2,2,1,3]),2),z=k(64,Array.from({length:7},(e,t)=>[t,0])),me=ce(new Float32Array(Array.from({length:z.ecken.length/3},(e,t)=>[z.ecken[t*3+1],z.ecken[t*3]]).flat()),z.index,2);E.useProgram(I.p),E.uniform3fv(I.u(`farben`),f.flat()),E.useProgram(R.p),E.uniform1i(R.u(`weichbild`),1),E.blendFunc(E.ONE,E.ONE_MINUS_SRC_ALPHA);let he=!!(E.getExtension(`EXT_color_buffer_float`)??E.getExtension(`EXT_color_buffer_half_float`)),B=e=>{let t=E.createTexture();return E.bindTexture(E.TEXTURE_2D,t),E.texParameteri(E.TEXTURE_2D,E.TEXTURE_MIN_FILTER,e?E.LINEAR_MIPMAP_LINEAR:E.LINEAR),E.texParameteri(E.TEXTURE_2D,E.TEXTURE_WRAP_S,E.CLAMP_TO_EDGE),E.texParameteri(E.TEXTURE_2D,E.TEXTURE_WRAP_T,E.CLAMP_TO_EDGE),{t,f:E.createFramebuffer()}},V=B(!0),ge=B(!0),H=B(!1),_e=E.createFramebuffer(),[ve,ye,U]=[0,1,2].map(()=>E.createRenderbuffer()),be=(e,t)=>{s.width=e,s.height=t;for(let[n,r,i,a]of[[V,e>>1,t>>1,!1],[ge,e,t,!1],[H,e>>1,t>>1,he]])E.bindTexture(E.TEXTURE_2D,n.t),E.texImage2D(E.TEXTURE_2D,0,a?E.RGBA16F:E.RGBA8,r,i,0,E.RGBA,a?E.HALF_FLOAT:E.UNSIGNED_BYTE,null),n!==H&&E.generateMipmap(E.TEXTURE_2D),E.bindFramebuffer(E.FRAMEBUFFER,n.f),E.framebufferTexture2D(E.FRAMEBUFFER,E.COLOR_ATTACHMENT0,E.TEXTURE_2D,n.t,0);let n=(e,t,n,r,i)=>{E.bindRenderbuffer(E.RENDERBUFFER,e),E.renderbufferStorageMultisample(E.RENDERBUFFER,i,t,n,r)};n(ve,E.DEPTH_COMPONENT24,e>>1,t>>1,0),n(ye,E.RGBA8,e,t,4),n(U,E.DEPTH_COMPONENT24,e,t,4),E.bindFramebuffer(E.FRAMEBUFFER,V.f),E.framebufferRenderbuffer(E.FRAMEBUFFER,E.DEPTH_ATTACHMENT,E.RENDERBUFFER,ve),E.bindFramebuffer(E.FRAMEBUFFER,_e),E.framebufferRenderbuffer(E.FRAMEBUFFER,E.COLOR_ATTACHMENT0,E.RENDERBUFFER,ye),E.framebufferRenderbuffer(E.FRAMEBUFFER,E.DEPTH_ATTACHMENT,E.RENDERBUFFER,U)},W=Array.from({length:1801},(e,t)=>{let r=D(26.5+t/120),i=Math.floor(r),[a,o]=[N[i],N[i+1]-1];for(;o-a>1;){let e=a+o>>1;M[e*6+2]>r?o=e:a=e}let[s,c]=[M[a*6+2],M[o*6+2]],l=M[a*6+3]===M[o*6+3]?Math.min(1,Math.max(0,(r-s)/(c-s||1))):0;return[T(M[a*6],M[o*6],l),T(M[a*6+1],M[o*6+1],l),(i+1)*n]}),G=(e,t)=>{let n=[0,0,0],r=(e-26.5)*120,i=t*120,a=0;for(let e=Math.ceil(r-i);e<=r+i;e++){let t=Math.cos((e-r)/i*1.5708)**2,o=W[Math.min(W.length-1,Math.max(0,e))];for(let e=0;e<3;e++)n[e]+=t*o[e];a+=t}return n.map(e=>e/a)},xe=(e,t,r)=>{let i=D(e),a=i*n,o=w(e,21,31),s=o*(1-w(e,40,52)),l=155*(1-w(e,55.5,62)),u=n*Math.max(0,c-l),d=(r?172*Math.max(1,1.7/t):235*Math.max(1,.46/t,t/.5))*(r?T(1.08,.96,w(e,57,65)):1.25),f=r?17:21,p=d*(f/d)**s,m=[0,0,T(T(16,27.5,w(e,4,20)),r?17.5:11,w(e,56.5,63))],h=(p-f)/(d-f),g=o>0?G(e,1.1).map((e,t)=>T(e,m[t],h)):m,_=T(-.5+(e-34)*.06,Math.PI/4,w(e,39.5,61)),v=T(.2,.62,o)-.3*w(e,41,50)*(1-w(e,51,62)),y=G(e,.2),b=w(e,25,27.5)*(1-w(e,41.5,45));return{zeit:i,weg:p,ort:g,dreh:_,neig:v,auf:s,duese:y,stuetz:l,sinkt:u,logo:T(-.1,5.6,w(e,59.5,64)),glut:[T(0,y[0],b),T(0,y[1],b),T(a,y[2],b)],an:w(e,0,1.5)*(1-w(e,56,59)),schaerfe:[1.9*s,p],kuehl:T(1,24,w(e,23,28)*(1-w(e,41.5,44))),fuss:T(160,420,w(e,57,62)),ruhe:w(e,21,26.5)*(1-w(e,45,51))}},Se=45e5,K=1,q=e=>{let[t,a]=[s.clientWidth,s.clientHeight],o=Math.min(devicePixelRatio,2,Math.sqrt(Se/(t*a||1))),c=Math.round(t*o),l=Math.round(a*o);if(!c||!l)return;(s.width!==c||s.height!==l)&&be(c,l);let u=Math.round(c*K),f=Math.round(l*K),m=t>=800,h=c/l,g=xe(e,h,m),{zeit:_,weg:v,ort:y}=g,b=_*n,[x,S,C,D]=[Math.cos(g.dreh),Math.sin(g.dreh),Math.cos(g.neig),Math.sin(g.neig)],O=[-S,x,0],te=[-x*D,-S*D,C],k=[x*C,S*C,D],A=y.map((e,t)=>e+k[t]*v),j=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],M=new Float32Array([0,1,2].flatMap(e=>[O[e],te[e],k[e],0]).concat(-j(O,A),-j(te,A),-j(k,A),1)),P=Math.min(20,Math.max(.06,v*.12)),[ce,le]=m?[h<1.7?.5:.46,h<1.1?-.3:0]:[0,h>.5?-.42:-.34],z=T(ce,m?.42:0,g.auf),he=T(le,m?0:-.25,g.auf),B=1/Math.tan(.21),ve=ee(new Float32Array([B*l/c,0,0,0,0,B,0,0,-z,-he,(900+P)/(P-900),-1,0,0,1800*P/(P-900),0]),M),ye=+(document.documentElement.dataset.theme===`light`),U=(e,t=0)=>{E.useProgram(e.p),E.uniformMatrix4fv(e.u(`kamera`),!1,ve);for(let[n,r]of Object.entries({hell:ye,anDuese:g.an,hoehe:b,zeit:_,seite:l/c,spiegel:t,fuss:g.fuss,aus:g.auf,kuehl:g.kuehl,stuetz:g.stuetz,sinkt:g.sinkt,logo:g.logo}))E.uniform1f(e.u(n),r);E.uniform3fv(e.u(`glut`),[g.glut[0],g.glut[1],g.glut[2]+T(1.5,.1,g.auf)]),E.uniform3f(e.u(`auge`),A[0],A[1],t?-A[2]:A[2]),E.uniform2f(e.u(`anteil`),u/c,f/l),E.uniform2f(e.u(`dreh`),x,S),E.uniform2fv(e.u(`schaerfe`),g.schaerfe)},W=e=>(E.bindVertexArray(pe.vao),E.drawElements(E.TRIANGLES,pe.n,E.UNSIGNED_SHORT,0),e),G=(e,t,n,r)=>{E.bindFramebuffer(E.FRAMEBUFFER,e),E.viewport(0,0,t,n),r&&E.clear(r)},q=Math.min(ne,Math.floor(_)+1),J=w(v,60,130)*(m?1:.7),Y=y[2]/n,X=8*Math.max(0,Math.floor((q-i)/8));if(E.clearColor(0,0,0,0),E.disable(E.BLEND),E.enable(E.DEPTH_TEST),J>0&&(G(V.f,c>>1,l>>1,E.COLOR_BUFFER_BIT|E.DEPTH_BUFFER_BIT),U(I,1),fe(ue,ie,0,F[Math.min(q,r/n)]),E.bindTexture(E.TEXTURE_2D,V.t),E.generateMipmap(E.TEXTURE_2D)),G(_e,u,f,E.COLOR_BUFFER_BIT|E.DEPTH_BUFFER_BIT),E.disable(E.DEPTH_TEST),U(L),E.bindTexture(E.TEXTURE_2D,V.t),E.uniform3fv(L.u(`rechts`),O),E.uniform3fv(L.u(`hoch`),te),E.uniform3f(L.u(`vor`),-k[0],-k[1],-k[2]),E.uniform2f(L.u(`versatz`),z,he),E.uniform2f(L.u(`spiegelung`),l/2,J),E.uniform1f(L.u(`linse`),B),W(L),E.enable(E.DEPTH_TEST),U(I),(()=>{for(let e=8*Math.ceil(q/8);e>0;e-=8){let[t,n]=e>X?[re,N]:[ie,F];fe(v<45&&Math.abs(e-4-Y)<15?de:ue,t,n[e-8],n[Math.min(q,e)])}})(),g.auf>.1){let t=g.duese;U(oe),E.uniform3f(oe.u(`ort`),t[0],t[1],t[2]+.03+26*(1-w(e,23,27.3))+40*w(e,41.5,46.5)),E.bindVertexArray(me.vao),E.drawElements(E.TRIANGLES,me.n,E.UNSIGNED_SHORT,0)}E.bindFramebuffer(E.READ_FRAMEBUFFER,_e),E.bindFramebuffer(E.DRAW_FRAMEBUFFER,ge.f),E.blitFramebuffer(0,0,u,f,0,0,u,f,E.COLOR_BUFFER_BIT,E.NEAREST),E.invalidateFramebuffer(E.READ_FRAMEBUFFER,[E.COLOR_ATTACHMENT0,E.DEPTH_ATTACHMENT]),E.disable(E.DEPTH_TEST),E.bindTexture(E.TEXTURE_2D,ge.t),g.schaerfe[0]>0&&(E.generateMipmap(E.TEXTURE_2D),G(H.f,u>>1,f>>1,E.COLOR_BUFFER_BIT),U(se),W(se)),G(null,c,l,E.COLOR_BUFFER_BIT),E.activeTexture(E.TEXTURE1),E.bindTexture(E.TEXTURE_2D,H.t),E.activeTexture(E.TEXTURE0),U(R),E.uniform3f(R.u(`schleier`),g.ruhe*.94,m?-1:0,+!m),E.uniform1f(R.u(`unten`),.8*Math.max(...d.map(([t,n])=>w(e,t-1,t+1)*(1-w(e,n,n+1.5))))),W(R),E.enable(E.BLEND),U(ae),W(ae);let Z=d.find(([t,n])=>e>t&&e<n);p.classList.toggle(`da`,!!Z),Z&&p.dataset.t!==Z[2]&&(p.dataset.t=Z[2],p.replaceChildren(Object.assign(document.createElement(`b`),{textContent:Z[2]}),` ${Z[3]}`))},J=0,Y=1/60,X=0,Z=0,Ce=!0,Q=matchMedia(`(prefers-reduced-motion: reduce)`).matches,$=Q?o:a,we=e=>{let t=(e-Z)/1e3,n=Math.max(1,Math.round(t/Y));Z=e,$+=Math.min(n*Y,.1),X=Math.max(0,X+(n>1?1:-.02)),X>3&&(K=Math.max(.6,K*.9),X=0),$>=o?($=o,Q=!0,K=1,Te()):(q($),J=requestAnimationFrame(we))},Te=()=>{cancelAnimationFrame(J),Ce&&!Q?(Z=performance.now(),J=requestAnimationFrame(we)):q($);let t=Q?$<o?`play`:`neu`:`pause`,n=u.querySelector(`path`);u.setAttribute(`aria-label`,{pause:`Animation anhalten`,play:`Animation abspielen`,neu:`Animation wiederholen`}[t]),n.setAttribute(`d`,e[t]),n.setAttribute(`class`,t===`neu`?`strich`:``)};u.onclick=()=>{$>=o&&($=a,s.animate({opacity:[0,1]},{duration:1600,easing:`ease-out`})),Q=!Q,Te()};let Ee=new IntersectionObserver(e=>{Ce=e[e.length-1].isIntersecting,Te()}),De=new ResizeObserver(()=>q($)),Oe=new MutationObserver(()=>q($));s.addEventListener(`webglcontextlost`,()=>{this.ende(),this.classList.remove(`da`),u.hidden=!0});let ke=()=>{let e=performance.now();return q(45),E.readPixels(0,0,1,1,E.RGBA,E.UNSIGNED_BYTE,new Uint8Array(4)),performance.now()-e};q(o),ke();let Ae=[];for(let e=0,t=await new Promise(requestAnimationFrame);e<9;e++){let e=await new Promise(requestAnimationFrame);Ae.push(e-t),t=e}Y=Math.min(.02,Math.max(.008,Ae.sort((e,t)=>e-t)[4]/1e3)),Se=Math.min(Se,Math.max(12e5,s.width*s.height*Y*560/Math.min(ke(),ke(),ke()))),q($),Ee.observe(s),De.observe(s),Oe.observe(document.documentElement,{attributeFilter:[`data-theme`]}),this.ende=()=>{cancelAnimationFrame(J),Ee.disconnect(),De.disconnect(),Oe.disconnect()},u.hidden=!1,this.classList.add(`da`)}disconnectedCallback(){this.ende()}};customElements.get(`sw-druck`)||customElements.define(`sw-druck`,A);