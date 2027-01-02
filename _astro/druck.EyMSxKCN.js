import{t as e}from"./symbole.CXc7jC76.js";var t=`/swiftlet-doku/_astro/vogel.DoPEsRh5.bin`,n=.3,r=24,i=16,a=4,o=67,s=6.9,c=50,l=[2,4,6,8,13],u=9,d=.03,f=[[6.5,19,`Organische Stützen`,`Halten viel. Und sich zurück.`],[29.5,39.5,`Arachne`,`Mal fein. Mal breit. Immer genau.`]],p=[`8e8e93`,`66d4cf`,`ff9f0a`,`ffd60a`,`0a84ff`,`ffffff`,`64d2ff`,`40c8e0`,`7d7aff`,`ff453a`,`bf5af2`,`d0703a`,`ff375f`,`30d158`,`ac8e68`,`8c99b3`].map(e=>[0,2,4].map(t=>parseInt(e.slice(t,t+2),16)/255)),m=`#version 300 es
precision highp float;
uniform mat4 kamera;
uniform float hell, zeit, spiegel, anDuese, hoehe, seite, fuss, aus, kuehl; // fuss: Größe des Schattens am Boden, aus: Nahaufnahme, kuehl: so schnell kühlt Material ab
uniform vec3 auge;
uniform vec3 glut;      // Ort der Düse, geglättet
uniform vec3 schein;    // Farbe ihres Lichts: die Linientypen, die gerade entstehen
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
`,h=m.replace(`precision highp float;`,``).replace(/float rausch.*\n/,``)+`
layout(location=0) in vec3 ecke; // Ende (0 oder 1), Winkel im Querschnitt, Kappe (0 = Rand, 1 = Spitze)
layout(location=1) in vec4 a; layout(location=2) in vec4 b; layout(location=3) in vec4 c; layout(location=4) in vec4 d; // x, y, Zeit, Linie
layout(location=5) in vec2 art; layout(location=6) in vec2 art1; // Linientyp, Breite; am Ende des Stücks
uniform vec3 farben[16]; uniform float stuetz, sinkt, logo; // Stützen stehen nur bis zu dieser Schicht; so tief (mm) hat sich der Vogel schon abgesetzt
out vec3 N, P, F, M; out float T, V, S;
void main() {
	float steht = art.x == 13. ? clamp(stuetz - floor(b.z), 0., 1.) : 1.;
	if (b.w != c.w || b.z > zeit || steht == 0.) { gl_Position = vec4(2., 2., 2., 1.); return; }
	bool hinten = ecke.x > .5;
	float f = clamp((zeit - b.z) / max(c.z - b.z, 1e-6), 0., 1.); // das letzte Stück wächst
	vec2 t = normalize(c.xy - b.xy + 1e-6), t0 = a.w == b.w ? normalize(b.xy - a.xy + 1e-6) : t, t1 = d.w == c.w && f == 1. ? normalize(d.xy - c.xy + 1e-6) : t;
	vec2 m = normalize((hinten ? t1 : t0) + t + 1e-5), quer = vec2(-m.y, m.x);
	float lang = 1. / max(dot(m, t), .6), breite = mix(art.y, art1.y, hinten ? f : 0.) * steht;
	S = art.x == 13. ? 1. : art.x == 9. ? -1. : art.x == 2. || art.x == 4. || art.x == 6. || art.x == 8. ? 0. : -.5; // Stütze, Deckfläche, außen, innen
	if (S < 0.) breite += .08 * clamp(logo, 0., 1.); // am fertigen Teil sind die Bahnen verschmolzen: keine Nadellöcher dazwischen
	// Querschnitt: abgerundetes Rechteck; an echten Enden läuft er als halbe Kuppel aus.
	float kappe = (hinten ? d.w != c.w || f < 1. : a.w != b.w) ? ecke.z * 1.5708 : 0.;
	vec2 cs = vec2(cos(ecke.y), sin(ecke.y)), q = sign(cs) * pow(abs(cs), vec2(.62)) * cos(kappe), n = sign(cs) * pow(abs(cs), vec2(1.38)) / vec2(breite, ${n});
	float vor = sin(kappe) * (hinten ? 1. : -1.);
	P = vec3((hinten ? mix(b.xy, c.xy, f) : b.xy) + quer * q.x * breite * .5 * lang + t * vor * breite * .5, (floor(b.z) + .5 + .5 * q.y) * ${n} - (art.x == 13. ? 0. : sinkt));
	M = vec3((hinten ? mix(b.xy, c.xy, f) : b.xy) / ${s} + 3., (floor(b.z) + .5 - ${c}.) * ${n} / ${s}); // Mitte der Linie in Würfeln des Logos
	n = normalize(n) * cos(kappe);
	if (dot(m, t) < .94) quer = vec2(-t.y, t.x); // an scharfen Ecken knickt das Licht, an Bögen läuft es durch
	N = vec3(quer * n.x + t * vor, n.y); V = q.y * .5 + .5; F = farben[int(art.x)];
	T = mix(b.z, c.z, ecke.x);
	gl_Position = kamera * vec4(P.xy, spiegel > .5 ? -P.z : P.z, 1.);
}`,g=m+`
in vec3 N, P, F, M; in float T, V, S; out vec4 o; uniform float logo; // bis zu dieser Höhe (Würfel) trägt er seine Farben
vec3 gefieder(vec3 m, float deck) { // wie bird in Tools/icon.swift
	vec3 i = floor(m); float a = max(i.x, i.y), b = min(m.x, m.y);
	bool schnabel = i.z == 2. && b > 4. && max(m.x, m.y) > 4.7; // bis unter die Kopfwand: schräge Bahnen endeten dort sonst in lila Zacken
	if (a > 4.5 || schnabel || deck > .5 && i.z < 1.5) return i.z > 1.5 ? vec3(1., .66, .18) : vec3(.34, .12, .74);
	if (max(m.x, m.y) > 4.7 && b > 2.17 && b < 3.03 && m.z > 2.98 && m.z < 4.52) return vec3(.05, .05, .06);
	return i.z < 1.5 && i.x + i.y > 5.5 ? vec3(.93, .90, 1.) : vec3(.53, .25, 1.);
}
float frei(vec3 m) { // 1 = oberste Schicht eines Würfels, über dem keiner liegt: Flügel und Schnabel, Scheitel, Ecken, unter den Augen
	vec3 i = floor(m); float a = max(i.x, i.y), b = min(m.x, m.y);
	bool ecke = i.z == 3. && (i.x == 0. || i.y == 0.) && (i.x == 0. || i.x == 4.) && (i.y == 0. || i.y == 4.), auge = i.z == 2. && max(m.x, m.y) > 4.7 && b > 2.2 && b < 3.;
	return float(fract(m.z) > .955 && (a > 4.5 || i.z == 4. || ecke || auge));
}
void main() {
	vec3 n = normalize(N), v = auge - P; float fern = length(v); v /= fern;
	if (dot(n, v) < 0.) n = -n; // an Kappen und engen Gehrungen kippt die Normale weg, sonst glänzte dort Kantenlicht
	float stuetze = max(S, 0.), bunt = smoothstep(0., .5, logo - M.z) * (1. - stuetze);
	float deck = S < -.7 ? 1. : S < -.2 ? bunt : 0.; // was innen liegt, sieht man am fertigen Teil nur noch neben und unter Deckflächen
	float rand = bunt * frei(M); // die Außenwand um eine Deckfläche bekommt dasselbe Licht, sonst wirkt sie wie ein Spalt
	if (max(rand, deck) > 0.) n.z = abs(n.z); // oben zeigt nichts nach unten, auch nicht nach dem Umklappen
	n = normalize(mix(n, vec3(0., 0., 1.), deck * .7)); // Deckflächen: die Rillen nur angedeutet, sonst flimmern sie
	vec3 k = studio(n, v, max(mix(smoothstep(0., .55, V), .72, smoothstep(.2, .7, fwidth(V))), max(deck, rand * step(.1, n.z)) * .8)); // aus der Ferne verschwimmen die Fugen, sonst gibt es Moiré
	vec3 l = glut - P; float r2 = dot(l, l);
	float blick = max(dot(n, v), 0.);
	k *= mix(clamp(1. + dot(raum(P) - vec3(0., 0., 24.), vec3(-.016, -.010, .018)), .5, 1.6), 1., hell * .6); // ebene Flächen brauchen den Lichtabfall der großen Lampe
	k *= mix(1., mix(.68, .8, hell), stuetze); // Stützen in Graphit, das Teil in Titan
	if (bunt > 0.) {
		vec3 fuge = abs(fract(M + .5) - .5), f = gefieder(M, deck) * mix(1., .82, float(min(fuge.x, min(fuge.y, fuge.z)) < .02));
		float licht = dot(k, vec3(.3333)) + max(deck, rand * smoothstep(.1, .7, n.z)) * mix(.3, .08, hell); // oben am hellsten, wie im Symbol
		k = mix(k, mix(f * (.16 + 1.75 * licht) + licht * licht * .22, f * (.10 + .98 * licht) + .06, hell), bunt);
		k += vec3(.72, .55, 1.) * bunt * (1. - bunt) * 1.4; // Lichtkante, mit der die Farbe aufsteigt
	}
	float alter = max(zeit - T, 0.) * kuehl;
	float warm = exp(-alter * .42) * anDuese, heiss = exp(-alter * 5.) * anDuese;
	vec3 typ = F * (.30 + .75 * max(n.z, 0.) + .25 * blick) * mix(1., .7, aus) + pow(max(dot(n, normalize(v + vec3(0., 0., 1.))), 0.), 40.) * .22 * aus;
	k = mix(k, typ, warm * .92);
	k += mix(F, vec3(1.), .2) * heiss * mix(.55, .25, hell);
	k += schein * max(dot(n, normalize(l)), 0.) * 10. / (r2 + 14.) * anDuese * mix(.5, .12, hell);
	k += schein * (dot(n, normalize(l)) * .5 + .5) * 90. / (r2 + 260.) * anDuese * mix(.34, .08, hell) * (1. - .72 * aus); // Schein auf den Schichten darunter
	float rest = spiegel > .5 ? pow(max(1. - P.z / ${r}., 0.), 1.6) : 1.;
	o = spiegel > .5 ? vec4(k, 1.) * rest : vec4(k + rausch(0.) - rausch(7.), kreis(fern));
}`,_=m.replace(`precision highp float;`,``).replace(/float rausch.*\n/,``)+`
layout(location=0) in vec2 ecke; uniform vec3 ort; out vec3 N, P; out float H;
const vec2 form[7] = vec2[](vec2(0.,0.), vec2(.36,0.), vec2(.44,.05), vec2(.50,.16), vec2(1.55,2.9), vec2(1.62,3.1), vec2(1.62,16.));
void main() {
	int i = int(ecke.y); vec2 q = form[i], g = i < 1 ? vec2(0., -1.) : i < 6 ? form[i + 1] - form[i - 1] : vec2(0., 1.);
	vec2 r = vec2(cos(ecke.x), sin(ecke.x)), s = normalize(vec2(g.y, -g.x));
	N = i < 1 ? vec3(0., 0., -1.) : vec3(r * s.x, s.y); P = ort + vec3(r * q.x, q.y); H = q.y;
	gl_Position = kamera * vec4(P, 1.);
}`,ee=m+`
in vec3 N, P; in float H; out vec4 o;
void main() {
	vec3 n = normalize(N), v = auge - P; float fern = length(v);
	vec3 k = studio(n, v / fern, 1.); float glanz = pow(max(dot(normalize(raum(n).xy), normalize(vec2(-.62, -.78))), 0.), 60.) + .6 * pow(max(dot(normalize(raum(n).xy), normalize(vec2(.93, -.36))), 0.), 90.);
	k = mix(k * k * .9 + k * .08 + vec3(.80, .86, 1.) * glanz * .5, k * .8 + glanz * .2, hell);
	k += schein * exp(-H * 2.6) * mix(.85, .5, hell) * anDuese;
	o = vec4(k, kreis(fern));
}`,v=`#version 300 es
layout(location=0) in vec2 ecke; out vec2 P;
void main() { P = ecke * 2. - 1.; gl_Position = vec4(P, 0., 1.); }`,y=m+`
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
	vec3 dunkel = vec3(.155, .195, .285) * kalt * (.78 + .42 * ruhe) + vec3(.085, .092, .112) * teich * (.55 + .7 * ruhe) + schein * warm * .36;
	dunkel = dunkel * (1. - .85 * kontakt) + sp.rgb * .42;
	vec3 weiss = mix(vec3(.945, .945, .955), vec3(1.), max(kalt, teich * .6)) - vec3(.035, .034, .03) * w * (1. - teich);
	weiss = mix(weiss * (1. - .30 * kontakt), mix(vec3(1.), schein, .4), min(warm * .30, .5));
	weiss = mix(weiss, sp.rgb / max(sp.a, 1e-3), sp.a * .20);
	o = vec4(mix(dunkel, weiss, hell) + rausch(0.) - rausch(7.), kreis(length(Q - A)));
}`,b=m+`
in vec2 P; out vec4 o; uniform sampler2D bild; uniform vec2 anteil; // so viel der Textur ist gezeichnet
vec4 hole(vec2 uv, float stufe) { return textureLod(bild, min(uv, anteil.x < 1. ? .996 : 1.) * anteil, stufe); }
void main() {
	vec2 uv = P * .5 + .5; vec4 m = hole(uv, 1.);
	float cm = m.a * 2. - 1., start = rausch(5.) * 1600., n = 1., rand = abs(cm) * 2.; vec3 s = m.rgb;
	for (int i = 0; i < 44; i++) { // innen dichter, sonst rauscht geringe Unschärfe
		float e = pow((float(i) + .5) / 44., .85), t = float(i) * 2.39996 + start;
		vec4 p = hole(uv + vec2(cos(t) * seite, sin(t)) * e * ${d}, 2.);
		float c = p.a * 2. - 1., r = c > cm ? min(abs(c), abs(cm) * 1.6) : abs(c), z = smoothstep(e - .06, e + .06, r);
		s += mix(s / n, p.rgb, z); n += 1.; if (c < 0.) rand += z * abs(c) * .12;
	}
	o = vec4(s / n, smoothstep(.03, .22, rand));
}`,x=m+`
in vec2 P; out vec4 o; uniform sampler2D bild, weichbild; uniform vec2 anteil; uniform vec3 schleier; uniform float unten; // Stärke, Richtung zum Text; Stärke hinter der Bildunterschrift
void main() {
	vec2 uv = P * .5 + .5; vec3 k = textureLod(bild, min(uv, .9995) * anteil, 0.).rgb;
	if (schaerfe.x > 0.) { vec2 e = .8 / vec2(textureSize(weichbild, 0)); uv = min(uv * anteil, anteil - 2.5 * e); /* daneben ist nichts gezeichnet */ vec4 w = (texture(weichbild, uv + e) + texture(weichbild, uv - e) + texture(weichbild, uv + e * vec2(1., -1.)) + texture(weichbild, uv - e * vec2(1., -1.))) * .25; k = mix(k, w.rgb, w.a); }
	k = mix(k, vec3(mix(.008, .97, hell)), schleier.x * smoothstep(-.3, .75, dot(P, schleier.yz))); // hinter dem Text bleibt es ruhig
	k = mix(k, vec3(mix(.008, .97, hell)), unten * smoothstep(-.45, -1., P.y) * mix(1., smoothstep(.3, -.5, P.x), -schleier.y));
	o = vec4(k + rausch(0.) - rausch(7.), 1.);
}`,S=m.replace(`precision highp float;`,``).replace(/float rausch.*\n/,``)+`
layout(location=0) in vec2 ecke; out vec2 P;
void main() { P = ecke * 2. - 1.; gl_Position = kamera * vec4(glut, 1.); gl_Position.xy += P * vec2(seite, 1.) * .62 * gl_Position.w; }`,te=m+`
in vec2 P; out vec4 o;
void main() {
	float r = length(P), s = (exp(-r * r * 9.) * .11 + exp(-r * r * 60.) * .15) * smoothstep(1., .6, r) * anDuese;
	s = max(s * mix(1., .6, hell) + (rausch(3.) - .002) * step(.004, s), 0.);
	o = vec4(schein * s, s * hell);
}`,ne=(e,t)=>{let n=new Float32Array(16);for(let r=0;r<4;r++)for(let i=0;i<4;i++)for(let a=0;a<4;a++)n[r*4+i]+=t[r*4+a]*e[a*4+i];return n},C=(e,t=0,n=1)=>(e=Math.min(1,Math.max(0,(e-t)/(n-t))),e*e*e*(e*(6*e-15)+10)),w=(e,t,n)=>e+(t-e)*n,T=[[0,0,6],[18,100,4],[26.5,119.52209984265484,.0024],[39.5,119.5472750679445,.001],[41.5,119.5480750679445,0],[57,165,0],[o,165,0]];function E(e){let t=0;for(;t<T.length-2&&e>T[t+1][0];)t++;let[[n,r,i],[a,o,s]]=[T[t],T[t+1]],c=a-n,l=Math.min(1,(e-n)/c),u=1-l;return r*u*u*(1+2*l)+o*l*l*(3-2*l)+c*l*u*(i*u-s*l)}function D(e,t,n){let r=e.createProgram();for(let[i,a]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,n]]){let t=e.createShader(i);e.shaderSource(t,a),e.compileShader(t),e.attachShader(r,t)}if(e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw Error(e.getAttachedShaders(r).map(t=>e.getShaderInfoLog(t)).join()+e.getProgramInfoLog(r));let i=new Map;return{p:r,u:t=>(i.has(t)||i.set(t,e.getUniformLocation(r,t)),i.get(t))}}function re(e){let t=new Uint16Array(e),n=new Int16Array(e),r=[],i=[],a=0,o=0,s=-1,c=()=>{if(s>=0)for(let e=i[s];e<r.length;e+=6)r[e+2]=s+r[e+2]/o*.9999};for(let e=0;e<t.length;){let[l,u,d]=[t[e]&32767,t[e+1],t[e+2]],f=t[e]>32767;l!==s&&(c(),s=l,o=0,i[l]=r.length),f?r.length-=6:a++;for(let t=0,i=e+3;t<d;t++,i+=2)t&&(o+=Math.hypot(n[i]-n[i-2],n[i+1]-n[i-1])),r.push(n[i]/200,n[i+1]/200,o,a,u&255,(u>>8)/100);e+=3+2*d}return c(),{punkte:new Float32Array(r),anfang:i.map(e=>e/6),schichten:s+1}}function ie(e,t){let n=t.flatMap(([t,n])=>Array.from({length:e},(r,i)=>[t,(i+.5)/e*2*Math.PI,n]).flat()),r=[];for(let n=0;n+1<t.length;n++)for(let t=0;t<e;t++){let[i,a]=[n*e+t,n*e+(t+1)%e];r.push(i,i+e,a,a,i+e,a+e)}return{ecken:new Float32Array(n),index:new Uint16Array(r)}}var O=class extends HTMLElement{ende=()=>{};async connectedCallback(){let s=this.querySelector(`canvas`),d=this.querySelector(`button`),m=this.querySelector(`input`),T=this.querySelector(`output`),O=this.querySelector(`p`),k=s.getContext(`webgl2`,{alpha:!1,antialias:!1});if(!k)return;let A=e=>{let t=new Float32Array(e.length+18).fill(-1),n=k.createBuffer();return t.set(e,6),k.bindBuffer(k.ARRAY_BUFFER,n),k.bufferData(k.ARRAY_BUFFER,t,k.STATIC_DRAW),n},ae=await fetch(t).catch(()=>null);if(!ae?.ok)return;let{punkte:j,anfang:M,schichten:oe}=re(await ae.arrayBuffer()),se=new Set;for(let e=0;e<j.length;e+=6)if(j[e+4]===u)for(let t of[0,1,2])se.add(Math.floor(j[e+2])-t);let N=[],ce=[];for(let e=0,t=0;e<j.length;e+=6)if(e/6===M[t]&&(ce[t++]=N.length/6),l.includes(j[e+4])||se.has(Math.floor(j[e+2])))for(let t=0;t<6;t++)N.push(j[e+t]);M.push(j.length/6),ce.push(N.length/6);let le=A(j),ue=A(N),de=D(k,h,g),P=D(k,v,y),fe=D(k,S,te),pe=D(k,_,ee),me=D(k,v,b),F=D(k,v,x),I=(e,t,n)=>{let r=k.createVertexArray();return k.bindVertexArray(r),k.bindBuffer(k.ARRAY_BUFFER,k.createBuffer()),k.bufferData(k.ARRAY_BUFFER,e,k.STATIC_DRAW),k.enableVertexAttribArray(0),k.vertexAttribPointer(0,n,k.FLOAT,!1,0,0),k.bindBuffer(k.ELEMENT_ARRAY_BUFFER,k.createBuffer()),k.bufferData(k.ELEMENT_ARRAY_BUFFER,t,k.STATIC_DRAW),{vao:r,n:t.length}},he=(e,t)=>{let n=ie(e,t),r=I(n.ecken,n.index,3);for(let e=1;e<7;e++)k.enableVertexAttribArray(e),k.vertexAttribDivisor(e,1);return r},ge=he(8,[[0,0],[1,0]]),_e=he(14,[[0,1],[0,.6],[0,0],[1,0],[1,.6],[1,1]]),ve=(e,t,n,r)=>{if(!(r<=n)){k.bindVertexArray(e.vao),k.bindBuffer(k.ARRAY_BUFFER,t);for(let e=0;e<4;e++)k.vertexAttribPointer(1+e,4,k.FLOAT,!1,24,24*(n+e));for(let e=0;e<2;e++)k.vertexAttribPointer(5+e,2,k.FLOAT,!1,24,24*(n+1+e)+16);k.drawElementsInstanced(k.TRIANGLES,e.n,k.UNSIGNED_SHORT,0,r-n)}},ye=I(new Float32Array([0,0,1,0,0,1,1,1]),new Uint16Array([0,1,2,2,1,3]),2),L=ie(64,Array.from({length:7},(e,t)=>[t,0])),be=I(new Float32Array(Array.from({length:L.ecken.length/3},(e,t)=>[L.ecken[t*3+1],L.ecken[t*3]]).flat()),L.index,2);k.useProgram(de.p),k.uniform3fv(de.u(`farben`),p.flat()),k.useProgram(F.p),k.uniform1i(F.u(`weichbild`),1),k.blendFunc(k.ONE,k.ONE_MINUS_SRC_ALPHA);let R=!!(k.getExtension(`EXT_color_buffer_float`)??k.getExtension(`EXT_color_buffer_half_float`)),z=e=>{let t=k.createTexture();return k.bindTexture(k.TEXTURE_2D,t),k.texParameteri(k.TEXTURE_2D,k.TEXTURE_MIN_FILTER,e?k.LINEAR_MIPMAP_LINEAR:k.LINEAR),k.texParameteri(k.TEXTURE_2D,k.TEXTURE_WRAP_S,k.CLAMP_TO_EDGE),k.texParameteri(k.TEXTURE_2D,k.TEXTURE_WRAP_T,k.CLAMP_TO_EDGE),{t,f:k.createFramebuffer()}},B=z(!0),xe=z(!0),Se=z(!1),Ce=k.createFramebuffer(),[V,H,we]=[0,1,2].map(()=>k.createRenderbuffer()),Te=(e,t)=>{s.width=e,s.height=t;for(let[n,r,i,a]of[[B,e>>1,t>>1,!1],[xe,e,t,!1],[Se,e>>1,t>>1,R]])k.bindTexture(k.TEXTURE_2D,n.t),k.texImage2D(k.TEXTURE_2D,0,a?k.RGBA16F:k.RGBA8,r,i,0,k.RGBA,a?k.HALF_FLOAT:k.UNSIGNED_BYTE,null),n!==Se&&k.generateMipmap(k.TEXTURE_2D),k.bindFramebuffer(k.FRAMEBUFFER,n.f),k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,n.t,0);let n=(e,t,n,r,i)=>{k.bindRenderbuffer(k.RENDERBUFFER,e),k.renderbufferStorageMultisample(k.RENDERBUFFER,i,t,n,r)};n(V,k.DEPTH_COMPONENT24,e>>1,t>>1,0),n(H,k.RGBA8,e,t,4),n(we,k.DEPTH_COMPONENT24,e,t,4),k.bindFramebuffer(k.FRAMEBUFFER,B.f),k.framebufferRenderbuffer(k.FRAMEBUFFER,k.DEPTH_ATTACHMENT,k.RENDERBUFFER,V),k.bindFramebuffer(k.FRAMEBUFFER,Ce),k.framebufferRenderbuffer(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.RENDERBUFFER,H),k.framebufferRenderbuffer(k.FRAMEBUFFER,k.DEPTH_ATTACHMENT,k.RENDERBUFFER,we)},Ee=e=>{let t=Math.floor(e),[n,r]=[M[t],M[t+1]-1];for(;r-n>1;){let t=n+r>>1;j[t*6+2]>e?r=t:n=t}let[i,a]=[j[n*6+2],j[r*6+2]];return[n,r,j[n*6+3]===j[r*6+3]?Math.min(1,Math.max(0,(e-i)/(a-i||1))):0]},U=new Float64Array(j.length/2);for(let e=1;e<j.length/6;e++){let t=e*6,n=j[t+3]===j[t-3]?j[t+2]-j[t-4]:0;for(let r=0;r<3;r++)U[e*3+r]=U[e*3-3+r]+n*p[j[t-2]][r]}let W=(e,t)=>{let n=Math.min(e,oe-.001),[[r,i,a],[o,s,c]]=[Ee(n),Ee(Math.max(0,n-t))],l=[0,1,2].map(e=>w(U[r*3+e],U[i*3+e],a)-w(U[o*3+e],U[s*3+e],c)),u=Math.min(1/Math.max(...l,1e-9),.58/Math.max(.21*l[0]+.72*l[1]+.07*l[2],1e-9));return l.map(e=>e*u)},De=Array.from({length:1801},(e,t)=>{let r=E(26.5+t/120),[i,a,o]=Ee(r);return[w(j[i*6],j[a*6],o),w(j[i*6+1],j[a*6+1],o),(Math.floor(r)+1)*n]}),Oe=(e,t)=>{let n=[0,0,0],r=(e-26.5)*120,i=t*120,a=0;for(let e=Math.ceil(r-i);e<=r+i;e++){let t=Math.cos((e-r)/i*1.5708)**2,o=De[Math.min(De.length-1,Math.max(0,e))];for(let e=0;e<3;e++)n[e]+=t*o[e];a+=t}return n.map(e=>e/a)},ke={dreh:0,neig:0,zoom:1,schicht:1/0},G={...ke},Ae=(e,t,r)=>{let i=E(e),a=Math.min(i,G.schicht-1e-4),o=Math.min(1,Math.max(0,i-G.schicht)),s=a*n,l=C(e,21,31),u=l*(1-C(e,40,52)),d=155*(1-C(e,55.5,62)),f=n*Math.max(0,c-d),p=(r?172*Math.max(1,1.7/t):235*Math.max(1,.46/t,t/.5))*(r?w(1.08,1,C(e,57,65)):1.25),m=r?17:21,h=p*(m/p)**u,g=[0,0,w(w(16,27.5,C(e,4,20)),r?17.5:11,C(e,56.5,63))],_=(h-m)/(p-m),ee=l>0?Oe(e,1.1).map((e,t)=>w(e,g[t],_)):g,v=w(-.5+(e-34)*.06,Math.PI/4,C(e,39.5,61))+G.dreh,y=w(.2,.62,l)-.3*C(e,41,50)*(1-C(e,51,62))+G.neig,b=Oe(e,.2),x=C(e,25,27.5)*(1-C(e,41.5,45)),S=C(e,23,28)*(1-C(e,41.5,44));return{zeit:a,weg:h*G.zoom,ort:ee,dreh:v,neig:y,auf:u,duese:b,stuetz:d,sinkt:f,logo:w(-.1,5.6,C(e,59.5,64)),glut:[w(0,b[0],x),w(0,b[1],x),w(s-f,b[2],x)],an:Math.max(C(e,0,1.5)*(1-C(e,56,59)),o),schaerfe:[1.9*u,h],schein:W(a,w(3,.01,S)),kuehl:w(1,24,S),fuss:w(160,420,C(e,57,62)),ruhe:C(e,21,26.5)*(1-C(e,45,51))}},je=45e5,K=1,q=e=>{let[t,a]=[s.clientWidth,s.clientHeight],o=Math.min(devicePixelRatio,2,Math.sqrt(je/(t*a||1))),c=Math.round(t*o),l=Math.round(a*o);if(!c||!l)return;(s.width!==c||s.height!==l)&&Te(c,l);let u=Math.round(c*K),d=Math.round(l*K),p=t>=800,m=c/l,h=Ae(e,m,p),{zeit:g,weg:_,ort:ee}=h,v=g*n,[y,b,x,S]=[Math.cos(h.dreh),Math.sin(h.dreh),Math.cos(h.neig),Math.sin(h.neig)],te=[-b,y,0],T=[-y*S,-b*S,x],E=[y*x,b*x,S],D=ee.map((e,t)=>e+E[t]*_),re=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],ie=new Float32Array([0,1,2].flatMap(e=>[te[e],T[e],E[e],0]).concat(-re(te,D),-re(T,D),-re(E,D),1)),A=Math.min(20,Math.max(.06,_*.12)),[ae,j]=p?[m<1.7?.5:.46,m<1.1?-.3:0]:[0,m>.5?-.42:-.34],se=w(ae-(p?.06*C(e,57,65):0),p?.42:0,h.auf),N=w(j,p?0:-.25,h.auf),I=1/Math.tan(.21),he=ne(new Float32Array([I*l/c,0,0,0,0,I,0,0,-se,-N,(900+A)/(A-900),-1,0,0,1800*A/(A-900),0]),ie),L=+(document.documentElement.dataset.theme===`light`),R=(e,t=0)=>{k.useProgram(e.p),k.uniformMatrix4fv(e.u(`kamera`),!1,he);for(let[n,r]of Object.entries({hell:L,anDuese:h.an,hoehe:v,zeit:g,seite:l/c,spiegel:t,fuss:h.fuss,aus:h.auf,kuehl:h.kuehl,stuetz:h.stuetz,sinkt:h.sinkt,logo:h.logo}))k.uniform1f(e.u(n),r);k.uniform3fv(e.u(`glut`),[h.glut[0],h.glut[1],h.glut[2]+w(1.5,.1,h.auf)]),k.uniform3fv(e.u(`schein`),h.schein),k.uniform3f(e.u(`auge`),D[0],D[1],t?-D[2]:D[2]),k.uniform2f(e.u(`anteil`),u/c,d/l),k.uniform2f(e.u(`dreh`),y,b),k.uniform2fv(e.u(`schaerfe`),h.schaerfe)},z=e=>(k.bindVertexArray(ye.vao),k.drawElements(k.TRIANGLES,ye.n,k.UNSIGNED_SHORT,0),e),V=(e,t,n,r)=>{k.bindFramebuffer(k.FRAMEBUFFER,e),k.viewport(0,0,t,n),r&&k.clear(r)},H=Math.min(oe,Math.floor(g)+1),we=C(_/G.zoom,60,130)*(p?1:.7),Ee=ee[2]/n,U=8*Math.max(0,Math.floor((H-i)/8));if(k.clearColor(0,0,0,0),k.disable(k.BLEND),k.enable(k.DEPTH_TEST),we>0&&(V(B.f,c>>1,l>>1,k.COLOR_BUFFER_BIT|k.DEPTH_BUFFER_BIT),R(de,1),ve(ge,ue,0,ce[Math.min(H,r/n)]),k.bindTexture(k.TEXTURE_2D,B.t),k.generateMipmap(k.TEXTURE_2D)),V(Ce,u,d,k.COLOR_BUFFER_BIT|k.DEPTH_BUFFER_BIT),k.disable(k.DEPTH_TEST),R(P),k.bindTexture(k.TEXTURE_2D,B.t),k.uniform3fv(P.u(`rechts`),te),k.uniform3fv(P.u(`hoch`),T),k.uniform3f(P.u(`vor`),-E[0],-E[1],-E[2]),k.uniform2f(P.u(`versatz`),se,N),k.uniform2f(P.u(`spiegelung`),l/2,we),k.uniform1f(P.u(`linse`),I),z(P),k.enable(k.DEPTH_TEST),R(de),(()=>{for(let e=8*Math.ceil(H/8);e>0;e-=8){let[t,n]=e>U?[le,M]:[ue,ce];ve(_<45&&Math.abs(e-4-Ee)<15?_e:ge,t,n[e-8],n[Math.min(H,e)])}})(),h.auf>.1){let t=h.duese;R(pe),k.uniform3f(pe.u(`ort`),t[0],t[1],t[2]+.03+26*(1-C(e,23,27.3))+40*C(e,41.5,46.5)),k.bindVertexArray(be.vao),k.drawElements(k.TRIANGLES,be.n,k.UNSIGNED_SHORT,0)}k.bindFramebuffer(k.READ_FRAMEBUFFER,Ce),k.bindFramebuffer(k.DRAW_FRAMEBUFFER,xe.f),k.blitFramebuffer(0,0,u,d,0,0,u,d,k.COLOR_BUFFER_BIT,k.NEAREST),k.invalidateFramebuffer(k.READ_FRAMEBUFFER,[k.COLOR_ATTACHMENT0,k.DEPTH_ATTACHMENT]),k.disable(k.DEPTH_TEST),k.bindTexture(k.TEXTURE_2D,xe.t),h.schaerfe[0]>0&&(k.generateMipmap(k.TEXTURE_2D),V(Se.f,u>>1,d>>1,k.COLOR_BUFFER_BIT),R(me),z(me)),V(null,c,l,k.COLOR_BUFFER_BIT),k.activeTexture(k.TEXTURE1),k.bindTexture(k.TEXTURE_2D,Se.t),k.activeTexture(k.TEXTURE0),R(F),k.uniform3f(F.u(`schleier`),h.ruhe*.94,p?-1:0,+!p),k.uniform1f(F.u(`unten`),.8*Math.max(...f.map(([t,n])=>C(e,t-1,t+1)*(1-C(e,n,n+1.5))))),z(F),k.enable(k.BLEND),R(fe),z(fe);let W=f.find(([t,n])=>e>t&&e<n);O.classList.toggle(`da`,!!W),W&&O.dataset.t!==W[2]&&(O.dataset.t=W[2],O.replaceChildren(Object.assign(document.createElement(`b`),{textContent:W[2]}),` ${W[3]}`))},J={...ke},Y=new Map,X=()=>$>=o&&Q,Me=0,Ne=0,Pe=e=>{if(Me=0,!X())return;let t=matchMedia(`(prefers-reduced-motion: reduce)`).matches?1:1-Math.exp(-Math.min(.05,(e-Ne)/1e3)*20),n=0;for(let e of[`dreh`,`neig`,`zoom`])G[e]+=(J[e]-G[e])*t,n=Math.max(n,Math.abs(J[e]-G[e]));Ne=e,n>2e-4&&Z(),q($)},Z=()=>{Me||=requestAnimationFrame(Pe)},Fe=e=>{J.zoom=Math.min(1.5,Math.max(.35,J.zoom*e)),Z()},Ie=()=>{let e=+m.value,t=(e-+m.min)/(+m.max-m.min),r=`${((e-c)*n).toLocaleString(`de`,{minimumFractionDigits:1,maximumFractionDigits:1})} mm`;G.schicht=e,m.parentElement.style.setProperty(`--f`,`${t}`),m.setAttribute(`aria-valuetext`,`Schicht ${e-c}, ${r}`),T.replaceChildren(Object.assign(document.createElement(`b`),{textContent:`${e-c}`}),r),Z()},Le=()=>{Object.assign(G,ke),Object.assign(J,ke),m.value=m.max,Ie()};m.min=`51`,m.max=`${oe}`,m.oninput=Ie,s.onpointerdown=e=>{X()&&e.button===0&&(Y.set(e.pointerId,e),s.setPointerCapture(e.pointerId))},s.onpointermove=e=>{let t=Y.get(e.pointerId);if(!t)return;let n=[...Y.values()].find(e=>e!==t),r=e=>Math.hypot(e.clientX-n.clientX,e.clientY-n.clientY);if(Y.set(e.pointerId,e),n)return Fe(r(t)/Math.max(1,r(e)));J.dreh-=(e.clientX-t.clientX)*.008,J.neig=Math.min(.85,Math.max(-.56,J.neig+(e.clientY-t.clientY)*.006)),Z()},s.onpointerup=s.onpointercancel=e=>{Y.delete(e.pointerId)},s.ondblclick=()=>{G.dreh-=2*Math.PI*Math.round(G.dreh/(2*Math.PI)),J.dreh=J.neig=0,J.zoom=1,Z()},s.addEventListener(`wheel`,e=>{!X()||!e.ctrlKey&&document.documentElement.scrollHeight>innerHeight+1||(e.preventDefault(),Fe(Math.exp(Math.max(-60,Math.min(60,e.deltaMode?e.deltaY*16:e.deltaY))*(e.ctrlKey?.01:.003))))},{passive:!1});let Re=1;s.addEventListener(`gesturestart`,e=>{X()&&(e.preventDefault(),Re=1)}),s.addEventListener(`gesturechange`,e=>{if(!X())return;e.preventDefault();let t=e.scale;Y.size||Fe(Re/t),Re=t});let ze=0,Be=1/60,Ve=0,He=0,Ue=!0,Q=matchMedia(`(prefers-reduced-motion: reduce)`).matches,$=Q?o:a,We=e=>{let t=(e-He)/1e3,n=Math.max(1,Math.round(t/Be));He=e,$+=Math.min(n*Be,.1),Ve=Math.max(0,Ve+(n>1?1:-.02)),Ve>3&&(K=Math.max(.6,K*.9),Ve=0),$>=o?($=o,Q=!0,K=1,Ge()):(q($),ze=requestAnimationFrame(We))},Ge=()=>{cancelAnimationFrame(ze),Ue&&!Q?(He=performance.now(),ze=requestAnimationFrame(We)):q($);let t=Q?$<o?`play`:`neu`:`pause`,n=d.querySelector(`path`);d.setAttribute(`aria-label`,{pause:`Animation anhalten`,play:`Animation abspielen`,neu:`Animation wiederholen`}[t]),this.classList.toggle(`frei`,t===`neu`),n.setAttribute(`d`,e[t]),n.setAttribute(`class`,t===`neu`?`strich`:``)};d.onclick=()=>{$>=o&&(Le(),$=a,s.animate({opacity:[0,1]},{duration:1600,easing:`ease-out`})),Q=!Q,Ge()};let Ke=new IntersectionObserver(e=>{Ue=e[e.length-1].isIntersecting,Ge()}),qe=new ResizeObserver(()=>q($)),Je=new MutationObserver(()=>q($));s.addEventListener(`webglcontextlost`,()=>{this.ende(),this.classList.remove(`da`),d.hidden=!0});let Ye=()=>{let e=performance.now();return q(45),k.readPixels(0,0,1,1,k.RGBA,k.UNSIGNED_BYTE,new Uint8Array(4)),performance.now()-e};Le(),q(o),Ye();let Xe=[];for(let e=0,t=await new Promise(requestAnimationFrame);e<9;e++){let e=await new Promise(requestAnimationFrame);Xe.push(e-t),t=e}Be=Math.min(.02,Math.max(.008,Xe.sort((e,t)=>e-t)[4]/1e3)),je=Math.min(je,Math.max(12e5,s.width*s.height*Be*560/Math.min(Ye(),Ye(),Ye()))),q($),Ke.observe(s),qe.observe(s),Je.observe(document.documentElement,{attributeFilter:[`data-theme`]}),this.ende=()=>{cancelAnimationFrame(ze),cancelAnimationFrame(Me),Ke.disconnect(),qe.disconnect(),Je.disconnect()},d.hidden=!1,this.classList.add(`da`)}disconnectedCallback(){this.ende()}};customElements.get(`sw-druck`)||customElements.define(`sw-druck`,O);