import{t as e}from"./symbole.CXc7jC76.js";var t=`/swiftlet-doku/_astro/vogel.DoPEsRh5.bin`,n=.3,r=24,i=16,a=4,o=67,s=6.9,c=50,l=[2,4,6,8,13],u=9,d=.03,f=[[6.5,19,`Organische Stützen`,`Halten viel. Und sich zurück.`],[29.5,39.5,`Arachne`,`Mal fein. Mal breit. Immer genau.`]],p=[`8e8e93`,`66d4cf`,`ff9f0a`,`ffd60a`,`0a84ff`,`ffffff`,`64d2ff`,`40c8e0`,`7d7aff`,`ff453a`,`bf5af2`,`d0703a`,`ff375f`,`30d158`,`ac8e68`,`8c99b3`].map(e=>[0,2,4].map(t=>parseInt(e.slice(t,t+2),16)/255)),m=`#version 300 es
precision highp float;
uniform mat4 kamera;
uniform float hell, zeit, spiegel, anDuese, punkt, hoehe, seite, fuss, aus, kuehl; // fuss: Größe des Schattens am Boden, aus: Nahaufnahme, kuehl: so schnell kühlt Material ab, punkt: 1 = die Düse ist zu sehen, sonst leuchtet die ganze Schicht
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
	vec2 m = normalize((hinten ? t1 : t0) + t + 1e-5);
	float stumpf = logo > 0. && dot(m, t) < .6 ? .4 : 0.; // am fertigen Teil an spitzen Kehren stumpf und etwas über die Ecke: die gekappte Gehrung macht die ganze Bahn zum Ende hin schmaler, das sähe man im Schnitt als Keil
	if (stumpf > 0.) m = t;
	vec2 quer = vec2(-m.y, m.x);
	float lang = 1. / max(dot(m, t), .6), breite = mix(art.y, art1.y, hinten ? f : 0.) * steht;
	S = art.x == 13. ? 1. : art.x == 9. ? -1. : art.x == 2. || art.x == 4. || art.x == 6. || art.x == 8. ? 0. : -.5; // Stütze, Deckfläche, außen, innen
	if (S < 0.) breite += .08 * clamp(logo, 0., 1.); // am fertigen Teil sind die Bahnen verschmolzen: keine Nadellöcher dazwischen
	// Querschnitt: abgerundetes Rechteck; an echten Enden läuft er als halbe Kuppel aus.
	float kappe = (hinten ? d.w != c.w || f < 1. : a.w != b.w) ? ecke.z * 1.5708 : 0.;
	vec2 cs = vec2(cos(ecke.y), sin(ecke.y)), q = sign(cs) * pow(abs(cs), vec2(.62)) * cos(kappe), n = sign(cs) * pow(abs(cs), vec2(1.38)) / vec2(breite, ${n});
	float vor = sin(kappe) * (hinten ? 1. : -1.);
	P = vec3((hinten ? mix(b.xy, c.xy, f) : b.xy) + quer * q.x * breite * .5 * lang + t * (vor * .5 + (hinten ? stumpf : -stumpf)) * breite, (floor(b.z) + .5 + .5 * q.y) * ${n} - (art.x == 13. ? 0. : sinkt));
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
	vec3 naht = vec3(mix(M.xy, P.xy / ${s} + 3., deck), M.z), fuge = abs(fract(naht + .5) - .5), breit = fwidth(naht); // auf Deckflächen je Bildpunkt statt je Linie, sonst zackt die Fuge an den schrägen Bahnen
	if (bunt > 0.) {
		vec3 strich = (1. - smoothstep(vec3(.02) - breit * .5, vec3(.02) + breit * .5 + 1e-4, fuge)) * min(vec3(1.), .04 / (breit + 1e-4)); // dünner als ein Bildpunkt: blasser statt gezackt
		vec3 f = gefieder(M, deck) * mix(1., .82, max(max(strich.x, strich.y), strich.z * (1. - deck)));
		float licht = dot(k, vec3(.3333)) + max(deck, rand * smoothstep(.1, .7, n.z)) * mix(.3, .08, hell); // oben am hellsten, wie im Symbol
		k = mix(k, mix(f * (.16 + 1.75 * licht) + licht * licht * .22, f * (.10 + .98 * licht) + .06, hell), bunt);
		k += vec3(.72, .55, 1.) * bunt * (1. - bunt) * 1.4; // Lichtkante, mit der die Farbe aufsteigt
	}
	float alter = max(zeit - T, 0.) * kuehl;
	float warm = exp(-alter * .42) * anDuese, heiss = exp(-alter * 5.) * anDuese;
	vec3 typ = F * (.30 + .75 * max(n.z, 0.) + .25 * blick) * mix(1., .7, aus) + pow(max(dot(n, normalize(v + vec3(0., 0., 1.))), 0.), 40.) * .22 * aus;
	k = mix(k, typ, warm * .92);
	k += mix(F, vec3(1.), .2) * heiss * mix(.55, .25, hell);
	k += schein * max(dot(n, normalize(l)), 0.) * 10. / (r2 + 14.) * anDuese * punkt * mix(.5, .12, hell);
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
void main() { P = ecke * 2. - 1.; gl_Position = kamera * vec4(glut, 1.); gl_Position.xy += P * vec2(seite, 1.) * .62 * gl_Position.w; }`,C=m+`
in vec2 P; out vec4 o;
void main() {
	float r = length(P), s = (exp(-r * r * 9.) * .11 + exp(-r * r * 60.) * .15 * punkt) * smoothstep(1., .6, r) * anDuese;
	s = max(s * mix(1., .6, hell) + (rausch(3.) - .002) * step(.004, s), 0.);
	o = vec4(schein * s, s * hell);
}`,te=(e,t)=>{let n=new Float32Array(16);for(let r=0;r<4;r++)for(let i=0;i<4;i++)for(let a=0;a<4;a++)n[r*4+i]+=t[r*4+a]*e[a*4+i];return n},w=(e,t=0,n=1)=>(e=Math.min(1,Math.max(0,(e-t)/(n-t))),e*e*e*(e*(6*e-15)+10)),T=(e,t,n)=>e+(t-e)*n,E=[[0,0,6],[18,100,4],[26.5,119.52209984265484,.0024],[39.5,119.5472750679445,.001],[41.5,119.5480750679445,0],[57,165,0],[o,165,0]],D=e=>T(T(1.9,1.4,w(e,23,28)*(1-w(e,39.5,44))),1,w(e,60,64));function O(e){let t=0;for(;t<E.length-2&&e>E[t+1][0];)t++;let[[n,r,i],[a,o,s]]=[E[t],E[t+1]],c=a-n,l=Math.min(1,(e-n)/c),u=1-l;return r*u*u*(1+2*l)+o*l*l*(3-2*l)+c*l*u*(i*u-s*l)}function k(e,t,n){let r=e.createProgram();for(let[i,a]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,n]]){let t=e.createShader(i);e.shaderSource(t,a),e.compileShader(t),e.attachShader(r,t)}if(e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw Error(e.getAttachedShaders(r).map(t=>e.getShaderInfoLog(t)).join()+e.getProgramInfoLog(r));let i=new Map;return{p:r,u:t=>(i.has(t)||i.set(t,e.getUniformLocation(r,t)),i.get(t))}}function ne(e){let t=new Uint16Array(e),n=new Int16Array(e),r=[],i=[],a=0,o=0,s=-1,c=()=>{if(s>=0)for(let e=i[s];e<r.length;e+=6)r[e+2]=s+r[e+2]/o*.9999};for(let e=0;e<t.length;){let[l,u,d]=[t[e]&32767,t[e+1],t[e+2]],f=t[e]>32767;l!==s&&(c(),s=l,o=0,i[l]=r.length),f?r.length-=6:a++;for(let t=0,i=e+3;t<d;t++,i+=2)t&&(o+=Math.hypot(n[i]-n[i-2],n[i+1]-n[i-1])),r.push(n[i]/200,n[i+1]/200,o,a,u&255,(u>>8)/100);e+=3+2*d}return c(),{punkte:new Float32Array(r),anfang:i.map(e=>e/6),schichten:s+1}}function A(e,t){let n=t.flatMap(([t,n])=>Array.from({length:e},(r,i)=>[t,(i+.5)/e*2*Math.PI,n]).flat()),r=[];for(let n=0;n+1<t.length;n++)for(let t=0;t<e;t++){let[i,a]=[n*e+t,n*e+(t+1)%e];r.push(i,i+e,a,a,i+e,a+e)}return{ecken:new Float32Array(n),index:new Uint16Array(r)}}var j=class extends HTMLElement{ende=()=>{};async connectedCallback(){let s=this.querySelector(`canvas`),d=this.querySelector(`button`),m=this.querySelector(`input`),E=this.querySelector(`output`),j=this.querySelector(`p`),M=s.getContext(`webgl2`,{alpha:!1,antialias:!1});if(!M)return;let re=e=>{let t=new Float32Array(e.length+18).fill(-1),n=M.createBuffer();return t.set(e,6),M.bindBuffer(M.ARRAY_BUFFER,n),M.bufferData(M.ARRAY_BUFFER,t,M.STATIC_DRAW),n},ie=await fetch(t).catch(()=>null);if(!ie?.ok)return;let{punkte:N,anfang:P,schichten:ae}=ne(await ie.arrayBuffer()),oe=new Set;for(let e=0;e<N.length;e+=6)if(N[e+4]===u)for(let t of[0,1,2])oe.add(Math.floor(N[e+2])-t);let F=[],se=[];for(let e=0,t=0;e<N.length;e+=6)if(e/6===P[t]&&(se[t++]=F.length/6),l.includes(N[e+4])||oe.has(Math.floor(N[e+2])))for(let t=0;t<6;t++)F.push(N[e+t]);P.push(N.length/6),se.push(F.length/6);let ce=re(N),le=re(F),ue=k(M,h,g),I=k(M,v,y),de=k(M,S,C),fe=k(M,_,ee),pe=k(M,v,b),L=k(M,v,x),me=(e,t,n)=>{let r=M.createVertexArray();return M.bindVertexArray(r),M.bindBuffer(M.ARRAY_BUFFER,M.createBuffer()),M.bufferData(M.ARRAY_BUFFER,e,M.STATIC_DRAW),M.enableVertexAttribArray(0),M.vertexAttribPointer(0,n,M.FLOAT,!1,0,0),M.bindBuffer(M.ELEMENT_ARRAY_BUFFER,M.createBuffer()),M.bufferData(M.ELEMENT_ARRAY_BUFFER,t,M.STATIC_DRAW),{vao:r,n:t.length}},he=(e,t)=>{let n=A(e,t),r=me(n.ecken,n.index,3);for(let e=1;e<7;e++)M.enableVertexAttribArray(e),M.vertexAttribDivisor(e,1);return r},ge=he(8,[[0,0],[1,0]]),_e=he(14,[[0,1],[0,.6],[0,0],[1,0],[1,.6],[1,1]]),ve=(e,t,n,r)=>{if(!(r<=n)){M.bindVertexArray(e.vao),M.bindBuffer(M.ARRAY_BUFFER,t);for(let e=0;e<4;e++)M.vertexAttribPointer(1+e,4,M.FLOAT,!1,24,24*(n+e));for(let e=0;e<2;e++)M.vertexAttribPointer(5+e,2,M.FLOAT,!1,24,24*(n+1+e)+16);M.drawElementsInstanced(M.TRIANGLES,e.n,M.UNSIGNED_SHORT,0,r-n)}},ye=me(new Float32Array([0,0,1,0,0,1,1,1]),new Uint16Array([0,1,2,2,1,3]),2),R=A(64,Array.from({length:7},(e,t)=>[t,0])),be=me(new Float32Array(Array.from({length:R.ecken.length/3},(e,t)=>[R.ecken[t*3+1],R.ecken[t*3]]).flat()),R.index,2);M.useProgram(ue.p),M.uniform3fv(ue.u(`farben`),p.flat()),M.useProgram(L.p),M.uniform1i(L.u(`weichbild`),1),M.blendFunc(M.ONE,M.ONE_MINUS_SRC_ALPHA);let z=!!(M.getExtension(`EXT_color_buffer_float`)??M.getExtension(`EXT_color_buffer_half_float`)),B=e=>{let t=M.createTexture();return M.bindTexture(M.TEXTURE_2D,t),M.texParameteri(M.TEXTURE_2D,M.TEXTURE_MIN_FILTER,e?M.LINEAR_MIPMAP_LINEAR:M.LINEAR),M.texParameteri(M.TEXTURE_2D,M.TEXTURE_WRAP_S,M.CLAMP_TO_EDGE),M.texParameteri(M.TEXTURE_2D,M.TEXTURE_WRAP_T,M.CLAMP_TO_EDGE),{t,f:M.createFramebuffer()}},V=B(!0),xe=B(!0),Se=B(!1),Ce=M.createFramebuffer(),[H,we,Te]=[0,1,2].map(()=>M.createRenderbuffer()),Ee=(e,t)=>{s.width=e,s.height=t;for(let[n,r,i,a]of[[V,e>>1,t>>1,!1],[xe,e,t,!1],[Se,e>>1,t>>1,z]])M.bindTexture(M.TEXTURE_2D,n.t),M.texImage2D(M.TEXTURE_2D,0,a?M.RGBA16F:M.RGBA8,r,i,0,M.RGBA,a?M.HALF_FLOAT:M.UNSIGNED_BYTE,null),n!==Se&&M.generateMipmap(M.TEXTURE_2D),M.bindFramebuffer(M.FRAMEBUFFER,n.f),M.framebufferTexture2D(M.FRAMEBUFFER,M.COLOR_ATTACHMENT0,M.TEXTURE_2D,n.t,0);let n=(e,t,n,r,i)=>{M.bindRenderbuffer(M.RENDERBUFFER,e),M.renderbufferStorageMultisample(M.RENDERBUFFER,i,t,n,r)};n(H,M.DEPTH_COMPONENT24,e>>1,t>>1,0),n(we,M.RGBA8,e,t,4),n(Te,M.DEPTH_COMPONENT24,e,t,4),M.bindFramebuffer(M.FRAMEBUFFER,V.f),M.framebufferRenderbuffer(M.FRAMEBUFFER,M.DEPTH_ATTACHMENT,M.RENDERBUFFER,H),M.bindFramebuffer(M.FRAMEBUFFER,Ce),M.framebufferRenderbuffer(M.FRAMEBUFFER,M.COLOR_ATTACHMENT0,M.RENDERBUFFER,we),M.framebufferRenderbuffer(M.FRAMEBUFFER,M.DEPTH_ATTACHMENT,M.RENDERBUFFER,Te)},De=e=>{let t=Math.floor(e),[n,r]=[P[t],P[t+1]-1];for(;r-n>1;){let t=n+r>>1;N[t*6+2]>e?r=t:n=t}let[i,a]=[N[n*6+2],N[r*6+2]];return[n,r,N[n*6+3]===N[r*6+3]?Math.min(1,Math.max(0,(e-i)/(a-i||1))):0]},U=new Float64Array(N.length/2);for(let e=1;e<N.length/6;e++){let t=e*6,n=N[t+3]===N[t-3]?N[t+2]-N[t-4]:0;for(let r=0;r<3;r++)U[e*3+r]=U[e*3-3+r]+n*p[N[t-2]][r]}let Oe=(e,t)=>{let n=Math.min(e,ae-.001),[[r,i,a],[o,s,c]]=[De(n),De(Math.max(0,n-t))],l=[0,1,2].map(e=>T(U[r*3+e],U[i*3+e],a)-T(U[o*3+e],U[s*3+e],c)),u=Math.min(1/Math.max(...l,1e-9),.58/Math.max(.21*l[0]+.72*l[1]+.07*l[2],1e-9));return l.map(e=>e*u)},ke=Array.from({length:1801},(e,t)=>{let r=O(26.5+t/120),[i,a,o]=De(r);return[T(N[i*6],N[a*6],o),T(N[i*6+1],N[a*6+1],o),(Math.floor(r)+1)*n]}),Ae=(e,t)=>{let n=[0,0,0],r=(e-26.5)*120,i=t*120,a=0;for(let e=Math.ceil(r-i);e<=r+i;e++){let t=Math.cos((e-r)/i*1.5708)**2,o=ke[Math.min(ke.length-1,Math.max(0,e))];for(let e=0;e<3;e++)n[e]+=t*o[e];a+=t}return n.map(e=>e/a)},je={dreh:0,neig:0,zoom:0,schicht:ae},W={...je},Me=(e,t,r)=>{let i=O(e),a=Math.min(i,W.schicht-1e-4),o=Math.min(1,Math.max(0,i-W.schicht)),s=a*n,l=w(e,21,31),u=l*(1-w(e,40,52)),d=155*(1-w(e,55.5,62)),f=n*Math.max(0,c-d),p=(r?172*Math.max(1,1.7/t):235*Math.max(1,.46/t,t/.5))*(r?T(1.08,1,w(e,57,65)):1.25),m=r?17:21,h=p*(m/p)**u,g=[0,0,T(T(16,27.5,w(e,4,20)),r?17.5:11,w(e,56.5,63))],_=(h-m)/(p-m),ee=l>0?Ae(e,1.1).map((e,t)=>T(e,g[t],_)):g,v=Math.min(1,Math.max(0,(e-63.5)/3.5)),y=T(-.5+(e-34)*.06,Math.PI/4,w(e,39.5,61))+.3*Math.sin(2*Math.PI*v)*Math.sin(Math.PI*v)+W.dreh,b=T(.2,.62,l)-.3*w(e,41,50)*(1-w(e,51,62))+W.neig,x=Ae(e,.2),S=w(e,25,27.5)*(1-w(e,41.5,45)),C=w(e,23,28)*(1-w(e,41.5,44));return{zeit:a,weg:h*Math.exp(W.zoom),ort:ee,dreh:y,neig:b,auf:u,duese:x,stuetz:d,sinkt:f,logo:T(-.1,5.6,w(e,59.5,64)),punkt:S,glut:[T(0,x[0],S),T(0,x[1],S),T(s-f,x[2],S)],an:Math.max(w(e,0,1.5)*(1-w(e,56,59)),o),schaerfe:[1.9*u,h],schein:Oe(a,T(3,.01,C)),kuehl:T(1,24,C),fuss:T(160,420,w(e,57,62)),ruhe:w(e,21,26.5)*(1-w(e,45,51))}},Ne=45e5,G=1,K=e=>{let[t,a]=[s.clientWidth,s.clientHeight],o=Math.min(devicePixelRatio,2,Math.sqrt(Ne/(t*a||1))),c=Math.round(t*o),l=Math.round(a*o);if(!c||!l)return;(s.width!==c||s.height!==l)&&Ee(c,l);let u=Math.round(c*G),d=Math.round(l*G),p=t>=800,m=c/l,h=Me(e,m,p),{zeit:g,weg:_,ort:ee}=h,v=g*n,[y,b,x,S]=[Math.cos(h.dreh),Math.sin(h.dreh),Math.cos(h.neig),Math.sin(h.neig)],C=[-b,y,0],E=[-y*S,-b*S,x],D=[y*x,b*x,S],O=ee.map((e,t)=>e+D[t]*_),k=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],ne=new Float32Array([0,1,2].flatMap(e=>[C[e],E[e],D[e],0]).concat(-k(C,O),-k(E,O),-k(D,O),1)),A=Math.min(20,Math.max(.06,_*.12)),[re,ie]=p?[m<1.7?.5:.46,m<1.1?-.3:0]:[0,m>.5?-.42:-.34],N=T(re-(p?.06*w(e,57,65):0),p?.42:0,h.auf),oe=T(ie,p?0:-.25,h.auf),F=1/Math.tan(.21),me=te(new Float32Array([F*l/c,0,0,0,0,F,0,0,-N,-oe,(900+A)/(A-900),-1,0,0,1800*A/(A-900),0]),ne),he=+(document.documentElement.dataset.theme===`light`),R=(e,t=0)=>{M.useProgram(e.p),M.uniformMatrix4fv(e.u(`kamera`),!1,me);for(let[n,r]of Object.entries({hell:he,anDuese:h.an,punkt:h.punkt,hoehe:v,zeit:g,seite:l/c,spiegel:t,fuss:h.fuss,aus:h.auf,kuehl:h.kuehl,stuetz:h.stuetz,sinkt:h.sinkt,logo:h.logo}))M.uniform1f(e.u(n),r);M.uniform3fv(e.u(`glut`),[h.glut[0],h.glut[1],h.glut[2]+T(1.5,.1,h.auf)]),M.uniform3fv(e.u(`schein`),h.schein),M.uniform3f(e.u(`auge`),O[0],O[1],t?-O[2]:O[2]),M.uniform2f(e.u(`anteil`),u/c,d/l),M.uniform2f(e.u(`dreh`),y,b),M.uniform2fv(e.u(`schaerfe`),h.schaerfe)},z=e=>(M.bindVertexArray(ye.vao),M.drawElements(M.TRIANGLES,ye.n,M.UNSIGNED_SHORT,0),e),B=(e,t,n,r)=>{M.bindFramebuffer(M.FRAMEBUFFER,e),M.viewport(0,0,t,n),r&&M.clear(r)},H=Math.min(ae,Math.floor(g)+1),we=w(_/Math.exp(W.zoom),60,130)*(p?1:.7),Te=ee[2]/n,De=8*Math.max(0,Math.floor((H-i)/8));if(M.clearColor(0,0,0,0),M.disable(M.BLEND),M.enable(M.DEPTH_TEST),we>0&&(B(V.f,c>>1,l>>1,M.COLOR_BUFFER_BIT|M.DEPTH_BUFFER_BIT),R(ue,1),ve(ge,le,0,se[Math.min(H,r/n)]),M.bindTexture(M.TEXTURE_2D,V.t),M.generateMipmap(M.TEXTURE_2D)),B(Ce,u,d,M.COLOR_BUFFER_BIT|M.DEPTH_BUFFER_BIT),M.disable(M.DEPTH_TEST),R(I),M.bindTexture(M.TEXTURE_2D,V.t),M.uniform3fv(I.u(`rechts`),C),M.uniform3fv(I.u(`hoch`),E),M.uniform3f(I.u(`vor`),-D[0],-D[1],-D[2]),M.uniform2f(I.u(`versatz`),N,oe),M.uniform2f(I.u(`spiegelung`),l/2,we),M.uniform1f(I.u(`linse`),F),z(I),M.enable(M.DEPTH_TEST),R(ue),(()=>{for(let e=8*Math.ceil(H/8);e>0;e-=8){let[t,n]=e>De?[ce,P]:[le,se];ve(_<45&&Math.abs(e-4-Te)<15?_e:ge,t,n[e-8],n[Math.min(H,e)])}})(),h.auf>.1){let t=h.duese;R(fe),M.uniform3f(fe.u(`ort`),t[0],t[1],t[2]+.03+26*(1-w(e,23,27.3))+40*w(e,41.5,46.5)),M.bindVertexArray(be.vao),M.drawElements(M.TRIANGLES,be.n,M.UNSIGNED_SHORT,0)}M.bindFramebuffer(M.READ_FRAMEBUFFER,Ce),M.bindFramebuffer(M.DRAW_FRAMEBUFFER,xe.f),M.blitFramebuffer(0,0,u,d,0,0,u,d,M.COLOR_BUFFER_BIT,M.NEAREST),M.invalidateFramebuffer(M.READ_FRAMEBUFFER,[M.COLOR_ATTACHMENT0,M.DEPTH_ATTACHMENT]),M.disable(M.DEPTH_TEST),M.bindTexture(M.TEXTURE_2D,xe.t),h.schaerfe[0]>0&&(M.generateMipmap(M.TEXTURE_2D),B(Se.f,u>>1,d>>1,M.COLOR_BUFFER_BIT),R(pe),z(pe)),B(null,c,l,M.COLOR_BUFFER_BIT),M.activeTexture(M.TEXTURE1),M.bindTexture(M.TEXTURE_2D,Se.t),M.activeTexture(M.TEXTURE0),R(L),M.uniform3f(L.u(`schleier`),h.ruhe*.94,p?-1:0,+!p),M.uniform1f(L.u(`unten`),.8*Math.max(...f.map(([t,n])=>w(e,t-1,t+1)*(1-w(e,n,n+1.5))))),z(L),M.enable(M.BLEND),R(de),z(de);let U=f.find(([t,n])=>e>t&&e<n);j.classList.toggle(`da`,!!U),U&&j.dataset.t!==U[2]&&(j.dataset.t=U[2],j.replaceChildren(Object.assign(document.createElement(`b`),{textContent:U[2]}),` ${U[3]}`))},q={...je},J={dreh:20,neig:20,zoom:14,schicht:9},Pe={dreh:0,neig:0,zoom:0,schicht:0},Fe={neig:[-.56,.8],zoom:[Math.log(.35),Math.log(1.5)]},Y=new Map,X=()=>$>=o&&Q,Ie=matchMedia(`(prefers-reduced-motion: reduce)`),Le=(e,[t,n])=>Math.min(n,Math.max(t,e)),Re=(e,t)=>{let n=e-Le(e,t);return e-n+Math.sign(n)*.1*(1-Math.exp(-Math.abs(n)/.1))},ze=0,Be=0,Ve=0,He=e=>{if(ze=0,!X())return;let t=Be?Math.min(.05,Math.max(.001,(e-Be)/1e3)):1/60,n=!1;for(let e of[`dreh`,`neig`,`zoom`,`schicht`]){let r=(e===`neig`||e===`zoom`?Re(q[e],Fe[e]):q[e])-W[e],i=Ie.matches||Math.abs(r)<(e===`schicht`?.01:2e-4),a=i?r:r*(1-Math.exp(-t*J[e]));W[e]+=a,Pe[e]=i?0:a/t,n||=!i}this.classList.toggle(`nah`,W.zoom<-.16),Be=n?e:0,n&&Z(),K($)},Z=()=>{ze||=requestAnimationFrame(He)},Ue=()=>{for(let e of[`neig`,`zoom`])q[e]=Le(q[e],Fe[e]);Z()},We=e=>{q.zoom+=Math.log(e),Z(),clearTimeout(Ve),Y.size||(Ve=window.setTimeout(Ue,150))},Ge=()=>{let e=+m.value,t=(e-+m.min)/(+m.max-m.min),r=`${((e-c)*n).toLocaleString(`de`,{minimumFractionDigits:1,maximumFractionDigits:1})} mm`;q.schicht=e,m.parentElement.style.setProperty(`--f`,`${t}`),m.setAttribute(`aria-valuetext`,`Schicht ${e-c}, ${r}`),E.replaceChildren(Object.assign(document.createElement(`b`),{textContent:`${e-c}`}),r),Z()},Ke=()=>{Object.assign(W,je),Object.assign(q,je),this.classList.remove(`nah`),m.value=m.max,Ge()};m.min=`51`,m.max=`${ae}`,m.oninput=Ge,s.onpointerdown=e=>{if(X()&&e.button===0){Y.set(e.pointerId,e),s.setPointerCapture(e.pointerId);for(let e of[`dreh`,`neig`])q[e]=W[e],Pe[e]=0,J[e]=20}},s.onpointermove=e=>{let t=Y.get(e.pointerId);if(!t)return;let n=[...Y.values()].find(e=>e!==t),r=e=>Math.hypot(e.clientX-n.clientX,e.clientY-n.clientY);if(Y.set(e.pointerId,e),n)return We(r(t)/Math.max(1,r(e)));q.dreh-=(e.clientX-t.clientX)*.008,q.neig+=(e.clientY-t.clientY)*.006,Z()},s.onpointerup=s.onpointercancel=e=>{if(Y.delete(e.pointerId)&&!Y.size){for(let e of[`dreh`,`neig`])Pe[e]&&(J[e]=3.5,q[e]=W[e]+Pe[e]/J[e]);Ue()}},s.ondblclick=()=>{W.dreh-=2*Math.PI*Math.round(W.dreh/(2*Math.PI)),q.dreh=q.neig=q.zoom=0,J.dreh=J.neig=7,Z()},s.addEventListener(`wheel`,e=>{!X()||!e.ctrlKey&&document.documentElement.scrollHeight>innerHeight+1||(e.preventDefault(),We(Math.exp(Math.max(-60,Math.min(60,e.deltaMode?e.deltaY*16:e.deltaY))*(e.ctrlKey?.01:.003))))},{passive:!1});let qe=1;s.addEventListener(`gesturestart`,e=>{X()&&(e.preventDefault(),qe=1)}),s.addEventListener(`gesturechange`,e=>{if(!X())return;e.preventDefault();let t=e.scale;Y.size||We(qe/t),qe=t});let Je=0,Ye=1/60,Xe=0,Ze=0,Qe=!0,Q=matchMedia(`(prefers-reduced-motion: reduce)`).matches,$=Q?o:a,$e=e=>{let t=(e-Ze)/1e3,n=Math.max(1,Math.round(t/Ye));Ze=e,$+=Math.min(n*Ye,.1)*D($),Xe=Math.max(0,Xe+(n>1?1:-.02)),Xe>3&&(G=Math.max(.6,G*.9),Xe=0),$>=o?($=o,Q=!0,G=1,et()):(K($),Je=requestAnimationFrame($e))},et=()=>{cancelAnimationFrame(Je),Qe&&!Q?(Ze=performance.now(),Je=requestAnimationFrame($e)):K($);let t=Q?$<o?`play`:`neu`:`pause`,n=d.querySelector(`path`);d.setAttribute(`aria-label`,{pause:`Animation anhalten`,play:`Animation abspielen`,neu:`Animation wiederholen`}[t]),this.classList.toggle(`frei`,t===`neu`),n.setAttribute(`d`,e[t]),n.setAttribute(`class`,t===`neu`?`strich`:``)};d.onclick=()=>{$>=o&&(Ke(),$=a,s.animate({opacity:[0,1]},{duration:1600,easing:`ease-out`})),Q=!Q,et()};let tt=new IntersectionObserver(e=>{Qe=e[e.length-1].isIntersecting,et()}),nt=new ResizeObserver(()=>K($)),rt=new MutationObserver(()=>K($));s.addEventListener(`webglcontextlost`,()=>{this.ende(),this.classList.remove(`da`),d.hidden=!0});let it=()=>{let e=performance.now();return K(45),M.readPixels(0,0,1,1,M.RGBA,M.UNSIGNED_BYTE,new Uint8Array(4)),performance.now()-e};Ke(),K(o),it();let at=[];for(let e=0,t=await new Promise(requestAnimationFrame);e<9;e++){let e=await new Promise(requestAnimationFrame);at.push(e-t),t=e}Ye=Math.min(.02,Math.max(.008,at.sort((e,t)=>e-t)[4]/1e3)),Ne=Math.min(Ne,Math.max(12e5,s.width*s.height*Ye*560/Math.min(it(),it(),it()))),K($),tt.observe(s),nt.observe(s),rt.observe(document.documentElement,{attributeFilter:[`data-theme`]}),this.ende=()=>{cancelAnimationFrame(Je),cancelAnimationFrame(ze),clearTimeout(Ve),tt.disconnect(),nt.disconnect(),rt.disconnect()},d.hidden=!1,this.classList.add(`da`)}disconnectedCallback(){this.ende()}};customElements.get(`sw-druck`)||customElements.define(`sw-druck`,j);