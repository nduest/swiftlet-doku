var e=.3,t=24,n=85,r=52,i=[2,4,6,8,13],a=[-2.38,0],o=.628,s=14,c=.03,l=[[29.5,39.5,`Arachne`,`Linien, so breit wie nötig.`],[43.5,50.5,`Gyroid`,`Innen leicht. Außen stark.`],[57.5,73.5,`Organische Stützen`,`Halt, nur wo er fehlt.`]],u=[`8e8e93`,`66d4cf`,`ff9f0a`,`ffd60a`,`0a84ff`,`ffffff`,`64d2ff`,`40c8e0`,`7d7aff`,`ff453a`,`bf5af2`,`d0703a`,`ff375f`,`30d158`,`ac8e68`,`8c99b3`].map(e=>[0,2,4].map(t=>parseInt(e.slice(t,t+2),16)/255)),d=`#version 300 es
precision highp float;
uniform mat4 kamera;
uniform float hell, zeit, spiegel, anDuese, hoehe, seite, tief, sicht, dunst, reich, fuss, aus, kuehl; // tief: im Schacht, sicht und dunst: wie weit man dort sieht und wie hell es dahinter ist, reich: Reichweite des Lichts an der Kamera, fuss: Größe des Schattens am Boden, aus: Nahaufnahme, kuehl: so schnell kühlt Material ab
uniform vec3 auge;
uniform vec3 glut;      // Ort der Düse, geglättet
uniform vec2 dreh;      // Cosinus und Sinus des Studios: das Licht steht fest zur Kamera, das Objekt dreht sich
uniform vec2 schaerfe;  // Blende, Abstand der schärfsten Ebene
float kreis(float d) { return clamp(schaerfe.x * (1. - schaerfe.y / d), -1., 1.) * .5 + .5; } // Unschärfe im Alphakanal, .5 = scharf
vec3 raum(vec3 a) { return vec3(a.y * dreh.x - a.x * dreh.y, -a.x * dreh.x - a.y * dreh.y, a.z); } // rechts, nach hinten, oben
float rausch(float k) { return fract(sin(dot(gl_FragCoord.xy + k, vec2(12.9898, 78.233))) * 43758.5453) / 255.; } // gegen Streifen im Verlauf
uniform vec2 mitte; uniform vec2 flaeche; // gezeichnete Bildpunkte
vec3 nebel() { // Dunst im Gegenlicht: hell hinter dem Motiv, zum Rand hin dunkel
	vec2 d = (gl_FragCoord.xy / flaeche - mitte) * vec2(min(flaeche.x / flaeche.y, 1.6), 1.25);
	return mix(vec3(.042, .053, .076) * mix(1., dunst * (.10 + 1.5 * exp(-dot(d, d) * 3.4)), min(dunst - 1., 1.)), vec3(.97), hell);
}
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
`,f=d.replace(`precision highp float;`,``).replace(/float rausch.*\n/,``).replace(/vec3 nebel[^]*?\n}\n/,``)+`
layout(location=0) in vec3 ecke; // Ende (0 oder 1), Winkel im Querschnitt, Kappe (0 = Rand, 1 = Spitze)
layout(location=1) in vec4 a; layout(location=2) in vec4 b; layout(location=3) in vec4 c; layout(location=4) in vec4 d; // x, y, Zeit, Linie
layout(location=5) in vec2 art; layout(location=6) in vec2 art1; // Linientyp, Breite; am Ende des Stücks
uniform vec3 farben[16]; uniform float stuetz; // Stützen stehen nur bis zu dieser Schicht
out vec3 N, P, F; out float T, V, S;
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
	P = vec3((hinten ? mix(b.xy, c.xy, f) : b.xy) + quer * q.x * breite * .5 * lang + t * vor * breite * .5, (floor(b.z) + .5 + .5 * q.y) * ${e});
	n = normalize(n) * cos(kappe);
	N = vec3(quer * n.x + t * vor, n.y); V = q.y * .5 + .5; S = art.x == 13. ? 1. : 0.; F = farben[int(art.x)];
	T = mix(b.z, c.z, ecke.x);
	gl_Position = kamera * vec4(P.xy, spiegel > .5 ? -P.z : P.z, 1.);
}`,p=d+`
in vec3 N, P, F; in float T, V, S; out vec4 o;
void main() {
	vec3 n = normalize(N), v = auge - P; float fern = length(v); v /= fern;
	if (dot(n, v) < 0.) n = -n; // an Kappen und engen Gehrungen kippt die Normale weg, sonst glänzte dort Kantenlicht
	vec3 k = studio(n, v, smoothstep(0., .55, V));
	vec3 l = glut - P; float r2 = dot(l, l);
	// Im Schacht reicht das Studiolicht nicht hin: ein Licht an der Kamera, kühler Dunst in der Tiefe.
	float blick = max(dot(n, v), 0.);
	vec3 drin = (vec3(.60, .63, .70) * (.10 + .90 * blick * blick) + vec3(.62, .74, 1.) * pow(1. - blick, 3.) * (.1 + .4 * dunst)) * mix(.45, 1., V) * 1.8 / (1. + fern * fern / reich);
	drin = mix(mix(nebel(), drin, exp(-fern / sicht)), mix(vec3(.97), vec3(.90, .905, .92) * (.45 + .55 * blick), exp(-fern / sicht)), hell);
	k = mix(k, drin, tief);

	k *= mix(1., mix(.68, .8, hell), S); // Stützen in Graphit, das Teil in Titan
	float alter = max(zeit - T, 0.) * kuehl;
	float warm = exp(-alter * .42) * anDuese, heiss = exp(-alter * 5.) * anDuese;
	vec3 typ = F * (.30 + .75 * max(n.z, 0.) + .25 * blick) * mix(1., .7, aus) + pow(max(dot(n, normalize(v + vec3(0., 0., 1.))), 0.), 40.) * .22 * aus;
	k = mix(k, typ, warm * .92 * (1. - tief));
	k += vec3(1., .62, .28) * heiss * mix(.55, .25, hell) * (1. - tief);
	k += vec3(1., .55, .2) * max(dot(n, normalize(l)), 0.) * 10. / (r2 + 14.) * anDuese * mix(.5, .12, hell);
	k += vec3(1., .46, .16) * (dot(n, normalize(l)) * .5 + .5) * 90. / (r2 + 260.) * anDuese * mix(.34, .08, hell) * (1. - .72 * aus); // Schein auf den Schichten darunter
	float rest = spiegel > .5 ? pow(max(1. - P.z / ${t}., 0.), 1.6) : 1.;
	o = spiegel > .5 ? vec4(k, 1.) * rest : vec4(k + rausch(0.) - rausch(7.), kreis(fern));
}`,m=d.replace(`precision highp float;`,``).replace(/float rausch.*\n/,``).replace(/vec3 nebel[^]*?\n}\n/,``)+`
layout(location=0) in vec2 ecke; uniform vec3 ort; out vec3 N, P; out float H;
const vec2 form[7] = vec2[](vec2(0.,0.), vec2(.36,0.), vec2(.44,.05), vec2(.50,.16), vec2(1.55,2.9), vec2(1.62,3.1), vec2(1.62,16.));
void main() {
	int i = int(ecke.y); vec2 q = form[i], g = i < 1 ? vec2(0., -1.) : i < 6 ? form[i + 1] - form[i - 1] : vec2(0., 1.);
	vec2 r = vec2(cos(ecke.x), sin(ecke.x)), s = normalize(vec2(g.y, -g.x));
	N = i < 1 ? vec3(0., 0., -1.) : vec3(r * s.x, s.y); P = ort + vec3(r * q.x, q.y); H = q.y;
	gl_Position = kamera * vec4(P, 1.);
}`,h=d+`
in vec3 N, P; in float H; out vec4 o;
void main() {
	vec3 n = normalize(N), v = auge - P; float fern = length(v);
	vec3 k = studio(n, v / fern, 1.); float glanz = pow(max(dot(normalize(raum(n).xy), normalize(vec2(-.62, -.78))), 0.), 60.) + .6 * pow(max(dot(normalize(raum(n).xy), normalize(vec2(.93, -.36))), 0.), 90.);
	k = mix(k * k * .9 + k * .08 + vec3(.80, .86, 1.) * glanz * .5, k * .8 + glanz * .2, hell);
	k += vec3(1., .50, .18) * exp(-H * 2.6) * mix(.85, .5, hell) * anDuese;
	o = vec4(k, kreis(fern));
}`,g=`#version 300 es
layout(location=0) in vec2 ecke; out vec2 P;
void main() { P = ecke * 2. - 1.; gl_Position = vec4(P, 0., 1.); }`,_=d+`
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
	o = vec4(mix(mix(dunkel, weiss, hell), nebel(), tief) + rausch(0.) - rausch(7.), kreis(length(Q - A)));
}`,v=d+`
in vec2 P; out vec4 o; uniform sampler2D bild; uniform vec2 anteil; // so viel der Textur ist gezeichnet
vec4 hole(vec2 uv, float stufe) { return textureLod(bild, clamp(uv, .003, .997) * anteil, stufe); }
void main() {
	vec2 uv = P * .5 + .5; vec4 m = hole(uv, 1.);
	float cm = m.a * 2. - 1., start = rausch(5.) * 1600., n = 1., rand = abs(cm) * 2.; vec3 s = m.rgb;
	for (int i = 0; i < 44; i++) { // innen dichter, sonst rauscht geringe Unschärfe
		float e = pow((float(i) + .5) / 44., .85), t = float(i) * 2.39996 + start;
		vec4 p = hole(uv + vec2(cos(t) * seite, sin(t)) * e * ${c}, 2.);
		float c = p.a * 2. - 1., r = c > cm ? min(abs(c), abs(cm) * 1.6) : abs(c), z = smoothstep(e - .06, e + .06, r);
		s += mix(s / n, p.rgb, z); n += 1.; if (c < 0.) rand += z * abs(c) * .12;
	}
	o = vec4(s / n, smoothstep(.03, .22, rand));
}`,y=d+`
in vec2 P; out vec4 o; uniform sampler2D bild, weichbild; uniform vec2 anteil; uniform vec3 schleier; uniform float unten; // Stärke, Richtung zum Text; Stärke hinter der Bildunterschrift
void main() {
	vec2 uv = P * .5 + .5; vec3 k = textureLod(bild, min(uv, .9995) * anteil, 0.).rgb;
	if (schaerfe.x > 0.) { vec2 e = .8 / vec2(textureSize(weichbild, 0)); uv = min(uv, .998) * anteil; vec4 w = (texture(weichbild, uv + e) + texture(weichbild, uv - e) + texture(weichbild, uv + e * vec2(1., -1.)) + texture(weichbild, uv - e * vec2(1., -1.))) * .25; k = mix(k, w.rgb, w.a); }
	k = mix(k, vec3(mix(.008, .97, hell)), schleier.x * smoothstep(-.3, .75, dot(P, schleier.yz))); // hinter dem Text bleibt es ruhig
	k = mix(k, vec3(mix(.008, .97, hell)), unten * smoothstep(-.45, -1., P.y) * mix(1., smoothstep(.3, -.5, P.x), -schleier.y));
	o = vec4(k + rausch(0.) - rausch(7.), 1.);
}`,ee=d.replace(`precision highp float;`,``).replace(/float rausch.*\n/,``).replace(/vec3 nebel[^]*?\n}\n/,``)+`
layout(location=0) in vec2 ecke; out vec2 P;
void main() { P = ecke * 2. - 1.; gl_Position = kamera * vec4(glut, 1.); gl_Position.xy += P * vec2(seite, 1.) * .62 * gl_Position.w; }`,b=d+`
in vec2 P; out vec4 o;
void main() {
	float r = length(P), s = (exp(-r * r * 9.) * .11 + exp(-r * r * 60.) * .15) * smoothstep(1., .6, r) * anDuese * (1. - tief);
	s = max(s * mix(1., .6, hell) + (rausch(3.) - .002) * step(.004, s), 0.);
	o = vec4(vec3(1., .56, .2) * s, s * hell);
}`,x=(e,t)=>{let n=new Float32Array(16);for(let r=0;r<4;r++)for(let i=0;i<4;i++)for(let a=0;a<4;a++)n[r*4+i]+=t[r*4+a]*e[a*4+i];return n},S=(e,t=0,n=1)=>(e=Math.min(1,Math.max(0,(e-t)/(n-t))),e*e*e*(e*(6*e-15)+10)),C=(e,t,n)=>e+(t-e)*n,w=[[0,0,2.9],[20,53,2.1],[28,64.4885496183206,.009],[39.5,64.5973282442748,.008],[41.5,64.6053282442748,0],[r,64.6053282442748,0],[r,124,1.2],[69,150,0],[80,150,0],[n,0,0]];function T(e){let t=0;for(;t<w.length-2&&e>w[t+1][0];)t++;let[[n,r,i],[a,o,s]]=[w[t],w[t+1]],c=a-n,l=Math.min(1,(e-n)/c),u=1-l;return r*u*u*(1+2*l)+o*l*l*(3-2*l)+c*l*u*(i*u-s*l)}function E(e,t,n){let r=e.createProgram();for(let[i,a]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,n]]){let t=e.createShader(i);e.shaderSource(t,a),e.compileShader(t),e.attachShader(r,t)}if(e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw Error(e.getAttachedShaders(r).map(t=>e.getShaderInfoLog(t)).join()+e.getProgramInfoLog(r));let i=new Map;return{p:r,u:t=>(i.has(t)||i.set(t,e.getUniformLocation(r,t)),i.get(t))}}function D(e){let t=new Uint16Array(e),n=new Int16Array(e),r=[],i=[],a=0,o=0,s=-1,c=()=>{if(s>=0)for(let e=i[s];e<r.length;e+=6)r[e+2]=s+r[e+2]/o*.9999};for(let e=0;e<t.length;){let[l,u,d]=[t[e]&32767,t[e+1],t[e+2]],f=t[e]>32767;l!==s&&(c(),s=l,o=0,i[l]=r.length),f?r.length-=6:a++;for(let t=0,i=e+3;t<d;t++,i+=2)t&&(o+=Math.hypot(n[i]-n[i-2],n[i+1]-n[i-1])),r.push(n[i]/200,n[i+1]/200,o,a,u&255,(u>>8)/100);e+=3+2*d}return c(),{punkte:new Float32Array(r),anfang:i.map(e=>e/6),schichten:s+1}}function O(e,t){let n=t.flatMap(([t,n])=>Array.from({length:e},(r,i)=>[t,(i+.5)/e*2*Math.PI,n]).flat()),r=[];for(let n=0;n+1<t.length;n++)for(let t=0;t<e;t++){let[i,a]=[n*e+t,n*e+(t+1)%e];r.push(i,i+e,a,a,i+e,a+e)}return{ecken:new Float32Array(n),index:new Uint16Array(r)}}var k=class extends HTMLElement{ende=()=>{};async connectedCallback(){let c=this.querySelector(`canvas`),d=this.querySelector(`button`),w=this.querySelector(`p`),k=c.getContext(`webgl2`,{alpha:!1,antialias:!1});if(!k)return;let A=e=>{let t=new Float32Array(e.length+18).fill(-1),n=k.createBuffer();return t.set(e,6),k.bindBuffer(k.ARRAY_BUFFER,n),k.bufferData(k.ARRAY_BUFFER,t,k.STATIC_DRAW),n},j=async e=>{let t=await fetch(e).catch(()=>null);if(!t?.ok)return null;let{punkte:n,anfang:r,schichten:a}=D(await t.arrayBuffer()),o=[],s=[];for(let e=0,t=0;e<n.length;e+=6)if(e/6===r[t]&&(s[t++]=o.length/6),i.includes(n[e+4]))for(let t=0;t<6;t++)o.push(n[e+t]);return r.push(n.length/6),s.push(o.length/6),{punkte:n,anfang:r,schichten:a,wandAnfang:s,alles:A(n),wand:A(o)}},te=await j(`/swiftlet-doku/_astro/druck.DIWn4i0l.bin`);if(!te)return;let{punkte:M,anfang:N,schichten:ne}=te,P,F=E(k,f,p),I=E(k,g,_),re=E(k,ee,b),ie=E(k,m,h),ae=E(k,g,v),L=E(k,g,y),R=(e,t,n)=>{let r=k.createVertexArray();return k.bindVertexArray(r),k.bindBuffer(k.ARRAY_BUFFER,k.createBuffer()),k.bufferData(k.ARRAY_BUFFER,e,k.STATIC_DRAW),k.enableVertexAttribArray(0),k.vertexAttribPointer(0,n,k.FLOAT,!1,0,0),k.bindBuffer(k.ELEMENT_ARRAY_BUFFER,k.createBuffer()),k.bufferData(k.ELEMENT_ARRAY_BUFFER,t,k.STATIC_DRAW),{vao:r,n:t.length}},oe=(e,t)=>{let n=O(e,t),r=R(n.ecken,n.index,3);for(let e=1;e<7;e++)k.enableVertexAttribArray(e),k.vertexAttribDivisor(e,1);return r},se=oe(8,[[0,0],[1,0]]),ce=oe(14,[[0,1],[0,.6],[0,0],[1,0],[1,.6],[1,1]]),le=(e,t,n,r)=>{if(!(r<=n)){k.bindVertexArray(e.vao),k.bindBuffer(k.ARRAY_BUFFER,t);for(let e=0;e<4;e++)k.vertexAttribPointer(1+e,4,k.FLOAT,!1,24,24*(n+e));for(let e=0;e<2;e++)k.vertexAttribPointer(5+e,2,k.FLOAT,!1,24,24*(n+1+e)+16);k.drawElementsInstanced(k.TRIANGLES,e.n,k.UNSIGNED_SHORT,0,r-n)}},ue=R(new Float32Array([0,0,1,0,0,1,1,1]),new Uint16Array([0,1,2,2,1,3]),2),z=O(64,Array.from({length:7},(e,t)=>[t,0])),de=R(new Float32Array(Array.from({length:z.ecken.length/3},(e,t)=>[z.ecken[t*3+1],z.ecken[t*3]]).flat()),z.index,2);k.useProgram(F.p),k.uniform3fv(F.u(`farben`),u.flat()),k.useProgram(L.p),k.uniform1i(L.u(`weichbild`),1),k.blendFunc(k.ONE,k.ONE_MINUS_SRC_ALPHA);let fe=!!(k.getExtension(`EXT_color_buffer_float`)??k.getExtension(`EXT_color_buffer_half_float`)),B=e=>{let t=k.createTexture();return k.bindTexture(k.TEXTURE_2D,t),k.texParameteri(k.TEXTURE_2D,k.TEXTURE_MIN_FILTER,e?k.LINEAR_MIPMAP_LINEAR:k.LINEAR),k.texParameteri(k.TEXTURE_2D,k.TEXTURE_WRAP_S,k.CLAMP_TO_EDGE),k.texParameteri(k.TEXTURE_2D,k.TEXTURE_WRAP_T,k.CLAMP_TO_EDGE),{t,f:k.createFramebuffer()}},V=B(!0),pe=B(!0),H=B(!1),me=k.createFramebuffer(),[U,he,ge]=[0,1,2].map(()=>k.createRenderbuffer()),_e=(e,t)=>{c.width=e,c.height=t;for(let[n,r,i,a]of[[V,e>>1,t>>1,!1],[pe,e,t,!1],[H,e>>1,t>>1,fe]])k.bindTexture(k.TEXTURE_2D,n.t),k.texImage2D(k.TEXTURE_2D,0,a?k.RGBA16F:k.RGBA8,r,i,0,k.RGBA,a?k.HALF_FLOAT:k.UNSIGNED_BYTE,null),n!==H&&k.generateMipmap(k.TEXTURE_2D),k.bindFramebuffer(k.FRAMEBUFFER,n.f),k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,n.t,0);let n=(e,t,n,r,i)=>{k.bindRenderbuffer(k.RENDERBUFFER,e),k.renderbufferStorageMultisample(k.RENDERBUFFER,i,t,n,r)};n(U,k.DEPTH_COMPONENT24,e>>1,t>>1,0),n(he,k.RGBA8,e,t,4),n(ge,k.DEPTH_COMPONENT24,e,t,4),k.bindFramebuffer(k.FRAMEBUFFER,V.f),k.framebufferRenderbuffer(k.FRAMEBUFFER,k.DEPTH_ATTACHMENT,k.RENDERBUFFER,U),k.bindFramebuffer(k.FRAMEBUFFER,me),k.framebufferRenderbuffer(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.RENDERBUFFER,he),k.framebufferRenderbuffer(k.FRAMEBUFFER,k.DEPTH_ATTACHMENT,k.RENDERBUFFER,ge)},W=Array.from({length:1441},(t,n)=>{let r=T(28+n/120),i=Math.floor(r),[a,o]=[N[i],N[i+1]-1];for(;o-a>1;){let e=a+o>>1;M[e*6+2]>r?o=e:a=e}let[s,c]=[M[a*6+2],M[o*6+2]],l=M[a*6+3]===M[o*6+3]?Math.min(1,Math.max(0,(r-s)/(c-s||1))):0;return[C(M[a*6],M[o*6],l),C(M[a*6+1],M[o*6+1],l),(i+1)*e]}),G=(e,t)=>{let n=[0,0,0],r=(e-28)*120,i=t*120,a=0;for(let e=Math.ceil(r-i);e<=r+i;e++){let t=Math.cos((e-r)/i*1.5708)**2,o=W[Math.min(W.length-1,Math.max(0,e))];for(let e=0;e<3;e++)n[e]+=t*o[e];a+=t}return n.map(e=>e/a)},ve=(t,n,i)=>{let c=t>r,l=T(t),u=l*e,d=c?1:S(t,22,31),f=c?1:S(t,39.5,45),p=S(t,58.5,71.5),m=(i?172*Math.max(1,1.7/n):235*Math.max(1,.46/n,n/.5))*(c?i?1.12:1.42:1),h=i?17:21,g=[0,0,21],_=(e,t,n)=>e*(t/e)**n,v=_(m,h,d),y=g,ee=-.9+t*.1,b=C(.36,.62,d);if(c){let e=Math.max(0,1-(t-r)/8)**2;v=_(.6,m,p),ee=-.872+1.5*S(t,55,66)+(t-66)*.06*S(t,62,70),b=C(C(1.4,-.3,S(t,51,57.5)),.34,S(t,59,71)),y=[s*Math.cos(o),s*Math.sin(o),20+13*e].map((e,t)=>C(e,g[t],(v-.6)/(m-.6)))}else{if(d>0){let e=G(t,1.1),n=(v-h)/(m-h);y=e.map((e,t)=>C(e,g[t],n))}let e=Math.max(0,t-40),n=e<2?e*e/4:e-1;v=_(v,.6,f),y=[...a,21-1.18*n].map((e,t)=>C(y[t],e,f)),b=C(b,1.5,f)}let x=f*(1-p),w=c?[0,0,u]:G(t,.2),E=c?0:S(t,26.5,28.5);return{zwei:c,zeit:l,weg:v,ort:y,dreh:ee,neig:b,im:x,nah:d,duese:w,linse:1/Math.tan(C(.21,.62,x)),glut:[C(0,w[0],E),C(0,w[1],E),C(u,w[2],E)],an:S(t,0,1.5)*(1-S(t,68,71.5))*(c?S(t,55,60):1),schaerfe:[C(0,1.9,d)*(1-f)+.5*x,c?v+13*(1-p):C(v,4,x)],tief:c?1-S(t,59,67):f,sicht:c?_(.7,38,S(t,51,55)):_(14,.7,S(t,47.5,52.5)),dunst:c?C(1,3.4,S(t,52,56)):1,kuehl:c?1:C(1,24,S(t,24,29)),stuetz:152*(1-S(t,72.5,78)),aus:d*(1-p),ruhe:d*(1-S(t,i?64:67,i?70:73))}},ye=45e5,be=1,K=r=>{let[i,a]=[c.clientWidth,c.clientHeight],o=Math.min(devicePixelRatio,2,Math.sqrt(ye/(i*a||1))),s=Math.round(i*o),u=Math.round(a*o);if(!s||!u)return;(c.width!==s||c.height!==u)&&_e(s,u);let d=Math.round(s*be),f=Math.round(u*be),p=r%n,m=i>=800,h=s/u,g=ve(p,h,m),{zeit:_,weg:v,ort:y}=g,ee=_*e,[b,T,E,D]=[Math.cos(g.dreh),Math.sin(g.dreh),Math.cos(g.neig),Math.sin(g.neig)],O=[-T,b,0],A=[-b*D,-T*D,E],j=[b*E,T*E,D],M=y.map((e,t)=>e+j[t]*v),N=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],ne=new Float32Array([0,1,2].flatMap(e=>[O[e],A[e],j[e],0]).concat(-N(O,M),-N(A,M),-N(j,M),1)),R=Math.min(20,Math.max(.06,v*.12)),[oe,z]=m?[h<1.7?.5:.46,h<1.1?-.3:0]:[0,h>.5?-.42:-.34],fe=C(oe,m?.42:0,g.aus)*(1-.6*g.im),B=C(z,m?0:-.25,g.aus)*(1-.6*g.im),U=g.linse,he=x(new Float32Array([U*u/s,0,0,0,0,U,0,0,-fe,-B,(900+R)/(R-900),-1,0,0,1800*R/(R-900),0]),ne),ge=+(document.documentElement.dataset.theme===`light`),W=(e,t=0)=>{k.useProgram(e.p),k.uniformMatrix4fv(e.u(`kamera`),!1,he);for(let[n,r]of Object.entries({hell:ge,anDuese:g.an,hoehe:ee,zeit:_,seite:u/s,spiegel:t,tief:g.tief,sicht:g.sicht,dunst:g.dunst,reich:g.zwei?900:55,fuss:g.zwei?110:420,aus:g.aus,kuehl:g.kuehl,stuetz:g.stuetz}))k.uniform1f(e.u(n),r);k.uniform3fv(e.u(`glut`),[g.glut[0],g.glut[1],g.glut[2]+C(1.5,.1,g.aus)]),k.uniform3f(e.u(`auge`),M[0],M[1],t?-M[2]:M[2]),k.uniform2f(e.u(`anteil`),d/s,f/u),k.uniform2f(e.u(`flaeche`),d,f),k.uniform2f(e.u(`mitte`),m?.7:.5,.5),k.uniform2f(e.u(`dreh`),b,T),k.uniform2fv(e.u(`schaerfe`),g.schaerfe)},G=e=>(k.bindVertexArray(ue.vao),k.drawElements(k.TRIANGLES,ue.n,k.UNSIGNED_SHORT,0),e),K=(e,t,n,r)=>{k.bindFramebuffer(k.FRAMEBUFFER,e),k.viewport(0,0,t,n),r&&k.clear(r)},q=g.zwei&&P||te,J=Math.min(q.schichten,Math.floor(_)+1),Y=S(v,60,130)*(m?1:.7),X=y[2]/e,Z=!g.zwei&&g.im>0,xe=Z?8*Math.max(0,Math.floor((M[2]/e-60)/8)):0,Q=Z?xe:8*Math.max(0,Math.floor((J-16)/8));if(k.clearColor(0,0,0,0),k.disable(k.BLEND),k.enable(k.DEPTH_TEST),Y>0&&(K(V.f,s>>1,u>>1,k.COLOR_BUFFER_BIT|k.DEPTH_BUFFER_BIT),W(F,1),le(se,q.wand,0,q.wandAnfang[Math.min(J,t/e)]),k.bindTexture(k.TEXTURE_2D,V.t),k.generateMipmap(k.TEXTURE_2D)),K(me,d,f,k.COLOR_BUFFER_BIT|k.DEPTH_BUFFER_BIT),k.disable(k.DEPTH_TEST),W(I),k.bindTexture(k.TEXTURE_2D,V.t),k.uniform3fv(I.u(`rechts`),O),k.uniform3fv(I.u(`hoch`),A),k.uniform3f(I.u(`vor`),-j[0],-j[1],-j[2]),k.uniform2f(I.u(`versatz`),fe,B),k.uniform2f(I.u(`spiegelung`),u/2,Y),k.uniform1f(I.u(`linse`),U),G(I),k.enable(k.DEPTH_TEST),W(F),(()=>{for(let e=8*Math.ceil(J/8);e>xe;e-=8){let[t,n]=e>Q?[q.alles,q.anfang]:[q.wand,q.wandAnfang];le(v<90&&Math.abs(e-4-X)<15?ce:se,t,n[e-8],n[Math.min(J,e)])}})(),g.nah>.5&&p<44){let e=g.duese;W(ie),k.uniform3f(ie.u(`ort`),e[0],e[1],e[2]+.03+26*(1-S(p,26,30))+30*S(p,39.5,43.5)),k.bindVertexArray(de.vao),k.drawElements(k.TRIANGLES,de.n,k.UNSIGNED_SHORT,0)}k.bindFramebuffer(k.READ_FRAMEBUFFER,me),k.bindFramebuffer(k.DRAW_FRAMEBUFFER,pe.f),k.blitFramebuffer(0,0,d,f,0,0,d,f,k.COLOR_BUFFER_BIT,k.NEAREST),k.invalidateFramebuffer(k.READ_FRAMEBUFFER,[k.COLOR_ATTACHMENT0,k.DEPTH_ATTACHMENT]),k.disable(k.DEPTH_TEST),k.bindTexture(k.TEXTURE_2D,pe.t),g.schaerfe[0]>0&&(k.generateMipmap(k.TEXTURE_2D),K(H.f,d>>1,f>>1,k.COLOR_BUFFER_BIT),W(ae),G(ae)),K(null,s,u,k.COLOR_BUFFER_BIT),k.activeTexture(k.TEXTURE1),k.bindTexture(k.TEXTURE_2D,H.t),k.activeTexture(k.TEXTURE0),W(L),k.uniform3f(L.u(`schleier`),g.ruhe*.94,m?-1:0,+!m),k.uniform1f(L.u(`unten`),.8*Math.max(...l.map(([e,t])=>S(p,e-1,e+1)*(1-S(p,t,t+1.5))))),G(L),k.enable(k.BLEND),W(re),G(re);let $=l.find(([e,t])=>p>e&&p<t);w.classList.toggle(`da`,!!$),$&&w.dataset.t!==$[2]&&(w.dataset.t=$[2],w.replaceChildren(Object.assign(document.createElement(`b`),{textContent:$[2]}),` ${$[3]}`))},q=15,J=0,Y=1/60,X=0,Z=0,xe=!0,Q=matchMedia(`(prefers-reduced-motion: reduce)`).matches,$=e=>{let t=(e-Z)/1e3,i=Math.max(1,Math.round(t/Y));Z=e,q+=Math.min(i*Y,.1),P===void 0&&q%n>48&&q%n<r&&(q-=Math.min(i*Y,.1)),P===null&&q%n>51.5&&(q+=n-q%n),X=Math.max(0,X+(i>1?1:-.02)),X>3&&(be=Math.max(.6,be*.9),X=0),K(q),J=requestAnimationFrame($)},Se=()=>{cancelAnimationFrame(J),xe&&!Q?(Z=performance.now(),J=requestAnimationFrame($)):K(q),d.setAttribute(`aria-label`,Q?`Animation abspielen`:`Animation anhalten`),d.querySelector(`path`).setAttribute(`d`,Q?`M5 3.5v9l7.5-4.5z`:`M5 3.5h2v9H5zM9 3.5h2v9H9z`)};d.onclick=()=>{Q=!Q,Se()};let Ce=new IntersectionObserver(e=>{xe=e[e.length-1].isIntersecting,Se()}),we=new ResizeObserver(()=>K(q)),Te=new MutationObserver(()=>K(q));c.addEventListener(`webglcontextlost`,()=>{this.ende(),this.classList.remove(`da`),d.hidden=!0});let Ee=()=>{let e=performance.now();return K(46),k.readPixels(0,0,1,1,k.RGBA,k.UNSIGNED_BYTE,new Uint8Array(4)),performance.now()-e};K(36),Ee();let De=[];for(let e=0,t=await new Promise(requestAnimationFrame);e<9;e++){let e=await new Promise(requestAnimationFrame);De.push(e-t),t=e}Y=Math.min(.02,Math.max(.008,De.sort((e,t)=>e-t)[4]/1e3)),ye=Math.min(ye,Math.max(12e5,c.width*c.height*Y*560/Math.min(Ee(),Ee(),Ee()))),K(q),j(`/swiftlet-doku/_astro/stuetzen.DvtWbT--.bin`).then(e=>{P=e}),Ce.observe(c),we.observe(c),Te.observe(document.documentElement,{attributeFilter:[`data-theme`]}),this.ende=()=>{cancelAnimationFrame(J),Ce.disconnect(),we.disconnect(),Te.disconnect()},d.hidden=!1,this.classList.add(`da`)}disconnectedCallback(){this.ende()}};customElements.get(`sw-druck`)||customElements.define(`sw-druck`,k);