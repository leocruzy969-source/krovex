var e={"post/armor_skin.fsh":`layout(std140) uniform KrovexArmor {
vec4 Clock;
vec4 Colour;
vec4 Dye;
vec4 Size;
};
uniform sampler2D ArmorSampler;
uniform sampler2D PlanSampler;
in vec2 texCoord;
out vec4 fragColor;
float hash(vec3 p) {
p = fract(p * 0.1031);
p += dot(p, p.zyx + 31.32);
return fract((p.x + p.y) * p.z);
}
vec3 hash33(vec3 p) {
p = fract(p * vec3(0.1031, 0.1030, 0.0973));
p += dot(p, p.yxz + 33.33);
return fract((p.xxy + p.yxx) * p.zyx);
}
float noise(vec3 p) {
vec3 i = floor(p);
vec3 f = p - i;
f = f * f * (3.0 - 2.0 * f);
float a = mix(mix(hash(i), hash(i + vec3(1.0, 0.0, 0.0)), f.x), mix(hash(i + vec3(0.0, 1.0, 0.0)), hash(i + vec3(1.0, 1.0, 0.0)), f.x), f.y);
float b = mix(mix(hash(i + vec3(0.0, 0.0, 1.0)), hash(i + vec3(1.0, 0.0, 1.0)), f.x), mix(hash(i + vec3(0.0, 1.0, 1.0)), hash(i + vec3(1.0, 1.0, 1.0)), f.x), f.y);
return mix(a, b, f.z);
}
float fbm(vec3 p) {
float sum = 0.0;
float amp = 0.53;
for (int i = 0; i < 4; i++) {
sum += amp * noise(p);
p = p.yzx * 2.03 + vec3(7.1, 3.7, 5.3);
amp *= 0.5;
}
return sum;
}
vec3 cells(vec3 p, vec3 n) {
vec3 i = floor(p);
float one = 9.0;
float two = 9.0;
vec3 a1 = vec3(0.0);
vec3 a2 = vec3(0.0);
float id = 0.0;
for (int c = -1; c <= 1; c++) {
for (int b = -1; b <= 1; b++) {
for (int a = -1; a <= 1; a++) {
vec3 at = i + vec3(float(a), float(b), float(c));
vec3 to = at + hash33(at) - p;
float d = length(to);
if (d < one) {
two = one;
a2 = a1;
one = d;
a1 = to;
id = hash(at + 3.7);
} else if (d < two) {
two = d;
a2 = to;
}
}
}
}
vec3 w = a2 - a1;
w = w / max(length(w), 0.0001);
float gap = dot((a1 + a2) * 0.5, w);
float slant = length(w - n * dot(w, n));
return vec3(one, min(2.0 * gap / max(slant, 0.12), 2.0), id);
}
float stars(vec2 q, float big, float share, float t) {
vec2 g = q / big;
vec2 i = floor(g);
vec3 r = hash33(vec3(i, big * 3.1));
vec2 d = (g - i - 0.25 - 0.5 * r.xy) * big;
float on = step(1.0 - share, hash(vec3(i, 5.1 + big)));
float dot0 = exp(-dot(d, d) * 9.0);
float ray = exp(-abs(d.x) * 3.2 - abs(d.y) * 11.0) + exp(-abs(d.y) * 3.2 - abs(d.x) * 11.0);
return on * (dot0 + 0.45 * ray) * (0.55 + 0.45 * sin(t * (1.0 + 2.0 * r.z) + 40.0 * r.x));
}
vec3 spectrum(float x) {
return 0.5 + 0.5 * cos(6.2831853 * (x + vec3(0.0, 0.33, 0.67)));
}
vec4 part(vec2 q, vec2 at, vec3 size, vec3 corner) {
vec2 l = q - at;
float side = 2.0 * (size.x + size.z);
if (l.x < 0.0 || l.y < 0.0 || l.x >= side || l.y >= size.z + size.y) return vec4(0.0);
if (l.y < size.z) {
float a = l.x - size.z;
if (a < size.x) return vec4(corner + vec3(a, 0.0, size.z - l.y), 5.0);
return vec4(corner + vec3(a - size.x, size.y, size.z - l.y), 6.0);
}
float y = l.y - size.z;
if (l.x < size.z) return vec4(corner + vec3(0.0, y, size.z - l.x), 1.0);
if (l.x < size.z + size.x) return vec4(corner + vec3(l.x - size.z, y, 0.0), 2.0);
if (l.x < 2.0 * size.z + size.x) return vec4(corner + vec3(size.x, y, l.x - size.z - size.x), 3.0);
return vec4(corner + vec3(size.x - (l.x - 2.0 * size.z - size.x), y, size.z), 4.0);
}
vec4 body(vec2 q) {
vec4 p = part(q, vec2(0.0, 0.0), vec3(8.0, 8.0, 8.0), vec3(-4.0, -8.0, -4.0));
if (p.w < 0.5) p = part(q, vec2(32.0, 0.0), vec3(8.0, 8.0, 8.0), vec3(-4.0, -8.0, -4.0));
if (p.w < 0.5) p = part(q, vec2(16.0, 16.0), vec3(8.0, 12.0, 4.0), vec3(-4.0, 0.0, -2.0));
if (p.w < 0.5) p = part(q, vec2(40.0, 16.0), vec3(4.0, 12.0, 4.0), vec3(-8.0, 0.0, -2.0));
if (p.w < 0.5) p = part(q, vec2(0.0, 16.0), vec3(4.0, 12.0, 4.0), vec3(-4.0, 12.0, -2.0));
return vec4(p.xyz / 16.0, p.w);
}
vec3 themeGlow(vec3 p, vec2 q, vec3 plan, float t, float glow) {
vec3 c = Colour.rgb;
float top = max(c.r, max(c.g, c.b));
c = c / max(top, 0.12) * mix(0.55, 1.0, smoothstep(0.0, 0.6, top));
float on = 0.40 + 0.60 * glow;
float wave = fract(t * 0.20 + p.y * 0.50 + 0.10 * abs(p.x) * 4.0) - 0.5;
float pulse = exp(-wave * wave * 40.0);
float mist = fbm(p * 2.6 + vec3(0.0, t * 0.12, 0.0));
vec3 col = (vec3(0.034, 0.036, 0.050) + c * 0.055) * (0.42 + 2.0 * plan.x);
col += (c * 0.16 + 0.12) * plan.x * plan.x * plan.x;
col += c * smoothstep(0.42, 0.78, mist) * (0.16 + 0.12 * pulse) * on;
col += c * pulse * (0.05 + 0.22 * plan.x) * on;
float ring = exp(-pow(abs(wave) * 24.0, 2.0));
col += mix(c, vec3(1.0), 0.45) * ring * 0.42 * on * smoothstep(0.6, 1.2, plan.y);
float line = 1.0 - smoothstep(0.46, 0.60, plan.y);
float halo = exp(-max(plan.y - 0.4, 0.0) * 1.05);
col += c * halo * (0.62 + 0.35 * pulse) * on;
float inner = 1.0 - smoothstep(0.05, 0.16, abs(plan.y - 1.55));
col += c * inner * (0.22 + 0.35 * pulse) * on;
vec3 light = mix(c, vec3(1.0), 0.55 + 0.30 * pulse) * (0.62 + 0.38 * glow);
light = mix(light, mix(c, vec3(1.0), 0.16), smoothstep(0.24, 0.52, plan.y));
return mix(col, light, line);
}
vec3 galaxy(vec3 p, vec2 q, vec3 plan, float t, float glow) {
vec3 w = p * 1.9 + vec3(0.0, t * 0.012, t * 0.02);
float bend = fbm(w + 4.0);
float cloud = fbm(w * 1.5 + bend * 1.7);
float dust = fbm(w * 2.9 - bend * 1.2 + 9.0);
vec3 col = vec3(0.030, 0.018, 0.105) + vec3(0.07, 0.03, 0.22) * cloud;
float arm = smoothstep(0.40, 0.72, cloud);
vec3 hue = mix(vec3(0.16, 0.34, 1.0), vec3(0.92, 0.22, 0.86), smoothstep(0.34, 0.62, bend + 0.10 * sin(p.y * 4.0 + t * 0.1)));
col += hue * arm * 0.85;
col += vec3(1.0, 0.72, 0.82) * smoothstep(0.62, 0.86, cloud) * 0.55;
col *= 1.0 - 0.45 * smoothstep(0.50, 0.70, dust) * (1.0 - arm * 0.5);
col *= 0.62 + 0.62 * plan.x;
float s = stars(q, 2.0, 0.24, t * 1.3) + stars(q + 0.7, 4.0, 0.34, t) * 1.35;
col += vec3(0.90, 0.94, 1.0) * s * (0.55 + 0.45 * glow);
return col + mix(hue, vec3(1.0), 0.35) * (1.0 - smoothstep(0.0, 0.55, plan.y)) * 0.34;
}
vec3 lava(vec3 p, vec3 n, vec2 q, vec3 plan, float t, float glow) {
vec3 w = p * 4.3;
w += (vec3(noise(w * 0.9), noise(w * 0.9 + 7.0), noise(w * 0.9 + 13.0)) - 0.5) * 0.9;
vec3 c = cells(w, n);
float flow = fbm(p * 2.2 + vec3(0.0, -t * 0.09, t * 0.03));
float heat = smoothstep(0.26, 0.66, flow + 0.10 * p.y);
float grain = noise(p * 32.0);
vec3 rock = mix(vec3(0.050, 0.038, 0.044), vec3(0.285, 0.225, 0.225), plan.x) * (0.78 + 0.42 * c.z) * (0.78 + 0.40 * grain);
float crack = 1.0 - smoothstep(0.025, 0.095 + 0.09 * heat, c.y);
float near = exp(-c.y * 6.0);
vec3 col = rock + vec3(0.95, 0.15, 0.02) * near * (0.12 + 0.75 * heat) * (0.55 + 0.45 * glow);
vec3 melt = mix(vec3(0.86, 0.13, 0.02), vec3(1.0, 0.56, 0.10), heat);
melt = mix(melt, vec3(1.0, 0.90, 0.50), smoothstep(0.55, 1.0, heat) * smoothstep(0.55, 1.0, crack));
col = mix(col, melt * (0.80 + 0.20 * glow), crack * (0.40 + 0.60 * heat));
float edge = 1.0 - smoothstep(0.10, 0.70, plan.y);
return col + vec3(1.0, 0.34, 0.06) * edge * (0.14 + 0.30 * heat);
}
vec3 ice(vec3 p, vec3 n, vec2 q, vec3 plan, float t, float glow) {
vec3 c = cells(p * vec3(4.6, 3.5, 4.6) + 2.0, n);
vec3 d = cells(p * vec3(9.5, 7.0, 9.5) + 21.0, n);
float deep = clamp(plan.x * 0.74 + (c.z - 0.5) * 0.46 + (d.z - 0.5) * 0.12 + 0.06, 0.0, 1.0);
vec3 col = mix(vec3(0.09, 0.33, 0.62), vec3(0.42, 0.78, 0.97), smoothstep(0.0, 0.55, deep));
col = mix(col, vec3(0.90, 0.98, 1.0), smoothstep(0.52, 1.0, deep));
float crack = 1.0 - smoothstep(0.015, 0.07, c.y);
col += vec3(0.75, 0.93, 1.0) * crack * 0.42;
col += vec3(0.6, 0.85, 1.0) * (1.0 - smoothstep(0.0, 0.05, d.y)) * 0.07;
float rag = plan.y + (noise(vec3(q * 2.1, 1.0)) - 0.5) * 1.3;
col = mix(col, vec3(0.95, 0.99, 1.0), (1.0 - smoothstep(0.25, 0.95, rag)) * 0.80);
float glint = fract(t * 0.07 + c.z) - 0.5;
col += vec3(1.0) * exp(-glint * glint * 420.0) * 0.26;
return col + vec3(1.0) * stars(q, 4.0, 0.22, t * 1.6) * (0.4 + 0.4 * glow);
}
vec3 gold(vec3 p, vec2 q, vec3 plan, float t, float glow) {
float wave = fbm(p * vec3(1.9, 2.4, 1.9) + 3.0);
float brush = noise(vec3(p.x * 9.0 + p.z * 7.0, p.y * 70.0, 2.0)) - 0.5;
float tone = clamp(plan.x * 0.80 + (wave - 0.50) * 0.62 + 0.13 + brush * 0.05, 0.0, 1.0);
vec3 col = mix(vec3(0.40, 0.175, 0.015), vec3(0.95, 0.60, 0.08), smoothstep(0.0, 0.52, tone));
col = mix(col, vec3(1.0, 0.90, 0.46), smoothstep(0.48, 1.0, tone));
col = mix(col, vec3(1.0, 0.87, 0.46), (1.0 - smoothstep(0.46, 0.60, plan.y)) * 0.80);
col *= 1.0 - 0.52 * (1.0 - smoothstep(0.0, 0.13, abs(plan.y - 0.76)));
col += vec3(0.30, 0.21, 0.07) * (1.0 - smoothstep(0.0, 0.12, abs(plan.y - 1.02)));
float sweep = fract(t * 0.09 + p.y * 0.42 + p.x * 0.42 + p.z * 0.2) - 0.5;
col += vec3(1.0, 0.90, 0.60) * (exp(-sweep * sweep * 260.0) * 0.40 + exp(-(sweep - 0.09) * (sweep - 0.09) * 1500.0) * 0.26);
return col + vec3(1.0, 0.96, 0.80) * stars(q, 4.0, 0.20, t * 1.9) * (0.45 + 0.5 * glow);
}
vec4 hologram(vec3 p, vec2 q, vec3 plan, float t, float glow) {
vec3 c = mix(vec3(0.06, 0.56, 1.0), vec3(0.36, 0.96, 1.0), plan.x);
float scan = smoothstep(0.14, 0.30, abs(fract(q.y + t * 0.55) - 0.5));
vec2 g = abs(fract(q * 0.25) - 0.5);
float grid = smoothstep(0.462, 0.480, max(g.x, g.y));
float band = fract(p.y * 0.5 - t * 0.13) - 0.5;
float beam = exp(-band * band * 210.0);
float flick = 0.95 + 0.05 * sin(t * 13.0 + p.y * 5.0);
float line = 1.0 - smoothstep(0.34, 0.50, plan.y);
float halo = exp(-plan.y * 1.1);
vec3 col = c * (0.52 + 0.48 * plan.x) * (0.70 + 0.30 * scan) * flick;
col += vec3(0.45, 0.90, 1.0) * grid * 0.30 + c * halo * 0.36 + vec3(0.65, 0.95, 1.0) * beam * 0.50;
col = mix(col, vec3(0.80, 0.985, 1.0), line) * (0.78 + 0.22 * glow);
float a = 0.60 + 0.22 * plan.x + 0.08 * scan + 0.16 * grid + 0.20 * beam + 0.20 * halo;
return vec4(col, clamp(max(a, line), 0.0, 1.0));
}
vec3 carbon(vec3 p, vec2 q, vec3 plan, float t, float glow) {
vec2 g = q * 1.6;
vec2 i = floor(g);
vec2 f = g - i;
float over = step(mod(i.x + i.y, 4.0), 1.5);
float across = over > 0.5 ? f.x : f.y;
float way = over > 0.5 ? mod(g.y + i.x, 4.0) : mod(g.x + i.y + 2.0, 4.0);
float bend = sin(clamp(way * 0.5, 0.0, 1.0) * 3.14159);
float weave = (over > 0.5 ? 0.66 + 0.34 * bend : 0.20 + 0.16 * bend) * (0.74 + 0.26 * sin(across * 3.14159));
vec3 col = mix(vec3(0.030, 0.032, 0.040), vec3(0.330, 0.345, 0.375), weave) * (0.46 + 0.92 * plan.x);
float sweep = p.y * 0.55 + p.x * 0.75 + p.z * 0.35 + 0.05 * sin(t * 0.5);
float gloss = fract(sweep * 1.3 + 0.12) - 0.5;
col += vec3(0.62, 0.68, 0.78) * exp(-gloss * gloss * 26.0) * (0.05 + 0.24 * weave);
float shine = fract(t * 0.07 - sweep * 0.5) - 0.5;
col += vec3(0.75, 0.82, 0.92) * exp(-shine * shine * 520.0) * 0.26;
vec3 steel = mix(vec3(0.46, 0.49, 0.54), vec3(0.93, 0.95, 1.0), 0.30 + 0.70 * plan.x);
col = mix(col, steel, (1.0 - smoothstep(0.40, 0.52, plan.y)) * 0.92);
return col * (1.0 - 0.55 * (1.0 - smoothstep(0.0, 0.15, abs(plan.y - 0.68))));
}
vec3 rainbow(vec3 p, vec2 q, vec3 plan, float t, float glow) {
float flow = p.y * 0.58 + p.x * 0.30 + p.z * 0.20 + 0.12 * noise(p * 2.0 + t * 0.06) - t * 0.07;
vec3 col = spectrum(-flow);
col = col * vec3(1.0, 0.88, 1.0) + vec3(0.02, 0.10, 0.10) * (1.0 - col.r);
float l = dot(col, vec3(0.30, 0.55, 0.15));
col *= mix(1.0, 0.60 / max(l, 0.2), 0.45);
col = mix(col, vec3(1.0), 0.07);
col = clamp(col, 0.0, 1.0);
col = mix(col * (0.34 + 0.24 * col), col, smoothstep(-0.12, 0.50, plan.x));
col = mix(col, vec3(1.0), smoothstep(0.45, 1.0, plan.x) * 0.40);
float sweep = fract(flow * 1.5 + t * 0.16) - 0.5;
col += vec3(1.0) * exp(-sweep * sweep * 240.0) * 0.18;
float line = 1.0 - smoothstep(0.36, 0.52, plan.y);
col = mix(col, mix(spectrum(-flow - 0.06), vec3(1.0), 0.70), line * 0.85);
return col + vec3(1.0) * stars(q, 4.0, 0.22, t * 2.0) * (0.35 + 0.45 * glow);
}
vec4 look(vec2 uv, float t) {
vec2 q = uv * vec2(64.0, 32.0);
vec3 plan = texture(PlanSampler, uv).rgb;
plan.y *= 4.0;
vec4 at = body(q);
vec3 side = at.w > 4.5 ? vec3(0.0, 1.0, 0.0) : abs(at.w - 2.0) < 0.5 || abs(at.w - 4.0) < 0.5 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
int style = int(Clock.w + 0.5);
float glow = Colour.w;
if (style == 5) return hologram(at.xyz, q, plan, t, glow);
vec3 c = vec3(0.0);
if (style == 0) c = themeGlow(at.xyz, q, plan, t, glow);
if (style == 1) c = galaxy(at.xyz, q, plan, t, glow);
if (style == 2) c = lava(at.xyz, side, q, plan, t, glow);
if (style == 3) c = ice(at.xyz, side, q, plan, t, glow);
if (style == 4) c = gold(at.xyz, q, plan, t, glow);
if (style == 6) c = carbon(at.xyz, q, plan, t, glow);
if (style == 7) c = rainbow(at.xyz, q, plan, t, glow);
float groove = clamp((plan.z - plan.x) * 2.2, 0.0, 1.0);
c *= 1.0 - 0.26 * groove * smoothstep(0.4, 0.9, plan.y);
return vec4(c, 1.0);
}
void main() {
vec2 uv = texCoord;
if (Clock.z > 0.5) uv.y = 1.0 - uv.y;
vec4 item = texture(ArmorSampler, uv);
if (item.a < 0.1) {
fragColor = vec4(0.0);
return;
}
item.rgb *= Dye.rgb;
float t = Clock.x;
vec4 c = vec4(0.0);
bool four = Dye.w > 1.5;
vec2 o = four ? vec2(Size.x * 0.25) / vec2(64.0, 32.0) : vec2(0.0);
int many = four ? 4 : 1;
for (int i = 0; i < many; i++) {
c += look(uv + o * vec2(i == 0 || i == 2 ? 1.0 : -1.0, i == 0 || i == 3 ? 1.0 : -1.0), t);
}
c /= float(many);
float see = Size.y > 0.5 ? mix(1.0, c.a, Clock.y) : 1.0;
fragColor = vec4(mix(item.rgb, clamp(c.rgb, 0.0, 1.0), Clock.y), item.a * see);
}
`,"post/color_grade.fsh":`uniform sampler2D InSampler;
layout(std140) uniform GradeConfig {
vec4 Params;
vec4 Extra;
vec4 Tint;
};
in vec2 texCoord;
out vec4 fragColor;
void main() {
vec3 c = texture(InSampler, texCoord).rgb;
if (Tint.w < 0.5) { fragColor = vec4(c, 1.0); return; }
float saturation = Params.x, contrast = Params.y, warmth = Params.z, shadows = Params.w;
float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
float dark = 1.0 - smoothstep(0.0, 0.55, luma);
c += shadows * 0.18 * dark;
c = mix(vec3(luma), c, saturation);
c = (c - 0.5) * contrast + 0.5;
c *= vec3(1.0 + 0.14 * warmth, 1.0 + 0.03 * warmth, 1.0 - 0.14 * warmth);
c *= Extra.x;
c = max(c, vec3(0.0));
float strength = clamp(Extra.y, 0.0, 1.0) * 0.7;
vec3 soft = mix(2.0 * c * Tint.rgb + c * c * (1.0 - 2.0 * Tint.rgb), sqrt(c) * (2.0 * Tint.rgb - 1.0) + 2.0 * c * (1.0 - Tint.rgb), step(0.5, Tint.rgb));
c = mix(c, soft, strength);
if (any(isnan(c))) c = texture(InSampler, texCoord).rgb;
fragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}
`,"post/color_grade_short.fsh":`uniform sampler2D InSampler;
layout(std140) uniform GradeConfig {
vec4 Params;
vec4 Extra;
vec4 Tint;
};
in vec2 texCoord;
out vec4 fragColor;
void main() {
vec3 c = texture(InSampler, texCoord).rgb;
if (Tint.w < 0.5) { fragColor = vec4(c, 1.0); return; }
float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
c = mix(vec3(luma), c, Params.x);
c = (c - 0.5) * Params.y + 0.5;
fragColor = vec4(clamp(c * Extra.x, 0.0, 1.0), 1.0);
}
`,"post/color_grade_warm.fsh":`uniform sampler2D InSampler;
layout(std140) uniform GradeConfig {
vec4 Params;
vec4 Extra;
vec4 Tint;
};
in vec2 texCoord;
out vec4 fragColor;
void main() {
vec3 c = texture(InSampler, texCoord).rgb;
if (Tint.w < 0.5) { fragColor = vec4(c, 1.0); return; }
float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
c += Params.w * 0.18 * (1.0 - smoothstep(0.0, 0.55, luma));
c = mix(vec3(luma), c, Params.x);
c = (c - 0.5) * Params.y + 0.5;
c *= vec3(1.0 + 0.14 * Params.z, 1.0 + 0.03 * Params.z, 1.0 - 0.14 * Params.z);
fragColor = vec4(clamp(c * Extra.x, 0.0, 1.0), 1.0);
}
`,"post/focus_blur.fsh":`uniform sampler2D InSampler;
uniform sampler2D MostSampler;
layout(std140) uniform KrovexFocus {
vec4 Frame;
vec4 Focus;
vec4 Blur;
};
in vec2 texCoord;
out vec4 fragColor;
const int LOOKS = 40;
const vec2 NEXT = vec2(-0.7373688, 0.6754903);
vec4 at(vec2 uv) { return texture(InSampler, Frame.z > 0.5 ? vec2(uv.x, 1.0 - uv.y) : uv); }
void main() {
vec4 me = at(texCoord);
ivec2 square = ivec2(texCoord * vec2(textureSize(InSampler, 0))) / 8;
if (Frame.z > 0.5) square.y = textureSize(MostSampler, 0).y - 1 - square.y;
float most = texelFetch(MostSampler, square, 0).r;
if (most < 0.015) {
fragColor = vec4(me.rgb, 0.0);
return;
}
float own = me.a * 2.0 - 1.0;
float farthest = most + 0.1001;
float turn = 6.2831853 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
vec2 way = vec2(cos(turn), sin(turn));
vec3 c = me.rgb * 0.35;
float total = 0.35;
float front = 0.0;
for (int i = 0; i < LOOKS; i++) {
float r = sqrt((float(i) + 0.5) / float(LOOKS));
if (r > farthest) break;
vec4 s = at(texCoord + way * r * Blur.zw);
way = vec2(way.x * NEXT.x - way.y * NEXT.y, way.x * NEXT.y + way.y * NEXT.x);
float b = s.a * 2.0 - 1.0;
float reach = abs(b);
float over = clamp((reach - r) * 7.0 + 0.7, 0.0, 1.0);
front += b > 0.0 ? over * smoothstep(0.02, 0.10, b) : 0.0;
if (b < own) reach = min(reach, abs(own) * 1.4);
float w = clamp((reach - r) * 7.0 + 0.7, 0.0, 1.0) * smoothstep(0.015, 0.06, reach);
float light = dot(s.rgb, vec3(0.2126, 0.7152, 0.0722));
w *= 1.0 + 5.0 * light * light * light * light;
c += s.rgb * w;
total += w;
}
fragColor = vec4(clamp(c / total, 0.0, 1.0), clamp(front / float(LOOKS) * 2.2, 0.0, 1.0));
}
`,"post/focus_finish.fsh":`uniform sampler2D BlurSampler;
uniform sampler2D DepthSampler;
layout(std140) uniform KrovexFocus {
vec4 Frame;
vec4 Focus;
vec4 Blur;
};
in vec2 texCoord;
out vec4 fragColor;
vec2 turned(vec2 uv) { return Frame.z > 0.5 ? vec2(uv.x, 1.0 - uv.y) : uv; }
float blurAt(vec2 uv) {
float q = max(Focus.x + Focus.y * (1.0 - texture(DepthSampler, turned(uv)).r), Focus.w) / Focus.z;
if (q <= 1.0) return -Blur.x * clamp((0.92 - q) / 0.92, 0.0, 1.0);
return Blur.y * clamp((q - 1.15) * 0.6, 0.0, 1.0);
}
void main() {
vec4 soft = vec4(0.0);
for (int i = 0; i < 4; i++) {
vec2 off = vec2(float(i - (i / 2) * 2), float(i / 2)) - 0.5;
soft += texture(BlurSampler, turned(texCoord + off * Frame.xy * 2.0));
}
soft *= 0.25;
float k = max(smoothstep(0.03, 0.22, abs(blurAt(texCoord))), soft.a);
fragColor = vec4(soft.rgb, k);
if (any(isnan(fragColor))) fragColor = vec4(0.0);
}
`,"post/focus_most.fsh":`uniform sampler2D InSampler;
layout(std140) uniform KrovexFocus {
vec4 Frame;
vec4 Focus;
vec4 Blur;
};
in vec2 texCoord;
out vec4 fragColor;
void main() {
ivec2 last = textureSize(InSampler, 0) - 1;
ivec2 from = ivec2(texCoord * vec2((last + 8) / 8)) * 8;
float most = 0.0;
for (int y = 0; y < 8; y++) {
for (int x = 0; x < 8; x++) {
ivec2 at = min(from + ivec2(x, y), last);
if (Frame.z > 0.5) at.y = last.y - at.y;
most = max(most, abs(texelFetch(InSampler, at, 0).a - 0.5));
}
}
fragColor = vec4(min(most * 2.0 + 0.01, 1.0), 0.0, 0.0, 1.0);
}
`,"post/focus_small.fsh":`uniform sampler2D InSampler;
uniform sampler2D DepthSampler;
layout(std140) uniform KrovexFocus {
vec4 Frame;
vec4 Focus;
vec4 Blur;
};
in vec2 texCoord;
out vec4 fragColor;
vec2 turned(vec2 uv) { return Frame.z > 0.5 ? vec2(uv.x, 1.0 - uv.y) : uv; }
float blurAt(vec2 uv) {
float q = max(Focus.x + Focus.y * (1.0 - texture(DepthSampler, turned(uv)).r), Focus.w) / Focus.z;
if (q <= 1.0) return -Blur.x * clamp((0.92 - q) / 0.92, 0.0, 1.0);
return Blur.y * clamp((q - 1.15) * 0.6, 0.0, 1.0);
}
void main() {
vec3 c = vec3(0.0);
float b = 0.0;
float total = 0.0;
for (int i = 0; i < 4; i++) {
vec2 uv = texCoord + Frame.xy * (vec2(float(i - (i / 2) * 2), float(i / 2)) - 0.5);
float own = blurAt(uv);
float w = abs(own) + 0.004;
c += texture(InSampler, turned(uv)).rgb * w;
b += own * w;
total += w;
}
fragColor = vec4(clamp(c / total, 0.0, 1.0), clamp(b / total, -1.0, 1.0) * 0.5 + 0.5);
}
`,"post/focus_wide.fsh":`uniform sampler2D InSampler;
layout(std140) uniform KrovexFocus {
vec4 Frame;
vec4 Focus;
vec4 Blur;
};
in vec2 texCoord;
out vec4 fragColor;
void main() {
ivec2 size = textureSize(InSampler, 0);
ivec2 mid = ivec2(texCoord * vec2(size));
int reach = int(Blur.w * 0.5 / Frame.y + 1.0) / 8 + 1;
float most = 0.0;
for (int y = -reach; y <= reach; y++) {
for (int x = -reach; x <= reach; x++) {
ivec2 at = clamp(mid + ivec2(x, y), ivec2(0), size - 1);
if (Frame.z > 0.5) at.y = size.y - 1 - at.y;
most = max(most, texelFetch(InSampler, at, 0).r);
}
}
fragColor = vec4(most, 0.0, 0.0, 1.0);
}
`,"post/frame_copy.fsh":`uniform sampler2D InSampler;
in vec2 texCoord;
out vec4 fragColor;
void main() {
fragColor = vec4(texture(InSampler, texCoord).rgb, 1.0);
}
`,"post/frame_copy_flip.fsh":`uniform sampler2D InSampler;
in vec2 texCoord;
out vec4 fragColor;
void main() {
fragColor = vec4(texture(InSampler, vec2(texCoord.x, 1.0 - texCoord.y)).rgb, 1.0);
}
`,"post/frame_part.fsh":`uniform sampler2D InSampler;
layout(std140) uniform KrovexPart {
vec4 Corner;
};
in vec2 texCoord;
out vec4 fragColor;
void main() {
fragColor = vec4(texelFetch(InSampler, ivec2(gl_FragCoord.xy) + ivec2(Corner.xy), 0).rgb, 1.0);
}
`,"post/frost_down.fsh":`uniform sampler2D InSampler;
layout(std140) uniform KrovexFrost {
vec4 Step;
vec4 Look;
};
in vec2 texCoord;
out vec4 fragColor;
vec3 at(vec2 off) {
vec2 uv = texCoord + off * Step.xy;
return texture(InSampler, Step.z > 0.5 ? vec2(uv.x, 1.0 - uv.y) : uv).rgb;
}
void main() {
vec3 c = at(vec2(0.0)) * 4.0 + at(vec2(-1.0, -1.0)) + at(vec2(1.0, -1.0)) + at(vec2(-1.0, 1.0)) + at(vec2(1.0, 1.0));
fragColor = vec4(c / 8.0, 1.0);
}
`,"post/frost_up.fsh":`uniform sampler2D InSampler;
layout(std140) uniform KrovexFrost {
vec4 Step;
vec4 Look;
};
in vec2 texCoord;
out vec4 fragColor;
vec3 at(vec2 off) {
vec2 uv = texCoord + off * Step.xy;
return texture(InSampler, Step.z > 0.5 ? vec2(uv.x, 1.0 - uv.y) : uv).rgb;
}
float hash(vec2 p) {
vec3 q = fract(vec3(p.xyx) * 0.1031);
q += dot(q, q.yzx + 33.33);
return fract((q.x + q.y) * q.z);
}
void main() {
vec3 c = at(vec2(-1.0, 0.0)) + at(vec2(1.0, 0.0)) + at(vec2(0.0, -1.0)) + at(vec2(0.0, 1.0));
c += 2.0 * (at(vec2(-0.5, -0.5)) + at(vec2(0.5, -0.5)) + at(vec2(-0.5, 0.5)) + at(vec2(0.5, 0.5)));
c /= 12.0;
float plain = dot(c, vec3(0.2126, 0.7152, 0.0722));
c = max(mix(vec3(plain), c, Look.z), 0.0);
c = c * (1.0 - Look.x * min(max(c.r, max(c.g, c.b)), 1.0)) + Look.y;
c += (hash(gl_FragCoord.xy) + hash(gl_FragCoord.yx + 71.0) - 1.0) * Look.w;
fragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}
`,"post/gateway.fsh":`layout(std140) uniform KrovexGateway {
vec4 Info;
vec4 SkyLight;
vec4 SunLight;
vec4 SkyMap;
vec4 PlayerRect;
vec4 PlayerLight;
};
uniform sampler2D SkySampler;
uniform sampler2D LampSampler;
uniform sampler2D StoneSampler;
uniform sampler2D MaskSampler;
uniform sampler2D PlayerSampler;
in vec2 texCoord;
out vec4 fragColor;
vec3 toLinear(vec3 c) { return pow(c, vec3(2.2)); }
vec3 sky(vec2 p) {
return toLinear(texture(SkySampler, clamp(p, 0.002, 0.998) * SkyMap.xy + SkyMap.zw).rgb) * Info.z;
}
float hash(vec2 p) {
vec3 q = fract(vec3(p.xyx) * 0.1031);
q += dot(q, q.yzx + 33.33);
return fract((q.x + q.y) * q.z);
}
void main() {
float t = Info.x;
vec2 p = vec2(texCoord.x, 1.0 - texCoord.y);
vec4 mask = texture(MaskSampler, p);
float flicker = 1.0 + 0.025 * sin(t * 7.3) * sin(t * 3.1 + 1.7) + 0.02 * sin(t * 11.9 + 0.6);
vec3 col = toLinear(texture(LampSampler, p).rgb) * 3.0 * flicker;
col += toLinear(texture(StoneSampler, p).rgb) * 1.3 * SkyLight.rgb;
col += mask.b * mask.b * 0.2 * SunLight.rgb;
col += mask.r * sky(texCoord);
float wet = mask.g;
vec2 q = (texCoord * 2.0 - 1.0) * vec2(1.4917327, 0.8390996);
vec3 d = vec3(q.x, q.y * 0.9758975 + 0.2182296, 0.9758975 - q.y * 0.2182296);
vec2 bend = vec2(0.0);
if (d.y < -0.01) {
vec2 ground = d.xz * (1.45 / -d.y);
bend.x = 0.007 * sin(ground.x * 5.0 + ground.y * 2.3 + t * 0.9) + 0.005 * sin(ground.y * 9.0 - ground.x * 3.0 - t * 1.3);
bend.y = 0.004 * sin(ground.x * 3.1 - ground.y * 4.7 + t * 1.1);
if (wet > 0.004) {
vec3 r = vec3(d.x, -d.y, d.z) + vec3(bend.x, bend.y, 0.0) * length(d);
float f = r.z * 0.9758975 + r.y * 0.2182296;
vec2 m = vec2(r.x, r.y * 0.9758975 - r.z * 0.2182296) / f / vec2(1.4917327, 0.8390996) * 0.5 + 0.5;
col += wet * sky(m);
}
}
vec2 b = (p - PlayerRect.xy) / PlayerRect.zw;
if (b.x > 0.0 && b.x < 1.0 && b.y > 0.0 && b.y < 1.0) {
vec2 mb = vec2(clamp(b.x + bend.x * 3.0, 0.004, 0.996), clamp(b.y, 0.004, 0.996) * 0.5 + 0.5);
vec4 twin = texture(PlayerSampler, mb);
float s = twin.a * smoothstep(0.02, 0.10, mask.a) * step(d.y, -0.01);
col = mix(col, toLinear(twin.rgb) * PlayerLight.rgb * 0.75 + col * 0.12, s * mix(0.35, 0.9, mask.a));
vec4 body = texture(PlayerSampler, vec2(clamp(b.x, 0.004, 0.996), clamp(b.y, 0.004, 0.996) * 0.5));
col = mix(col, toLinear(body.rgb) * PlayerLight.rgb, body.a);
}
vec3 soft = 0.6 + 0.4 * (1.0 - exp(-(max(col, 0.6) - 0.6) / 0.4));
col = mix(col, soft, step(0.6, col));
col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2)) + (hash(gl_FragCoord.xy) - 0.5) / 255.0;
fragColor = vec4(col * Info.y, 1.0);
}
`,"post/glass_edge.fsh":`uniform sampler2D InSampler;
uniform sampler2D DepthSampler;
uniform sampler2D BodySampler;
uniform sampler2D BodyDepthSampler;
layout(std140) uniform KrovexGlass {
vec4 Area;
vec4 Screen;
vec4 Depth;
vec4 Up;
vec4 Form;
vec4 Tint;
vec4 Mood;
vec4 Shine;
vec4 Rim;
};
in vec2 texCoord;
out vec4 fragColor;
float closeness(vec2 uv) { return Depth.x + Depth.y * (1.0 - textureLod(BodyDepthSampler, uv, 0.0).r); }
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
float lit(float around) { return 0.015 + 0.985 * (1.0 - exp(-around * around / (around + 0.025) * 20.0)); }
float thin(float z) { return clamp(Depth.z / z * (Depth.w > 0.5 ? 0.0044 : 0.0068), 0.7, Depth.w > 0.5 ? 2.6 : 2.1) * max(1.0, Screen.y / 1080.0); }
float border(float code) {
if (code > 0.985 || Depth.w > 0.5 && code > 0.495) return 99.0;
return exp2((code - (code > 0.495 ? 0.51 : 0.02)) / 0.46 * 6.0) - 1.0;
}
vec3 land(vec2 uv) { return textureLod(InSampler, clamp(uv, vec2(0.001), vec2(0.999)), 0.0).rgb; }
void main() {
vec2 px = 1.0 / Screen.xy;
vec2 at = (floor(texCoord * Screen.xy) + 0.5) * px;
fragColor = vec4(0.0);
float d = textureLod(BodyDepthSampler, at, 0.0).r;
if (d >= 1.0 || d > textureLod(DepthSampler, at, 0.0).r + 0.000001) return;
fragColor.a = 1.0;
float w = Depth.x + Depth.y * (1.0 - d);
float z = 1.0 / max(w, 0.0001);
float wide = thin(z) + 0.6;
float edge = 1.0 - smoothstep(wide, wide + 1.2, border(textureLod(BodySampler, at, 0.0).a));
if (edge < 0.9) {
vec2 o = px * wide;
float need = max(Depth.w > 0.5 ? 0.004 : 0.03, wide * 1.4 * z / Depth.z) / (z * z);
float x = 2.0 * w - closeness(at + vec2(o.x, 0.0)) - closeness(at - vec2(o.x, 0.0));
float y = 2.0 * w - closeness(at + vec2(0.0, o.y)) - closeness(at - vec2(0.0, o.y));
edge = max(edge, smoothstep(0.35, 1.0, max(x, y) / need));
}
if (edge < 0.01) return;
vec2 away = vec2(px.x * Screen.y, 1.0) * 0.05;
float around = luma(land(at + away) + land(at - away) + land(at + vec2(away.x, -away.y)) + land(at + vec2(-away.x, away.y))) * 0.25;
fragColor = vec4(edge, edge * clamp((log2(z) + 5.0) / 13.0, 0.0, 1.0), edge * lit(around), 1.0);
}
`,"post/glass_lay.fsh":`uniform sampler2D LookSampler;
uniform sampler2D BodyDepthSampler;
layout(std140) uniform KrovexGlass {
vec4 Area;
vec4 Screen;
vec4 Depth;
vec4 Up;
vec4 Form;
vec4 Tint;
vec4 Mood;
vec4 Shine;
vec4 Rim;
};
in vec2 texCoord;
out vec4 fragColor;
void main() {
#ifdef KROVEX_GLOW
vec4 c = textureLod(LookSampler, texCoord, 0.0);
if (c.a > 0.99 || c.r + c.g + c.b < 0.006) discard;
fragColor = c;
#else
float d = textureLod(BodyDepthSampler, texCoord, 0.0).r;
if (d >= 1.0) discard;
vec4 c = textureLod(LookSampler, texCoord, 0.0);
if (c.a < 0.99) discard;
fragColor = vec4(c.rgb, 1.0);
gl_FragDepth = d;
#endif
}
`,"post/glass_look.fsh":`#moj_import <minecraft:fog.glsl>
uniform sampler2D InSampler;
uniform sampler2D NowSampler;
uniform sampler2D DepthSampler;
uniform sampler2D BodySampler;
uniform sampler2D BodyDepthSampler;
uniform sampler2D Soft0Sampler;
uniform sampler2D Soft1Sampler;
uniform sampler2D Soft2Sampler;
uniform sampler2D Soft3Sampler;
layout(std140) uniform KrovexGlass {
vec4 Area;
vec4 Screen;
vec4 Depth;
vec4 Up;
vec4 Form;
vec4 Tint;
vec4 Mood;
vec4 Shine;
vec4 Rim;
};
in vec2 texCoord;
out vec4 fragColor;
float closeness(vec2 uv) { return Depth.x + Depth.y * (1.0 - textureLod(BodyDepthSampler, uv, 0.0).r); }
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
float lit(float around) { return 0.015 + 0.985 * (1.0 - exp(-around * around / (around + 0.025) * 20.0)); }
float thin(float z) { return clamp(Depth.z / z * (Depth.w > 0.5 ? 0.0044 : 0.0068), 0.7, Depth.w > 0.5 ? 2.6 : 2.1) * max(1.0, Screen.y / 1080.0); }
float border(float code) {
if (code > 0.985 || Depth.w > 0.5 && code > 0.495) return 99.0;
return exp2((code - (code > 0.495 ? 0.51 : 0.02)) / 0.46 * 6.0) - 1.0;
}
vec3 world(vec2 uv) {
vec2 p = clamp(uv, vec2(0.001), vec2(0.999));
if (Mood.w > 0.5 && textureLod(DepthSampler, p, 0.0).r >= 1.0) return textureLod(NowSampler, p, 0.0).rgb;
return textureLod(InSampler, p, 0.0).rgb;
}
vec4 body(vec2 uv) { return textureLod(BodySampler, uv, 0.0); }
vec4 one(int level, vec2 uv) {
if (level <= 0) return textureLod(Soft0Sampler, uv, 0.0);
if (level == 1) return textureLod(Soft1Sampler, uv, 0.0);
if (level == 2) return textureLod(Soft2Sampler, uv, 0.0);
return textureLod(Soft3Sampler, uv, 0.0);
}
vec4 tent(int level, vec2 uv) {
vec2 o = exp2(float(level) + 1.0) * 0.6 / Screen.xy;
return (one(level, uv + o) + one(level, uv - o) + one(level, uv + vec2(o.x, -o.y)) + one(level, uv + vec2(-o.x, o.y))) * 0.25;
}
vec4 soft(vec2 uv, float wide) {
float level = clamp(log2(wide / 3.5), 0.0, 3.0);
int low = min(int(level), 2);
return mix(tent(low, uv), tent(low + 1, uv), level - float(low));
}
float wide(float z) { return clamp(Depth.z / z * (Depth.w > 0.5 ? 0.04 : 0.075), 3.5, 26.0) * max(1.0, Screen.y / 1080.0); }
float edgeAt(vec4 s) { return exp2(s.g / max(s.r, 0.0001) * 13.0 - 5.0); }
float fogAt(vec2 at, float z) {
float reach = z * length(vec3(at, 1.0));
float tall = z * dot(vec3(at, -1.0), Up.xyz);
float level = sqrt(max(reach * reach - tall * tall, 0.0));
return total_fog_value(reach, max(level, abs(tall)), FogEnvironmentalStart, FogEnvironmentalEnd, FogRenderDistanceStart, FogRenderDistanceEnd);
}
vec3 rim(vec3 turned, float air) {
vec3 sky = world(vec2(0.5, 0.94));
vec3 c = mix(Rim.rgb, Rim.rgb * mix(vec3(0.72, 0.82, 1.0), sky / max(max(sky.r, max(sky.g, sky.b)), 0.02), 0.35), air);
c = mix(c, 0.5 + 0.9 * vec3(turned.x + 0.4, turned.y + 0.35, 0.9 - turned.x), Mood.y * 0.45);
return clamp(c, 0.0, 1.0);
}
vec4 outside(float land) {
vec4 far = one(3, texCoord);
if (far.r < 0.012) return vec4(0.0);
float z = edgeAt(far);
vec4 s = soft(texCoord, wide(z));
if (s.r <= 0.002) return vec4(0.0);
z = edgeAt(s);
vec2 px = 1.0 / Screen.xy;
float touch = 0.0;
if (s.r > 0.1) {
float r = 0.35 + thin(z) * 0.75;
for (int i = 0; i < 8; i++) {
float turn = float(i) * 0.7853982;
vec2 p = texCoord + vec2(cos(turn), sin(turn)) * r * px;
float d = textureLod(BodyDepthSampler, p, 0.0).r;
if (d < 1.0 && d <= textureLod(DepthSampler, p, 0.0).r + 0.000001) touch += 0.125;
}
touch = smoothstep(0.0, 0.5, touch);
}
float behind = 1.0 / max(Depth.x + Depth.y * (1.0 - land), 0.0001);
float free = Depth.w > 0.5 ? 1.0 : smoothstep(z * 0.96 - 0.35, z * 0.985 - 0.1, behind);
if (free <= 0.0) return vec4(0.0);
if (Depth.w < 0.5) free *= (1.0 - fogAt((texCoord * 2.0 - 1.0) * Screen.zw, z)) * (1.0 - 0.8 * smoothstep(8.0, 50.0, z));
vec3 c = mix(rim(vec3(0.0, 0.3, 1.0), 0.75), rim(vec3(0.0, 0.3, 1.0), 0.15), touch) * s.b / s.r;
float glow = max(s.r - 0.03, 0.0) * (0.3 + 0.7 * s.r) * Shine.x * free * Up.w;
float line = touch * 0.8 * min(1.0, Form.z * 1.4) * free * Up.w;
float grain = fract(52.9829189 * fract(dot(floor(texCoord * Screen.xy), vec2(0.06711056, 0.00583715)))) - 0.5;
vec3 light = c * (glow * (1.0 - line) + line) + grain / 255.0 * min(1.0, glow * 60.0);
return vec4(clamp(light, 0.0, 1.0), min(line + (1.0 - line) * glow * 0.45, 0.97));
}
void main() {
float d = textureLod(BodyDepthSampler, texCoord, 0.0).r;
float land = textureLod(DepthSampler, texCoord, 0.0).r;
if (d >= 1.0 || d > land + 0.000001) {
fragColor = outside(land);
return;
}
vec2 px = 1.0 / Screen.xy;
float w = Depth.x + Depth.y * (1.0 - d);
float z = 1.0 / max(w, 0.0001);
float l = w - closeness(texCoord - vec2(px.x, 0.0));
float r = closeness(texCoord + vec2(px.x, 0.0)) - w;
float b = w - closeness(texCoord - vec2(0.0, px.y));
float t = closeness(texCoord + vec2(0.0, px.y)) - w;
float dx = abs(l) < abs(r) ? l : r;
float dy = abs(b) < abs(t) ? b : t;
if (abs(dx) > w * 0.3) dx = 0.0;
if (abs(dy) > w * 0.3) dy = 0.0;
vec2 at = (texCoord * 2.0 - 1.0) * Screen.zw;
vec2 g = vec2(dx, dy) * Screen.xy / (2.0 * Screen.zw);
vec3 n = normalize(vec3(-g, max(w - dot(at, g), w * 0.02)));
vec3 eye = normalize(vec3(-at, 1.0));
vec4 own = body(texCoord);
float half1 = thin(z);
vec2 o = px * max(1.0, half1 * 0.8);
vec4 bl = body(texCoord - vec2(o.x, 0.0)), br = body(texCoord + vec2(o.x, 0.0)), bb = body(texCoord - vec2(0.0, o.y)), bt = body(texCoord + vec2(0.0, o.y));
vec4 four = vec4(body(texCoord - vec2(px.x, 0.0)).a, body(texCoord + vec2(px.x, 0.0)).a, body(texCoord - vec2(0.0, px.y)).a, body(texCoord + vec2(0.0, px.y)).a);
four = mix(vec4(1.0), four, step(vec4(0.01), four));
float first = min(border(own.a), border(min(min(four.x, four.y), min(four.z, four.w))) + 1.0);
float line = 1.0 - smoothstep(half1 - 0.5, half1 + 0.5, first);
float need = max(Depth.w > 0.5 ? 0.004 : 0.03, half1 * z / Depth.z) / (z * z);
float ends = 0.0, flat1 = Depth.w > 0.5 && own.a > 0.495 || border(own.a) > 61.0 ? 0.14 : 1.0;
for (int i = 0; i < 8; i++) {
float turn = float(i) * 0.7853982;
vec2 on = vec2(cos(turn), sin(turn)) * (half1 + 0.3);
float drop = (w + dx * on.x + dy * on.y - closeness(texCoord + on * px)) / need;
ends += smoothstep(0.3, 0.8, drop) * (Depth.w > 0.5 && drop * need * z * z < 0.12 ? flat1 : 1.0);
}
line = max(line, smoothstep(0.4, 2.2, ends));
float reach = wide(z);
float rest = max(border(own.a) - half1 * 0.5, 0.0);
float band = clamp(Depth.z / z * 0.1, 4.0, 58.0);
vec4 s = soft(texCoord, reach);
float inner = 1.0 - clamp(rest / band, 0.0, 1.0);
float haze = 1.0 - clamp(rest / (band * 2.6), 0.0, 1.0);
inner = inner * inner * (0.55 + 0.45 * inner);
haze *= haze;
vec2 lean = vec2(border(bl.a) - border(br.a), border(bb.a) - border(bt.a));
lean *= inner / max(length(lean), 0.5);
if (border(own.a) > 61.0) {
inner = smoothstep(0.0, 0.85, s.r) * (s.r > 0.002 ? smoothstep(-0.5 - z * 0.03, -0.2 - z * 0.01, edgeAt(s) - z) : 0.0);
haze = inner * 0.7;
lean = vec2(0.0);
}
float second = 0.0;
if (Depth.w > 0.5) {
float broad = min(Screen.y * 0.042, 58.0);
vec4 m = soft(texCoord, broad * 0.75);
vec2 q = px * broad * 0.3;
vec2 to1 = vec2(soft(texCoord + vec2(q.x, 0.0), broad * 0.75).a - soft(texCoord - vec2(q.x, 0.0), broad * 0.75).a,
soft(texCoord + vec2(0.0, q.y), broad * 0.75).a - soft(texCoord - vec2(0.0, q.y), broad * 0.75).a) / (broad * 0.6);
float along = clamp(m.a * 2.0 - 1.0, 0.0, 1.0), steep = max(length(to1) * 2.0, 0.004);
float hard = 0.4;
float deep = along / 0.82, off = abs(along - 0.82) / steep;
lean = -to1 / max(length(to1), 0.002) * (1.0 - smoothstep(0.5, 1.0, deep));
if (border(own.a) < 61.0 && rest / broad < deep) {
deep = rest / broad;
off = abs(rest - broad);
hard = 0.75;
lean = vec2(border(bl.a) - border(br.a), border(bb.a) - border(bt.a));
lean *= (1.0 - smoothstep(0.7, 1.0, deep)) / max(length(lean), 0.5);
}
float up = 1.0 - clamp(deep, 0.0, 1.0);
inner = up * up * 0.8 + 0.2 * up + 0.16 * step(deep, 1.0);
second = (1.0 - smoothstep(half1 * 0.2, half1 * 0.2 + 2.6, off)) * hard + 0.3 * exp(-off * off * 14.0 / (broad * broad) * 4.0);
haze = 1.0 - clamp(deep * 0.4, 0.0, 1.0);
}
vec3 bevel = normalize(n + vec3(lean, 0.0) * 0.9);
vec3 skin = own.rgb;
float cut = Mood.z * (1.0 - smoothstep(6.0, 16.0, z));
float carved = 0.0;
if (cut > 0.01) {
vec2 by = vec2(luma(br.rgb - bl.rgb), luma(bt.rgb - bb.rgb));
carved = smoothstep(0.14, 0.42, length(by)) * cut * (1.0 - line);
bevel = normalize(bevel + vec3(clamp(by * 1.2, -0.5, 0.5) * carved, 0.0));
}
float facing = clamp(dot(bevel, eye), 0.0, 1.0);
float much = Up.w;
vec2 size = w / (2.0 * Screen.zw);
vec2 bend = -(bevel.xy * 0.6 + n.xy * 0.4) * Form.x * 0.25 * size * much;
bend *= min(1.0, (Depth.w > 0.5 ? 0.014 : 0.05) / max(length(bend), 0.0001));
if (textureLod(DepthSampler, clamp(texCoord + bend, vec2(0.001), vec2(0.999)), 0.0).r < d) bend = vec2(0.0);
vec2 to = texCoord + bend;
vec3 back;
if (Form.y > 0.01) {
float spread = clamp(Form.y * 0.17 * size.y, 1.5 * px.y, 0.04);
float angle = 6.2831853 * fract(52.9829189 * fract(dot(floor(texCoord * Screen.xy), vec2(0.06711056, 0.00583715))));
vec2 dir = vec2(cos(angle), sin(angle));
vec3 sum = vec3(0.0);
for (int i = 0; i < 14; i++) {
sum += world(to + dir * vec2(px.x * Screen.y, 1.0) * spread * sqrt((float(i) + 0.5) / 14.0));
dir = vec2(dir.x * -0.7373688 - dir.y * 0.6754903, dir.x * 0.6754903 + dir.y * -0.7373688);
}
back = sum / 14.0;
} else if (Mood.y > 0.01) {
vec2 apart = bend * 0.45 * Mood.y + bevel.xy * px * 1.5 * Mood.y;
back = vec3(world(to - apart).r, world(to).g, world(to + apart).b);
} else {
back = world(to);
}
vec2 away = vec2(px.x * Screen.y, 1.0) * 0.07;
float around = luma(world(texCoord + away) + world(texCoord - away) + world(texCoord + vec2(away.x, -away.y)) + world(texCoord + vec2(-away.x, away.y))) * 0.2
+ luma(back) * 0.2;
float bright = lit(around);
vec3 ray = reflect(-eye, bevel);
vec3 hit = vec3(at, -1.0) * z + ray * (z * 0.5 + 3.0);
vec2 high = vec2(0.5 + ray.x * 0.35, 0.62 + 0.33 * clamp(dot(ray, Up.xyz), -1.0, 1.0));
vec2 found = hit.z < -0.1 ? hit.xy / -hit.z / Screen.zw * 0.5 + 0.5 : high;
vec2 inside = smoothstep(vec2(0.0), vec2(0.08), found) * (1.0 - smoothstep(vec2(0.92), vec2(1.0), found));
vec3 mirror = mix(world(high), world(found), inside.x * inside.y);
float clear = Depth.w > 0.5 ? 1.0 : 1.0 - smoothstep(40.0, 110.0, z);
float keep = Form.w;
if (Depth.w < 0.5) keep = mix(keep, 1.0, 0.7 * smoothstep(22.0, 70.0, z));
keep = mix(keep, max(keep, 0.55), Mood.x);
vec3 c = mix(back, vec3(luma(back)) * 0.35 + back * 0.65 + around * 0.06, Form.y * 0.5);
vec3 lamp = normalize(Up.xyz + vec3(0.45, 0.0, 0.55));
float sheen = clamp(dot(reflect(-eye, n), lamp) * 0.5 + 0.5, 0.0, 1.0);
vec3 milk = rim(bevel, 1.0) * bright;
c = mix(c, milk, clamp(Shine.z + haze * 0.16 + sheen * sheen * sheen * Shine.w, 0.0, 0.7));
c = mix(c, c * Tint.rgb * 1.5 + Tint.rgb * around * 0.3, Tint.w);
c = mix(world(texCoord), c, much);
c = mix(c, skin, mix(1.0, keep, much));
float edges = min(1.0, Form.z * 1.4) * clear * much;
float grazing = 1.0 - facing;
c = mix(c, mirror, clamp((0.03 + 0.4 * grazing * grazing * grazing) * edges, 0.0, 0.6));
vec3 light = rim(bevel, 0.12) * bright;
vec3 pale = rim(bevel, 0.7) * bright;
float spark = pow(max(dot(bevel, normalize(lamp + eye)), 0.0), 40.0) * inner;
c = mix(c, pale, clamp((inner * Shine.y * (0.75 + 0.5 * sheen) * (Depth.w > 0.5 ? 1.0 : 1.0 - 0.6 * smoothstep(8.0, 26.0, z)) + spark * 0.25 + carved * 0.2) * edges, 0.0, 0.9));
c = mix(c, light, clamp(second, 0.0, 0.9) * edges * (own.a > 0.495 ? 0.25 : 1.0));
c = mix(c, light, line * edges * (Depth.w > 0.5 ? 0.97 : mix(0.95, 0.5, smoothstep(9.0, 36.0, z))));
if (!(c.r + c.g + c.b >= 0.0)) c = skin;
if (Depth.w < 0.5) c = mix(c, skin, fogAt(at, z));
fragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}
`,"post/glass_soft.fsh":`uniform sampler2D InSampler;
in vec2 texCoord;
out vec4 fragColor;
void main() {
vec2 o = 1.0 / vec2(textureSize(InSampler, 0));
vec4 c = textureLod(InSampler, texCoord, 0.0) * 0.25;
c += (textureLod(InSampler, texCoord + o * vec2(1.4, 0.6), 0.0) + textureLod(InSampler, texCoord + o * vec2(-0.6, 1.4), 0.0)
+ textureLod(InSampler, texCoord + o * vec2(-1.4, -0.6), 0.0) + textureLod(InSampler, texCoord + o * vec2(0.6, -1.4), 0.0)) * 0.1875;
fragColor = vec4(c.rgb * min(1.6, 1.0 / max(c.r, 0.001)), c.a);
}
`,"post/glow_bright.fsh":`uniform sampler2D InSampler;
layout(std140) uniform KrovexGlow {
vec4 Step;
vec4 Look;
};
in vec2 texCoord;
out vec4 fragColor;
float hash(vec2 p) {
vec3 p3 = fract(vec3(p.xyx) * 0.1031);
p3 += dot(p3, p3.yzx + 33.33);
return fract((p3.x + p3.y) * p3.z);
}
float around = 0.0;
vec4 bright(vec2 uv) {
vec3 c = texture(InSampler, Step.z > 0.5 ? vec2(uv.x, 1.0 - uv.y) : uv).rgb;
float most = max(c.r, max(c.g, c.b));
float full = (most - min(c.r, min(c.g, c.b))) / max(most, 0.001);
float plain = dot(c, vec3(0.2126, 0.7152, 0.0722));
around += plain * 0.25;
float b = max(plain, max(max(c.r * 0.97, c.g * 0.95), c.b * smoothstep(0.58, 0.85, full)));
b -= 0.3 * smoothstep(0.02, 0.20, c.b - c.r) * smoothstep(-0.02, 0.03, c.g - c.r) * (1.0 - smoothstep(0.52, 0.68, full));
b = mix(b, most, Look.z);
float knee = clamp(b - Look.x + Look.y, 0.0, 2.0 * Look.y);
knee = knee * knee / (4.0 * Look.y + 0.0001);
c *= min(max(knee, b - Look.x) / mix(max(1.0 - Look.x, 0.05), max(b, 0.001), Look.z), 1.0);
float w = 1.0 / (1.0 + mix(0.7, 2.0, Look.z) * max(c.r, max(c.g, c.b)));
return vec4(c * w, w);
}
void main() {
vec4 s = bright(texCoord + Step.xy * vec2(-1.0, -1.0));
s += bright(texCoord + Step.xy * vec2(1.0, -1.0));
s += bright(texCoord + Step.xy * vec2(-1.0, 1.0));
s += bright(texCoord + Step.xy * vec2(1.0, 1.0));
vec3 c = sqrt(max(s.rgb / s.w, 0.0));
if (any(isnan(c))) c = vec3(0.0);
c += step(0.002, c) * (hash(gl_FragCoord.xy) - 0.5) / 255.0;
fragColor = vec4(clamp(c, 0.0, 1.0), clamp(around, 0.0, 1.0));
}
`,"post/glow_down.fsh":`uniform sampler2D InSampler;
layout(std140) uniform KrovexGlow {
vec4 Step;
vec4 Look;
};
in vec2 texCoord;
out vec4 fragColor;
float hash(vec2 p) {
vec3 p3 = fract(vec3(p.xyx) * 0.1031);
p3 += dot(p3, p3.yzx + 33.33);
return fract((p3.x + p3.y) * p3.z);
}
vec4 at(vec2 off) {
vec2 uv = texCoord + off * Step.xy;
vec4 c = texture(InSampler, Step.z > 0.5 ? vec2(uv.x, 1.0 - uv.y) : uv);
return vec4(c.rgb * c.rgb, c.a);
}
void main() {
vec4 all = (at(vec2(0.0)) * 4.0 + at(vec2(-1.0, -1.0)) + at(vec2(1.0, -1.0)) + at(vec2(-1.0, 1.0)) + at(vec2(1.0, 1.0))) / 8.0;
vec3 c = sqrt(all.rgb);
c += step(0.002, c) * (hash(gl_FragCoord.xy + 17.0) - 0.5) / 255.0;
fragColor = vec4(clamp(c, 0.0, 1.0), all.a);
}
`,"post/glow_finish.fsh":`uniform sampler2D InSampler;
layout(std140) uniform KrovexGlow {
vec4 Step;
vec4 Look;
};
in vec2 texCoord;
out vec4 fragColor;
float hash(vec2 p) {
vec3 p3 = fract(vec3(p.xyx) * 0.1031);
p3 += dot(p3, p3.yzx + 33.33);
return fract((p3.x + p3.y) * p3.z);
}
vec4 at(vec2 off) {
vec2 uv = texCoord + off * Step.xy;
vec4 c = texture(InSampler, Step.z > 0.5 ? vec2(uv.x, 1.0 - uv.y) : uv);
return vec4(c.rgb * c.rgb, c.a);
}
void main() {
vec4 all = (at(vec2(-0.5, -0.5)) + at(vec2(0.5, -0.5)) + at(vec2(-0.5, 0.5)) + at(vec2(0.5, 0.5))) * 0.25;
vec3 c = all.rgb * Look.x * (1.0 - Look.y * smoothstep(0.22, 0.62, all.a));
c /= 1.0 + 0.9 * max(c.r, max(c.g, c.b));
float most = max(c.r, max(c.g, c.b));
if (Look.y > 0.0 && most > 0.001) c *= 0.5 * tanh(most * 2.0) / most;
c += step(0.001, c) * (hash(gl_FragCoord.xy + 73.0) - 0.5) / 255.0;
if (any(isnan(c))) c = vec3(0.0);
fragColor = vec4(clamp(c, 0.0, 1.0), 0.0);
}
`,"post/glow_up.fsh":`uniform sampler2D InSampler;
uniform sampler2D OwnSampler;
layout(std140) uniform KrovexGlow {
vec4 Step;
vec4 Look;
};
in vec2 texCoord;
out vec4 fragColor;
float hash(vec2 p) {
vec3 p3 = fract(vec3(p.xyx) * 0.1031);
p3 += dot(p3, p3.yzx + 33.33);
return fract((p3.x + p3.y) * p3.z);
}
vec2 turned(vec2 uv) { return Step.z > 0.5 ? vec2(uv.x, 1.0 - uv.y) : uv; }
vec4 at(vec2 off) {
vec4 c = texture(InSampler, turned(texCoord + off * Step.xy));
return vec4(c.rgb * c.rgb, c.a);
}
void main() {
vec4 all = at(vec2(-1.0, 0.0)) + at(vec2(0.0, 1.0)) + at(vec2(1.0, 0.0)) + at(vec2(0.0, -1.0));
all = (all + (at(vec2(-0.5, 0.5)) + at(vec2(0.5, 0.5)) + at(vec2(0.5, -0.5)) + at(vec2(-0.5, -0.5))) * 2.0) / 12.0;
vec3 own = texture(OwnSampler, turned(texCoord)).rgb;
vec3 c = sqrt(mix(own * own, all.rgb, Look.w));
c += step(0.002, c) * (hash(gl_FragCoord.xy + 41.0) - 0.5) / 255.0;
fragColor = vec4(clamp(c, 0.0, 1.0), all.a);
}
`,"post/lobby_blur.fsh":`layout(std140) uniform KrovexLobbyPost {
vec4 Step;
vec4 Mix;
vec4 Map;
};
uniform sampler2D HalfSampler;
in vec2 texCoord;
out vec4 fragColor;
void main() {
vec2 uv = vec2(texCoord.x, texCoord.y * Map.x + Map.y);
vec4 mid = texture(HalfSampler, uv);
float own = mid.a * 2.0 - 1.0;
vec3 sum = mid.rgb * 0.02;
float all = 0.02;
float near = 0.0;
float a = 2.4 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
for (int i = 0; i < 36; i++) {
float r = sqrt((float(i) + 0.5) / 36.0);
a += 2.3999632;
vec4 s = texture(HalfSampler, clamp(uv + vec2(cos(a), sin(a)) * r * Step.xy, vec2(0.002), vec2(0.998)));
float b = s.a * 2.0 - 1.0;
float reach = abs(b);
if (b > own) reach = min(reach, abs(own) * 1.4);
float w = clamp((reach - r) * 7.0 + 0.7, 0.0, 1.0) * smoothstep(0.015, 0.06, reach);
sum += s.rgb * w;
all += w;
near += w * step(b, -0.02);
}
fragColor = vec4(sum / all, clamp(near / 36.0 * 2.2, 0.0, 1.0));
}
`,"post/lobby_down.fsh":`layout(std140) uniform KrovexLobbyPost {
vec4 Step;
vec4 Mix;
vec4 Map;
};
uniform sampler2D SceneSampler;
in vec2 texCoord;
out vec4 fragColor;
void main() {
vec2 uv = vec2(texCoord.x, texCoord.y * Map.x + Map.y);
vec4 sum = vec4(0.0);
float all = 0.0;
for (int i = 0; i < 4; i++) {
vec2 o = vec2(float(i & 1), float(i >> 1)) * 2.0 - 1.0;
vec4 s = texture(SceneSampler, uv + o * Step.xy);
float b = s.a * 2.0 - 1.0;
float w = abs(b) + 0.004;
sum += vec4(s.rgb, b) * w;
all += w;
}
sum /= all;
fragColor = vec4(sum.rgb, sum.a * 0.5 + 0.5);
}
`,"post/lobby_finish.fsh":`layout(std140) uniform KrovexLobbyPost {
vec4 Step;
vec4 Mix;
vec4 Map;
};
uniform sampler2D SceneSampler;
uniform sampler2D BlurSampler;
uniform sampler2D PageSampler;
in vec2 texCoord;
out vec4 fragColor;
float hash(vec2 p) {
vec3 q = fract(vec3(p.xyx) * 0.1031);
q += dot(q, q.yzx + 33.33);
return fract((q.x + q.y) * q.z);
}
void main() {
vec2 uv = vec2(texCoord.x, texCoord.y * Map.x + Map.y);
vec3 col = vec3(0.0);
if (Mix.x < 0.999) {
vec4 s = texture(SceneSampler, uv + Step.xy * vec2(-0.4, -0.4)) + texture(SceneSampler, uv + Step.xy * vec2(0.4, -0.4))
+ texture(SceneSampler, uv + Step.xy * vec2(-0.4, 0.4)) + texture(SceneSampler, uv + Step.xy * vec2(0.4, 0.4));
s *= 0.25;
col = s.rgb;
if (Mix.z > 0.5) {
vec4 b = texture(BlurSampler, uv + Step.zw * vec2(-0.5, -0.5)) + texture(BlurSampler, uv + Step.zw * vec2(0.5, -0.5))
+ texture(BlurSampler, uv + Step.zw * vec2(-0.5, 0.5)) + texture(BlurSampler, uv + Step.zw * vec2(0.5, 0.5));
b *= 0.25;
float off = abs(s.a * 2.0 - 1.0);
col = mix(col, b.rgb, max(smoothstep(0.03, 0.22, off), b.a));
}
}
if (Mix.x > 0.001) {
vec3 page = texture(PageSampler, uv).rgb;
float grey = dot(page, vec3(0.25, 0.65, 0.10));
page = mix(vec3(grey), page, 0.85) * Mix.w;
col = mix(col, page, Mix.x);
}
vec2 q = texCoord * 2.0 - 1.0;
float edge = dot(q * vec2(0.80, 0.72), q * vec2(0.80, 0.72));
col *= 1.0 - 0.34 * smoothstep(0.25, 1.35, edge);
col = col * Mix.y + (hash(gl_FragCoord.xy) - 0.5) / 255.0;
fragColor = vec4(col, 1.0);
}
`,"post/lobby_page.fsh":`layout(std140) uniform KrovexLobbyPost {
vec4 Step;
vec4 Mix;
vec4 Map;
};
uniform sampler2D FromSampler;
in vec2 texCoord;
out vec4 fragColor;
void main() {
vec2 uv = vec2(texCoord.x, texCoord.y * Map.x + Map.y);
vec3 sum = vec3(0.0);
float all = 0.0;
if (Mix.x < 0.5) {
for (int i = 0; i < 16; i++) {
vec2 o = vec2(float(i & 3), float(i >> 2)) - 1.5;
sum += texture(FromSampler, uv + o * Step.xy).rgb;
}
all = 16.0;
} else {
for (int i = -7; i <= 7; i++) {
float w = exp(-float(i * i) * 0.045);
sum += texture(FromSampler, clamp(uv + Step.xy * float(i), vec2(0.002), vec2(0.998))).rgb * w;
all += w;
}
}
fragColor = vec4(sum / all, 1.0);
}
`,"post/lobby_sky.fsh":`layout(std140) uniform KrovexLobbyPost {
vec4 Step;
vec4 Mix;
vec4 Map;
};
uniform sampler2D SkySampler;
in vec2 texCoord;
out vec4 fragColor;
void main() {
vec2 uv = vec2(texCoord.x, texCoord.y * Map.x + Map.y);
vec3 col = mix(Step.rgb, texture(SkySampler, uv * Map.zw + (1.0 - Map.zw) * 0.5).rgb, Mix.x);
if (Mix.z > 0.0) {
float g = dot(col, vec3(0.3, 0.59, 0.11));
col = mix(col, g * (0.46 - 0.10 * g) * vec3(0.93, 0.98, 1.06), Mix.z);
vec2 far = (texCoord - vec2(Step.w, 0.62)) * vec2(1.5, 1.9);
col += Mix.w * vec3(0.62, 0.68, 0.86) * (0.16 + 0.8 * exp(-3.0 * dot(far, far)) * (0.35 + 1.3 * g));
}
fragColor = vec4(col, Mix.y);
}
`,"post/motion_blur.fsh":`uniform sampler2D InSampler;
uniform sampler2D HistSampler;
layout(std140) uniform KrovexMotion {
vec4 Amount;
};
in vec2 texCoord;
out vec4 fragColor;
float krovexHash(vec2 p) {
vec3 q = fract(vec3(p.xyx) * 0.1031);
q += dot(q, q.yzx + 33.33);
return fract((q.x + q.y) * q.z);
}
void main() {
vec3 sharp = texture(InSampler, texCoord).rgb;
vec2 smear = Amount.yz;
vec3 now = sharp;
if (dot(smear, smear) > 0.0) {
float jitter = krovexHash(gl_FragCoord.xy) - 0.5;
vec3 sum = vec3(0.0);
float total = 0.0;
int looks = int(Amount.w + 0.5);
for (int i = 0; i < looks; i++) {
float t = (float(i) + 0.5 + jitter) / Amount.w - 0.5;
float weight = 1.0 - abs(t) * 1.3;
vec2 uv = clamp(texCoord + smear * t, vec2(0.001), vec2(0.999));
sum += texture(InSampler, uv).rgb * weight;
total += weight;
}
now = sum / total;
}
float k = clamp(Amount.x, 0.0, 0.9);
vec3 c = k > 0.0 ? mix(now, texture(HistSampler, texCoord).rgb, k) : now;
if (any(isnan(c)) || any(isinf(c))) {
c = sharp;
}
fragColor = vec4(c, 1.0);
}
`,"post/motion_trail.fsh":`uniform sampler2D HistSampler;
layout(std140) uniform KrovexMotion {
vec4 Amount;
};
in vec2 texCoord;
out vec4 fragColor;
void main() {
fragColor = vec4(texture(HistSampler, texCoord).rgb, clamp(Amount.x, 0.0, 0.9));
}
`,"post/puddles.fsh":`#ifndef KROVEX_ONLY_FOG
uniform sampler2D InSampler;
uniform sampler2D SkySampler;
#endif
uniform sampler2D DepthSampler;
uniform sampler2D NoiseSampler;
layout(std140) uniform PuddleConfig {
mat4 Ray;
mat4 ViewProj;
vec4 Camera;
vec4 Params;
vec4 Zenith;
vec4 Horizon;
vec4 Storm;
vec4 Grade;
vec4 Tint;
vec4 Extra;
vec4 Above;
vec4 Around;
};
in vec2 texCoord;
out vec4 fragColor;
float hash(vec2 p) {
vec3 p3 = fract(vec3(p.xyx) * 0.1031);
p3 += dot(p3, p3.yzx + 33.33);
return fract((p3.x + p3.y) * p3.z);
}
float noise(vec2 p) {
vec2 i = floor(p), f = fract(p);
f = f * f * (3.0 - 2.0 * f);
return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
float depthAt(vec2 uv) {
if (Extra.w > 1.5) uv.y = 1.0 - uv.y;
return texture(DepthSampler, uv).r;
}
const float SKY_DEPTH = 0.999995;
vec3 rayAt(vec2 uv) {
vec2 p = uv * 2.0 - 1.0;
return Ray[0].xyz * p.x + Ray[1].xyz * p.y + Ray[3].xyz;
}
float nearness(float depth) { return Ray[0].w + Ray[1].w * (1.0 - depth); }
float sceneQ(vec2 uv) { return nearness(depthAt(uv)); }
float worldLight() { return 0.5 + 0.5 * Storm.x; }
vec3 hazeColour() { return mix(Horizon.rgb, vec3(0.20, 0.25, 0.28), 0.6); }
float fogStrength() { return Storm.y * Extra.z * mix(0.8, 1.0, clamp(Params.z, 0.0, 1.0)); }
float fogDensity() { float strength = fogStrength(); return 0.075 * strength * strength + 0.01 * strength; }
vec3 fogColour() { return hazeColour() * 1.35 + vec3(0.06, 0.07, 0.08); }
float fogAmount(vec3 rel, float dist) {
if (fogStrength() <= 0.001) return 0.0;
vec2 drift = vec2(10.0, -7.0) * (Camera.w / 3600.0);
float lumps = 0.0;
for (int i = 1; i <= 3; i++) {
vec3 q = rel * (float(i) / 3.0) + vec3(Camera.x, 0.0, Camera.z);
vec4 n = textureLod(NoiseSampler, q.xz * (0.5 / 512.0) + q.y * 0.0007 + drift, 1.0);
lumps += n.r + n.g / 255.0;
}
lumps /= 3.0;
float cloud = 0.45 + 1.1 * smoothstep(0.25, 0.75, lumps);
float tau = fogDensity() * dist * cloud;
return clamp(1.0 - exp(-tau), 0.0, 1.0);
}
vec3 applyFog(vec3 colour, vec3 rel, float dist) { return mix(colour, fogColour(), fogAmount(rel, dist)); }
float fogWall(vec3 dir) {
float strength = fogStrength();
float wall = smoothstep(0.0, 1.0, 1.0 - clamp(dir.y / mix(0.08, 1.2, strength), 0.0, 1.0));
return clamp(wall * strength * 1.15, 0.0, 1.0);
}
vec3 airOverSky(vec3 colour, vec3 dir, float dimmed) {
colour *= mix(1.0, clamp(Storm.x / worldLight(), 0.0, 1.0), Params.z * dimmed);
return mix(colour, fogColour(), fogWall(dir));
}
#ifndef KROVEX_ONLY_FOG
vec3 skyAbove(vec3 dir) {
vec3 plain = mix(Around.rgb, Above.rgb, smoothstep(0.0, 0.55, dir.y));
if (Above.w < 0.5) return plain;
vec2 q = dir.xz / max(dir.y, 0.001) / 7.0;
vec2 uv = clamp(q, -1.0, 1.0) * 0.5 * vec2(1.0, -1.0) + 0.5;
if (Extra.w > 1.5) uv.y = 1.0 - uv.y;
return mix(textureLod(SkySampler, uv, 0.0).rgb, plain, smoothstep(0.55, 0.98, max(abs(q.x), abs(q.y))));
}
float onScreen(vec2 uv) {
vec2 inside = min(uv, 1.0 - uv);
return smoothstep(0.002, 0.16, min(inside.x, inside.y));
}
const int STEPS = 20;
vec3 mirrorOf(float q0, vec3 dir) {
vec3 sky = skyAbove(dir);
vec4 along = ViewProj * vec4(dir, 0.0);
if (along.w < 0.02) return airOverSky(sky, dir, 0.55);
vec2 far = along.xy / along.w * 0.5 + 0.5;
float seen = onScreen(far);
if (seen > 0.0) {
float q = sceneQ(far);
sky = mix(sky, textureLod(InSampler, far, 0.0).rgb, seen * (1.0 - smoothstep(1.0 / 110.0, 1.0 / 60.0, q)));
}
sky = airOverSky(sky, dir, 0.55);
vec2 way = far - texCoord;
vec2 room = (step(0.0, way) - texCoord) / (abs(way) + 1.0e-6) * sign(way + 1.0e-9);
float reach = along.w * 75.0 * q0;
float end = min(min(min(abs(room.x), abs(room.y)), 1.0), reach / (1.0 + reach));
float pixel = 1.5 / max(length(way * vec2(textureSize(DepthSampler, 0))), 1.0);
float pace = max(end / float(STEPS), pixel);
float before = 0.0, last = 0.0;
bool open = true;
for (int i = 1; i <= STEPS; i++) {
float s = min(pace * float(i), end);
float q = sceneQ(texCoord + way * s);
float ray = q0 * (1.0 - s);
float hit = -1.0;
bool behind = q > ray * 1.001 && q < q0 * 1.002;
if (behind) {
float t = s / (1.0 - s) / (q0 * along.w);
if (open || 1.0 / q > 1.0 / (q0 * (1.0 - before)) - 2.2 - t * 0.12) {
float front = max(before, pixel);
hit = s;
for (int k = 0; k < 5; k++) {
float mid = (front + hit) * 0.5;
float m = sceneQ(texCoord + way * mid);
if (m > q0 * (1.0 - mid) * 1.001 && m < q0 * 1.002) hit = mid; else front = mid;
}
}
} else if (last > ray && last < q0) {
hit = 1.0 - last / q0;
if (abs(sceneQ(texCoord + way * hit) / last - 1.0) > 0.01) hit = -1.0;
}
if (hit > 0.0) {
float t = hit / (1.0 - hit) / (q0 * along.w);
float gap = max(1.0 / (q0 * (1.0 - hit)) - 1.0 / sceneQ(texCoord + way * hit), 0.0);
float thick = 2.2 + t * 0.12;
vec2 uv = texCoord + way * (hit + pixel * 1.4 * clamp(gap * 2.0, 0.0, 1.0));
float sure = onScreen(uv) * (1.0 - smoothstep(thick * 0.3, thick * 1.1, gap)) * (1.0 - smoothstep(35.0, 75.0, t));
if (sure > 0.02) {
return mix(sky, mix(textureLod(InSampler, uv, 0.0).rgb, fogColour(), 1.0 - exp(-fogDensity() * t)), sure);
}
}
if (s >= end) break;
open = !behind;
before = s;
last = q;
}
return sky;
}
vec2 rings(vec2 p, float scale, float seed) {
vec2 q = p * scale;
vec2 cell = floor(q);
vec2 off = q - cell;
cell -= floor(cell / (64.0 * scale)) * 64.0 * scale;
float first = hash(cell + seed);
float beat = Camera.w * (0.9 + 0.5 * first) + first * 17.0;
float age = fract(beat);
vec2 pick = vec2(hash(cell + floor(beat) * 0.37 + seed * 2.0), hash(cell + floor(beat) * 0.61 + seed * 3.0 + 5.0));
off -= 0.3 + 0.4 * pick;
float r = length(off);
float x = (r - age * 0.30) * 34.0;
float wave = sin(x) * exp(-x * x * 0.10) * (1.0 - age) * (1.0 - age);
return off / max(r, 0.02) * wave;
}
vec2 waves(vec2 uv, vec2 drift, vec2 other, float lod) {
return vec2(textureLod(NoiseSampler, uv + drift, lod).a, textureLod(NoiseSampler, uv + other, lod).a) - 0.5;
}
vec3 waterNormal(vec2 world, float dist, float rain, float grain) {
float t = fract(Camera.w / 360.0);
vec2 uv = world / 64.0;
float lod = log2(max(grain * 16.0, 1.0));
vec2 wave = waves(uv, vec2(1.0, 1.0) * t, vec2(0.37 - t, 0.71 + t), lod);
wave += waves(uv * 2.5 + 0.19, vec2(-2.0, 2.0) * t, vec2(0.53 + 2.0 * t, 0.11 - 2.0 * t), lod + 1.3) * 0.45;
vec2 tilt = wave * (0.022 + 0.030 * rain) / (1.0 + dist * 0.10);
float close = 1.0 - smoothstep(0.03, 0.10, grain);
if (rain > 0.01 && close > 0.0) tilt += (rings(world, 1.25, 3.0) + rings(world + 0.37, 2.0, 11.0) + rings(world + 0.71, 2.75, 23.0) * 0.7) * 0.11 * rain * close;
return normalize(vec3(tilt.x, 1.0, tilt.y));
}
float closedGround(vec3 rel, float dist, float q0) {
float reach = max(0.085, 2.5 * Ray[2].x / q0);
vec4 middle = ViewProj * vec4(rel, 1.0);
float slack = 0.08 + dist * 0.012;
float holes = 0.0;
vec2 side = vec2(0.0);
vec2 to = vec2(0.9553, 0.2955);
for (int i = 0; i < 6; i++) {
vec3 clip = middle.xyw + (ViewProj[0].xyw * to.x + ViewProj[2].xyw * to.y) * reach;
if (clip.z > 0.05) {
vec2 uv = clamp(clip.xy / clip.z * 0.5 + 0.5, 0.0, 1.0);
float hole = clamp((1.0 / sceneQ(uv) - clip.z - slack) * 8.0, 0.0, 1.0);
holes += hole;
side += to * hole;
}
to = vec2(to.x * 0.5 - to.y * 0.8660254, to.x * 0.8660254 + to.y * 0.5);
}
return 1.0 - smoothstep(1.0, 1.9, holes - length(side)) * (1.0 - smoothstep(35.0, 60.0, dist));
}
vec2 surfaceAt(vec3 clip, vec3 rel) {
if (clip.z < 0.05) return vec2(0.0, 4.0);
vec2 size = vec2(textureSize(DepthSampler, 0));
vec2 uv = (floor(clamp(clip.xy / clip.z * 0.5 + 0.5, 0.0, 0.9999) * size) + 0.5) / size;
vec3 way = rayAt(uv) / max(sceneQ(uv), 1.0e-5) - rel;
return vec2(way.y, length(way.xz));
}
float same(float high) {
return 1.0 - smoothstep(0.80, 0.97, high) - smoothstep(0.07, 0.25, -high);
}
float wide(vec3 middle, vec3 block, vec2 ends, vec3 rel) {
float a = 1.0, b = 1.0, count = 0.0;
for (int i = 1; i < 5; i++) {
a *= same(surfaceAt(middle + block * float(i), rel).x);
b *= same(surfaceAt(middle - block * float(i), rel).x);
count += a + b;
if (a + b < 0.01) break;
}
return smoothstep(4.3, 4.8, count + a * same(ends.x) + b * same(ends.y));
}
float standing(vec3 rel) {
vec3 middle = (ViewProj * vec4(rel, 1.0)).xyw, east = ViewProj[0].xyw, south = ViewProj[2].xyw;
vec2 e = surfaceAt(middle + east * 5.0, rel), w = surfaceAt(middle - east * 5.0, rel);
vec2 s = surfaceAt(middle + south * 5.0, rel), n = surfaceAt(middle - south * 5.0, rel);
vec4 high = vec4(e.x, s.x, w.x, n.x);
vec4 hill = high * (1.0 - smoothstep(vec4(2.8), vec4(3.6), high));
vec2 slope = (hill.xy - hill.zw) / vec2(e.y + w.y, s.y + n.y) * smoothstep(vec2(0.0), vec2(0.5), -hill.xy * hill.zw);
float off = smoothstep(0.25, 0.33, length(slope));
float deep = smoothstep(1.4, 2.4, -min(min(high.x, high.y), min(high.z, high.w)));
if (deep > 0.0) off = max(off, deep * (1.0 - wide(middle, east, high.xz, rel) * wide(middle, south, high.yw, rel)));
return 1.0 - off;
}
float levelGround(vec3 rel, float q0) {
if (rel.y >= -0.02) return 0.0;
vec2 size = vec2(textureSize(DepthSampler, 0));
vec4 below = -ViewProj[1];
vec2 to = (below.xy - (texCoord * 2.0 - 1.0) * below.w) * size;
to = floor(to / max(max(abs(to.x), abs(to.y)), 1.0e-6) + 0.5) / size;
vec2 a = texCoord + to, b = texCoord - to;
float qa = sceneQ(a), qb = sceneQ(b);
float high = min(abs(rayAt(a).y / qa - rel.y), abs(rayAt(b).y / qb - rel.y));
float level = 1.0 - smoothstep(0.25, 0.5, high * q0 / Ray[2].x);
if (level < 1.0 && min(qa, qb) > q0 * 1.01) {
float y = rel.y + Camera.y;
level = max(level, 1.0 - smoothstep(0.004, 0.008, abs(y - floor(y + 0.5)) - 0.0002 / q0));
}
return level;
}
float stillWater(vec3 rel, float q0) {
return 1.0 - smoothstep(0.008, 0.012, abs(fract(rel.y + Camera.y) - 0.8879) - min(0.0002 / q0, 0.035));
}
vec3 wetGround(vec3 base, vec3 rel, float dist, float q0) {
if (Params.x <= 0.001) return base;
float along = max(length(rel.xz), -rel.y);
float fade = (1.0 - smoothstep(5.0, 8.0, fogDensity() * dist)) * clamp((Extra.y - along) / clamp(Extra.y * 0.1, 4.0, 64.0), 0.0, 1.0);
fade *= smoothstep(0.0, 0.25, Params.z);
if (fade <= 0.0) return base;
float small = Ray[2].x / q0;
float grain = min(small * dist / max(-rel.y, 0.02), 8.0);
float middle = sqrt(small * grain);
float soft = 0.03 * grain;
vec2 world = rel.xz + Camera.xz;
vec4 shapes = textureLod(NoiseSampler, world / 512.0, log2(max(middle * 2.0, 1.0)));
float field = (shapes.r + shapes.g / 255.0) * 0.74 + textureLod(NoiseSampler, world / 64.0, log2(max(middle * 16.0, 1.0))).b * 0.282 - 0.011;
float threshold = mix(0.74, 0.27, clamp(Params.x, 0.0, 1.0));
float over = field - threshold;
float lake = stillWater(rel, q0);
if (lake > 0.0 && base.r - base.b > 0.3) return base;
over = mix(over, 1.0, lake);
if (over < -max(0.13, soft)) return base;
float ground = levelGround(rel, q0) * fade;
if (ground <= 0.0) return base;
float damp = smoothstep(-0.13, 0.01, over) * 0.14 + smoothstep(-0.028 - soft, 0.004 + soft, over) * 0.20;
vec3 colour = base * (1.0 - damp * ground * (1.0 - lake));
float mask = smoothstep(-soft, 0.030 + soft, over) * ground;
if (mask <= 0.003) return colour;
if (dist > 7.0 && lake < 1.0) mask *= mix(1.0, max(standing(rel), lake), smoothstep(7.0, 16.0, dist));
if (mask <= 0.003) return colour;
float closed = dist < 60.0 ? closedGround(rel, dist, q0) : 1.0;
float depth = smoothstep(0.0, 0.16, over) * (0.75 + 0.25 * closed);
float rain = clamp(max(Params.w, Storm.w), 0.0, 1.0);
vec3 viewDir = rel / dist;
vec3 normal = normalize(mix(vec3(0.0, 1.0, 0.0), waterNormal(world, dist, rain, grain), 0.35 + 0.65 * depth));
vec2 bent = texCoord + normal.xz * 0.35 * depth / max(dist, 1.0);
vec3 bed = mix(textureLod(InSampler, bent, 0.0).rgb, base, smoothstep(0.15, 0.45, abs(1.0 / sceneQ(bent) - 1.0 / q0) - dist * 0.03));
bed *= mix(mix(vec3(0.74), vec3(0.50, 0.57, 0.60), depth), vec3(1.0), lake);
vec3 mirrored = reflect(viewDir, normal);
mirrored = normalize(vec3(mirrored.x, max(mirrored.y, 0.012), mirrored.z));
float facing = clamp(dot(-viewDir, normal), 0.0, 1.0);
float fresnel = mix(mix(0.16, 0.30, depth), 1.0, pow(1.0 - facing, 1.5));
float wet = clamp(Params.y * 1.12 * fresnel, 0.0, 1.0) * (0.55 + 0.45 * smoothstep(0.0, 0.05, over)) * closed;
vec3 water = wet * mask > 0.002 ? mix(bed, mirrorOf(q0, mirrored), wet) : bed;
water *= 1.0 + (normal.x + normal.z) * 1.8;
return mix(colour, water, mask);
}
void gradePass() {
float amount = Params.z;
vec2 px = 1.0 / vec2(textureSize(InSampler, 0));
vec3 c = texture(InSampler, texCoord).rgb;
vec3 around = (texture(InSampler, texCoord + vec2(px.x, 0.0)).rgb + texture(InSampler, texCoord - vec2(px.x, 0.0)).rgb
+ texture(InSampler, texCoord + vec2(0.0, px.y)).rgb + texture(InSampler, texCoord - vec2(0.0, px.y)).rgb) * 0.25;
c += (c - around) * 0.75 * amount;
float l = luma(c);
c = mix(vec3(l), c, mix(1.0, Grade.x, amount));
c *= mix(1.0, Grade.y * worldLight(), amount);
c = (c - 0.5) * mix(1.0, Grade.z, amount) + 0.5;
c = mix(c, c * 0.45 + luma(c) * Tint.rgb * 1.15, clamp(Grade.w * amount, 0.0, 1.0));
float depth = depthAt(texCoord);
if (depth < 0.85 && (Extra.w < 0.5 || Extra.w > 1.5)) {
float wet = clamp(max(Extra.x, Params.w * 0.35), 0.0, 1.0);
if (wet > 0.01) {
vec3 skyTone = mix(Horizon.rgb, Zenith.rgb, 0.5) * 0.9 + Tint.rgb * 0.15;
float edge = clamp((abs(dFdx(l)) + abs(dFdy(l))) * 16.0, 0.0, 1.0);
float drift = Camera.w * 0.5;
float band = smoothstep(0.78, 1.0, sin((texCoord.x * 4.0 + texCoord.y * 7.0) * 3.14159 + drift) * 0.5 + 0.5);
float speck = smoothstep(0.82, 1.0, noise(texCoord * vec2(46.0, 26.0) + drift * 0.3));
c = mix(c, c * 0.72 + skyTone * 0.62, 0.55 * wet);
c += vec3(0.30, 0.34, 0.38) * (edge * 0.9 + band * 0.55 + speck * 0.6) * wet;
}
}
if (any(isnan(c))) c = texture(InSampler, texCoord).rgb;
fragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}
#else
void main() {
float depth = depthAt(texCoord);
vec3 way = rayAt(texCoord);
float amount;
if (depth >= SKY_DEPTH) {
amount = fogWall(normalize(way));
} else {
vec3 rel = way / nearness(depth);
amount = fogAmount(rel, length(rel));
}
if (!(amount > 0.0)) discard;
fragColor = vec4(clamp(fogColour(), 0.0, 1.0) * amount, 1.0 - amount);
}
#endif
#ifndef KROVEX_ONLY_FOG
void main() {
if (Tint.w > 0.5) { gradePass(); return; }
vec3 base = texture(InSampler, texCoord).rgb;
float depth = depthAt(texCoord);
vec3 colour;
if (depth >= SKY_DEPTH) {
colour = airOverSky(base, normalize(rayAt(texCoord)), 1.0);
} else {
float q0 = nearness(depth);
vec3 rel = rayAt(texCoord) / q0;
float dist = length(rel);
colour = applyFog(wetGround(base, rel, dist, q0), rel, dist);
}
if (Storm.z > 0.01) {
vec2 px = 1.0 / vec2(textureSize(InSampler, 0));
vec3 bloom = vec3(0.0);
vec2 to = vec2(1.0, 0.0);
for (int i = 0; i < 8; i++) {
bloom += max(textureLod(InSampler, texCoord + to * px * (i % 2 == 0 ? 2.5 : 5.5), 0.0).rgb - 0.72, 0.0);
to = vec2(to.x - to.y, to.x + to.y) * 0.7071068;
}
colour += bloom / 8.0 * Storm.z * Params.z * 1.1;
}
if (any(isnan(colour))) colour = base;
fragColor = vec4(clamp(colour, 0.0, 1.0), 1.0);
}
#endif
`,"post/screen_looks.fsh":`uniform sampler2D InSampler;
layout(std140) uniform KrovexScreen {
vec4 Frame;
vec4 Look;
vec4 ToneA;
vec4 ToneB;
};
in vec2 texCoord;
out vec4 fragColor;
float hash(vec2 p) {
vec3 p3 = fract(vec3(p.xyx) * 0.1031);
p3 += dot(p3, p3.yzx + 33.33);
return fract((p3.x + p3.y) * p3.z);
}
float wavy(float x) {
float i = floor(x);
float f = x - i;
return mix(hash(vec2(i, 3.7)), hash(vec2(i + 1.0, 3.7)), f * f * (3.0 - 2.0 * f));
}
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
vec3 at(vec2 p) {
vec2 uv = clamp(p / Frame.xy, 0.0, 1.0);
return textureLod(InSampler, Frame.z > 0.5 ? vec2(uv.x, 1.0 - uv.y) : uv, 0.0).rgb;
}
float seen(vec2 p) { return sqrt(luma(at(p))); }
float edges(vec2 p, float r) {
float a = seen(p + vec2(-r, -r));
float b = seen(p + vec2(0.0, -r));
float c = seen(p + vec2(r, -r));
float d = seen(p + vec2(-r, 0.0));
float e = seen(p + vec2(r, 0.0));
float f = seen(p + vec2(-r, r));
float g = seen(p + vec2(0.0, r));
float h = seen(p + vec2(r, r));
return length(vec2(c + 2.0 * e + h - a - 2.0 * d - f, f + 2.0 * g + h - a - 2.0 * b - c));
}
vec3 mean(vec2 p, float r) {
return (at(p + vec2(-r, -r)) + at(p + vec2(r, -r)) + at(p + vec2(-r, r)) + at(p + vec2(r, r))) * 0.25;
}
vec3 rich(vec3 c, float much) { return max(mix(vec3(luma(c)), c, much), 0.0); }
float pattern(vec2 cell) {
vec2 a = mod(cell, 2.0);
vec2 b = mod(floor(cell * 0.5), 2.0);
return (4.0 * (2.0 * a.x + 3.0 * a.y - 4.0 * a.x * a.y) + 2.0 * b.x + 3.0 * b.y - 4.0 * b.x * b.y + 0.5) / 16.0;
}
float rim(vec2 uv) { return clamp(dot(uv - 0.5, uv - 0.5) * 2.0, 0.0, 1.0); }
vec3 comic(vec2 p) {
float s = Look.z;
vec3 c = at(p);
float l = luma(c);
float x = sqrt(l) * 5.0;
float flat5 = (floor(x) + smoothstep(0.35, 0.65, fract(x)) + 0.15) / 5.0;
vec3 o = rich(c * min(flat5 * flat5 / max(l, 0.004), 2.5), 1.4);
vec2 g = fract(vec2(p.x + p.y, p.y - p.x) * 0.7071 / s) - 0.5;
float big = clamp((0.42 - l) * 1.7, 0.0, 0.62);
float spot = 1.0 - smoothstep(big - 0.7 / s, big + 0.7 / s, length(g));
o *= 1.0 - 0.45 * spot * step(0.02, big);
float ink = smoothstep(0.38, 0.85, edges(p, max(1.0, s * 0.2)));
return mix(o, vec3(0.03, 0.02, 0.05), ink);
}
vec3 pixels(vec2 p) {
float s = Look.z;
vec2 cell = floor(p / s);
vec3 c = rich(mean((cell + 0.5) * s, s * 0.25), 1.15);
return clamp(floor(sqrt(c) * 7.0 + pattern(cell)) / 7.0, 0.0, 1.0) * clamp(floor(sqrt(c) * 7.0 + pattern(cell)) / 7.0, 0.0, 1.0);
}
vec3 tape(vec2 p) {
float s = Look.z;
float line = floor(p.y / s);
float move = 0.0;
float torn = 0.0;
if (Look.w < 0.5) {
move = (wavy(line * 0.09 + Frame.w * 2.3) - 0.5) * 1.6 * s + (hash(vec2(line, ToneA.w * 91.0)) - 0.5) * 0.35 * s;
float bad = fract(Frame.w * 0.07) * 1.4 - 0.2;
torn = 1.0 - smoothstep(0.0, 0.035, abs(p.y / Frame.y - bad));
move += torn * (hash(vec2(line, ToneB.w * 57.0)) - 0.5) * 14.0 * s;
}
vec2 q = p + vec2(move, 0.0);
float y = dot(at(q) * 1.6 - (at(q - vec2(s, 0.0)) + at(q + vec2(s, 0.0))) * 0.3, vec3(0.299, 0.587, 0.114));
vec3 c = vec3(0.0);
for (int i = 0; i < 6; i++) c += at(q + vec2((float(i) * 1.7 - 6.0) * s, 0.0));
c /= 6.0;
float iq = dot(c, vec3(0.596, -0.274, -0.322)) * 1.15;
float qq = dot(c, vec3(0.211, -0.523, 0.312)) * 1.15;
vec3 o = vec3(y + 0.956 * iq + 0.621 * qq, y - 0.272 * iq - 0.647 * qq, y - 1.106 * iq + 1.703 * qq);
o *= 0.93 + 0.07 * cos(6.2831853 * p.y / (s * 2.0));
o += (hash(vec2(floor(p.x / s), line) + ToneA.w * 311.0) - 0.5) * (0.05 + 0.35 * torn);
o = o * 0.93 + vec3(0.030, 0.026, 0.042);
return o * (1.0 - 0.45 * rim(p / Frame.xy));
}
vec3 film(vec2 p) {
float s = Look.z;
vec2 q = p;
float shine = 1.0;
if (Look.w < 0.5) {
q += (vec2(ToneA.w, ToneB.w) - 0.5) * 1.6 * s;
shine = 0.95 + 0.09 * ToneB.w;
}
float l = luma(at(q) * 0.5 + mean(q, 0.8 * s) * 0.5);
l = mix(l, l * l * (3.0 - 2.0 * l), 0.6);
l += (hash(floor(p / s) + ToneA.w * 517.0) - 0.5) * 0.13 * (1.0 - 0.5 * l);
if (Look.w < 0.5) {
for (int i = 0; i < 2; i++) {
float x = hash(vec2(float(i) + 3.0, floor(ToneA.w * 1000.0))) * Frame.x;
float there = step(0.55, hash(vec2(float(i) + 11.0, floor(ToneB.w * 1000.0))));
float d = abs(p.x - x - (wavy(p.y / Frame.y * 5.0 + float(i) * 9.0) - 0.5) * 6.0 * s);
l += (1.0 - smoothstep(0.4 * s, 1.1 * s, d)) * there * 0.35;
}
for (int i = 0; i < 3; i++) {
vec2 m = vec2(hash(vec2(float(i) + 21.0, floor(ToneA.w * 1000.0))), hash(vec2(float(i) + 31.0, floor(ToneB.w * 1000.0)))) * Frame.xy;
float d = length((p - m) * vec2(1.0, 0.6)) + (hash(floor(p / s)) - 0.5) * 3.0 * s;
l = mix(l, 0.03, (1.0 - smoothstep(1.5 * s, 5.0 * s, d)) * 0.8 * step(0.4, hash(m)));
}
}
float r = rim(p / Frame.xy);
l = clamp(l * shine * (1.0 - 0.85 * r * r - 0.15 * r), 0.0, 1.0);
return mix(ToneB.rgb, ToneA.rgb, l);
}
float strokes(vec2 p, vec2 dir, float apart) {
float d = abs(fract(dot(p, dir) / apart) - 0.5) * 2.0;
return smoothstep(0.52, 0.52 + 1.6 / apart, d);
}
vec3 sketch(vec2 p) {
float s = Look.z;
vec2 hand = (vec2(wavy(p.y / (17.0 * s)), wavy(p.x / (19.0 * s) + 50.0)) - 0.5) * 2.2 * s;
vec3 c = at(p + hand);
float l = sqrt(luma(mean(p + hand, 1.2 * s)));
float line = smoothstep(0.16, 0.75, edges(p + hand, max(1.0, 0.75 * s)));
vec2 h = p + hand * 2.0;
float apart = max(4.0, 4.5 * s);
float dark = strokes(h, vec2(0.7071, 0.7071), apart) * (1.0 - smoothstep(0.58, 0.80, l)) * 0.45;
dark = max(dark, strokes(h, vec2(-0.6, 0.8), apart) * (1.0 - smoothstep(0.38, 0.58, l)) * 0.6);
dark = max(dark, strokes(h, vec2(0.17, 0.985), apart * 0.8) * (1.0 - smoothstep(0.16, 0.36, l)) * 0.8);
float grain = hash(floor(p / max(1.0, 0.8 * s)));
dark = clamp(dark * (0.75 + 0.5 * grain) + line, 0.0, 1.0);
vec3 paper = vec3(0.965, 0.950, 0.915) * (0.975 + 0.035 * grain);
vec3 tone = clamp(c / max(max(c.r, max(c.g, c.b)), 0.05), 0.0, 1.0);
paper *= mix(vec3(1.0), tone, 0.30 * (1.0 - 0.6 * smoothstep(0.75, 1.0, l)));
return mix(paper, ToneB.rgb, dark * 0.92);
}
vec3 blueprint(vec2 p) {
float s = Look.z;
float l = luma(mean(p, s));
vec3 o = ToneB.rgb * (0.62 + 0.75 * sqrt(l));
vec2 small = abs(fract(p / (16.0 * s)) - 0.5) * 16.0 * s;
vec2 large = abs(fract(p / (80.0 * s)) - 0.5) * 80.0 * s;
float grid = max(step(8.0 * s - 0.5, max(small.x, small.y)) * 0.06, step(40.0 * s - 0.75, max(large.x, large.y)) * 0.13);
float line = smoothstep(0.14, 0.65, edges(p, max(1.0, 0.7 * s)));
o = mix(o, ToneA.rgb, max(grid, line * 0.95));
return o * (0.97 + 0.05 * hash(floor(p)));
}
vec3 handheld(vec2 p) {
float s = Look.z;
vec2 cell = floor(p / s);
float l = sqrt(luma(mean((cell + 0.5) * s, s * 0.25)));
float step4 = clamp(floor(l * 3.0 + pattern(cell)), 0.0, 3.0) / 3.0;
vec3 o = mix(ToneB.rgb, ToneA.rgb, step4);
vec2 f = fract(p / s) * s;
float gap = s < 2.5 ? 0.0 : max(1.0 - step(1.0, f.x), 1.0 - step(1.0, f.y));
return mix(o, ToneA.rgb * 0.92, gap * 0.16);
}
vec3 dream(vec2 p) {
float s = Look.z;
vec3 c = at(p);
vec3 b = vec3(0.0);
for (int i = 0; i < 16; i++) {
float r = sqrt((float(i) + 0.5) / 16.0) * 15.0 * s;
float a = float(i) * 2.3999632;
b += at(p + vec2(cos(a), sin(a)) * r);
}
b /= 16.0;
vec3 o = mix(c, b, 0.28);
o = 1.0 - (1.0 - o) * (1.0 - b * b * 0.75);
vec3 tone = ToneA.rgb / max(luma(ToneA.rgb), 0.2);
o = mix(o, luma(o) * tone, 0.24) * 0.90 + ToneA.rgb * 0.07;
float r = smoothstep(0.18, 0.95, rim(p / Frame.xy) + 0.10 * luma(b));
return mix(o, mix(ToneA.rgb, vec3(1.0), 0.45), r * 0.42);
}
vec3 twotone(vec2 p) {
float l = luma(at(p));
l = sqrt(l);
l = mix(l, l * l * (3.0 - 2.0 * l), 0.7);
return l < 0.55 ? mix(ToneB.rgb, ToneA.rgb, l / 0.55) : mix(ToneA.rgb, mix(ToneA.rgb, vec3(1.0), 0.88), (l - 0.55) / 0.45);
}
vec3 oil(vec2 p) {
float s = Look.z;
vec3 sum = vec3(0.0);
float total = 0.0;
for (int k = 0; k < 4; k++) {
vec2 way = vec2(float(k - (k / 2) * 2), float(k / 2)) * 2.0 - 1.0;
vec3 m = vec3(0.0);
vec3 m2 = vec3(0.0);
for (int i = 0; i < 4; i++) {
for (int j = 0; j < 4; j++) {
vec3 c = at(p + way * vec2(float(i), float(j)) * s);
m += c;
m2 += c * c;
}
}
m /= 16.0;
vec3 v = max(m2 / 16.0 - m * m, 0.0);
float busy = (v.r + v.g + v.b) * 900.0;
float w = 1.0 / (0.02 + busy * busy);
sum += m * w;
total += w;
}
vec3 o = rich(sum / total, 1.18);
vec2 weave = sin(p * 1.5708 / max(1.0, s * 0.7));
return o * (1.0 + 0.025 * weave.x * weave.y);
}
void main() {
vec2 p = texCoord * Frame.xy;
vec3 base = at(p);
vec3 c = base;
float k = Look.x;
if (k < 0.5) c = comic(p);
else if (k < 1.5) c = pixels(p);
else if (k < 2.5) c = tape(p);
else if (k < 3.5) c = film(p);
else if (k < 4.5) c = sketch(p);
else if (k < 5.5) c = blueprint(p);
else if (k < 6.5) c = handheld(p);
else if (k < 7.5) c = dream(p);
else if (k < 8.5) c = twotone(p);
else c = oil(p);
c = mix(base, c, Look.y);
if (any(isnan(c)) || any(isinf(c))) c = base;
fragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}
`,"post/weapon_skin.fsh":`layout(std140) uniform KrovexSkin {
vec4 Clock;
vec4 Colour;
vec4 Metal;
vec4 Size;
vec4 Axis;
vec4 Span;
};
uniform sampler2D ItemSampler;
uniform sampler2D PlanSampler;
uniform sampler2D SkySampler;
in vec2 texCoord;
out vec4 fragColor;
float hash(vec2 p) {
vec3 q = fract(vec3(p.xyx) * 0.1031);
q += dot(q, q.yzx + 33.33);
return fract((q.x + q.y) * q.z);
}
vec2 hash22(vec2 p) {
vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
q += dot(q, q.yzx + 33.33);
return fract((q.xx + q.yz) * q.zy);
}
float noise(vec2 p) {
vec2 i = floor(p);
vec2 f = p - i;
f = f * f * (3.0 - 2.0 * f);
return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
float sum = 0.0;
float amp = 0.53;
for (int i = 0; i < 4; i++) {
sum += amp * noise(p);
p = mat2(0.80, 0.60, -0.60, 0.80) * p * 2.03 + 7.1;
amp *= 0.5;
}
return sum;
}
vec3 cells(vec2 p) {
vec2 i = floor(p);
float one = 9.0;
float two = 9.0;
float id = 0.0;
for (int b = -1; b <= 1; b++) {
for (int a = -1; a <= 1; a++) {
vec2 c = i + vec2(float(a), float(b));
float d = length(c + hash22(c) - p);
if (d < one) {
two = one;
one = d;
id = hash(c + 3.7);
} else if (d < two) {
two = d;
}
}
}
return vec3(one, two - one, id);
}
float stars(vec2 p, float many, float share, float t) {
vec2 g = p * many;
vec2 i = floor(g);
vec2 r = hash22(i + 11.3);
float d = length(g - i - 0.2 - 0.6 * r);
float on = step(1.0 - share, hash(i + 5.1));
return on * exp(-d * d * 26.0) * (0.55 + 0.45 * sin(t * (1.1 + 2.0 * r.x) + 40.0 * r.y));
}
vec3 spectrum(float x) {
return 0.5 + 0.5 * cos(6.2831853 * (x + vec3(0.0, 0.33, 0.67)));
}
vec3 sky(vec2 p) {
vec2 at = vec2(0.5 + p.x * 0.86, 0.10 + p.y * 0.86);
if (Metal.w < 0.5) at.y = 1.0 - at.y;
vec3 c = texture(SkySampler, clamp(at, 0.004, 0.996)).rgb;
float l = dot(c, vec3(0.30, 0.55, 0.15));
c = max(mix(vec3(l), c, 1.32), 0.0);
c = pow(c, vec3(1.0 - 0.20 * exp(-l * 4.0))) * (1.0 + 0.85 * exp(-l * 4.5));
return c + vec3(0.9, 0.95, 1.0) * stars(p, 9.0, 0.10, Clock.x) * 0.35 * (1.0 - smoothstep(0.25, 0.7, l));
}
vec3 energy(vec2 p, float t, vec3 c) {
float top = max(c.r, max(c.g, c.b));
c = c / max(top, 0.12) * mix(0.55, 1.0, smoothstep(0.0, 0.6, top));
vec2 q = vec2(p.x * 3.4, p.y * 2.2 - t * 0.28);
float bend = fbm(q + vec2(0.0, 3.0));
float n = fbm(q * 1.3 + vec2(bend * 2.4, bend * 1.1 - t * 0.12));
float veins = pow(1.0 - abs(2.0 * n - 1.0), 7.0);
vec3 deep = c * c * 0.26 + c * 0.20;
vec3 col = mix(deep, c * 0.90, smoothstep(0.32, 0.78, n + 0.10 * bend));
col += (c * 0.7 + 0.35) * veins * 0.85;
float beat = (fract(t * 0.16) * 1.8 - 0.4 - p.y) * 5.0;
float pulse = exp(-beat * beat);
col += (c + 0.25) * pulse * 0.30;
return col + (c * 0.5 + 0.5) * stars(vec2(p.x, p.y - t * 0.05), 12.0, 0.09, t * 1.6) * 0.8;
}
vec3 ember(vec2 p, float t) {
vec2 q = p * vec2(4.6, 3.6) + vec2(0.0, -t * 0.05);
q += (fbm(q * 0.9 + t * 0.06) - 0.5) * 1.5;
vec3 c = cells(q);
float heat = 0.45 + 0.75 * fbm(p * 2.6 + vec2(t * 0.10, -t * 0.22));
float low = 1.0 - smoothstep(-0.1, 1.1, p.y);
float crack = exp(-c.y * 13.0) * heat;
float glow = exp(-c.y * 3.6) * heat;
vec3 col = vec3(0.075, 0.030, 0.032) * (0.7 + 0.6 * c.z);
col += vec3(0.95, 0.17, 0.03) * glow * (0.62 + 0.5 * low);
col += vec3(1.0, 0.62, 0.16) * crack * 1.05;
col += vec3(1.0, 0.95, 0.70) * pow(crack, 3.0) * 0.8;
vec2 up = vec2(p.x + 0.03 * sin(p.y * 9.0 + t), p.y - t * 0.16);
col += vec3(1.0, 0.60, 0.18) * stars(up, 8.0, 0.22, t * 3.0) * 1.1;
return col;
}
vec3 frost(vec2 p, float t) {
vec3 c = cells(p * vec2(5.2, 3.4) + vec2(0.0, 1.0));
vec3 d = cells(p * vec2(11.0, 7.5) + 4.0);
float turn = 0.5 + 0.5 * sin(t * 0.7 + c.z * 6.28 + p.y * 3.0);
vec3 col = mix(vec3(0.10, 0.36, 0.72), vec3(0.50, 0.84, 1.0), smoothstep(0.0, 1.0, c.z * 0.65 + 0.35 * turn));
col = mix(col, vec3(0.84, 0.97, 1.0), 0.30 * d.z * d.z + 0.25 * turn * c.z);
col += vec3(0.75, 0.93, 1.0) * exp(-c.y * 16.0) * 0.55;
col += vec3(0.70, 0.90, 1.0) * exp(-d.y * 24.0) * 0.16;
float mist = fbm(p * 3.0 + vec2(t * 0.07, -t * 0.05));
col = mix(col, vec3(0.90, 0.98, 1.0), 0.30 * smoothstep(0.55, 0.9, mist));
return col + vec3(1.0) * stars(p + vec2(0.0, t * 0.03), 11.0, 0.16, t * 2.4) * 0.95;
}
vec3 galaxy(vec2 p, float t) {
vec2 q = p - vec2(0.03, 0.52);
float r = length(q * vec2(1.5, 1.0));
float a = atan(q.y, q.x * 1.5);
float cloud = fbm(q * 4.2 + vec2(t * 0.03, -t * 0.05));
float arms = 0.5 + 0.5 * cos(2.0 * a - 9.0 * r - t * 0.35 + cloud * 3.2);
arms *= exp(-r * 1.9);
vec3 col = vec3(0.030, 0.020, 0.095) + vec3(0.12, 0.06, 0.34) * cloud;
col += mix(vec3(0.24, 0.42, 1.0), vec3(0.95, 0.30, 0.86), smoothstep(0.25, 0.80, fbm(q * 3.0 + 9.0 - t * 0.02))) * arms * (0.45 + cloud);
col += vec3(1.0, 0.86, 0.78) * exp(-r * r * 42.0) * 0.6;
col += vec3(0.62, 0.24, 0.80) * pow(cloud, 3.0) * 0.8;
col += vec3(0.86, 0.92, 1.0) * stars(p, 13.0, 0.26, t * 1.5) * 0.95;
return col + vec3(1.0, 0.90, 0.80) * stars(p + 3.1, 6.0, 0.20, t) * 1.0;
}
vec3 prism(vec2 p, float t) {
vec3 c = cells(p * vec2(4.4, 2.8) + 2.0);
float flow = p.y * 0.85 + p.x * 0.7 - t * 0.09;
vec3 col = spectrum(flow + c.z * 0.30);
col = mix(col, spectrum(flow * 1.6 + 0.25 + c.x * 0.4), 0.22);
col = pow(col, vec3(0.62)) * vec3(1.0, 0.86, 1.06);
col = mix(col, vec3(1.0), 0.10 + 0.26 * pow(0.5 + 0.5 * sin(t * 0.9 + c.z * 12.6 + p.y * 5.0), 4.0));
col += vec3(1.0) * exp(-c.y * 20.0) * 0.40;
return col + vec3(1.0) * stars(p, 10.0, 0.12, t * 2.0) * 0.8;
}
vec3 gold(vec2 p, float t) {
float brush = noise(vec2(p.x * 60.0, p.y * 3.0)) - 0.5;
float wave = 0.5 + 0.5 * sin(p.y * 7.0 + p.x * 9.0 + 1.6 * fbm(p * 3.0 + t * 0.05) - t * 0.35);
vec3 col = mix(vec3(0.50, 0.25, 0.03), vec3(1.0, 0.72, 0.17), smoothstep(0.0, 0.85, wave));
col = mix(col, vec3(1.0, 0.93, 0.60), smoothstep(0.72, 1.0, wave) * 0.8);
col *= 1.0 + 0.14 * brush;
float line = abs(fract(p.y * 5.0 + 0.16 * sin(p.x * 26.0)) - 0.5);
col *= 1.0 - 0.34 * (1.0 - smoothstep(0.02, 0.06, line));
col += vec3(1.0, 0.85, 0.45) * (smoothstep(0.05, 0.08, line) - smoothstep(0.08, 0.13, line)) * 0.22;
return col + vec3(1.0, 0.95, 0.75) * stars(p, 9.0, 0.10, t * 2.2) * 1.0;
}
vec3 fill(vec2 p, float t) {
int style = int(Clock.w + 0.5);
if (style == 1) return Size.w > 0.5 ? sky(p) : galaxy(p, t);
if (style == 3) return ember(p, t);
if (style == 4) return frost(p, t);
if (style == 5) return galaxy(p, t);
if (style == 6) return prism(p, t);
if (style == 7) return gold(p, t);
return energy(p, t, Colour.rgb);
}
void main() {
vec2 uv = texCoord;
if (Clock.z > 0.5) uv.y = 1.0 - uv.y;
vec4 item = texture(ItemSampler, uv);
if (item.a < 0.004) {
fragColor = vec4(0.0);
return;
}
vec4 plan = texture(PlanSampler, uv);
float t = Clock.x;
vec2 from = uv * Size.xy - Axis.xy;
vec2 p = vec2(-from.x * Axis.w + from.y * Axis.z, from.x * Axis.z + from.y * Axis.w) / Span.x;
float px = plan.g * 1.5;
vec3 f = vec3(0.0);
bool four = Colour.w > 1.5;
float o = four ? Span.y * 0.25 / Span.x : 0.0;
int many = four ? 4 : 1;
for (int i = 0; i < many; i++) {
f += fill(p + o * vec2(i == 0 || i == 2 ? 1.0 : -1.0, i < 2 ? 1.0 : -1.0), t);
}
f /= float(many);
if (plan.r < 0.5) {
float spill = (1.0 - smoothstep(0.0, 1.0, px)) * Clock.y;
fragColor = vec4(min(item.rgb + f * spill * 0.16, 1.0), item.a);
return;
}
float shade = plan.b;
float block = clamp(dot(item.rgb, vec3(0.21, 0.72, 0.07)) / max(dot(Metal.rgb, vec3(0.21, 0.72, 0.07)), 0.05), 0.0, 1.3);
float deep = Size.z > 0.5 && Size.z < 1.5 ? 0.75 : Size.z > 2.5 && Size.z < 3.5 ? 0.70 : 0.34;
vec3 c = f * (1.18 - deep + deep * mix(shade, block, 0.62));
c = mix(c, item.rgb, Clock.w < 1.5 ? 0.05 : Size.z > 2.5 && Size.z < 3.5 ? 0.10 : abs(Clock.w - 2.0) < 0.5 || Clock.w > 6.5 ? 0.20 : 0.13);
c = c * (1.0 - 0.42 * exp(-px * 4.5));
float lit = smoothstep(-0.10, 0.06, -p.x);
float line = smoothstep(0.02, 0.10, px) * (1.0 - smoothstep(0.16, 0.34, px));
c += (Metal.rgb * 0.75 + 0.25 * f) * line * (0.16 + 0.44 * lit);
c += (Metal.rgb * 0.5 + 0.5) * pow(shade, 4.0) * 0.16;
float sweep = (fract(t * 0.085) * 2.6 - 0.8) - (p.y + p.x * 0.9);
c += (vec3(0.6) + 0.4 * f) * exp(-sweep * sweep * 170.0) * (Size.z > 0.5 && Size.z < 1.5 ? 0.25 : 0.42);
fragColor = vec4(mix(item.rgb, clamp(c, 0.0, 1.0), Clock.y), item.a);
}
`,"post/world_looks.fsh":`#ifndef KROVEX_LAY
uniform sampler2D InSampler;
#endif
uniform sampler2D DepthSampler;
uniform sampler2D NoiseSampler;
layout(std140) uniform KrovexLooks {
mat4 Ray;
vec4 Eye;
vec4 Base;
vec4 Level;
vec4 NeonNear;
vec4 NeonFar;
vec4 NeonLook;
vec4 NeonMore;
vec4 BubbleAt;
vec4 BubbleLook;
vec4 BubbleTone;
vec4 BubbleGlow;
vec4 MistLook;
vec4 MistColour;
vec4 MistMore;
vec4 HazeColour;
vec4 WaveColour;
mat4 WavesA;
mat4 WavesB;
mat4 WavesC;
vec4 Fog;
vec4 GlassTone;
vec4 GlassLook;
vec4 GlassMore;
vec4 GlassSky;
vec4 GlassUp;
vec4 HazeTone;
vec4 HazeSun;
vec4 HazeLook;
vec4 HazeMore;
vec4 JumpTone;
vec4 JumpMore;
vec4 JumpLook;
mat4 JumpsA;
mat4 JumpsB;
mat4 JumpsC;
mat4 JumpsD;
vec4 HazeNear;
vec4 MistAir;
};
in vec2 texCoord;
out vec4 fragColor;
const float SKY_DEPTH = 0.999995;
float hash(vec2 p) {
vec3 p3 = fract(vec3(p.xyx) * 0.1031);
p3 += dot(p3, p3.yzx + 33.33);
return fract((p3.x + p3.y) * p3.z);
}
#ifdef KROVEX_LAY
#define COLOUR vec4
vec4 over(vec4 c, vec3 with, float part) { return vec4(mix(c.rgb, with, part), c.a * (1.0 - part)); }
#else
#define COLOUR vec3
vec3 over(vec3 c, vec3 with, float part) { return mix(c, with, part); }
#endif
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
vec2 turned(vec2 uv) { return Ray[2].y > 0.5 ? vec2(uv.x, 1.0 - uv.y) : uv; }
float depthAt(vec2 uv) { return texture(DepthSampler, turned(uv)).r; }
vec3 rayAt(vec2 uv) {
vec2 p = uv * 2.0 - 1.0;
return Ray[0].xyz * p.x + Ray[1].xyz * p.y + Ray[3].xyz;
}
float nearness(float depth) { return Ray[0].w + Ray[1].w * (1.0 - depth); }
float clearness(vec3 rel) {
float air = (length(rel) - Fog.x) / max(Fog.y - Fog.x, 0.001);
float land = (max(length(rel.xz), abs(rel.y)) - Fog.z) / max(Fog.w - Fog.z, 0.001);
return 1.0 - clamp(max(air, land), 0.0, 1.0);
}
float runner(vec3 spot, vec3 axis, vec3 face) {
vec3 along = vec3(1.0) - axis - face;
float which = dot(floor(spot + 0.5) + Base.xyz, axis) * 1.7 + dot(floor(spot * 2.0 + 0.55) + Base.xyz * 2.0, face) * 0.37
+ dot(along, vec3(3.1, 71.7, 151.3));
float lucky = hash(vec2(which, 17.3));
if (lucky > 0.2) return 0.0;
float way = hash(vec2(which, 5.9)) > 0.5 ? 1.0 : -1.0;
float x = fract(dot(spot + Base.xyz, along) / 32.0 * way - NeonMore.x + lucky * 5.0);
return smoothstep(0.80, 0.985, x) * (1.0 - smoothstep(0.985, 1.0, x));
}
vec3 neon(vec3 c, float depth, bool sky, vec3 ray, vec3 rel, vec3 dir) {
vec2 px = NeonLook.x / vec2(textureSize(DepthSampler, 0));
float q = nearness(depth);
float ql = nearness(depthAt(texCoord - vec2(px.x, 0.0)));
float qr = nearness(depthAt(texCoord + vec2(px.x, 0.0)));
float qd = nearness(depthAt(texCoord - vec2(0.0, px.y)));
float qu = nearness(depthAt(texCoord + vec2(0.0, px.y)));
vec2 inside = step(px, texCoord) * step(texCoord, 1.0 - px);
float most = max(max(max(ql, qr), max(qd, qu)), max(q, 0.000001));
float bend = max(abs(ql + qr - 2.0 * q) * inside.x, abs(qd + qu - 2.0 * q) * inside.y) / (most * Ray[2].x * NeonLook.x);
float away = length(ray) / most;
float line = smoothstep(0.45, 1.3, bend - 0.006 * away);
line *= mix(0.45, 1.0, smoothstep(0.80, 0.96, q / most));
float grid = 0.0;
float pulse = 0.0;
if (!sky && NeonLook.y > 0.5 && away < NeonLook.w) {
vec3 across = abs(qr - q) < abs(ql - q) ? rayAt(texCoord + vec2(px.x, 0.0)) / max(qr, 0.000001) - rel
: rel - rayAt(texCoord - vec2(px.x, 0.0)) / max(ql, 0.000001);
vec3 up = abs(qu - q) < abs(qd - q) ? rayAt(texCoord + vec2(0.0, px.y)) / max(qu, 0.000001) - rel
: rel - rayAt(texCoord - vec2(0.0, px.y)) / max(qd, 0.000001);
vec3 n = abs(cross(across, up));
float top = max(n.x, max(n.y, n.z));
float even = smoothstep(0.93, 0.98, top / max(length(n), 0.000000000001));
vec3 face = step(vec3(top), n);
vec3 wide = (abs(across) + abs(up)) / NeonLook.x;
vec3 spot = rel + Eye.xyz;
vec3 off = abs(fract(spot + 0.5) - 0.5);
vec3 thick = max(wide * NeonLook.x * 0.6, vec3(0.008));
vec3 on = (1.0 - smoothstep(thick, thick + wide * 1.2 + 0.001, off)) * (1.0 - smoothstep(vec3(0.08), vec3(0.28), wide));
on *= (1.0 - face) * even;
grid = max(on.x, max(on.y, on.z));
if (NeonLook.z > 0.5) {
if (on.x > 0.01) pulse = max(pulse, on.x * runner(spot, vec3(1.0, 0.0, 0.0), face));
if (on.y > 0.01) pulse = max(pulse, on.y * runner(spot, vec3(0.0, 1.0, 0.0), face));
if (on.z > 0.01) pulse = max(pulse, on.z * runner(spot, vec3(0.0, 0.0, 1.0), face));
}
}
float part = away / NeonLook.w;
float fade = 1.0 - smoothstep(0.6, 1.0, part);
vec3 tone = mix(NeonNear.rgb, NeonFar.rgb, smoothstep(0.05, 0.8, part));
float left = 1.0 - NeonFar.w;
float seen = clearness(dir * away);
vec3 night = c * mix(left, 1.0, 0.12) + NeonFar.rgb * 0.22 * NeonFar.w * exp(-7.0 * max(dir.y, 0.0));
if (!sky) {
vec3 land = mix(c, luma(c) * (NeonNear.rgb * 0.8 + 0.2), 0.55) * left;
land += NeonFar.rgb * 0.10 * NeonFar.w * smoothstep(0.3, 1.2, part);
night = mix(night, land, seen);
}
float light = clamp(max(line, grid * 0.5) * fade, 0.0, 1.0) * seen;
pulse *= seen;
vec3 lit = night + (tone * (light + pulse * 0.9) + vec3(pulse * pulse * 0.7 + light * light * 0.12)) * NeonNear.w;
return mix(c, lit, Level.x);
}
#ifndef KROVEX_LAY
vec3 skyThere(vec3 way) { return mix(GlassSky.rgb, GlassUp.rgb, smoothstep(-0.05, 0.75, way.y)); }
vec2 toEdge(vec3 in01, vec3 wide, vec3 face) {
vec3 off = min(in01, 1.0 - in01) + face * 9.0;
float d = min(off.x, min(off.y, off.z));
vec3 which = step(off, vec3(d));
return vec2(d, dot(which, wide) / max(dot(which, vec3(1.0)), 1.0));
}
vec3 onScreen(vec3 p) {
vec3 ahead = cross(Ray[0].xyz, Ray[1].xyz);
float size = dot(Ray[3].xyz, ahead);
float deep = dot(p, ahead) / size;
if (!(deep > 0.01)) return vec3(0.0);
vec2 at = vec2(dot(p, cross(Ray[1].xyz, Ray[3].xyz)), dot(p, cross(Ray[3].xyz, Ray[0].xyz))) / (size * deep) * 0.5 + 0.5;
if (min(at.x, at.y) <= 0.0 || max(at.x, at.y) >= 1.0) return vec3(0.0);
return vec3(at, 1.0 / deep);
}
vec3 across3(vec2 a, vec3 face) { return face.x > 0.5 ? vec3(0.0, a) : face.y > 0.5 ? vec3(a.x, 0.0, a.y) : vec3(a, 0.0); }
vec3 glass(vec3 c, float depth, vec3 ray, vec3 rel, vec3 dir, float dist) {
if (dist > GlassMore.z) return c;
vec2 px = 1.0 / vec2(textureSize(DepthSampler, 0));
float q = nearness(depth);
float ql = nearness(depthAt(texCoord - vec2(px.x, 0.0)));
float qr = nearness(depthAt(texCoord + vec2(px.x, 0.0)));
float qd = nearness(depthAt(texCoord - vec2(0.0, px.y)));
float qu = nearness(depthAt(texCoord + vec2(0.0, px.y)));
vec3 across = abs(qr - q) < abs(ql - q) ? rayAt(texCoord + vec2(px.x, 0.0)) / max(qr, 0.000001) - rel
: rel - rayAt(texCoord - vec2(px.x, 0.0)) / max(ql, 0.000001);
vec3 up = abs(qu - q) < abs(qd - q) ? rayAt(texCoord + vec2(0.0, px.y)) / max(qu, 0.000001) - rel
: rel - rayAt(texCoord - vec2(0.0, px.y)) / max(qd, 0.000001);
vec3 n = abs(cross(across, up));
float top = max(n.x, max(n.y, n.z));
vec3 face = step(vec3(top), n);
float even = smoothstep(0.985, 0.997, top / max(length(n), 0.000000000001));
vec3 spot = rel + Eye.xyz;
float at = abs(fract(dot(spot, face) + 0.5) - 0.5);
float slack = 0.012 + dist * dist * 0.000004;
at = min(at, min(abs(at - 0.5), abs(at - 0.0625)));
float part = even * (1.0 - smoothstep(slack, slack * 2.0, at));
float pixel = dist * Ray[2].x;
vec3 near = 1.0 - smoothstep(slack + pixel * 0.7, slack + pixel * 1.6, abs(fract(spot + 0.5) - 0.5));
float corner = (1.0 - even) * max(near.x * near.y, max(near.y * near.z, near.x * near.z)) * (1.0 - smoothstep(0.08, 0.2, pixel));
vec3 wide = part < 0.5 ? vec3(pixel * 1.5) : max(abs(across) + abs(up), vec3(0.00001));
part = max(part, corner);
part *= (1.0 - smoothstep(0.7, 1.0, dist / GlassMore.z)) * GlassTone.w * clearness(rel);
if (part < 0.004) return c;
vec3 look = -sign(dir) * face;
vec3 in01 = mix(fract(spot), vec3(0.5) + look * 0.5, face);
vec2 e = toEdge(in01, wide, face);
float fine = 1.0 - smoothstep(0.05, 0.28, e.y);
vec3 start = floor(spot);
vec3 sum = c;
float count = 1.0;
for (int i = 0; i < 8; i++) {
vec2 a = fract(vec2(0.7548777, 0.5698403) * (float(i) + 0.5)) * 0.88 + 0.06;
vec3 s = onScreen(mix(start + across3(a, face), spot, face) - Eye.xyz);
float w = s.z <= 0.0 ? 0.0 : 1.0 - smoothstep(0.004, 0.012, abs(nearness(depthAt(s.xy)) - s.z) / s.z);
if (w > 0.0) sum += textureLod(InSampler, turned(s.xy), 0.0).rgb * w;
count += w;
}
vec3 mean = mix(c, sum / count, fine);
float around = luma(mean) * 0.2;
count = 0.2;
for (int i = 0; i < 6; i++) {
float turn = float(i) * 1.0471976 + 0.4;
vec3 s = onScreen(rel + across3(vec2(cos(turn), sin(turn)) * (i % 2 == 0 ? 1.3 : 2.1), face));
if (s.z <= 0.0) continue;
float w = 1.0 - smoothstep(2.0, 4.0, abs(1.0 / max(nearness(depthAt(s.xy)), 0.000001) - 1.0 / s.z));
if (w > 0.0) around += luma(textureLod(InSampler, turned(s.xy), 0.0).rgb) * w;
count += w;
}
around /= count;
float light = 1.0 - exp(-8.0 * around * around / (around + 0.04));
float bevel = max(1.0 - e.x / max(GlassLook.w, 0.001), 0.0);
vec3 lean = (in01 - 0.5) * (1.0 - face);
float most = max(abs(lean.x), max(abs(lean.y), abs(lean.z)));
vec3 outwards = step(vec3(most - 0.0001), abs(lean)) * (1.0 - face) * sign(lean);
vec3 back = reflect(dir, normalize(look + outwards * bevel * bevel * 0.9));
float grazing = 1.0 - clamp(-dot(dir, look), 0.0, 1.0);
float mirror = 0.06 + 0.60 * grazing * grazing * grazing * grazing;
vec3 in2 = refract(dir, look, 0.72);
vec3 to = step(vec3(0.0), in2);
vec3 end = (to - in01) / (in2 + (to - 0.5) * 0.00002);
float run = min(end.x, min(end.y, end.z));
vec2 b = toEdge(clamp(in01 + in2 * run, 0.0, 1.0), wide * 1.3, step(end, vec3(run + 0.00001)));
float inner = (1.0 - smoothstep(GlassLook.z * 0.5, GlassLook.z * 0.5 + 0.02 + b.y * 1.5, b.x)) * 0.55 + 0.30 * exp(-b.x * 13.0);
inner *= fine;
vec3 tone = GlassTone.rgb;
vec3 sky = skyThere(back) * tone;
float clear = GlassLook.x;
vec3 deep = (spot + in2 * run * 0.6 + mod(Base.xyz, 64.0)) / 16.0;
float cloud = textureLod(NoiseSampler, deep.xz + deep.y * vec2(0.37, 0.61), 2.0).b;
vec3 ghost = mix(c, mean, (0.45 + 0.50 * clear) * fine);
ghost = mix(vec3(luma(ghost)) * tone, ghost, clamp(GlassMore.y * 1.5, 0.0, 1.0));
ghost *= (1.0 - 0.20 * clear * (1.0 - 0.6 * run)) * mix(1.0, 0.86 + 0.14 * cloud, clear * fine);
vec3 milk = mix(vec3(0.74, 0.84, 0.95), skyThere(look + vec3(0.0, 0.3, 0.0)), 0.45) * tone * light;
vec3 o = mix(ghost, milk, clear * (0.16 + 0.30 * (1.0 - GlassMore.y)) * (0.70 + 0.40 * run));
o = mix(o, sky * light, mirror * (0.5 + 0.5 * clear));
o += tone * light * inner * GlassLook.y * 0.32;
float band = fract(dot(spot + mod(Base.xyz, 64.0), vec3(0.375, 0.1875, 0.28125)) * 0.5 + dot(reflect(dir, look), vec3(0.9, -0.5, 0.7)) * 0.8);
band = smoothstep(0.0, 0.42, band) * (1.0 - smoothstep(0.50, 0.92, band));
o = mix(o, light * mix(vec3(1.0), tone, 0.5), band * band * GlassMore.x * (0.16 + 0.22 * grazing));
float rim = bevel * bevel * (0.38 + 0.30 * smoothstep(-0.2, 0.8, back.y)) * mix(0.5, 1.0, fine);
float thin = max(GlassLook.z * 0.5, e.y * 0.35);
float line = (1.0 - smoothstep(thin, thin + e.y * 0.9, e.x)) * min(1.0, 0.14 + 1.5 * GlassLook.z / e.y);
line = max(mix(min(3.0 * GlassLook.z, 0.4), line, fine), corner * min(1.0, 0.2 + 1.5 * GlassLook.z / e.y)) * GlassLook.y;
vec3 white = mix(tone, vec3(1.0), 0.72) * light;
o = mix(o, white, clamp(rim * GlassLook.y, 0.0, 0.8));
o = mix(o, white * 1.06, clamp(line, 0.0, 1.0));
return mix(c, o, part);
}
#endif
vec3 bubble(vec3 c, bool sky, vec3 rel, float dist) {
vec3 world = rel + Eye.xyz + Base.xyz;
float n = sky ? 0.5 : textureLod(NoiseSampler, (world.xz + world.y * vec2(0.37, 0.61)) / 64.0, 1.0).b;
float d = length(rel - BubbleAt.xyz) + (n - 0.5) * BubbleLook.x * 1.4;
float beyond = smoothstep(BubbleAt.w - BubbleLook.x, BubbleAt.w + BubbleLook.x, d);
float grey = (sky ? BubbleLook.w : mix(beyond, 1.0 - beyond, BubbleLook.z)) * BubbleLook.y;
float g = luma(c);
g = mix(g, g * g * (3.0 - 2.0 * g), 0.35);
vec3 toned = g * mix(vec3(1.0), BubbleTone.rgb, BubbleTone.w);
toned = mix(toned, vec3(g), g * g * 0.5);
vec3 o = mix(c, toned, grey);
if (!sky && BubbleGlow.w > 0.0) {
float wide = max(0.10 + BubbleLook.x * 0.35, dist * Ray[2].x * 1.6);
float edge = (d - BubbleAt.w) / wide;
o += BubbleGlow.rgb * exp(-edge * edge) * BubbleGlow.w * (0.45 + 0.75 * n) * clearness(rel);
}
return mix(c, o, Level.y);
}
float wave(vec4 at, vec4 how, vec3 mid, float own) {
if (how.x <= 0.001) return 0.0;
vec3 v = mid - at.xyz;
float r = length(vec3(v.x, v.y * 0.75, v.z)) + (own - 0.5) * 1.2;
float since = at.w - r;
float lit = smoothstep(-0.35, 0.25, since) * exp(-max(since, 0.0) / max(how.y, 0.05));
return lit * how.x * (1.0 - 0.6 * clamp(r / max(how.z, 0.5), 0.0, 1.0));
}
COLOUR waves(COLOUR c, float depth, vec3 rel, vec3 dir, float dist) {
vec3 spot = rel + Eye.xyz;
vec3 cell = floor(spot + dir * 0.03);
vec3 mid = cell + 0.5 - Eye.xyz;
vec3 id = cell + Base.xyz;
float own = hash(vec2(id.x + id.y * 7.31, id.z + id.y * 3.77));
float lit = wave(WavesA[0], WavesA[1], mid, own);
lit = max(lit, wave(WavesA[2], WavesA[3], mid, own));
lit = max(lit, wave(WavesB[0], WavesB[1], mid, own));
lit = max(lit, wave(WavesB[2], WavesB[3], mid, own));
lit = max(lit, wave(WavesC[0], WavesC[1], mid, own));
lit = max(lit, wave(WavesC[2], WavesC[3], mid, own));
lit *= Level.z * clearness(rel);
if (lit < 0.003) return c;
vec2 px = 1.0 / vec2(textureSize(DepthSampler, 0));
float q = nearness(depth);
float ql = nearness(depthAt(texCoord - vec2(px.x, 0.0)));
float qr = nearness(depthAt(texCoord + vec2(px.x, 0.0)));
float qd = nearness(depthAt(texCoord - vec2(0.0, px.y)));
float qu = nearness(depthAt(texCoord + vec2(0.0, px.y)));
vec3 across = abs(qr - q) < abs(ql - q) ? rayAt(texCoord + vec2(px.x, 0.0)) / max(qr, 0.000001) - rel
: rel - rayAt(texCoord - vec2(px.x, 0.0)) / max(ql, 0.000001);
vec3 up = abs(qu - q) < abs(qd - q) ? rayAt(texCoord + vec2(0.0, px.y)) / max(qu, 0.000001) - rel
: rel - rayAt(texCoord - vec2(0.0, px.y)) / max(qd, 0.000001);
vec3 n = abs(cross(across, up));
float top = max(n.x, max(n.y, n.z));
vec3 off = 0.5 - abs(fract(spot) - 0.5);
float least = min(off.x, min(off.y, off.z));
float most = max(off.x, max(off.y, off.z));
float edge = off.x + off.y + off.z - least - most;
if (top > 0.95 * length(n)) {
vec3 rest = off + step(vec3(top), n);
edge = min(rest.x, min(rest.y, rest.z));
}
float wide = dist * Ray[2].x;
float line = 1.0 - smoothstep(0.045 + wide * 0.5, 0.105 + wide * 2.0, edge);
if (top > 0.95 * length(n)) {
vec3 foot = abs(across) + abs(up);
vec3 on = 1.0 - smoothstep(0.045 + foot * 0.5, 0.105 + foot * 2.0, off);
on = mix(on, vec3(0.2), smoothstep(vec3(0.08), vec3(0.30), foot)) * (1.0 - step(vec3(top), n));
line = max(on.x, max(on.y, on.z));
}
float k = clamp(lit * max(line, WaveColour.w * (1.0 - 0.7 * edge)), 0.0, 1.0);
vec3 hot = mix(WaveColour.rgb, vec3(1.0), 0.45 * k * k);
c = over(c, hot, k * 0.8);
c.rgb += hot * k * 0.45;
return c;
}
const float TAU = 6.2831853;
float drawn(float d, float w, float foot) {
return clamp((w + foot * 0.5 - abs(d)) / foot, 0.0, 1.0) * min(1.0, 2.0 * w / foot);
}
float shine(float d, float w, float size) {
d = abs(d);
return 0.62 * exp(-d / (w * 2.6)) + 0.30 * exp(-d / (size * 0.15));
}
float bar(vec2 p, vec2 a, vec2 b) {
vec2 pa = p - a;
vec2 ba = b - a;
return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0));
}
float square(vec2 p, float a) {
vec2 q = abs(p) - a;
return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
}
vec2 turnedBy(vec2 p, float a) {
float s = sin(a);
float c = cos(a);
return vec2(p.x * c - p.y * s, p.x * s + p.y * c);
}
vec2 add(vec2 to, float d, float w, float foot, float size, float part) {
return max(to, vec2(drawn(d, w, foot), shine(d, w, size)) * part);
}
float rune(vec2 p, float own) {
float d = bar(p, vec2(0.0, -0.8), vec2(0.0, 0.8));
float k = floor(own * 6.0);
vec2 q = vec2(own * 12.0 - 2.0 * k > 1.0 ? -p.x : p.x, p.y);
if (k < 1.0) return min(d, min(bar(q, vec2(0.0, 0.8), vec2(0.55, 0.35)), bar(q, vec2(0.0, 0.2), vec2(0.55, -0.25))));
if (k < 2.0) return min(d, min(bar(q, vec2(-0.5, 0.1), vec2(0.0, 0.7)), bar(q, vec2(0.5, 0.1), vec2(0.0, 0.7))));
if (k < 3.0) return min(bar(q, vec2(-0.45, -0.8), vec2(-0.45, 0.8)), min(bar(q, vec2(-0.45, 0.8), vec2(0.45, 0.1)), bar(q, vec2(0.45, 0.1), vec2(-0.45, -0.3))));
if (k < 4.0) return min(d, min(bar(q, vec2(-0.5, -0.4), vec2(0.5, 0.4)), bar(q, vec2(-0.5, 0.4), vec2(0.0, 0.0))));
if (k < 5.0) return min(bar(q, vec2(-0.5, -0.5), vec2(0.0, 0.7)), min(bar(q, vec2(0.5, -0.5), vec2(0.0, 0.7)), bar(q, vec2(-0.3, -0.05), vec2(0.3, -0.05))));
return min(d, min(bar(q, vec2(0.0, -0.7), vec2(0.55, 0.0)), bar(q, vec2(0.55, 0.0), vec2(0.0, 0.7))));
}
vec3 circle(vec4 at, vec4 how, vec3 rel, vec3 dir, float pixel) {
if (how.x <= 0.002) return vec3(0.0);
vec3 v = rel - at.xyz;
float size = at.w;
float l = length(v.xz);
if (l > size * 1.45 || abs(v.y) > 1.55) return vec3(0.0);
vec2 p = v.xz;
vec2 out1 = p / max(l, 0.0001);
vec2 ahead = dir.xz / max(length(dir.xz), 0.0001);
float c = dot(out1, ahead);
float steep = max(abs(dir.y), 0.02);
float foot = max(pixel * sqrt(c * c / (steep * steep) + 1.0 - c * c), 0.0005);
float round1 = max(pixel * sqrt((1.0 - c * c) / (steep * steep) + c * c), 0.0005);
float even = max(foot, round1);
float w = JumpLook.x;
float angle = atan(p.y, p.x);
float style = JumpMore.w;
vec2 o = vec2(0.0);
float inside = 1.0 - smoothstep(size - foot, size + foot, l);
float fill = 0.16 * inside * smoothstep(0.35, 1.0, l / size);
if (style < 0.5) {
fill = 0.0;
o = add(o, l - size, w, foot, size, 1.0);
} else if (style < 1.5) {
o = add(o, l - size, w, foot, size, 1.0);
float gap = abs(fract((angle + how.z) / TAU * 3.0) - 0.5);
float arc = 1.0 - smoothstep(0.38 - round1 * 0.5 / max(l, 0.05), 0.40 + round1 * 0.5 / max(l, 0.05), gap);
o = add(o, l - size * 0.80, w * 0.75, foot, size, arc);
vec2 q = turnedBy(p, -how.z);
float step1 = TAU / 24.0;
float a = atan(q.y, q.x);
a -= step1 * floor(a / step1 + 0.5);
o = add(o, bar(vec2(cos(a), sin(a)) * l, vec2(size * 0.88, 0.0), vec2(size * 0.925, 0.0)), w * 0.45, even, size * 0.3, 0.7);
} else if (style < 2.5) {
o = add(o, l - size, w, foot, size, 1.0);
o = add(o, l - size * 0.77, w * 0.6, foot, size, 0.9);
vec2 q = turnedBy(p, how.z * 0.6);
float s = size * 0.77 * 0.70711;
o = add(o, square(q, s), w * 0.6, even, size * 0.6, 0.9);
o = add(o, square(turnedBy(q, TAU / 8.0), s), w * 0.6, even, size * 0.6, 0.9);
o = add(o, l - size * 0.36, w * 0.5, foot, size * 0.6, 0.8);
vec2 m = abs(turnedBy(p, -how.z)) / (size * 0.30);
float star = (sqrt(m.x) + sqrt(m.y) - 1.0) * size * 0.16;
o = max(o, vec2(1.0 - smoothstep(-even, even, star), 0.5 * exp(-max(star, 0.0) / (size * 0.05))) * 0.85);
if (l > size * 0.77 && l < size) {
float turn = (angle - how.z * 0.6) / TAU * 16.0;
float place = floor(turn);
vec2 g = vec2((fract(turn) - 0.5) * TAU / 16.0 * l, l - size * 0.885) / (size * 0.075);
o = add(o, rune(g, hash(vec2(mod(place, 16.0), 4.7))) * size * 0.075, w * 0.42, even, size * 0.25, 0.95);
}
} else if (style < 3.5) {
fill = 0.0;
for (int i = 0; i < 4; i++) {
float t = how.y * 1.5 - float(i) * 0.15;
if (t <= 0.0) break;
float left = max(1.0 - t, 0.0);
float r = JumpLook.y * (1.0 - left * left);
o = add(o, l - r, w * (1.0 - 0.17 * float(i)), foot, size, (1.0 - 0.2 * float(i)) * smoothstep(0.0, 0.12, t));
}
} else if (style < 4.5) {
for (int i = 0; i < 2; i++) {
float a = 6.0 * (angle - how.z * 0.6 + (i == 0 ? 0.0 : TAU / 12.0));
float wave1 = i == 0 ? 0.24 : 0.14;
float r = size * (0.94 - wave1 + wave1 * cos(a) - (i == 0 ? 0.0 : 0.16));
float lean = size * 6.0 * wave1 * sin(a) / max(l, 0.08);
o = add(o, (l - r) / sqrt(1.0 + lean * lean), w * (i == 0 ? 0.85 : 0.6), even, size, (i == 0 ? 1.0 : 0.75) * smoothstep(0.26, 0.44, l / size));
}
o = add(o, l - size, w * 0.7, foot, size, 0.9);
o = add(o, l - size * 0.24, w * 0.6, foot, size * 0.5, 0.8);
fill *= 0.6;
} else {
float e = l / size;
o.y = exp(-e * e * 2.6) * 1.05 + 0.65 * exp(-(e - 0.85) * (e - 0.85) * 70.0);
fill = 0.0;
}
float flat1 = (1.0 - smoothstep(0.6, 1.5, abs(v.y))) * how.x;
float edge = 1.0 - smoothstep(size * 1.15, size * 1.45, l);
return vec3(o.x, (o.y * JumpTone.w + fill) * edge, 0.5 - 0.5 * cos(angle - how.z) * smoothstep(0.0, 0.6, l / size)) * vec3(flat1, flat1, 1.0);
}
vec3 stronger(vec3 a, vec3 b) { return vec3(max(a.x, b.x), max(a.y, b.y), b.x + b.y > a.x + a.y ? b.z : a.z); }
COLOUR jumps(COLOUR c, float depth, vec3 rel, vec3 dir, float dist) {
float pixel = dist * Ray[2].x;
vec3 k = circle(JumpsA[0], JumpsA[1], rel, dir, pixel);
k = stronger(k, circle(JumpsA[2], JumpsA[3], rel, dir, pixel));
k = stronger(k, circle(JumpsB[0], JumpsB[1], rel, dir, pixel));
k = stronger(k, circle(JumpsB[2], JumpsB[3], rel, dir, pixel));
k = stronger(k, circle(JumpsC[0], JumpsC[1], rel, dir, pixel));
k = stronger(k, circle(JumpsC[2], JumpsC[3], rel, dir, pixel));
k = stronger(k, circle(JumpsD[0], JumpsD[1], rel, dir, pixel));
k = stronger(k, circle(JumpsD[2], JumpsD[3], rel, dir, pixel));
if (k.x + k.y < 0.003) return c;
vec2 px = 1.0 / vec2(textureSize(DepthSampler, 0));
float q = nearness(depth);
float ql = nearness(depthAt(texCoord - vec2(px.x, 0.0)));
float qr = nearness(depthAt(texCoord + vec2(px.x, 0.0)));
float qd = nearness(depthAt(texCoord - vec2(0.0, px.y)));
float qu = nearness(depthAt(texCoord + vec2(0.0, px.y)));
vec3 across = abs(qr - q) < abs(ql - q) ? rayAt(texCoord + vec2(px.x, 0.0)) / max(qr, 0.000001) - rel
: rel - rayAt(texCoord - vec2(px.x, 0.0)) / max(ql, 0.000001);
vec3 up = abs(qu - q) < abs(qd - q) ? rayAt(texCoord + vec2(0.0, px.y)) / max(qu, 0.000001) - rel
: rel - rayAt(texCoord - vec2(0.0, px.y)) / max(qd, 0.000001);
vec3 n = cross(across, up);
k.xy *= smoothstep(0.6, 0.85, abs(n.y) / max(length(n), 0.000000000001)) * JumpLook.z * clearness(rel);
vec3 pure = mix(JumpTone.rgb, JumpMore.rgb, k.z);
vec3 tone = mix(pure, vec3(1.0), JumpLook.w * (1.0 - abs(k.z * 2.0 - 1.0)));
float line = clamp(k.x, 0.0, 1.0);
float soft = clamp(k.y, 0.0, 1.0);
c = over(c, pure, soft * 0.50);
c.rgb += pure * soft * 0.38;
c = over(c, mix(tone, vec3(1.0), 0.22), line * 0.94);
c.rgb += tone * line * 0.12;
return c;
}
float airBelow(float y) {
y -= HazeLook.w;
return y < 0.0 ? y : HazeLook.z * (1.0 - exp(-y / HazeLook.z));
}
COLOUR haze(COLOUR c, bool sky, vec3 rel, float dist, vec3 dir) {
float air = abs(rel.y) < 0.05 ? (rel.y * 0.5 < HazeLook.w ? 1.0 : exp(-(rel.y * 0.5 - HazeLook.w) / HazeLook.z)) : (airBelow(rel.y) - airBelow(0.0)) / rel.y;
float x = max(dist - HazeLook.x, 0.0) / HazeLook.y;
float tau = x * sqrt(min(x, 1.0)) * clamp(air, 0.0, 1.0) * 1.7;
float to = dot(dir, vec3(HazeMore.x, HazeMore.y, 0.0));
float glow = (0.55 * exp((to - 1.0) * 5.0) + 0.45 * exp((to - 1.0) * 28.0)) * HazeSun.w;
float low = exp(-abs(dir.y) * 7.0) * HazeMore.z;
float part = (1.0 - exp(-tau * (1.0 + 0.8 * glow))) * HazeTone.w;
float up = max(dir.y, 0.0);
float band = HazeNear.w * exp(-up * 9.0 / (0.35 + HazeLook.z * 0.012));
part *= sky ? band : mix(band, 1.0, smoothstep(0.0, 0.3, clearness(rel)));
vec3 tone = mix(HazeNear.rgb, HazeTone.rgb, smoothstep(0.15, 1.5, tau));
tone = mix(tone, HazeSun.rgb, clamp(glow * (0.75 + 0.2 * HazeMore.w), 0.0, 1.0));
tone = mix(tone, vec3(1.0), 0.30 * low * luma(tone));
tone *= 1.0 + 0.18 * low + 0.20 * glow;
return over(c, min(tone, vec3(1.0)), clamp(part, 0.0, 0.97));
}
float below(float y) {
float u = (y - MistLook.x) / MistLook.y;
return -MistLook.y * (max(-u, 0.0) + log(1.0 + exp(-abs(u))));
}
COLOUR mist(COLOUR c, bool sky, vec3 rel, float dist, vec3 dir) {
if (HazeColour.w > 0.0) {
float x = max(dist - MistMore.w * 0.1, 0.0) / MistMore.w;
float far = (1.0 - exp(-x * sqrt(x))) * exp(-7.0 * max(dir.y, 0.0));
c = over(c, HazeColour.rgb, far * HazeColour.w * Level.w);
}
if (MistLook.z <= 0.0) return c;
float near = min(MistAir.x, dist);
float way = min(dist, max(MistColour.w, near + 8.0)) - near;
if (way <= 0.0) return c;
float y0 = dir.y * near;
float lid = MistLook.x - y0 + 4.0 * MistLook.y;
float from = 0.0;
float to = way;
if (lid < 0.0) {
if (dir.y >= -0.0001) return c;
from = lid / dir.y;
} else if (dir.y > 0.0001) to = min(to, lid / dir.y);
if (to <= from) return c;
float drop = dir.y * way;
float mean;
if (abs(drop) < 0.02 * MistLook.y) mean = 1.0 / (1.0 + exp(clamp((y0 + drop * 0.5 - MistLook.x) / MistLook.y, -40.0, 40.0)));
else mean = (below(y0 + drop) - below(y0)) / drop;
float tau = MistLook.z * way * max(mean, 0.0);
if (tau < 0.002) return c;
float lumps = 0.0;
float weight = 0.0;
float run = min(to - from, 110.0);
float left = 1.0;
float thin = MistLook.z * run / 4.0;
vec2 other = vec2(-MistMore.y, MistMore.x);
for (int i = 0; i < 4; i++) {
float s = (float(i) + 0.5) / 4.0;
float t = near + from + run * s * (0.4 + 0.6 * s);
vec3 p = dir * t + Eye.xyz + Base.xyz;
float high = smoothstep(-1.5, 2.0, (dir.y * t - MistLook.x) / MistLook.y);
float level = clamp(log2(1.0 + t * 0.02), 0.0, 4.0);
vec4 a = textureLod(NoiseSampler, p.xz / 512.0 + p.y * 0.0031 + MistMore.xy * 2.0, level);
vec4 b = textureLod(NoiseSampler, p.zx / 1024.0 + p.y * 0.0023 + other + 0.37, level);
float fine = textureLod(NoiseSampler, p.xz / 128.0 + p.y * 0.011 + MistMore.xy * 8.0, level).b;
float n = mix(a.r + a.g / 255.0, b.r + b.g / 255.0, 0.35 + 0.4 * high);
n = smoothstep(0.30, 0.70, n) * 0.78 + fine * 0.30 - 0.04;
lumps += n * left;
weight += left;
left *= exp(-thin * (0.4 + n) * (1.0 - 0.6 * high));
}
lumps = clamp(lumps / max(weight, 0.001), 0.0, 1.0);
tau *= mix(1.0, 0.22 + 1.75 * lumps, MistLook.w);
float part = 1.0 - exp(-tau);
vec3 air = MistColour.rgb * mix(1.0, 0.86 + 0.26 * lumps, MistLook.w * (1.0 - 0.5 * part * part));
if (MistAir.y > 0.0) {
vec2 at = (dir.xz * (near + min(way, 60.0)) + Eye.xz + Base.xz) / 1024.0;
vec4 s = textureLod(NoiseSampler, at * 2.0 + vec2(rel.y, -rel.y) * 0.0004, 3.0);
float beam = smoothstep(0.50, 0.72, s.r + s.g / 255.0);
air = mix(air, vec3(1.0) * max(air.r, max(air.g, air.b)) * 1.12, beam * MistAir.y * 0.5);
part = clamp(part + beam * MistAir.y * 0.18 * part * (1.0 - part) * 4.0, 0.0, 1.0);
}
return over(c, min(air, vec3(1.0)), part * MistMore.z * Level.w);
}
void main() {
#ifdef KROVEX_LAY
vec4 c = vec4(0.0, 0.0, 0.0, 1.0);
#else
vec3 plain = texture(InSampler, turned(texCoord)).rgb;
vec3 c = plain;
#endif
float depth = depthAt(texCoord);
bool sky = depth >= SKY_DEPTH;
vec3 ray = rayAt(texCoord);
vec3 dir = normalize(ray);
vec3 rel = sky ? dir * Base.w : ray / max(nearness(depth), 0.000001);
float dist = length(rel);
#ifndef KROVEX_LAY
if (GlassTone.w > 0.001 && !sky) c = glass(c, depth, ray, rel, dir, dist);
if (Level.x > 0.001) c = neon(c, depth, sky, ray, rel, dir);
if (Level.y > 0.001) c = bubble(c, sky, rel, dist);
#endif
if (Level.z > 0.001 && !sky) c = waves(c, depth, rel, dir, dist);
if (JumpLook.z > 0.001 && !sky) c = jumps(c, depth, rel, dir, dist);
if (HazeTone.w > 0.001) c = haze(c, sky, rel, dist, dir);
if (Level.w > 0.001) c = mist(c, sky, rel, dist, dir);
#ifdef KROVEX_LAY
if (c.a == 1.0 && c.rgb == vec3(0.0)) discard;
c.rgb += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
if (any(isnan(c)) || any(isinf(c))) discard;
fragColor = clamp(c, 0.0, 1.0);
#else
c += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
if (any(isnan(c)) || any(isinf(c))) c = plain;
fragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
#endif
}
`,"core/floating.fsh":`in vec2 texCoord;
in vec4 tint;
out vec4 fragColor;
const vec3 WHITE = vec3(1.0);
float spot(float r, float k, float px) {
float wider = 1.0 + k * px * px * 0.5;
return exp(-r * r * k / wider) / wider;
}
void main() {
vec2 cell = floor(texCoord * 0.5);
vec2 p = texCoord - cell * 2.0;
vec2 q = p * 2.0 - 1.0;
float kind = cell.x;
float t = cell.y / 32.0;
float r = length(q);
float px = min(max(length(dFdx(q)), length(dFdy(q))), 1.0);
float tiny = smoothstep(0.12, 0.40, px);
vec3 c = tint.rgb;
float a = 0.0;
float cover = 0.0;
if (kind < 0.5) {
float f = max(1.0 - r, 0.0);
float core = spot(r, mix(20.0, 60.0, t), px);
a = f * f * f * 0.65 + core * 1.3;
c = mix(c, WHITE, core * 0.7);
} else if (kind < 1.5) {
float wide = 0.66 * sqrt(max(1.0 - q.y * q.y, 0.0)) * (0.72 + 0.38 * q.y);
a = 1.0 - smoothstep(-0.07, 0.03, abs(q.x) - wide);
a *= smoothstep(0.0, 0.10, 0.93 - q.y - 0.6 * max(0.0, 0.33 - abs(q.x)));
c *= 0.80 + 0.28 * p.y;
c *= 1.0 - 0.10 * (1.0 - smoothstep(0.02, 0.10, abs(q.x)));
cover = 1.0;
} else if (kind < 2.5) {
float turn = atan(q.y, q.x + 0.0001);
float s = r * (1.0 + 0.18 * sin(turn * 3.0 + cell.y) + 0.10 * sin(turn * 5.0 + cell.y * 2.3));
float f = max(1.0 - r, 0.0);
float core = spot(s, 24.0, px);
a = f * f * f * 0.55 + core * 1.3;
c = mix(c, vec3(1.0, 0.93, 0.70), core * 0.75);
} else if (kind < 3.5) {
vec2 m = abs(q);
vec2 ray = pow(max(1.0 - m, 0.0), vec2(2.5)) * exp(-m.yx * m.yx * 190.0);
float core = spot(r, 60.0, px);
a = core + (ray.x + ray.y) * 0.75 * (1.0 - tiny) + max(1.0 - r, 0.0) * max(1.0 - r, 0.0) * 0.12 + 0.45 * tiny * exp(-r * r * 12.0);
c = mix(c, WHITE, clamp(core + (ray.x + ray.y) * 0.3, 0.0, 1.0) * 0.7);
} else if (kind < 4.5) {
float turn = atan(q.y, q.x + 0.0001) / 1.0471976;
float around = abs(fract(turn) - 0.5) * 1.0471976;
vec2 arm = r * vec2(cos(0.5235988 - around), sin(0.5235988 - around));
float stem = 1.0 - smoothstep(0.045, 0.115, arm.y);
float twigs = 1.0 - smoothstep(0.035, 0.10, abs(abs(arm.x - 0.12 * t * 1.6 - 0.50) - arm.y * 0.75 - 0.10));
twigs *= 1.0 - smoothstep(0.16, 0.24, arm.y);
a = max(max(stem, twigs * 0.85) * (1.0 - smoothstep(0.86, 0.98, r)), 0.8 * (1.0 - smoothstep(0.10, 0.26, r)));
a = mix(a, 0.8 * max(1.0 - r * r, 0.0), tiny);
cover = 0.9;
} else if (kind < 5.5) {
float y = q.y * 1.12 - 0.08;
float wide = 0.60 * max(1.0 - y * y, 0.0) * (1.0 - 0.34 * y);
wide *= 1.0 + 0.10 * sin(y * 17.0);
a = 1.0 - smoothstep(-0.06, 0.03, abs(q.x) - wide);
float stalk = (1.0 - smoothstep(0.03, 0.07, abs(q.x))) * (1.0 - smoothstep(-0.80, -0.76, q.y));
a = max(a * step(-0.9, q.y), stalk);
float vein = 1.0 - smoothstep(0.015, 0.06, abs(q.x));
vein = max(vein, 0.7 * (1.0 - smoothstep(0.02, 0.09, abs(fract(q.y * 2.6 - abs(q.x) * 1.7) - 0.5))));
c *= (0.84 + 0.24 * p.y) * (1.0 + 0.22 * vein);
cover = 1.0;
} else if (kind < 6.5) {
float turn = atan(q.y, q.x + 0.0001) / 6.2831853;
float skin = smoothstep(0.55, 0.93, r) * (1.0 - smoothstep(0.94, 0.99, r));
vec3 rainbow = 0.55 + 0.45 * cos(6.2831853 * (vec3(0.0, 0.33, 0.67) + turn + t + r * 0.7));
float shine = exp(-dot(q - vec2(-0.40, 0.44), q - vec2(-0.40, 0.44)) * 34.0) + 0.45 * exp(-dot(q - vec2(0.40, -0.46), q - vec2(0.40, -0.46)) * 60.0);
a = skin * 0.85 + shine + 0.05 * (1.0 - smoothstep(0.93, 0.98, r));
c = mix(c * (0.45 + rainbow * 0.75), WHITE, clamp(shine, 0.0, 1.0));
cover = 0.10;
} else if (kind < 7.5) {
vec2 h = vec2(q.x * 1.32, q.y * 1.30 + 0.12);
float f = dot(h, h) - 1.0;
float d = f * f * f - h.x * h.x * h.y * h.y * h.y;
a = 1.0 - smoothstep(-0.05, 0.06, d);
c = mix(c * (0.80 + 0.30 * p.y), WHITE, 0.45 * exp(-dot(q - vec2(-0.32, 0.36), q - vec2(-0.32, 0.36)) * 26.0));
a = max(a, 0.22 * max(1.0 - r, 0.0));
cover = 0.75;
} else if (kind < 8.5) {
float side = max(1.0 - q.x * q.x, 0.0);
a = side * side * smoothstep(0.0, 0.7, p.y) * (1.0 - smoothstep(0.86, 1.0, p.y));
cover = 0.10;
} else if (kind < 9.5) {
float along = (cell.y + p.y) / 32.0;
float outer = 1.0 - smoothstep(0.94, 1.0, p.x);
float edge = smoothstep(0.66, 0.93, p.x) * outer;
float lines = 0.74 + 0.26 * sin(p.x * 42.0 + sin(along * 9.0) * 1.5) * (1.0 - smoothstep(0.05, 0.14, px));
a = (pow(max(p.x, 0.0), 1.7) * 0.85 * lines + edge * 0.80) * outer;
c = mix(c, WHITE, edge * 0.75);
cover = 0.40;
} else if (kind < 10.5) {
vec2 m = min(p, 1.0 - p);
a = 0.20 + 0.80 * exp(-min(m.x, m.y) * 13.0);
cover = 0.18;
} else {
float side = max(1.0 - abs(q.x), 0.0);
float core = exp(-q.x * q.x * 30.0);
a = (side * side * 0.35 + core) * smoothstep(0.0, 0.05, p.y) * (1.0 - smoothstep(0.95, 1.0, p.y));
c = mix(c, WHITE, core * 0.55);
cover = 0.12;
}
a = clamp(a, 0.0, 1.6) * tint.a;
if (a < 0.003) discard;
fragColor = vec4(c * a, min(a, 1.0) * cover);
}
`,"core/floating.vsh":`layout(std140) uniform KrovexLights {
mat4 ViewProj;
};
in vec3 Position;
in vec2 UV0;
in vec4 Color;
out vec2 texCoord;
out vec4 tint;
void main() {
gl_Position = ViewProj * vec4(Position, 1.0);
texCoord = UV0;
tint = Color;
}
`,"core/floor_lyrics.fsh":`uniform sampler2D DepthSampler;
uniform sampler2D LetterSampler;
layout(std140) uniform KrovexFloorLyrics {
mat4 Ray;
vec4 Area;
vec4 At;
vec4 Way;
vec4 Sheet;
vec4 Part;
vec4 Sung;
vec4 Accent;
vec4 Look;
vec4 Fog;
};
in vec2 texCoord;
out vec4 fragColor;
const float EM = 96.0;
const float NEAR = 8.0;
const float SKY_DEPTH = 0.999995;
float hash(vec2 p) {
vec3 q = fract(vec3(p.xyx) * 0.1031);
q += dot(q, q.yzx + 33.33);
return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
vec2 i = floor(p);
vec2 f = fract(p);
f = f * f * (3.0 - 2.0 * f);
return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float edge(vec3 field) { return (field.r - 0.5) * 2.0 * NEAR; }
vec3 rayAt(vec2 uv) {
vec2 p = uv * 2.0 - 1.0;
return Ray[0].xyz * p.x + Ray[1].xyz * p.y + Ray[3].xyz;
}
float nearness(vec2 uv) { return max(Ray[0].w + Ray[1].w * (1.0 - texture(DepthSampler, uv).r), 0.000001); }
float clearness(vec3 rel) {
float air = (length(rel) - Fog.x) / max(Fog.y - Fog.x, 0.001);
float land = (max(length(rel.xz), abs(rel.y)) - Fog.z) / max(Fog.w - Fog.z, 0.001);
return 1.0 - clamp(max(air, land), 0.0, 1.0);
}
void main() {
if (texture(DepthSampler, texCoord).r >= SKY_DEPTH) discard;
float q = nearness(texCoord);
vec3 rel = rayAt(texCoord) / q;
vec3 off = rel - At.xyz;
bool plant = Look.w > 1.5 && off.y > 0.02 && off.y < 0.99 && At.y < -0.2 && rel.y < -0.02;
vec3 place = plant ? rel * (At.y / rel.y) : rel;
vec2 at = vec2(dot(place.xz - At.xz, Way.xy), dot(place.xz - At.xz, Way.zw));
float x = at.x + Sheet.z * 0.5;
vec2 spot = vec2(Sheet.x + x * EM, Sheet.y - at.y * EM);
float here = smoothstep(-3.2, -2.8, off.y) * (1.0 - smoothstep(1.9, 2.3, off.y));
if (here <= 0.0 || any(lessThan(spot, Part.xy + 1.0)) || any(greaterThan(spot, Part.zw - 1.0))) discard;
vec2 px = 1.0 / vec2(textureSize(DepthSampler, 0));
float ql = nearness(texCoord - vec2(px.x, 0.0));
float qr = nearness(texCoord + vec2(px.x, 0.0));
float qd = nearness(texCoord - vec2(0.0, px.y));
float qu = nearness(texCoord + vec2(0.0, px.y));
vec3 across = abs(qr - q) < abs(ql - q) ? rayAt(texCoord + vec2(px.x, 0.0)) / qr - rel : rel - rayAt(texCoord - vec2(px.x, 0.0)) / ql;
vec3 along = abs(qu - q) < abs(qd - q) ? rayAt(texCoord + vec2(0.0, px.y)) / qu - rel : rel - rayAt(texCoord - vec2(0.0, px.y)) / qd;
vec3 n = cross(across, along);
here *= plant ? 0.75 : smoothstep(0.40, 0.70, abs(n.y) / max(length(n), 0.000000000001));
here *= At.w * clearness(rel);
if (!(here > 0.003)) discard;
float dist = length(place);
float pixel = dist * Ray[2].x * EM;
float wide = pixel * length(Way.xy);
float deep = min(pixel * length(Way.zw) * dist / max(abs(place.y), 0.05), 40.0);
float soft = clamp(max(wide * 0.7, deep * 0.2), 0.35, 6.0);
vec2 texel = 1.0 / vec2(textureSize(LetterSampler, 0));
vec3 field = vec3(0.0);
float front = 0.0;
for (int i = 0; i < 4; i++) {
vec2 s = clamp(spot + vec2(0.0, (float(i) - 1.5) * 0.25 * deep), Part.xy + 0.5, Part.zw - 0.5);
vec3 f = texture(LetterSampler, s * texel).rgb;
field += f * 0.25;
front += smoothstep(-soft, soft, edge(f)) * 0.25;
}
float read = Sheet.w > 0.5 ? Sheet.z - x : x;
float sung = Sung.x - read;
float lit = smoothstep(-0.10, 0.10, sung);
float tau = sung * Sung.y;
float rise = max(1.0 + tau / 150.0, 0.0);
float hot = Sung.z * (tau < 0.0 ? rise * rise : exp(-tau / 280.0));
float gone = mod(Look.w, 2.0) > 0.5 ? clamp(Sung.w * 1.4 - 0.4 * clamp(read / max(Sheet.z, 0.01), 0.0, 1.0), 0.0, 1.0) : Sung.w;
float grain = gone > 0.0 ? noise(spot * 0.085) * 0.55 + noise(spot * 0.23) * 0.45 : 1.0;
float left = gone > 0.0 ? smoothstep(gone * 1.25 - 0.22, gone * 1.25 - 0.02, grain) : 1.0;
float burn = gone > 0.0 ? smoothstep(0.0, 0.12, gone) * smoothstep(0.30, 0.0, grain - gone * 1.25 + 0.1) : 0.0;
float shown = mix(Look.z, 1.0, lit);
float day = Accent.w;
vec3 accent = Accent.rgb;
vec3 pale = mix(accent, vec3(1.0), 0.62);
float near = field.g;
float shade = (near * near * 0.34 + smoothstep(0.62, 1.0, near) * 0.30) * mix(0.55, 1.0, day) * mix(0.66, 1.0, lit);
shade *= shown * (1.0 - gone) * mix(1.0, 0.6, Look.y);
float light = pow(near, 3.0) * (0.55 + 0.9 * hot) + near * near * (0.12 + 0.34 * hot);
light *= lit * Look.x * (1.0 - gone * gone) * mix(1.0, 0.45, day);
vec3 under = accent * 0.08 * shade + mix(accent, pale, 0.25 * near + 0.35 * hot * near) * light;
float cover = clamp(shade + light * 0.12 * day, 0.0, 1.0);
float up = clamp(at.y / 0.72 + 0.5, 0.0, 1.0);
vec3 face = mix(mix(mix(accent, vec3(1.0), 0.34), vec3(1.0), smoothstep(0.05, 0.80, up)), vec3(1.0), Look.y);
vec3 line = mix(mix(accent, pale, 0.15), mix(accent * 0.55, accent, 0.4), day);
face = mix(face, line, Look.y * (1.0 - smoothstep(2.2 - soft, 2.2 + soft, edge(field))));
face = mix(face, vec3(1.0), clamp(hot * 0.8, 0.0, 1.0));
vec3 c = mix(mix(accent, vec3(1.0), 0.80) * 0.85, face, lit);
c = mix(c, mix(pale, vec3(1.0), 0.5) * 1.15, burn);
float a = front * left * mix(Look.z, 0.84, lit);
vec4 all = vec4(c * a + under * (1.0 - a), a + cover * (1.0 - a)) * here;
if (max(all.a, max(all.r, max(all.g, all.b))) < 0.004) discard;
if (any(isnan(all)) || any(isinf(all))) discard;
fragColor = all;
}
`,"core/floor_lyrics.vsh":`layout(std140) uniform KrovexFloorLyrics {
mat4 Ray;
vec4 Area;
vec4 At;
vec4 Way;
vec4 Sheet;
vec4 Part;
vec4 Sung;
vec4 Accent;
vec4 Look;
vec4 Fog;
};
out vec2 texCoord;
void main() {
float x = gl_VertexID == 1 || gl_VertexID == 2 || gl_VertexID == 4 ? 1.0 : 0.0;
float y = gl_VertexID == 2 || gl_VertexID == 4 || gl_VertexID == 5 ? 1.0 : 0.0;
vec2 at = mix(Area.xy, Area.zw, vec2(x, y));
gl_Position = vec4(at, 0.0, 1.0);
texCoord = at * 0.5 + 0.5;
}
`,"core/glass_area.vsh":`layout(std140) uniform KrovexGlass {
vec4 Area;
vec4 Screen;
vec4 Depth;
vec4 Up;
vec4 Form;
vec4 Tint;
vec4 Mood;
vec4 Shine;
vec4 Rim;
};
out vec2 texCoord;
void main() {
float x = gl_VertexID == 1 || gl_VertexID == 2 || gl_VertexID == 4 ? 1.0 : 0.0;
float y = gl_VertexID == 2 || gl_VertexID == 4 || gl_VertexID == 5 ? 1.0 : 0.0;
vec2 uv = mix(Area.xy, Area.zw, vec2(x, y));
gl_Position = vec4(uv * 2.0 - 1.0, 0.0, 1.0);
texCoord = uv;
}
`,"core/glass_body.fsh":`#moj_import <minecraft:fog.glsl>
#moj_import <minecraft:dynamictransforms.glsl>
uniform sampler2D Sampler0;
in float sphericalVertexDistance;
in float cylindricalVertexDistance;
#ifdef PER_FACE_LIGHTING
in vec4 vertexPerFaceColorBack;
in vec4 vertexPerFaceColorFront;
#else
in vec4 vertexColor;
#endif
in vec4 lightMapColor;
in vec4 overlayColor;
in vec2 texCoord0;
in vec2 corner;
in vec3 place;
out vec4 fragColor;
vec2 toBorder(float u, float e, float f, float g, float area) {
vec2 by = vec2(dFdx(u), dFdy(u));
float slope = max(length(by), 0.0000001);
float inWorld = max(g * by.x * by.x - 2.0 * f * by.x * by.y + e * by.y * by.y, 0.0) / area;
return vec2(min(u, 1.0 - u) / slope, 1.0 / sqrt(max(inWorld, 0.0000001)));
}
void main() {
vec3 across = dFdx(place);
vec3 along = dFdy(place);
float e = dot(across, across);
float f = dot(across, along);
float g = dot(along, along);
float area = max(e * g - f * f, 1.0e-20);
vec2 a = toBorder(corner.x, e, f, g, area);
vec2 b = toBorder(corner.y, e, f, g, area);
vec4 color = texture(Sampler0, texCoord0);
#ifdef ALPHA_CUTOUT
if (color.a < ALPHA_CUTOUT) {
discard;
}
#endif
#ifdef PER_FACE_LIGHTING
color *= (gl_FrontFacing ? vertexPerFaceColorFront : vertexPerFaceColorBack) * ColorModulator;
#else
color *= vertexColor * ColorModulator;
#endif
#ifndef NO_OVERLAY
color.rgb = mix(overlayColor.rgb, color.rgb, overlayColor.a);
#endif
#ifndef EMISSIVE
color *= lightMapColor;
#endif
color = apply_fog(color, sphericalVertexDistance, cylindricalVertexDistance, FogEnvironmentalStart, FogEnvironmentalEnd, FogRenderDistanceStart, FogRenderDistanceEnd, FogColor);
float big = smoothstep(0.07, 0.11, min(a.y, b.y));
float away = max(min(a.x, b.x), (1.0 - big) * 63.0);
bool sheet = textureSize(Sampler0, 0).x >= 256 && abs(a.y - b.y) < 0.08 * b.y;
fragColor = vec4(color.rgb, (sheet ? 0.51 : 0.02) + 0.46 * log2(1.0 + clamp(away, 0.0, 63.0)) / 6.0);
}
`,"core/glass_body.vsh":`#moj_import <minecraft:light.glsl>
#moj_import <minecraft:fog.glsl>
#moj_import <minecraft:dynamictransforms.glsl>
#moj_import <minecraft:projection.glsl>
in vec3 Position;
in vec4 Color;
in vec2 UV0;
in ivec2 UV1;
in ivec2 UV2;
in vec3 Normal;
uniform sampler2D Sampler1;
uniform sampler2D Sampler2;
out float sphericalVertexDistance;
out float cylindricalVertexDistance;
#ifdef PER_FACE_LIGHTING
out vec4 vertexPerFaceColorBack;
out vec4 vertexPerFaceColorFront;
#else
out vec4 vertexColor;
#endif
out vec4 lightMapColor;
out vec4 overlayColor;
out vec2 texCoord0;
out vec2 corner;
out vec3 place;
void main() {
gl_Position = ProjMat * ModelViewMat * vec4(Position * (1.0 + float((gl_VertexID / 24) % 4) * 0.0001), 1.0);
sphericalVertexDistance = fog_spherical_distance(Position);
cylindricalVertexDistance = fog_cylindrical_distance(Position);
#ifdef PER_FACE_LIGHTING
vec2 light = minecraft_compute_light(Light0_Direction, Light1_Direction, Normal);
vertexPerFaceColorBack = minecraft_mix_light_separate(-light, Color);
vertexPerFaceColorFront = minecraft_mix_light_separate(light, Color);
#elif defined(NO_CARDINAL_LIGHTING)
vertexColor = Color;
#else
vertexColor = minecraft_mix_light(Light0_Direction, Light1_Direction, Normal, Color);
#endif
#ifndef EMISSIVE
lightMapColor = texelFetch(Sampler2, UV2 / 16, 0);
#else
lightMapColor = vec4(1.0);
#endif
#ifndef NO_OVERLAY
overlayColor = texelFetch(Sampler1, UV1, 0);
#else
overlayColor = vec4(1.0);
#endif
texCoord0 = UV0;
#ifdef APPLY_TEXTURE_MATRIX
texCoord0 = (TextureMat * vec4(UV0, 0.0, 1.0)).xy;
#endif
int k = gl_VertexID % 4;
corner = vec2(k == 1 || k == 2 ? 1.0 : 0.0, k >= 2 ? 1.0 : 0.0);
place = Position;
}
`,"core/glass_pane.fsh":`#ifndef KROVEX_EDGE
uniform sampler2D Sampler0;
uniform sampler2D Sampler1;
uniform sampler2D Sampler2;
#endif
in vec2 spot;
in vec2 seen;
in vec4 tint;
flat in vec4 box;
flat in vec4 way;
flat in vec2 finger;
out vec4 fragColor;
float round_box(vec2 p, vec2 h, float r) {
vec2 q = abs(p) - h + r;
return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
float cut_box(vec2 p, vec2 h, float c) {
vec2 q = abs(p) - h;
if (p.x * p.y > 0.0) {
float straight = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
return max(straight, (q.x + q.y + c) * 0.70710678);
}
return round_box(p, h, min(c * 0.3, min(h.x, h.y)));
}
float outside(vec2 p) {
return box.z < 0.0 ? cut_box(p, box.xy, -box.z) : round_box(p, box.xy, box.z);
}
vec2 way_out(vec2 p) {
vec2 side = vec2(p.x < 0.0 ? -1.0 : 1.0, p.y < 0.0 ? -1.0 : 1.0);
if (box.z < 0.0) {
vec2 q = abs(p) - box.xy;
if (p.x * p.y > 0.0 && (q.x + q.y - box.z) * 0.70710678 > max(q.x, q.y)) return side * 0.70710678;
}
float r = min(max(abs(box.z), box.w * 1.05), min(box.x, box.y));
vec2 q = abs(p) - box.xy + r;
if (q.x > 0.0 && q.y > 0.0) return side * q / max(length(q), 0.0001);
return q.x > q.y ? vec2(side.x, 0.0) : vec2(0.0, side.y);
}
float hash(vec2 p) {
vec3 q = fract(vec3(p.xyx) * 0.1031);
q += dot(q, q.yzx + 33.33);
return fract((q.x + q.y) * q.z);
}
#ifndef KROVEX_EDGE
vec3 calm(vec3 c, float press, float vivid) {
float plain = dot(c, vec3(0.2126, 0.7152, 0.0722));
c = max(mix(vec3(plain), c, vivid), 0.0);
return c / (1.0 + press * max(c.r, max(c.g, c.b)));
}
#endif
void main() {
float pixel = max(abs(dFdx(spot.x)) + abs(dFdy(spot.x)), 0.0001);
vec2 step_x = vec2(dFdx(seen.x), dFdx(spot.x)), step_y = vec2(dFdy(seen.y), dFdy(spot.y));
float d = outside(spot), cover = clamp(0.5 - d / pixel, 0.0, 1.0);
if (cover <= 0.0) {
fragColor = vec4(0.0);
return;
}
float deep = max(-d, 0.0), far = clamp(deep / box.w, 0.0, 1.0);
vec2 n = way_out(spot);
vec2 to_finger = (spot - finger) * abs(step_x.x) / 0.068;
float near = exp(-0.5 * dot(to_finger, to_finger));
float face = dot(n, way.zw);
float lit = 0.16 + 0.98 * pow(max(face, 0.0), 1.7) + 0.52 * pow(max(-face, 0.0), 2.2) + 0.60 * near;
#ifdef KROVEX_EDGE
float thin = clamp(box.w * 0.055, 0.75, 3.0);
#else
float thin = clamp(box.w * 0.030, 0.75, 3.0);
#endif
float from_line = (deep - 0.75 * thin) / thin;
float line = exp(-from_line * from_line), glow = exp(-deep / (box.w * 0.17));
#ifdef KROVEX_EDGE
float a = clamp((line * (0.30 + 2.1 * lit) + glow * 0.42 * lit) * tint.a, 0.0, 0.92);
fragColor = vec4(tint.rgb, 1.0) * (a * cover * way.x);
#else
float q = 1.0 - far;
float rise = pow(max(1.0 - q * q * q, 0.001), 1.0 / 3.0);
float slope = min(q * q / (rise * rise), 12.0) * 0.85;
float inside = slope / sqrt(1.0 + slope * slope) / 1.5;
float left = inside / sqrt(1.0 - inside * inside);
float shift = (slope - left) / (1.0 + slope * left) * (0.90 + 0.85 * rise) * box.w * way.y;
vec2 to_picture = vec2(step_x.x / step_x.y, step_y.x / step_y.y);
vec2 back = -n * shift, centre = seen + back * to_picture;
vec3 c = textureLod(Sampler0, centre, 0.0).rgb;
if (far < 1.0) {
vec2 wide = 0.45 / vec2(textureSize(Sampler2, 0));
vec3 rim = (textureLod(Sampler2, centre + wide * vec2(1.0, 0.4), 0.0).rgb + textureLod(Sampler2, centre + wide * vec2(-0.4, 1.0), 0.0).rgb
+ textureLod(Sampler2, centre + wide * vec2(-1.0, -0.4), 0.0).rgb + textureLod(Sampler2, centre + wide * vec2(0.4, -1.0), 0.0).rgb) * 0.25;
if (far < 0.5) {
vec3 sharp = vec3(0.0), sum = vec3(0.0);
for (int i = 0; i < 6; i++) {
float hue = (float(i) + 0.5) / 6.0, turn = float(i / 2) * 1.0472 + float(i % 2) * 3.14159265;
vec3 part = max(1.0 - 3.0 * abs(vec3(hue) - vec3(0.16667, 0.5, 0.83333)), 0.0);
vec2 at = back * (0.92 + 0.16 * hue) + vec2(cos(turn), sin(turn)) * 0.9;
sharp += part * textureLod(Sampler1, seen + at * to_picture, 0.0).rgb;
sum += part;
}
rim = mix(sharp / sum, rim, smoothstep(0.12, 0.50, far));
}
c = mix(rim, c, smoothstep(0.40, 1.0, far));
}
float inner = smoothstep(0.0, 0.85, far);
c = calm(c, mix(0.70, 2.0, inner), mix(1.25, 1.45, inner)) + 0.03;
c = mix(c, tint.rgb, tint.a * mix(0.28, 1.0, inner));
c *= 1.0 - 0.30 * exp(-deep / (box.w * 0.32)) * clamp(1.0 - lit, 0.0, 1.0);
float slant = clamp(dot(spot / box.xy, way.zw) * 0.5 + 0.5, 0.0, 1.0);
c += (line * 0.82 + glow * 0.15) * lit + 0.035 * slant * slant + 0.035 * near;
c += (hash(gl_FragCoord.xy) + hash(gl_FragCoord.yx + 71.0) - 1.0) * 0.006;
fragColor = vec4(clamp(c, 0.0, 1.0), 1.0) * (cover * way.x);
#endif
}
`,"core/glass_pane.vsh":`layout(std140) uniform DynamicTransforms {
mat4 ModelViewMat;
vec4 ColorModulator;
vec3 ModelOffset;
mat4 TextureMat;
};
layout(std140) uniform Projection {
mat4 ProjMat;
};
in vec3 Position;
in vec4 Color;
in vec2 UV0;
in ivec2 UV1;
in ivec2 UV2;
in vec3 Normal;
out vec2 spot;
out vec2 seen;
out vec4 tint;
flat out vec4 box;
flat out vec4 way;
flat out vec2 finger;
void main() {
gl_Position = ProjMat * ModelViewMat * vec4(Position.xy, 0.0, 1.0);
seen = gl_Position.xy / gl_Position.w * 0.5 + 0.5;
spot = UV0;
tint = Color;
box = vec4(vec2(UV1) * 0.25, vec2(UV2) * 0.125);
float light = Normal.z * 3.14159265;
way = vec4(clamp(Normal.x, 0.0, 1.0), clamp(Normal.y, 0.0, 1.0) * 2.0, cos(light), sin(light));
float across = floor(Position.z / 4096.0);
finger = vec2(across, Position.z - across * 4096.0) * 4.0 - 8192.0;
}
`,"core/grade_quad.vsh":`out vec2 texCoord;
void main() {
vec2 uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
gl_Position = vec4(uv * vec2(2, 2) + vec2(-1, -1), 0, 1);
texCoord = uv;
}
`,"core/lobby.fsh":`layout(std140) uniform KrovexLobby {
mat4 ViewProj;
vec4 Eye;
vec4 SkyLight;
vec4 SunLight;
vec4 FireLight;
vec4 Haze;
vec4 Lens;
vec4 Water;
vec4 Extra;
};
uniform sampler2D BlockSampler;
in vec2 texCoord;
in vec4 light;
in vec3 place;
in vec4 clip;
in float lamp;
out vec4 fragColor;
void main() {
vec4 tex = texture(BlockSampler, texCoord);
if (tex.a < 0.5) discard;
if (Extra.x > 0.5 && place.y < Water.x + 0.01) discard;
float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
if (light.a > 0.5 && light.a < 0.999 && grain >= light.a * 2.0 - 1.0) discard;
bool flame = light.a > 126.5 / 255.0 && light.a < 0.5;
if (flame && lamp < 0.6 && grain >= lamp * 1.7 - 0.02) discard;
if (light.a < 0.5 / 255.0 && grain < smoothstep(250.0, 410.0, distance(place.xz, Eye.xz))) discard;
vec3 base = pow(tex.rgb, vec3(2.2));
vec3 amount = light.rgb * light.rgb;
vec3 col = base * (SkyLight.rgb * amount.x + SunLight.rgb * amount.y + FireLight.rgb * amount.z * 2.0 + SkyLight.w);
if (flame || light.a < 0.5 / 255.0) {
vec3 cold = mix(vec3(dot(col, vec3(0.3, 0.6, 0.1))), col, 0.55) * 0.42;
col = mix(cold, base * (0.9 + 0.8 * base) * FireLight.w * max(sqrt(lamp), 1.0), clamp(lamp, 0.0, 1.0));
}
float away = clip.w;
float haze = 1.0 - exp(-Haze.w * away);
col = mix(col, Haze.rgb, haze);
vec3 soft = 0.4 + 0.6 * (1.0 - exp(-(max(col, 0.4) - 0.4) / 0.6));
col = pow(clamp(mix(col, soft, step(0.4, col)), 0.0, 1.0), vec3(1.0 / 2.2));
float off = (away - Lens.x) / max(away, 0.01);
float blur = clamp(max(abs(off) - 0.10, 0.0) * 1.25, 0.0, 1.0) * sign(off) * Lens.y;
fragColor = vec4(col, Extra.x > 0.5 ? 1.0 : 0.5 + 0.5 * blur);
}
`,"core/lobby.vsh":`layout(std140) uniform KrovexLobby {
mat4 ViewProj;
vec4 Eye;
vec4 SkyLight;
vec4 SunLight;
vec4 FireLight;
vec4 Haze;
vec4 Lens;
vec4 Water;
vec4 Extra;
};
layout(std140) uniform KrovexLobbyFires {
vec4 Groups;
vec4 LevelA;
vec4 LevelB;
vec4 LevelC;
vec4 LevelD;
vec4 LevelE;
vec4 LevelF;
mat4 FireA;
mat4 FireB;
mat4 FireC;
mat4 FireD;
mat4 FireE;
mat4 FireF;
};
in vec3 Position;
in vec2 UV0;
in vec4 Color;
out vec2 texCoord;
out vec4 light;
out vec3 place;
out vec4 clip;
out float lamp;
out float up;
out float roof;
vec4 sideOf(float kind) {
if (kind == 65.0) return vec4(0.0, 1.0, 0.0, 1.0);
if (kind == 4.0) return vec4(0.0, -1.0, 0.0, 1.0);
if (kind == 120.0) return vec4(1.0, 0.0, 0.0, 1.0);
if (kind == 10.0) return vec4(-1.0, 0.0, 0.0, 1.0);
if (kind == 80.0) return vec4(0.0, 0.0, 1.0, 1.0);
if (kind == 70.0) return vec4(0.0, 0.0, -1.0, 1.0);
return vec4(0.0);
}
vec4 normalOf(float kind) {
if (kind < 1.5 && kind > 0.5 || kind > 125.5 && kind < 126.5) return vec4(0.0, 1.0, 0.0, 1.0);
if (kind < 3.5 || kind > 124.5) return vec4(0.0);
float n = floor(kind - 3.5), a = floor((n + 0.5) / 11.0);
vec2 f = vec2(a, n - a * 11.0) / 5.0 - 1.0;
float up = 1.0 - abs(f.x) - abs(f.y);
if (up < 0.0) f = (1.0 - abs(f.yx)) * vec2(f.x < 0.0 ? -1.0 : 1.0, f.y < 0.0 ? -1.0 : 1.0);
return vec4(normalize(vec3(f.x, up, f.y)), 1.0);
}
vec4 shares(mat4 fires, vec4 level, vec4 n) {
vec4 dx = fires[0] - Position.x, dy = fires[1] - Position.y, dz = fires[2] - Position.z;
vec4 d2 = dx * dx + dy * dy + dz * dz + 0.0001;
vec4 face = n.w > 0.5 ? max((dx * n.x + dy * n.y + dz * n.z) / sqrt(d2), 0.0) : vec4(0.5);
vec4 warm = fires[3] * (0.18 + 0.82 * face) * 2.2 / (1.0 + 0.55 * d2);
vec4 own = step(d2, vec4(2.9)) / (0.01 + d2 * d2);
return vec4(dot(warm, vec4(1.0)), dot(warm, level - 1.0), dot(own, vec4(1.0)), dot(own, level));
}
void main() {
vec3 p = Position;
float kind = floor(Color.a * 255.0 + 0.5);
if (kind == 3.0 || kind == 125.0) {
float t = Eye.w;
p.x += 0.030 * sin(t * 1.3 + p.x * 0.7 + p.z * 0.5) + 0.014 * sin(t * 2.7 + p.z * 1.9 + p.y);
p.z += 0.024 * sin(t * 1.1 + p.z * 0.8 - p.x * 0.4 + 1.7) + 0.012 * sin(t * 3.1 + p.x * 2.1);
}
clip = ViewProj * vec4(p, 1.0);
vec4 n = sideOf(kind);
if (n.w > 0.5) {
vec3 from = Eye.xyz;
if (Extra.x > 0.5) from.y = 2.0 * Water.x - from.y;
if (dot(n.xyz, from - p) < 0.0) clip = vec4(2.0, 2.0, 2.0, 1.0);
} else {
n = normalOf(kind);
}
gl_Position = clip;
texCoord = UV0;
light = Color;
place = p;
lamp = 1.0;
up = kind == 125.0 ? 0.8 : (kind == 3.0 ? 0.45 : n.y * n.w);
roof = kind == 126.0 ? 1.0 : 0.0;
if (Groups.x > 0.5 && kind < 127.5) {
vec4 sum = shares(FireA, LevelA, n);
if (Groups.x > 1.5) sum += shares(FireB, LevelB, n);
if (Groups.x > 2.5) sum += shares(FireC, LevelC, n);
if (Groups.x > 3.5) sum += shares(FireD, LevelD, n);
if (Groups.x > 4.5) sum += shares(FireE, LevelE, n);
if (Groups.x > 5.5) sum += shares(FireF, LevelF, n);
float whole = max(sum.x, 2.0 * Color.b * Color.b * Groups.y);
light.b *= sqrt(clamp(1.0 + sum.y / max(whole, 0.00001), 0.0, 4.0));
if (sum.z > 0.0) lamp = sum.w / sum.z;
}
}
`,"core/lobby_air.fsh":`in vec2 texCoord;
in vec4 tint;
out vec4 fragColor;
int row(int picture, int y) {
if (picture == 2) {
if (y == 0) return 102;
if (y < 4) return 255;
if (y == 4) return 126;
if (y == 5) return 60;
return y == 6 ? 24 : 0;
}
if (picture == 3) {
if (y == 0) return 8;
if (y == 1) return 12;
if (y == 2) return 14;
if (y == 3) return 10;
if (y == 4) return 8;
if (y == 5) return 120;
return y == 6 ? 248 : 112;
}
if (y == 0 || y == 7) return 60;
return y == 1 || y == 6 ? 126 : 255;
}
void main() {
float glow = step(1.5, texCoord.x);
int picture = int(floor(texCoord.y * 0.5 + 0.2));
vec2 at = clamp(texCoord - 2.0 * vec2(glow, float(picture)), 0.0, 0.9999);
vec3 col = tint.rgb;
float a = tint.a;
if (picture == 0) {
vec2 p = at * 2.0 - 1.0;
float spot = max(1.0 - dot(p, p), 0.0);
a *= spot * spot;
} else if (picture == 5) {
float r = length(at * 2.0 - 1.0);
a *= smoothstep(1.0, 0.88, r) * smoothstep(0.58, 0.82, r);
} else if (picture > 1) {
int x = int(at.x * 8.0);
int y = 7 - int(at.y * 8.0);
if ((row(picture, y) >> (7 - x) & 1) == 0) discard;
float side = (float(7 - x) + float(7 - y)) / 14.0;
col *= 0.78 + 0.30 * side;
if (picture == 2 && y == 1 && (x == 1 || x == 2)) col = mix(col, vec3(1.0), 0.55);
col = min(col, vec3(1.0));
}
if (a < 0.002) discard;
fragColor = vec4(col * a, a * (1.0 - glow));
}
`,"core/lobby_air.vsh":`layout(std140) uniform KrovexLobby {
mat4 ViewProj;
vec4 Eye;
vec4 SkyLight;
vec4 SunLight;
vec4 FireLight;
vec4 Haze;
vec4 Lens;
vec4 Water;
vec4 Extra;
};
in vec3 Position;
in vec2 UV0;
in vec4 Color;
out vec2 texCoord;
out vec4 tint;
void main() {
gl_Position = ViewProj * vec4(Position, 1.0);
texCoord = UV0;
tint = Color;
}
`,"core/lobby_clear.fsh":`layout(std140) uniform KrovexLobby {
mat4 ViewProj;
vec4 Eye;
vec4 SkyLight;
vec4 SunLight;
vec4 FireLight;
vec4 Haze;
vec4 Lens;
vec4 Water;
vec4 Extra;
};
uniform sampler2D BlockSampler;
uniform sampler2D SkySampler;
uniform sampler2D MirrorSampler;
in vec2 texCoord;
in vec4 light;
in vec3 place;
in vec4 clip;
out vec4 fragColor;
vec3 toLinear(vec3 c) { return pow(c, vec3(2.2)); }
float wave(vec2 p, float t) {
return sin(p.x * 1.9 + p.y * 0.8 + t * 0.9) * 0.5 + sin(p.y * 2.7 - p.x * 1.1 - t * 1.2) * 0.3
+ sin((p.x + p.y) * 5.3 + t * 1.9) * 0.14 + sin((p.x - p.y) * 7.9 - t * 2.3) * 0.08;
}
void main() {
vec4 tex = texture(BlockSampler, texCoord);
vec3 amount = light.rgb * light.rgb;
vec3 lit = SkyLight.rgb * amount.x + SunLight.rgb * amount.y + FireLight.rgb * amount.z * 2.0 + SkyLight.w;
vec3 base = toLinear(tex.rgb);
float away = clip.w;
float slant = abs(dFdx(place.y)) + abs(dFdy(place.y));
vec3 col;
float solid;
if (light.a > 0.5 / 255.0 && light.a < 2.5 / 255.0) {
float t = Eye.w;
vec2 p = (floor(place.xz * 16.0) + 0.5) / 16.0;
float calm = 1.0 / (1.0 + away * 0.05);
float h = wave(p, t);
vec2 slope = vec2(wave(p + vec2(0.09, 0.0), t) - h, wave(p + vec2(0.0, 0.09), t) - h) * calm;
vec3 view = normalize(place - Eye.xyz);
vec3 n = normalize(vec3(-slope.x * 0.35, 1.0, -slope.y * 0.35));
vec3 r = reflect(view, n);
r.y = max(abs(r.y), 0.004);
vec4 c = ViewProj * vec4(r, 0.0);
vec2 m = c.w > 0.05 ? c.xy / c.w * 0.5 + 0.5 : vec2(0.5, 0.98);
m = clamp(m, vec2(0.004), vec2(0.996));
vec3 above = toLinear(texture(SkySampler, vec2(m.x, m.y * Water.z + Water.w)).rgb);
vec2 s = clip.xy / clip.w * 0.5 + 0.5 + vec2(slope.x * 0.10, -abs(slope.y) * 0.22 - 0.002);
s = clamp(s, vec2(0.004), vec2(0.996));
vec4 twin = texture(MirrorSampler, vec2(s.x, s.y * Water.z + Water.w));
above = mix(above, vec3(dot(above, vec3(0.25, 0.65, 0.1))) * vec3(0.72, 0.80, 0.92), Extra.z);
float steep = slant > 0.0001 ? 1.0 - smoothstep(0.45, 0.98, abs(normalize(cross(dFdx(place), dFdy(place))).y)) : 0.0;
float off = abs(place.y - Water.x);
above *= 1.0 - 0.75 * (1.0 - smoothstep(0.05, 0.60, amount.x)) * smoothstep(0.2, 1.5, off) * step(1.5, Extra.y);
float same = Extra.y < 1.5 ? 1.0 : slant > 0.0001 ? 1.0 - smoothstep(0.2, 2.0, off) : step(off, 0.2);
above = mix(above, toLinear(twin.rgb), twin.a * min(Extra.y, 1.0) * same);
above *= 1.0 - 0.35 * steep;
float edge = mix(pow(1.0 - max(dot(-view, n), 0.0), 4.0), 0.08, steep);
float shine = 0.16 + 0.78 * edge;
vec3 deep = (vec3(0.012, 0.040, 0.052) + base * (0.18 + 0.30 * steep)) * (lit + 0.15);
deep += FireLight.rgb * amount.z * 0.10 * max(0.0, 0.4 + h);
col = mix(deep, above, shine);
solid = 0.80 + 0.18 * edge - 0.10 * steep;
if (light.a > 1.5 / 255.0) solid *= smoothstep(-16.0, -7.0, place.y);
solid *= 1.0 - smoothstep(250.0, 410.0, distance(place.xz, Eye.xz));
} else if (abs(light.a * 255.0 - 64.0) < 0.5 && abs(place.y - Water.x) < 0.02 && slant < 0.0001) {
vec2 cell = floor(place.xz * 16.0);
float frost = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
float calm = 1.0 / (1.0 + away * 0.10);
vec3 view = normalize(place - Eye.xyz);
vec3 r = vec3(view.x, max(abs(view.y), 0.004), view.z);
vec4 c = ViewProj * vec4(r, 0.0);
vec2 m = c.w > 0.05 ? c.xy / c.w * 0.5 + 0.5 : vec2(0.5, 0.98);
vec2 s = clip.xy / clip.w * 0.5 + 0.5;
vec3 above = vec3(0.0);
for (int i = 0; i < 7; i++) {
float k = (float(i) - 3.0) / 3.0;
vec2 off = vec2(frost * 0.006, k * 0.011 + frost * 0.008) * calm;
vec2 a = clamp(m + off, vec2(0.004), vec2(0.996));
vec2 b = clamp(s + off, vec2(0.004), vec2(0.996));
vec4 twin = texture(MirrorSampler, vec2(b.x, b.y * Water.z + Water.w));
above += mix(toLinear(texture(SkySampler, vec2(a.x, a.y * Water.z + Water.w)).rgb), toLinear(twin.rgb), twin.a * min(Extra.y, 1.0));
}
above /= 7.0;
float edge = pow(1.0 - max(-view.y, 0.0), 3.0);
float shine = (0.24 + 0.60 * edge) * (0.92 + 0.30 * frost);
shine = min(0.95, shine + 0.45 * max(0.0, max(above.r, above.g) - 0.45));
col = mix(base * lit, above, shine / (0.42 + 0.58 * shine));
solid = 0.42 + 0.58 * shine;
} else {
col = base * lit;
col += Haze.rgb * 0.05;
solid = max(tex.a * 0.92, 0.10);
}
float haze = 1.0 - exp(-Haze.w * max(away - 12.0 * max(SunLight.w, Lens.w), 0.0));
col = mix(col, Haze.rgb, haze);
vec3 soft = 0.4 + 0.6 * (1.0 - exp(-(max(col, 0.4) - 0.4) / 0.6));
col = pow(clamp(mix(col, soft, step(0.4, col)), 0.0, 1.0), vec3(1.0 / 2.2));
fragColor = vec4(col, solid);
}
`,"core/lobby_weather.fsh":`layout(std140) uniform KrovexLobby {
mat4 ViewProj;
vec4 Eye;
vec4 SkyLight;
vec4 SunLight;
vec4 FireLight;
vec4 Haze;
vec4 Lens;
vec4 Water;
vec4 Extra;
};
uniform sampler2D BlockSampler;
uniform sampler2D SkySampler;
uniform sampler2D MirrorSampler;
in vec2 texCoord;
in vec4 light;
in vec3 place;
in vec4 clip;
in float lamp;
in float up;
in float roof;
out vec4 fragColor;
float hash(vec3 p) {
p = fract(p * 0.1031);
p += dot(p, p.zyx + 31.32);
return fract((p.x + p.y) * p.z);
}
float cloud(vec2 p) {
vec2 i = floor(p);
vec2 f = p - i;
f = f * f * (3.0 - 2.0 * f);
float a = mix(hash(vec3(i, 3.0)), hash(vec3(i + vec2(1.0, 0.0), 3.0)), f.x);
float b = mix(hash(vec3(i + vec2(0.0, 1.0), 3.0)), hash(vec3(i + vec2(1.0, 1.0), 3.0)), f.x);
return mix(a, b, f.y);
}
void main() {
vec4 tex = texture(BlockSampler, texCoord);
if (tex.a < 0.5) discard;
if (Extra.x > 0.5 && place.y < Water.x + 0.01) discard;
float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
if (light.a > 0.5 && light.a < 0.999 && grain >= light.a * 2.0 - 1.0) discard;
bool flame = light.a > 126.5 / 255.0 && light.a < 0.5;
if (flame && lamp < 0.6 && grain >= lamp * 1.7 - 0.02) discard;
if (light.a < 0.5 / 255.0 && grain < smoothstep(250.0, 410.0, distance(place.xz, Eye.xz))) discard;
bool glows = flame || light.a < 0.5 / 255.0;
vec3 base = pow(tex.rgb, vec3(2.2));
vec3 amount = light.rgb * light.rgb;
float away = clip.w;
float gloss = 0.0;
if (!glows && light.a < 0.5) {
vec3 dots = floor(place * 16.0 - 0.002) + 0.5;
float patches = cloud(dots.xz / 16.0 * 0.62) * 0.65 + cloud(dots.zx / 16.0 * 1.9 + 7.0) * 0.35;
float open = amount.x + (patches - 0.5) * 0.10;
float bit = hash(dots);
float ragged = patches - 0.5 + (cloud(dots.zx / 16.0 * 1.1 + 21.0) - 0.5) * 0.6;
float bare = roof < 0.004 ? 1.0 : 1.0 - smoothstep(0.34, 0.66, roof + clamp(ragged, -0.4, 0.4) * 0.80 + (bit - 0.5) * 0.12);
float wet = SunLight.w * smoothstep(0.16, 0.46, open) * bare;
float flat1 = smoothstep(0.85, 0.98, up);
float pool = flat1 * smoothstep(0.565, 0.605, patches);
float soaked = wet * (0.28 + 0.26 * flat1 + 0.10 * pool);
base = mix(base, base * (0.55 + 0.45 * base) * mix(0.62, 0.34, pool), soaked * 1.5);
gloss = wet * flat1 * (0.22 + 0.78 * pool);
float white = Lens.w * smoothstep(0.30, 0.50, open) * smoothstep(0.10, 0.80, up);
white *= max(bare, 0.50 * smoothstep(0.46, 0.86, open + ragged * 0.45));
float rough = mix(0.12, 0.7, smoothstep(0.85, 0.98, up));
white = clamp(white * (1.0 + rough) - rough * bit * (1.6 - white) - 0.10 * patches, 0.0, 1.0);
float drift = cloud(dots.xz / 16.0 * 0.31 + 3.0);
base = mix(base, vec3(0.58, 0.68, 0.84) * (0.40 + 0.06 * bit + 0.20 * patches + 0.42 * drift), white);
gloss *= 1.0 - white;
}
vec3 lit = SkyLight.rgb * amount.x + SunLight.rgb * amount.y + FireLight.rgb * amount.z * 2.0 + SkyLight.w;
vec3 col = base * lit;
if (glows) {
vec3 cold = mix(vec3(dot(col, vec3(0.3, 0.6, 0.1))), col, 0.55) * 0.42;
col = mix(cold, base * (0.9 + 0.8 * base) * FireLight.w * max(sqrt(lamp), 1.0), clamp(lamp, 0.0, 1.0));
}
if (gloss > 0.002) {
vec3 view = normalize(place - Eye.xyz);
vec2 at = place.xz * 5.0;
float t = Eye.w * 2.6;
vec2 bend = vec2(sin(at.x * 1.7 + at.y + t) + sin(at.y * 3.1 - t * 1.3), sin(at.y * 1.9 - at.x + t * 1.1) + sin(at.x * 2.7 + t * 0.9)) * 0.010;
vec3 r = normalize(vec3(view.x + bend.x, abs(view.y) + 0.02, view.z + bend.y));
vec4 c = ViewProj * vec4(r, 0.0);
vec2 m = c.w > 0.05 ? c.xy / c.w * 0.5 + 0.5 : vec2(0.5, 0.98);
m = clamp(m, vec2(0.004), vec2(0.996));
vec3 above = pow(texture(SkySampler, vec2(m.x, m.y * Water.z + Water.w)).rgb, vec3(2.2));
above = mix(above, vec3(dot(above, vec3(0.25, 0.65, 0.1))) * vec3(0.72, 0.80, 0.92), Extra.z);
above = above * 0.62 + SkyLight.rgb * 0.08;
if (Extra.w > 0.5 && abs(place.y - Water.y) < 0.2) {
vec2 s = clip.xy / clip.w * 0.5 + 0.5 + vec2(bend.x * 0.16, -abs(bend.y) * 0.40);
s = clamp(s, vec2(0.004), vec2(0.996));
vec4 twin = texture(MirrorSampler, vec2(s.x, s.y * Water.z + Water.w));
above = mix(above, pow(twin.rgb, vec3(2.2)), twin.a);
}
float edge = pow(clamp(1.0 + view.y, 0.0, 1.0), 2.4);
col = mix(col, above, gloss * (0.12 + 0.80 * edge));
col += FireLight.rgb * amount.z * gloss * (0.10 + 0.25 * edge) * (0.6 + 30.0 * abs(bend.x));
}
float bad = max(SunLight.w, Lens.w);
col = mix(vec3(dot(col, vec3(0.25, 0.65, 0.10))), col, 1.0 + 0.14 * bad);
col = max(col, 0.0);
float haze = 1.0 - exp(-Haze.w * max(away - 12.0 * bad, 0.0));
col = mix(col, Haze.rgb, haze);
vec3 soft = 0.4 + 0.6 * (1.0 - exp(-(max(col, 0.4) - 0.4) / 0.6));
col = pow(clamp(mix(col, soft, step(0.4, col)), 0.0, 1.0), vec3(1.0 / 2.2));
float off = (away - Lens.x) / max(away, 0.01);
float blur = clamp(max(abs(off) - 0.10, 0.0) * 1.25, 0.0, 1.0) * sign(off) * Lens.y;
fragColor = vec4(col, Extra.x > 0.5 ? 1.0 : 0.5 + 0.5 * blur);
}
`,"core/outfit.fsh":`#moj_import <minecraft:fog.glsl>
#moj_import <minecraft:projection.glsl>
in float sphericalVertexDistance;
in float cylindricalVertexDistance;
in vec4 vertexColor;
#ifdef CAPE
uniform sampler2D Sampler0;
in vec4 lightMapColor;
in vec4 overlayColor;
in vec2 texCoord0;
#endif
#ifdef FACES
in vec4 vertexColorBack;
#endif
out vec4 fragColor;
void main() {
#ifdef SEE_THROUGH
float back = -ProjMat[3].z / ((gl_FragCoord.z) * -2.0 + 1.0 - ProjMat[2].z);
fragColor = apply_fog(vertexColor, back, back, FogEnvironmentalStart, FogEnvironmentalEnd, FogRenderDistanceStart, FogRenderDistanceEnd, FogColor);
#else
#ifdef FACES
vec4 color = gl_FrontFacing ? vertexColor : vertexColorBack;
#else
vec4 color = vertexColor;
#ifdef CAPE
color *= texture(Sampler0, texCoord0);
color.rgb = mix(overlayColor.rgb, color.rgb, overlayColor.a);
color *= lightMapColor;
#endif
#endif
fragColor = apply_fog(color, sphericalVertexDistance, cylindricalVertexDistance, FogEnvironmentalStart, FogEnvironmentalEnd, FogRenderDistanceStart, FogRenderDistanceEnd, FogColor);
#endif
}
`,"core/outfit.vsh":`#moj_import <minecraft:light.glsl>
#moj_import <minecraft:fog.glsl>
#moj_import <minecraft:dynamictransforms.glsl>
#moj_import <minecraft:projection.glsl>
uniform sampler2D Boxes;
#ifndef SEE_THROUGH
uniform sampler2D Sampler1;
uniform sampler2D Sampler2;
#endif
out float sphericalVertexDistance;
out float cylindricalVertexDistance;
out vec4 vertexColor;
#ifdef CAPE
out vec4 lightMapColor;
out vec4 overlayColor;
out vec2 texCoord0;
#endif
#ifdef FACES
out vec4 vertexColorBack;
#endif
uint bitsAt(int i) {
uvec4 b = uvec4(texelFetch(Boxes, ivec2(i % ACROSS, i / ACROSS), 0) * 255.0 + 0.5);
return b.x | (b.y << 8) | (b.z << 16) | (b.w << 24);
}
vec3 threeAt(int i) {
return vec3(uintBitsToFloat(bitsAt(i)), uintBitsToFloat(bitsAt(i + 1)), uintBitsToFloat(bitsAt(i + 2)));
}
vec3 rgbOf(uint c) {
return vec3(float((c >> 16) & 255u), float((c >> 8) & 255u), float(c & 255u)) / 255.0;
}
void nothing() {
gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
sphericalVertexDistance = 0.0;
cylindricalVertexDistance = 0.0;
vertexColor = vec4(0.0);
#ifdef FACES
vertexColorBack = vec4(0.0);
#endif
}
#ifndef SEE_THROUGH
vec4 lit(vec3 rgb, vec2 light, vec4 over, vec4 lamp) {
vec4 c = minecraft_mix_light_separate(light, vec4(rgb, 1.0));
return vec4(mix(over.rgb, c.rgb, over.a), 1.0) * lamp;
}
#endif
void main() {
int corner = gl_VertexID % 4;
int heads = int(ModelOffset.x);
int list = int(ModelOffset.y);
#ifdef CAPE
#elif defined(SEE_THROUGH)
uint entry = bitsAt(list + gl_VertexID / 4);
int piece = heads + int(entry >> 23) * 16;
int side = int(entry & 7u);
int slot = int((entry >> 3) & 1048575u);
int at = (slot / 16) * 208 + (slot % 16) * 13;
#elif defined(FACES)
int face = gl_VertexID / 4;
uint entry = bitsAt(list + face / 13);
int piece = heads + int(entry & 511u) * 16;
int at = int(entry >> 9) * 208 + (face % 13) * 16;
#else
int box = gl_VertexID / 12;
uint entry = bitsAt(list + box / 16);
int piece = heads + int(entry & 511u) * 16;
int at = int(entry >> 9) * 208 + (box % 16) * 13;
#endif
#ifdef CAPE
int quad = gl_VertexID / 4;
int piece = list + (quad / 65) * 33;
quad = quad % 65;
int line = quad / 4;
int part = quad == 64 ? 4 : quad % 4;
bool ends = corner == 0 || corner == 3;
bool low = corner >= 2;
int edge = part == 4 ? 16 : line + (low ? 1 : 0);
bool right = part == 1 ? !ends : part == 3 || part != 2 && ends;
bool front = part == 0 ? true : part == 1 ? false : part == 2 ? ends : part == 3 ? !ends : !low;
float across = part == 0 ? (ends ? 11.0 : 1.0) : part == 1 ? (ends ? 22.0 : 12.0) : part == 2 ? (ends ? 1.0 : 0.0) : part == 3 ? (ends ? 12.0 : 11.0) : (ends ? 21.0 : 11.0);
float down = part == 4 ? (low ? 0.0 : 1.0) : float(1 + edge);
float above = uintBitsToFloat(bitsAt(piece + 16 + line));
float below = uintBitsToFloat(bitsAt(piece + 16 + min(line + 1, 16)));
float push = part == 4 || !low ? above : below;
vec3 way = vec3(0.0, below - above, -1.0);
if (part == 1) way = -way;
if (part == 2) way = vec3(-1.0, 0.0, 0.0);
if (part == 3) way = vec3(1.0, 0.0, 0.0);
if (part == 4) way = vec3(0.0, 1.0, 0.0);
mat3 turn = mat3(threeAt(piece), threeAt(piece + 3), threeAt(piece + 6));
vec3 p = turn * vec3(right ? 5.0 : -5.0, float(edge), push + (front ? -1.0 : 0.0)) + threeAt(piece + 9);
vec3 normal = normalize(turn * way);
normal = trunc(clamp(normal, -1.0, 1.0) * 127.0) / 127.0;
uint lamps = bitsAt(piece + 12);
uint over = bitsAt(piece + 13);
gl_Position = ProjMat * ModelViewMat * vec4(p, 1.0);
sphericalVertexDistance = fog_spherical_distance(p);
cylindricalVertexDistance = fog_cylindrical_distance(p);
vertexColor = minecraft_mix_light(Light0_Direction, Light1_Direction, normal, vec4(rgbOf(bitsAt(piece + 14)), 1.0));
lightMapColor = texelFetch(Sampler2, ivec2(int(lamps & 65535u), int(lamps >> 16)) / 16, 0);
overlayColor = texelFetch(Sampler1, ivec2(int(over & 65535u), int(over >> 16)), 0);
texCoord0 = vec2(across / 64.0, down / 32.0);
#else
uint kind = bitsAt(at + 12);
if (kind == 0u) {
nothing();
return;
}
mat3 turn = mat3(threeAt(piece), threeAt(piece + 3), threeAt(piece + 6));
vec3 move = threeAt(piece + 9);
float show = uintBitsToFloat(bitsAt(piece + 14));
vec3 p;
#ifdef FACES
vec3 c0 = turn * threeAt(at) + move;
vec3 c1 = turn * threeAt(at + 3) + move;
vec3 c2 = turn * threeAt(at + 6) + move;
vec3 c3 = turn * threeAt(at + 9) + move;
bool mirrored = bitsAt(piece + 15) != 0u;
if (mirrored) corner = 3 - corner;
p = corner == 0 ? c0 : corner == 1 ? c1 : corner == 2 ? c2 : c3;
vec3 normal = normalize(cross(c2 - c0, c3 - c1)) * (mirrored ? -1.0 : 1.0);
vec3 rgb = rgbOf(bitsAt(at + 12 + corner));
#else
vec3 o = turn * threeAt(at) + move;
vec3 a = turn * threeAt(at + 3);
vec3 b = turn * threeAt(at + 6);
vec3 c = turn * threeAt(at + 9);
vec3 rgb = rgbOf(kind);
#ifdef SEE_THROUGH
vec3 u = side < 2 ? a : side < 4 ? b : c;
vec3 v = side < 2 ? b : side < 4 ? c : a;
vec3 w = side < 2 ? c : side < 4 ? a : b;
bool back = (side & 1) == 1;
#else
o += (a + b + c) * (0.5 - 0.5 * show);
int side = (gl_VertexID / 4) % 3;
vec3 u = (side == 0 ? a : side == 1 ? b : c) * show;
vec3 v = (side == 0 ? b : side == 1 ? c : a) * show;
vec3 w = (side == 0 ? c : side == 1 ? a : b) * show;
mat4 view = ProjMat * ModelViewMat;
vec3 wide = cross((view * vec4(u, 0.0)).xyw, (view * vec4(v, 0.0)).xyw);
float deep = -dot((view * vec4(o, 1.0)).xyw, wide) / dot((view * vec4(w, 0.0)).xyw, wide);
if (!(deep < 0.0 || deep > 1.0)) {
nothing();
return;
}
bool back = deep > 1.0;
vec3 normal = cross(u, v);
normal = normalize(normal) * (dot(normal, w) < 0.0 != back ? 1.0 : -1.0);
#endif
p = o + (back ? w : vec3(0.0)) + (corner == 1 || corner == 2 ? u : vec3(0.0)) + (corner >= 2 ? v : vec3(0.0));
#endif
gl_Position = ProjMat * ModelViewMat * vec4(p, 1.0);
sphericalVertexDistance = fog_spherical_distance(p);
cylindricalVertexDistance = fog_cylindrical_distance(p);
#ifdef SEE_THROUGH
vertexColor = vec4(rgb, floor(float(kind >> 24) * show + 0.5) / 255.0);
#else
normal = trunc(clamp(normal, -1.0, 1.0) * 127.0) / 127.0;
uint lamps = (kind >> 24) == 254u ? 15728880u : bitsAt(piece + 12);
uint over = bitsAt(piece + 13);
vec4 lamp = texelFetch(Sampler2, ivec2(int(lamps & 65535u), int(lamps >> 16)) / 16, 0);
vec4 hurt = texelFetch(Sampler1, ivec2(int(over & 65535u), int(over >> 16)), 0);
vec2 light = minecraft_compute_light(Light0_Direction, Light1_Direction, normal);
vertexColor = lit(rgb, light, hurt, lamp);
#ifdef FACES
vertexColorBack = lit(rgb, -light, hurt, lamp);
#endif
#endif
#endif
}
`,"core/sky.fsh":`#moj_import <minecraft:dynamictransforms.glsl>
in vec4 vertexColor;
out vec4 fragColor;
void main() {
vec4 color = vertexColor;
if (color.a == 0.0) {
discard;
}
color *= ColorModulator;
vec2 p = gl_FragCoord.xy + ModelOffset.xy;
float noise = fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
color.rgb += (noise - 0.5) / (255.0 * max(color.a, 0.0625));
fragColor = color;
}
`,"core/sky.vsh":`#moj_import <minecraft:dynamictransforms.glsl>
#moj_import <minecraft:projection.glsl>
in vec3 Position;
in vec4 Color;
out vec4 vertexColor;
void main() {
vec3 p = Position;
float amount = ModelOffset.z;
if (amount > 0.0) {
float r = length(p);
vec3 d = p / r;
float t = TextureMat[3].x;
vec3 q = d * 3.1;
vec3 flow = vec3(
sin(q.y * 1.7 + t * 0.21) + 0.6 * sin(q.z * 2.9 - t * 0.33 + 1.3),
0.6 * sin(q.z * 1.9 + t * 0.27 + 2.1) + 0.4 * sin(q.x * 3.1 - t * 0.38),
sin(q.x * 1.5 - t * 0.24 + 4.2) + 0.6 * sin(q.y * 2.7 + t * 0.30 + 0.7));
flow -= d * dot(d, flow);
p = normalize(d + flow * amount * smoothstep(0.0, 0.22, abs(d.y))) * r;
}
gl_Position = ProjMat * ModelViewMat * vec4(p, 1.0);
vertexColor = Color;
}
`,"core/sky_flat.vsh":`out vec3 skyPos;
out vec4 skyTint;
void main() {
vec2 q = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2.0 - 1.0;
gl_Position = vec4(q, 0.0, 1.0);
vec3 ahead = vec3(0.8054465, 0.2182296, 0.5510342);
vec3 side = vec3(-0.5646425, 0.0, 0.8253356);
vec3 up = vec3(-0.1801126, 0.9758975, -0.1232210);
skyPos = ahead + side * q.x * 1.4917327 + up * q.y * 0.8390996;
skyTint = vec4(1.0);
}
`,"core/sky_lyrics.fsh":`layout(std140) uniform KrovexSkyLyrics {
mat4 ViewProj;
vec4 Accent;
vec4 Look;
vec4 Pass;
};
uniform sampler2D LetterSampler;
in vec2 spot;
in vec4 tint;
in vec2 sung;
in vec3 slant;
out vec4 fragColor;
const float EM = 96.0;
const float NEAR = 8.0;
float hash(vec2 p) {
vec3 q = fract(vec3(p.xyx) * 0.1031);
q += dot(q, q.yzx + 33.33);
return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
vec2 i = floor(p);
vec2 f = fract(p);
f = f * f * (3.0 - 2.0 * f);
return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float edge(vec3 field) {
return (field.r - 0.5) * 2.0 * NEAR;
}
void main() {
int kind = int(tint.a * 255.0 / 64.0 + 0.5);
float day = Accent.a;
vec3 accent = Accent.rgb;
vec3 pale = mix(accent, vec3(1.0), 0.62);
float glow = Look.x;
float alpha = tint.r * Pass.x;
if (kind == 2) {
float d = dot(spot, spot);
float soft = max(1.0 - d, 0.0);
float a = alpha * (soft * soft * 0.55 + smoothstep(0.75, 1.0, soft) * 0.75);
if (a < 0.003) discard;
vec3 c = mix(mix(accent, pale, 0.4), vec3(1.0), tint.g);
fragColor = vec4(c * a * (0.55 + 0.45 * min(glow, 1.4)), a * mix(0.1, 0.85, day));
return;
}
if (kind == 3) {
vec2 size = vec2(tint.g * 40.0, tint.b * 20.0);
vec2 q = abs(spot) - size + 0.7;
float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.7;
float w = max(fwidth(d), 0.001);
float inside = smoothstep(w, -w, d);
float line = smoothstep(0.035 + w, 0.035 - w * 0.3, abs(d + 0.03));
float high = clamp(spot.y / size.y * 0.5 + 0.5, 0.0, 1.0);
float a = inside * mix(0.50, 0.70, day) * alpha;
vec3 c = accent * mix(0.04, 0.15, high * high) * a;
c += mix(accent, pale, 0.3 + 0.4 * high) * line * alpha * (0.35 + 0.55 * high);
float halo = max(1.0 - max(d, 0.0), 0.0) * (1.0 - inside);
c += accent * halo * halo * halo * 0.22 * glow * alpha * (1.0 - 0.6 * day);
fragColor = vec4(c, max(a, line * alpha * 0.8));
return;
}
vec2 texel = 1.0 / vec2(textureSize(LetterSampler, 0));
vec3 field = texture(LetterSampler, spot * texel).rgb;
float gone = tint.g;
float grain = gone > 0.0 ? noise(spot * 0.085) * 0.55 + noise(spot * 0.23) * 0.45 : 1.0;
float left = gone > 0.0 ? smoothstep(gone * 1.25 - 0.22, gone * 1.25 - 0.02, grain) : 1.0;
float burn = gone > 0.0 ? smoothstep(0.0, 0.12, gone) * smoothstep(0.30, 0.0, grain - gone * 1.25 + 0.1) : 0.0;
float lit = smoothstep(-0.10, 0.10, sung.x);
float hot = sung.y;
float shown = mix(tint.b, 1.0, lit);
if (kind == 0) {
float near = field.g;
float shade = (near * near * 0.42 + smoothstep(0.62, 1.0, near) * 0.30) * mix(0.42, 1.0, day) * mix(0.66, 1.0, lit);
shade = max(shade, smoothstep(-7.5, -1.0, edge(field)) * 0.80 * day);
shade *= alpha * shown * (1.0 - gone) * mix(1.0, 0.6, Pass.y);
float light = pow(near, 3.4) * (0.62 + 0.9 * hot) + near * near * (0.10 + 0.34 * hot);
light *= alpha * lit * glow * (1.0 - gone * gone) * mix(1.0, 0.34, day);
vec3 c = mix(accent, pale, 0.25 * near + 0.35 * hot * near);
if (shade + light < 0.003) discard;
fragColor = vec4(accent * mix(0.05, 0.13, day) * shade + c * light, clamp(shade + light * 0.16 * day, 0.0, 1.0));
return;
}
float soft = clamp(length(vec2(dFdx(spot.x), dFdy(spot.y))) * 0.75, 0.35, 6.0);
float d = edge(field);
float front = smoothstep(-soft, soft, d);
vec2 inside = vec2(slant.x, -slant.y) * Look.w * EM;
float side = 0.0;
float deep = 1.0;
if (front < 0.99) {
for (int i = 1; i <= 9; i++) {
float s = float(i) / 9.0;
float a = smoothstep(-soft, soft, edge(texture(LetterSampler, (spot + inside * s) * texel).rgb));
if (a > side) {
deep = mix(deep, s, (a - side) / max(a, 0.001));
side = a;
}
}
}
float up = clamp(slant.z / 0.72 + 0.5, 0.0, 1.0);
vec2 bump = vec2(field.b - texture(LetterSampler, (spot + vec2(2.0, 0.0)) * texel).b, texture(LetterSampler, (spot + vec2(0.0, 2.0)) * texel).b - field.b);
float rim = 1.0 - smoothstep(0.0, 5.0, d);
float shine = clamp(bump.y * 3.2 - bump.x * 1.0, -1.0, 1.0);
vec3 dark = accent * mix(0.30, 0.22, day);
vec3 full = mix(mix(accent, vec3(1.0), 0.34), vec3(1.0), smoothstep(0.05, 0.80, up));
vec3 plain = vec3(1.0);
vec3 face = mix(full, plain, Look.y);
face += shine * mix(0.10, 0.16, day);
face = mix(face, vec3(1.0), clamp(hot * 0.8, 0.0, 1.0));
vec3 line = mix(mix(accent, pale, 0.15), mix(accent * 0.55, accent, 0.4), day);
face = mix(face, line, Look.y * (1.0 - smoothstep(2.2 - soft, 2.2 + soft, d)));
vec3 wait = mix(mix(accent, vec3(1.0), 0.80) * 0.80, vec3(0.97), day) + shine * 0.05;
float cover = mix(mix(0.76, 0.76, day) * tint.b, 1.0, lit);
vec3 c = mix(wait, face, lit);
vec3 wall = mix(mix(accent * 0.62, dark, deep), accent * mix(1.0, 0.7, deep), 0.35 * hot) * mix(0.6, 1.0, lit);
float a = front + (1.0 - front) * side;
c = mix(wall, c, front / max(a, 0.001));
c = mix(c, mix(pale, vec3(1.0), 0.5) * 1.15, burn);
a *= alpha * cover * left;
if (a < 0.003) discard;
fragColor = vec4(c * a, a);
}
`,"core/sky_lyrics.vsh":`layout(std140) uniform KrovexSkyLyrics {
mat4 ViewProj;
vec4 Accent;
vec4 Look;
vec4 Pass;
};
in vec3 Position;
in vec4 Color;
in vec2 UV0;
in ivec2 UV2;
in vec3 Normal;
out vec2 spot;
out vec4 tint;
out vec2 sung;
out vec3 slant;
void main() {
gl_Position = ViewProj * vec4(Position, 1.0);
spot = UV0;
tint = Color;
sung = vec2(UV2) / 1000.0;
slant = vec3(Normal.xy * 1.5, Normal.z);
}
`,"core/sky_paint.vsh":`#moj_import <minecraft:dynamictransforms.glsl>
#moj_import <minecraft:projection.glsl>
in vec3 Position;
in vec4 Color;
out vec3 skyPos;
out vec4 skyTint;
void main() {
gl_Position = ProjMat * ModelViewMat * vec4(Position, 1.0);
skyPos = Position;
skyTint = Color;
}
`,"core/sky_sheet.vsh":`layout(std140) uniform KrovexSkySheet {
vec4 Strip;
};
out vec3 skyPos;
out vec4 skyTint;
void main() {
float x = (gl_VertexID == 1 || gl_VertexID == 2 || gl_VertexID == 4) ? 1.0 : -1.0;
float y = (gl_VertexID == 2 || gl_VertexID == 4 || gl_VertexID == 5) ? Strip.y : Strip.x;
gl_Position = vec4(x, y, 0.0, 1.0);
skyPos = vec3(x, y, 0.0);
skyTint = vec4(1.0);
}
`,"core/sky_view.vsh":`layout(std140) uniform KrovexSkyView {
vec4 Ahead;
vec4 Side;
vec4 Up;
};
out vec3 skyPos;
out vec4 skyTint;
void main() {
vec2 q = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2.0 - 1.0;
gl_Position = vec4(q, 0.0, 1.0);
skyPos = Ahead.xyz + Side.xyz * q.x + Up.xyz * q.y;
skyTint = vec4(1.0);
}
`,"core/storm_card.fsh":`uniform sampler2D PictureSampler;
in vec2 texCoord;
in vec4 tint;
out vec4 fragColor;
void main() {
vec4 c = texture(PictureSampler, clamp(texCoord, vec2(0.0), vec2(1.0)));
if (texCoord.x > 1.5) c = vec4(1.0);
float a = c.a * tint.a;
if (a < 0.003) discard;
fragColor = vec4(min(c.rgb * tint.rgb * 2.0, vec3(1.0)), a);
}
`,"core/storm_fall.fsh":`in vec2 texCoord;
in vec4 tint;
out vec4 fragColor;
void main() {
vec2 cell = floor(texCoord * 0.5);
vec2 p = texCoord - cell * 2.0;
vec2 q = p * 2.0 - 1.0;
vec3 c = tint.rgb;
float a = 0.0;
float r = length(q);
if (cell.x < 0.5) {
float side = max(1.0 - q.x * q.x, 0.0);
a = side * smoothstep(0.0, 0.6, p.y) * (1.0 - smoothstep(0.95, 1.0, p.y));
c *= 0.82 + 0.36 * side * p.y;
} else if (cell.x < 1.5) {
float turn = atan(q.y, q.x + 0.0001);
float edge = 0.90 + 0.055 * sin(turn * 3.0 + cell.y * 1.9) + 0.035 * sin(turn * 5.0 + cell.y * 4.1);
a = 1.0 - smoothstep(edge * 0.3, edge, r);
} else if (cell.x < 2.5) {
float turn = atan(q.y, q.x + 0.0001) / 1.0471976;
float around = abs(fract(turn) - 0.5) * 1.0471976;
vec2 arm = r * vec2(cos(0.5235988 - around), sin(0.5235988 - around));
float stem = 1.0 - smoothstep(0.045, 0.115, arm.y);
float twigs = 1.0 - smoothstep(0.035, 0.10, abs(abs(arm.x - 0.12 * cell.y * 0.05 - 0.50) - arm.y * 0.75 - 0.10) );
twigs *= 1.0 - smoothstep(0.16, 0.24, arm.y);
a = max(max(stem, twigs * 0.85) * (1.0 - smoothstep(0.86, 0.98, r)), 0.8 * (1.0 - smoothstep(0.10, 0.26, r)));
} else if (cell.x < 3.5) {
float t = cell.y / 31.0;
float at = 0.18 + 0.72 * sqrt(t);
a = (1.0 - smoothstep(0.03, 0.12, abs(r - at))) * (1.0 - t);
} else {
float t = (cell.y + 0.5) / 32.0;
for (int i = 0; i < 5; i++) {
float n = float(i) - 2.0;
float high = 0.88 - 0.13 * n * n + 0.10 * sin(n * 2.3);
vec2 at = vec2(n * 0.40 * t, 0.06 + 4.0 * high * 0.86 * t * (1.0 - t));
float d = length((vec2(q.x, p.y) - at) * vec2(1.0, 0.8));
a = max(a, 1.0 - smoothstep(0.02, 0.085, d));
}
a *= 1.0 - t * t;
}
a *= tint.a;
if (a < 0.003) discard;
fragColor = vec4(c, a);
}
`,"core/storm_fall.vsh":`layout(std140) uniform KrovexFall {
mat4 ViewProj;
};
in vec3 Position;
in vec2 UV0;
in vec4 Color;
out vec2 texCoord;
out vec4 tint;
void main() {
gl_Position = ViewProj * vec4(Position, 1.0);
texCoord = UV0;
tint = Color;
}
`};export{e as a};
