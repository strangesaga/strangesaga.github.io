// Chão vivo: grama, areia, terra e água desenhadas por código, pixel a pixel, no lugar dos ladrilhos repetidos.
// O sombreador recebe o mapa inteiro (que chão é cada casa e em que altura) e decide a cor de cada pixel. Por isso o desenho nunca se repete,
// as bordas entre dois chãos fazem curva em vez de degrau, a grama avança sobre a terra e a água escurece conforme se afasta da margem.
// Duas medidas: p = posição no mapa, em casas (manchas grandes, ondas) e M = pixel do mapa na tela (folhas, grãos, brilhos), para nada tremer.

// família de cada tipo de chão; 0 = continua com o ladrilho antigo
export const FAMILIA = new Uint8Array(256);
for (const [t, f] of [[0, 1], [1, 2], [2, 3], [8, 4], [9, 5], [34, 6], [14, 7], [40, 8], [45, 9], [47, 10], [26, 11], [27, 12], [3, 13], [15, 14], [16, 14], [10, 15], [46, 16], [42, 17], [11, 18], [41, 19], [43, 20], [44, 21], [48, 22], [39, 23]]) FAMILIA[t] = f;
export const ehGrama = f => f >= 1 && f <= 6, ehAreia = f => f >= 7 && f <= 13, AGUA = 14;

// ---------- o mapa que o sombreador lê ----------
// chão: família e altura de cada casa. campo: profundidade da água e distância da terra até a água, lidos com suavização
export function preparaMapa(T, { N, HM, TM, isWater }) {
  const n = N * N, a = new Uint8Array(n * 4), d = new Float32Array(n), e = new Float32Array(n), G = 99;
  for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) { const i = x * N + y, j = (y * N + x) * 4, w = isWater(TM[i]); a[j] = FAMILIA[TM[i]]; a[j + 1] = HM[i]; d[i] = w ? G : 0; e[i] = w ? 0 : G; }
  for (const f of [d, e]) {      // distância aproximada em duas passadas
    for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) { const i = x * N + y; let v = f[i]; if (!v) continue; if (x) v = Math.min(v, f[i - N] + 1); if (y) v = Math.min(v, f[i - 1] + 1); if (x && y) v = Math.min(v, f[i - N - 1] + 1.41); if (x && y < N - 1) v = Math.min(v, f[i - N + 1] + 1.41); f[i] = v; }
    for (let x = N - 1; x >= 0; x--) for (let y = N - 1; y >= 0; y--) { const i = x * N + y; let v = f[i]; if (!v) continue; if (x < N - 1) v = Math.min(v, f[i + N] + 1); if (y < N - 1) v = Math.min(v, f[i + 1] + 1); if (x < N - 1 && y < N - 1) v = Math.min(v, f[i + N + 1] + 1.41); if (x < N - 1 && y) v = Math.min(v, f[i + N - 1] + 1.41); f[i] = v; } }
  // funda ou rasa vira um degradê: média só entre casas de água
  let s = new Float32Array(n), p = new Float32Array(n); for (let i = 0; i < n; i++) if (isWater(TM[i])) { p[i] = 1; s[i] = TM[i] === 15 ? 1 : 0; }
  const borra = (f, pas, lin) => { const o = new Float32Array(n), R = 2; for (let l = 0; l < N; l++) { let q = 0; const at = k => f[l * lin + Math.max(0, Math.min(N - 1, k)) * pas]; for (let k = -R; k <= R; k++) q += at(k); for (let k = 0; k < N; k++) { o[l * lin + k * pas] = q / (R * 2 + 1); q += at(k + R + 1) - at(k - R); } } return o; };
  for (let k = 0; k < 2; k++) { s = borra(borra(s, 1, N), N, 1); p = borra(borra(p, 1, N), N, 1); }
  const c = new Uint8Array(n * 4); for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) { const i = x * N + y, j = (y * N + x) * 4, f = p[i] > .001 ? s[i] / p[i] : 0; c[j] = 255 * Math.min(1, f * Math.min(1, .3 + d[i] * .22)); c[j + 1] = Math.min(255, e[i] * 40); c[j + 2] = Math.min(255, d[i] * 40); c[j + 3] = 255; }
  // miolo: casa cercada, duas para cada lado, pelo mesmo chão na mesma altura. Ali não há borda para calcular
  { const k = new Uint16Array(n), l = new Uint8Array(n); for (let i = 0; i < n; i++) k[i] = FAMILIA[TM[i]] * 256 + HM[i];
    for (let x = 0; x < N; x++) for (let y = 2; y < N - 2; y++) { const i = x * N + y, q = k[i]; l[i] = q === k[i - 1] && q === k[i + 1] && q === k[i - 2] && q === k[i + 2] ? 1 : 0; }
    for (let x = 2; x < N - 2; x++) for (let y = 0; y < N; y++) { const i = x * N + y, q = k[i]; if (l[i] && l[i - N] && l[i + N] && l[i - 2 * N] && l[i + 2 * N] && q === k[i - N] && q === k[i + N] && q === k[i - 2 * N] && q === k[i + 2 * N]) a[(y * N + x) * 4 + 2] = 255; } }
  const faz = (b, f) => { const t = new T.DataTexture(b, N, N); t.magFilter = t.minFilter = f; t.generateMipmaps = false; t.colorSpace = T.NoColorSpace; t.needsUpdate = true; return t; };
  return { mapa: faz(a, T.NearestFilter), campo: faz(c, T.LinearFilter) };
}

// ruído sorteado uma vez só, para o sombreador ler em vez de calcular
export function texturaRuido(T) { const b = new Float32Array(256 * 256); let s = 20261222; for (let i = 0; i < b.length; i++) { s = Math.imul(s ^ s >>> 15, 2246822519) + 0x6d2b79f5 | 0; b[i] = ((s ^ s >>> 14) >>> 0) / 4294967296; } const m = new Uint16Array(b.length); for (let i = 0; i < b.length; i++) m[i] = T.DataUtils.toHalfFloat(b[i]); const t = new T.DataTexture(m, 256, 256, T.RedFormat, T.HalfFloatType); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = t.minFilter = T.LinearFilter; t.generateMipmaps = false; t.colorSpace = T.NoColorSpace; t.needsUpdate = true; return t; }

export const GLSL = `
  uniform sampler2D mapa, campo; uniform vec2 canto, telaC, rr, tt; uniform float hora, chuva, brilho, leve; uniform float lado;
  float hh(vec2 p){ p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13 + p.y * 3.7); }
  uniform sampler2D ruido; float vn(vec2 p){ vec2 i = floor(p), f = fract(p); return texture(ruido, (i + f * f * (3. - 2. * f) + .5) / 256.).r; }
  float bayer(vec2 p){ p = mod(floor(p), 4.); float a = mod(p.x + p.y, 2.), b = mod(floor(p.x / 2.) + floor(p.y / 2.), 2.); return (a * 8. + mod(p.y, 2.) * 4. + b * 2. + mod(floor(p.y / 2.), 2.) + .5) / 16.; }
  // cinco tons, com pontilhado só numa faixa estreita entre um e outro
  vec3 tons(vec3 a, vec3 b, vec3 c, vec3 d, vec3 e, float v, vec2 M){ float n = clamp(v, 0., .999) * 5., i = floor(n); i += step(bayer(M), smoothstep(.62, 1., n - i) * .8); return i < .5 ? a : i < 1.5 ? b : i < 2.5 ? c : i < 3.5 ? d : e; }
  vec3 aguaCor(float v, vec2 M){ float n = clamp(v, 0., .999) * 6., i = floor(n); i += step(bayer(M), smoothstep(.45, .95, n - i)); return i < .5 ? vec3(.078, .275, .447) : i < 1.5 ? vec3(.106, .365, .565) : i < 2.5 ? vec3(.157, .490, .690) : i < 3.5 ? vec3(.286, .651, .792) : i < 4.5 ? vec3(.541, .827, .890) : i < 5.5 ? vec3(.812, .945, .957) : vec3(.992, 1., 1.); }

  int fam(ivec2 c, float h, int eu){ ivec2 s = textureSize(mapa, 0); if (c.x < 0 || c.y < 0 || c.x >= s.x || c.y >= s.y) return eu; vec4 k = texelFetch(mapa, c, 0); return abs(k.g * 255. - h) > .5 ? eu : int(k.r * 255. + .5); }
  bool verde(int f){ return f >= 1 && f <= 6; }
  float forca(int f){ return f == 0 ? -.06 : verde(f) ? .13 : f == 14 ? -.05 : f == 18 ? .09 : f >= 15 ? .03 : 0.; }
  // que chão vence neste ponto: os quatro vizinhos votam, com uma ondulação para a borda nunca sair reta
  bool miolo; int chaoEm(vec2 p, float h, int eu, out float folga){ if (miolo) { folga = 1.; return eu; } vec2 q = p - .5 + (vec2(vn(p * 1.9), vn(p * 1.9 + 31.)) - .5) * .62 + (vec2(vn(p * 5.3 + 3.), vn(p * 5.3 + 57.)) - .5) * .2; ivec2 b = ivec2(floor(q)); vec2 f = fract(q); int a[4]; float w[4];
    a[0] = fam(b, h, eu); a[1] = fam(b + ivec2(1, 0), h, eu); a[2] = fam(b + ivec2(0, 1), h, eu); a[3] = fam(b + ivec2(1, 1), h, eu); folga = 1.; if (a[0] == a[1] && a[1] == a[2] && a[2] == a[3]) return a[0];
    w[0] = (1. - f.x) * (1. - f.y); w[1] = f.x * (1. - f.y); w[2] = (1. - f.x) * f.y; w[3] = f.x * f.y; float m = -9., s2 = -9.; int r = eu;
    for (int i = 0; i < 4; i++) { float s = forca(a[i]); for (int j = 0; j < 4; j++) if (a[j] == a[i]) s += w[j]; if (s > m) { if (a[i] != r) s2 = m; m = s; r = a[i]; } else if (a[i] != r && s > s2) s2 = s; } folga = clamp(m - s2, 0., 1.); return r; }

  // touceira: devolve 0 (nada), 1 (pé), 2 (folha) ou 3 (ponta)
  float touceira(vec2 M, vec2 C, float sem, float chance, float vento){ float j = floor(M.y / C.y), ox = mod(j, 2.) * floor(C.x * .5) + floor(hh(vec2(j, sem)) * 5.); vec2 c = vec2(floor((M.x + ox) / C.x), j); if (hh(c + sem * 7.1) > chance) return 0.;
    vec2 l = vec2(M.x + ox, M.y) - c * C, a = floor(vec2(2. + hh(c + sem + 3.) * (C.x - 5.), C.y - 1. - hh(c + sem + 9.) * 2.)); l -= a; float up = -l.y, h = 2. + floor(hh(c + sem + 5.) * 3.); if (up < 0. || up > h) return 0.;
    float x = l.x - floor(vento * up * .45 + .5), k = floor(up * .5 + .5); bool f = x == 0. || (up < h && (x == -k || x == k)); return !f ? 0. : up < 1. ? 1. : up >= h - .5 || (up >= h - 1.5 && x != 0.) ? 3. : 2.; }

  vec3 gramaCor(vec2 M, vec2 p, int f, float folga){
    float m1 = vn(p * .21), m2 = vn(p * .63 + 9.), m3 = vn(p * 1.9 + 5.), raj = leve > .5 ? 0. : smoothstep(.56, .8, vn(p * .2 + vec2(-hora * .42, hora * .13)) * .7 + vn(p * .55 + vec2(-hora * .8, 0.)) * .3), tom = m1 * .46 + m2 * .34 + m3 * .2;
    bool mata = f >= 5; float v = .1 + tom * .62, col = M.x + 0., yy = M.y + floor(hh(vec2(col, 3.)) * 6.), fio = hh(vec2(col, floor(yy / 4.))); v += (fio - .5) * (mata ? .26 : .3) + raj * (mata ? .04 : .13);
    float d1 = f == 4 ? .3 : mata ? .34 : .38 + .5 * smoothstep(.42, .66, m2), q = touceira(M, vec2(9., 7.), 1., d1, raj * 2.2), q2 = 0.; if (leve < .5) q2 = touceira(M, vec2(14., 10.), 4., d1 * .8, raj * 2.2); q = max(q, q2);
    if (q > 2.5) v = max(v, .5) + .3; else if (q > 1.5) v += .16; else if (q > .5) v -= .24;
    if (folga < .3 && !mata) v += .08;
    vec3 c = f == 3 ? tons(vec3(.129, .322, .243), vec3(.169, .408, .278), vec3(.227, .502, .306), vec3(.325, .612, .341), vec3(.486, .729, .380), v, M)
      : f == 4 ? tons(vec3(.149, .314, .267), vec3(.196, .392, .310), vec3(.255, .475, .349), vec3(.345, .565, .384), vec3(.494, .675, .431), v, M)
      : f == 5 ? tons(vec3(.071, .176, .153), vec3(.094, .224, .173), vec3(.129, .282, .196), vec3(.184, .361, .224), vec3(.290, .467, .255), v, M)
      : f == 6 ? tons(vec3(.055, .125, .122), vec3(.075, .165, .141), vec3(.102, .212, .161), vec3(.145, .278, .184), vec3(.227, .376, .216), v, M)
      : tons(vec3(.184, .420, .298), vec3(.235, .514, .325), vec3(.325, .612, .345), vec3(.471, .718, .365), vec3(.659, .831, .427), v, M);
    // flores em manchas; na mata, folhas caídas e uma réstia de sol
    vec2 C = vec2(15., 11.); float j = floor(M.y / C.y), ox = floor(hh(vec2(j, 77.)) * 15.); vec2 k = vec2(floor((M.x + ox) / C.x), j), l = vec2(M.x + ox, M.y) - k * C - floor(vec2(2. + hh(k + 1.) * 11., 2. + hh(k + 2.) * 6.)); float s = hh(k + 11.), man = smoothstep(.5, .72, vn(p * .37 + 71.));
    if (!mata) { float ch = f == 2 ? .08 + .74 * man : f == 1 ? .03 + .2 * man : f == 3 ? .05 : 0.; if (s < ch) { float g = hh(k + 21. + floor(p.x * .12) + floor(p.y * .12)), ad = abs(l.x) + abs(l.y); vec3 pe = g < .3 ? vec3(1., .98, .93) : g < .52 ? vec3(1., .86, .36) : g < .72 ? vec3(.98, .62, .72) : g < .88 ? vec3(.72, .64, .95) : vec3(1., .55, .38);
        if (ad < .5) return g > .3 && g < .52 ? vec3(.93, .56, .2) : vec3(1., .84, .34); if (ad < 1.5) return l.y > .5 ? pe * vec3(.78, .74, .86) : pe; if (l.x == 0. && l.y == 2.) return c * .72; if (l.y == 3. && abs(l.x) < 1.5) return c * .8; }
      else if (s > .985 && f != 3) { if (l.y == 0. && l.x >= 0. && l.x < 3.) return vec3(.72, .72, .74); if (l.y == 1. && l.x >= -1. && l.x < 3.) return vec3(.5, .5, .56); if (l.y == 2. && l.x >= 0. && l.x < 3.) return c * .7; } }
    else { if (s < .24) { float g = hh(k + 5.); vec3 fo = g < .35 ? vec3(.58, .42, .2) : g < .65 ? vec3(.47, .3, .17) : g < .85 ? vec3(.42, .5, .2) : vec3(.66, .35, .19); if (l.y == 0. && l.x >= 0. && l.x < 2.) return fo; if (l.y == 1. && l.x == 0.) return fo * .72; } if (f == 5 && vn(p * 1.1 + 40.) * vn(p * .4 + 3.) > .56) c *= vec3(1.28, 1.24, 1.05); }
    return c; }

  // pedrinhas soltas: 0 nada, 1 luz, 2 sombra, 3 sombra no chão
  float seixo(vec2 M, vec2 C, float sem, float chance){ float j = floor(M.y / C.y), ox = floor(hh(vec2(j, sem)) * C.x); vec2 k = vec2(floor((M.x + ox) / C.x), j); if (hh(k + sem) > chance) return 0.; vec2 l = vec2(M.x + ox, M.y) - k * C - floor(vec2(1. + hh(k + sem + 1.) * (C.x - 6.), 1. + hh(k + sem + 2.) * (C.y - 5.))); float w = 1. + floor(hh(k + sem + 3.) * 3.), al = w > 2.5 ? 3. : w > 1.5 ? 2. : 1.; if (l.x < 0. || l.x > w || l.y < 0. || l.y > al) return 0.; bool canto_ = w > 1.5 && (l.x < 1. || l.x > w - .5) && l.y < 1.; if (canto_) return 0.; return l.y > al - .5 ? 3. : l.y < 1. || (l.x < 1. && l.y < 2.) ? 1. : 2.; }

  vec3 areiaCor(vec2 M, vec2 p, int f, float folga, float agua){
    float m1 = vn(p * .19 + 4.), m2 = vn(p * .7 + 2.), m3 = vn(p * 2.3), g = hh(M), v = .5 + (m1 - .5) * .42 + (m2 - .5) * .26 + (m3 - .5) * .12;
    if (f == 8) { // dunas: dorso largo de luz e sombra, com as marcas do vento por cima
      float D = dot(p, vec2(.30, .22)) + vn(p * .13) * 2.4, s = fract(D), on = s < .72 ? s / .72 : (1. - s) / .28; float u = dot(p, vec2(1.25, .82)) + vn(p * .55) * 1.7 + vn(p * 1.7 + 8.) * .35, r = fract(u);
      v = .3 + on * .34 + (m2 - .5) * .12 + (r < .2 ? .2 : r < .34 ? .06 : r > .82 ? -.17 : 0.) * (.55 + .7 * vn(p * .4 + 20.)); if (s > .72 && s < .8) v -= .1;
      float po = hh(vec2(floor((M.x - floor(hora * 26.)) / 4.), M.y)); if (po > .9965) v += .3; if (g > .965) v += .12; else if (g < .03) v -= .12;
      return tons(vec3(.690, .482, .278), vec3(.804, .596, .345), vec3(.890, .706, .431), vec3(.957, .816, .553), vec3(1., .918, .718), v, M); }
    if (f == 9) { // areia movediça: roda devagar para dentro
      vec2 c = floor(p / 4.6), l = p / 4.6 - c - .5 + (vec2(hh(c + 2.), hh(c + 5.)) - .5) * .42; float tem = step(hh(c + 12.), .55), r = length(l) + (m2 - .5) * .1 + (m3 - .5) * .03, s = fract(r * 9. + hora * .16), ond = abs(vn(p * .75 + vec2(hora * .03, 0.)) - vn(p * .75 + vec2(0., hora * .04) + 9.)); v = .5 + (m1 - .5) * .5 + (m2 - .5) * .26 + (ond < .03 ? -.13 : ond < .06 ? .09 : 0.) + tem * ((s < .22 ? .17 : s > .78 ? -.15 : 0.) * smoothstep(.36, .12, r) - smoothstep(.13, 0., r) * .3); if (g > .95) v += .12;
      vec2 k = floor(M / vec2(27., 17.)); float ph = fract(hora * .3 + hh(k + 9.) * 7.); vec2 b = M - k * vec2(27., 17.) - floor(vec2(5. + hh(k) * 17., 5. + hh(k + 3.) * 8.)); float rb = length(b * vec2(1., 1.6)); if (hh(k + 40.) < .3 && ph < .4 && abs(rb - 1. - ph * 6.) < .7) v += .25;
      return tons(vec3(.345, .220, .102), vec3(.451, .298, .133), vec3(.549, .376, .173), vec3(.651, .467, .227), vec3(.769, .588, .325), v, M); }
    float rip = fract(dot(p, vec2(.9, 1.35)) + vn(p * .8) * 1.8), mar = smoothstep(.42, .62, vn(p * .33 + 50.));
    if (g > .94) v += .15; else if (g < .055) v -= .16;
    if (f == 7 || f == 10) { v += (rip < .16 ? .13 : rip < .3 ? -.1 : 0.) * mar; float s = seixo(M, vec2(29., 17.), 3., .2);
      float mol = f == 10 ? 1. : smoothstep(1.35, .35, agua + (m3 - .5) * .8 + (m2 - .5) * .6); vec3 seca = tons(vec3(.725, .565, .361), vec3(.827, .671, .439), vec3(.902, .765, .533), vec3(.957, .855, .647), vec3(.996, .941, .784), v, M);
      if (s > .5 && mol < .5) return s < 1.5 ? (hh(floor(M / vec2(29., 17.)) + 8.) < .4 ? vec3(1., .96, .9) : vec3(.86, .74, .62)) : s < 2.5 ? vec3(.68, .54, .44) : seca * vec3(.84, .8, .8);
      if (mol > bayer(M) * .7 + .2) { float b = vn(p * .9 + vec2(0., hora * .05)); vec3 u = tons(vec3(.478, .373, .278), vec3(.561, .443, .318), vec3(.655, .533, .384), vec3(.745, .631, .478), vec3(.831, .737, .588), v - .06, M); if (f == 10 && b > .56) { float o = vn(p * 3. + vec2(hora * .3, -hora * .2)); return o > .7 ? vec3(.812, .945, .957) : b > .62 ? vec3(.349, .616, .714) : vec3(.451, .612, .627); } return b > .74 ? u * vec3(1.06, 1.1, 1.16) : u; } return seca; }
    // terra clara (11), terra pisada (12) e caminho de terra (13)
    float s = seixo(M, f == 12 ? vec2(31., 19.) : vec2(17., 11.), 6., f == 12 ? .26 : .34), tri = fract(dot(p, vec2(.33, -.21)) + vn(p * .3) * 1.2); if (f == 13) { float su = vn(p * vec2(1.1, 1.1) + 33.); v = .5 + (m1 - .5) * .5 + (m2 - .5) * .42 + (m3 - .5) * .22; if (g > .93) v += .16; else if (g < .07) v -= .16; if (su > .66 && tri < .5) v -= .1; } else v = mix(.52, v, f == 12 ? .62 : .9);
    vec3 c = f == 11 ? tons(vec3(.694, .588, .396), vec3(.773, .671, .463), vec3(.843, .749, .541), vec3(.902, .824, .624), vec3(.953, .894, .725), v, M) : f == 12 ? tons(vec3(.820, .722, .541), vec3(.875, .788, .608), vec3(.918, .847, .675), vec3(.953, .898, .749), vec3(.984, .945, .831), v, M) : tons(vec3(.561, .400, .286), vec3(.659, .486, .349), vec3(.753, .576, .424), vec3(.827, .667, .510), vec3(.890, .757, .612), v, M);
    if (s > .5) return s < 1.5 ? mix(c, vec3(.97, .93, .86), .62) : s < 2.5 ? mix(c, vec3(.55, .48, .45), .6) : c * vec3(.87, .84, .86); return c; }

  // água: b = distância até a margem, em casas
  vec3 aguaVista(vec2 M, vec2 p, float b){
    vec4 k = texture(campo, p / vec2(textureSize(campo, 0))); float d = smoothstep(.04, .92, k.r + (vn(p * .8) - .5) * .16), t = hora;
    float sw = vn(p * .3 + vec2(t * .10, -t * .07)), n1 = vn(p * 1.55 + vec2(t * .23, t * .11)), n2 = vn(p * 1.55 + vec2(-t * .17, t * .2) + 17.), rede = abs(n1 - n2), fino = 1.; if (leve < .5) fino = abs(vn(p * 3.1 + vec2(-t * .21, t * .16)) - vn(p * 3.1 + vec2(t * .15, -t * .24) + 41.));
    float v = mix(.43, .07, d) + (sw - .5) * .2; if (rede < .045) v += mix(.17, .1, d); else if (rede < .085) v += mix(.07, .045, d); if (fino < .03) v += .09 * (1. - d); if (rede > .34) v -= .07;
    // fundo claro aparecendo no raso
    vec3 fundo = vec3(0.); float ver = leve > .5 ? 0. : (1. - smoothstep(.0, .42, d)) * smoothstep(.5, .72, vn(p * .85 + 60.)); bool raso = ver * .75 > bayer(M);
    // riscos de luz que nascem, esticam e somem
    vec2 C = vec2(23., 7.); float j = floor(M.y / C.y), ox = floor(hh(vec2(j, 9.)) * 23.); vec2 c = vec2(floor((M.x + ox) / C.x), j), l = vec2(M.x + ox, M.y) - c * C - floor(vec2(6. + hh(c + 1.) * 11., 1. + hh(c + 2.) * 5.)); float ph = fract(t * (.12 + .1 * hh(c + 4.)) + hh(c + 3.)), am = sin(3.1416 * ph) * (2. + 5. * hh(c + 5.));
    if (hh(c + floor(t * .1 + hh(c + 3.))) < .42) { if (l.y == 0. && abs(l.x) < am) v += .2; else if (l.y == 1. && abs(l.x - 2.) < am * .55) v += .1; }
    if (brilho > .1 && hh(c + 61.) < .16 * brilho) { float q = fract(t * .31 + hh(c + 8.) * 5.); if (q < .16) { float ad = abs(l.x) + abs(l.y); if (ad < .5 || (ad < 1.5 && q > .04 && q < .12)) v = ad < .5 ? 1. : max(v, .7); } }
    if (chuva > .5) { vec2 R = vec2(19., 11.), z = floor(M / R); float q = fract(t * 1.1 + hh(z) * 9.); vec2 e = M - z * R - floor(vec2(5. + hh(z + floor(t * 1.1 + hh(z) * 9.)) * 9., 4. + hh(z + 2.) * 4.)); if (abs(length(e * vec2(1., 2.)) - q * 6.) < .7 && q < .8) v += .2 * (1. - q); }
    // margem: espuma encostada, uma onda que vai e volta e outra que se desfaz
    if (b < 1.05) { float o = .5 + .5 * sin(t * 1.15 + vn(p * .45) * 6.28), n = vn(p * 4.3 + vec2(t * .2, 0.)), a = .05 + .07 * n + .05 * o, f = .2 + .2 * o + (n - .5) * .1, g = fract(t * .09 + vn(p * .3) * 2.), r3 = .42 + .55 * g; raso = raso && b > .3;
      if (b < a) v = .98; else if (b < a + .055) v = max(v, .72); else if (abs(b - f) < .032 + .02 * n && n > .3) v = max(v, .84); else if (b < f) v += .13; else if (abs(b - r3) < .022 && n > .3 + .5 * g) v = max(v, .66 - .2 * g); }
    vec3 w = aguaCor(v, M); if (raso && v < .62) w = mix(w, vec3(.42, .74, .74), .26); return w; }

  /*ENCOSTA*/
  // salina (19), terra rachada (20), terra de acampamento (21), recife (22) e lama de mangue (23)
  vec3 chaoNovo(vec2 M, vec2 p, int f, float folga){ float m1 = vn(p * .21 + 14.), m2 = vn(p * .74 + 5.), m3 = vn(p * 2.4 + 9.), g = hh(M), v = .52 + (m1 - .5) * .42 + (m2 - .5) * .26 + (m3 - .5) * .12;
    if (f == 19) { vec4 A = pedras(vec2(M.x / 31., -M.y / 15.) + vec2(m2 - .5, m3 - .5) * .5), B = pedras(vec2(M.x / 10., -M.y / 5.) + vec2(m3, m2) * 1.4 + 7.); v = .66 + (m1 - .5) * .3 + (A.z - .5) * .14 + (B.z - .5) * .07; if (A.y < .045) v = .99; else if (A.y < .1) v += .16; else if (A.y < .16 && A.w < 0.) v -= .24; if (B.y < .05 && m2 > .52) v -= .08; if (g > .96) v += .14; else if (g < .04) v -= .12;
      vec3 k = tons(vec3(.565, .588, .722), vec3(.690, .718, .824), vec3(.808, .835, .902), vec3(.914, .933, .961), vec3(1.), v, M); float po = vn(p * .37 + 90.) * .7 + vn(p * 1.3 + 3.) * .3; if (po > .66 && A.y > .1) { float o = abs(vn(p * 1.7 + vec2(hora * .06, 0.)) - vn(p * 1.7 + vec2(0., hora * .05) + 5.)); return po < .675 ? vec3(.992, 1., 1.) : o < .04 ? vec3(.878, .969, .980) : po > .74 ? vec3(.498, .769, .839) : vec3(.612, .839, .886); } if (g > .986 && fract(hora * .4 + g * 97.) < .25) return vec3(1., .98, .86); return k; }
    if (f == 20) { vec4 A = pedras(vec2(M.x / 25., -M.y / 12.) + vec2(m2 - .5, m3 - .5) * .6), B = pedras(vec2(M.x / 11., -M.y / 5.4) + vec2(m3, m2) * 1.2 + 3.); v = .56 + (m1 - .5) * .36 + (A.z - .5) * .26 + (B.z - .5) * .08; if (A.y < .07) v = .04; else if (A.y < .13) v += A.w > 0. ? .2 : -.16; else if (B.y < .06 && A.z > .35) v -= .22; if (g > .95) v += .1; else if (g < .05) v -= .1;
      vec3 k = tons(vec3(.271, .157, .137), vec3(.431, .267, .204), vec3(.569, .376, .278), vec3(.690, .490, .361), vec3(.800, .620, .463), v, M); float s = seixo(M, vec2(33., 19.), 31., .2); return s > .5 ? s < 1.5 ? vec3(.886, .749, .600) : s < 2.5 ? vec3(.490, .353, .294) : k * vec3(.8, .78, .82) : k; }
    if (f == 21) { float u = p.x * .92 + vn(vec2(p.y * .16, 3.)) * 5., tr = abs(fract(u * .16) - .5), par = min(abs(tr - .06), abs(tr - .13)); v = .54 + (m1 - .5) * .4 + (m2 - .5) * .24 + (m3 - .5) * .14; if (m2 > .4 && par < .012) v -= .24; else if (m2 > .4 && par < .02) v += .12; if (g > .94) v += .13; else if (g < .06) v -= .13;
      vec2 C = vec2(13., 9.); float j = floor(M.y / C.y), ox = floor(hh(vec2(j, 41.)) * 13.); vec2 z = vec2(floor((M.x + ox) / C.x), j), l = vec2(M.x + ox, M.y) - z * C - floor(vec2(2. + hh(z + 1.) * 8., 2. + hh(z + 2.) * 4.)); float s0 = hh(z + 4.); vec3 k = tons(vec3(.525, .392, .278), vec3(.624, .478, .345), vec3(.714, .565, .412), vec3(.796, .659, .498), vec3(.878, .765, .604), v, M);
      if (s0 < .1 && l.y == 0. && l.x >= 0. && l.x < 3.) return vec3(.910, .788, .475); if (s0 < .1 && l.y == 1. && l.x >= 1. && l.x < 3.) return k * .82; if (s0 > .82 && abs(l.x) < 1.5 && (l.y == 0. || l.y == 1.)) return k * vec3(.84, .81, .82);
      float s = seixo(M, vec2(27., 17.), 6., .3); return s > .5 ? s < 1.5 ? mix(k, vec3(.97, .93, .86), .6) : s < 2.5 ? mix(k, vec3(.5, .43, .42), .6) : k * vec3(.86, .83, .86) : k; }
    if (f == 22) { vec4 A = pedras(vec2(M.x / 29., -M.y / 13.) + vec2(m2 - .5, m3 - .5) * 1.), B = pedras(vec2(M.x / 9., -M.y / 4.6) + vec2(m3, m2) * 2. + 11.); v = .5 + (m1 - .5) * .42 + (A.z - .5) * .3 + (B.z - .5) * .16; if (A.y < .06) v -= .3; else if (A.y < .12 && A.w > 0.) v += .16; if (B.y < .06) v -= .12; if (g > .95) v += .1; else if (g < .05) v -= .1;
      vec3 k = tons(vec3(.169, .216, .298), vec3(.251, .318, .404), vec3(.345, .431, .510), vec3(.467, .565, .627), vec3(.624, .714, .749), v, M); float po = vn(p * .5 + 61.) * .65 + vn(p * 1.6 + 7.) * .35; if (po > .69) { float o = abs(vn(p * 1.8 + vec2(hora * .1, 0.)) - vn(p * 1.8 + vec2(0., hora * .09) + 5.)); return po < .704 ? vec3(.169, .216, .298) : o < .05 ? vec3(.690, .878, .890) : mix(k, po > .76 ? vec3(.380, .690, .745) : vec3(.470, .745, .770), .72); }
      if (vn(p * .9 + 25.) > .66 && m3 > .42) k = tons(vec3(.129, .275, .243), vec3(.176, .369, .282), vec3(.251, .478, .310), vec3(.376, .592, .341), vec3(.549, .718, .404), v, M); vec2 C = vec2(11., 7.), z = floor(M / C), l = M - z * C - floor(vec2(2. + hh(z + 1.) * 7., 1. + hh(z + 2.) * 4.)); float s0 = hh(z + 8.), ma = vn(p * .6 + 44.), ad = abs(l.x) + abs(l.y);
      if (s0 < .5 * smoothstep(.5, .7, ma) && ad < 1.5) return ad < .5 ? vec3(.541, .475, .518) : l.y > .5 ? vec3(.690, .663, .694) : vec3(.933, .910, .886); if (s0 > .965 && ad < 2.5 && l.y <= 0.) return ad < 1.5 ? vec3(.965, .478, .447) : vec3(.776, .318, .376); return k; }
    // lama: brilho molhado que escorre, poças, raízes finas e bolhas
    float po = vn(p * .45 + 33.) * .6 + vn(p * 1.4 + 12.) * .4, ra = abs(vn(p * vec2(1.6, .9) + 70.) - .5); v = .42 + (m1 - .5) * .4 + (m2 - .5) * .3 + (m3 - .5) * .2; if (g > .95) v += .1; else if (g < .06) v -= .1; if (ra < .018 && m2 > .45) v -= .22; else if (ra < .034 && m2 > .45) v += .16; vec3 k = tons(vec3(.133, .141, .137), vec3(.196, .200, .176), vec3(.278, .275, .227), vec3(.380, .365, .286), vec3(.518, .494, .373), v, M);
    if (po > .56) { float o = vn(p * 2.2 + vec2(hora * .07, -hora * .05)); k = po < .575 ? k * .72 : o > .68 ? vec3(.529, .627, .584) : o > .6 ? vec3(.333, .427, .400) : vec3(.200, .278, .271); vec2 z = floor(M / vec2(31., 19.)); float ph = fract(hora * .27 + hh(z + 9.) * 7.); vec2 b = M - z * vec2(31., 19.) - floor(vec2(6. + hh(z) * 18., 5. + hh(z + 3.) * 9.)); if (hh(z + 40.) < .5 && ph < .4 && abs(length(b * vec2(1., 1.7)) - 1. - ph * 5.) < .6) k = vec3(.624, .714, .659); }
    else if (vn(p * 1.2 + 50.) > .68) k = tons(vec3(.098, .188, .157), vec3(.137, .259, .188), vec3(.196, .337, .220), vec3(.286, .435, .255), vec3(.427, .557, .310), v, M); return k; }
  // tudo junto; eu = família da própria casa. Devolve a = 0 quando o ladrilho antigo é que vale
  vec4 chaoVivo(vec2 p, vec2 M, ivec2 casa, float h, float b, bool porCima){
    vec4 meu = texelFetch(mapa, casa, 0); int eu = int(meu.r * 255. + .5); miolo = meu.b > .5; float fo, f2; vec2 baixo = tt * 2. / lado; float jo = floor(hh(vec2(M.x, 5.)) * 5.);
    int f = chaoEm(p - baixo * jo, h, eu, fo); if (!verde(f)) { int g = f; f = chaoEm(p, h, eu, fo); if (verde(f)) f = g; }
    if (f == 0) { if (porCima) return vec4(0.); f = eu; } if (porCima && f == eu) return vec4(0.); if (porCima && f == 14) return vec4(0.);
    if (f == 14) return vec4(aguaVista(M, p, b), 1.); if (verde(f)) return vec4(gramaCor(M, p, f, fo), 1.); if (f >= 15) { vec3 k = f >= 19 ? chaoNovo(M, p, f, fo) : pedraCor(M, p, f, fo); if (fo < .75 && verde(chaoEm(p - baixo * (jo + 2.), h, eu, f2))) k *= vec3(.74, .72, .78); return vec4(k, 1.); }
    float ag = texture(campo, p / vec2(textureSize(campo, 0))).g * 255. / 40.; vec3 c = areiaCor(M, p, f, fo, ag - .5);
    if (fo < .75) { int s = chaoEm(p - baixo * (jo + 2.), h, eu, f2); if (verde(s)) c *= vec3(.74, .72, .78); else if (fo < .6) { float q = touceira(M, vec2(11., 8.), 13., .3, 0.); int z = chaoEm(p - baixo * 9., h, eu, f2); if (q > .5 && verde(z)) return vec4(q > 2.5 ? vec3(.471, .718, .365) : q > 1.5 ? vec3(.325, .612, .345) : vec3(.235, .514, .325), 1.); } }
    return vec4(c, 1.); }

  // beirada dos barrancos: a grama pende e a areia esfarela por cima da parede. y = pixels abaixo do topo
  vec4 beirada(vec2 M, float y, float topo, bool sombra){ float n = vn(vec2(M.x / 7., 2.)), L = topo == 4. ? 3. + floor(hh(vec2(floor(M.x / 2.), 8.)) * 3. + n * 4.) : topo != 2. ? 2. + floor(hh(vec2(M.x, 8.)) * 4. + n * 3.) : 1. + floor(hh(vec2(M.x, 8.)) * 1.6 + n * 1.3); if (y >= L) return vec4(0., 0., 0., y < L + 2. ? .5 : 0.); float v = topo != 2. ? .62 - y / L * .5 + (hh(vec2(M.x, 1.)) - .5) * .3 : .6 - y * .16; if (sombra) v -= .16;
    vec3 c = topo > 3.5 ? tons(vec3(.608, .698, .855), vec3(.722, .800, .914), vec3(.827, .886, .957), vec3(.914, .949, .984), vec3(.988, .996, 1.), v + .3, M) : topo > 2.5 ? tons(vec3(.071, .176, .153), vec3(.094, .224, .173), vec3(.129, .282, .196), vec3(.184, .361, .224), vec3(.290, .467, .255), v, M) : topo < 1.5 ? tons(vec3(.184, .420, .298), vec3(.235, .514, .325), vec3(.325, .612, .345), vec3(.471, .718, .365), vec3(.659, .831, .427), v, M) : tons(vec3(.6, .46, .3), vec3(.71, .56, .37), vec3(.8, .66, .46), vec3(.89, .76, .55), vec3(.957, .855, .647), v, M); return vec4(c, 1.); }`;
