// Material Maker bc8ed144: grafo autoral Wilddraw; adaptacao WebGL2. MIT (ver LICENSE-MaterialMaker.txt).
float dot2(vec2 x) {
	return dot(x, x);
}

float rand(vec2 x) {
    return fract(cos(mod(dot(x, vec2(13.9898, 8.141)), 3.14)) * 43758.5);
}

vec2 rand2(vec2 x) {
    return fract(cos(mod(vec2(dot(x, vec2(13.9898, 8.141)),
						      dot(x, vec2(3.4562, 17.398))), vec2(3.14, 3.14))) * 43758.5);
}

vec3 rand3(vec2 x) {
    return fract(cos(mod(vec3(dot(x, vec2(13.9898, 8.141)),
							  dot(x, vec2(3.4562, 17.398)),
                              dot(x, vec2(13.254, 5.867))), vec3(3.14, 3.14, 3.14))) * 43758.5);
}

vec3 rand3_4d(vec4 x) {
    return fract(cos(mod(vec3(
        dot(x, vec4(13.9898, 8.141, 3.4562, 17.398)),
        dot(x + 0.1234, vec4(3.4562, 17.398, 13.254, 5.867)),
        dot(x + 0.5678, vec4(11.1357, 23.234, 95.346, 9.123))
    ), vec3(3.14))) * 43758.5);
}

vec3 rgb2hsv(vec3 c) {
	vec4 K = vec4(0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0);
	vec4 p = c.g < c.b ? vec4(c.bg, K.wz) : vec4(c.gb, K.xy);
	vec4 q = c.r < p.x ? vec4(p.xyw, c.r) : vec4(c.r, p.yzx);

	float d = q.x - min(q.w, q.y);
	float e = 1.0e-10;
	return vec3(abs(q.z + (q.w - q.y) / (6.0 * d + e)), d / (q.x + e), q.x);
}

vec3 hsv2rgb(vec3 c) {
	vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
	vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
	return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
}

float param_rnd(float minimum, float maximum, float seed) {
	return minimum+(maximum-minimum)*rand(vec2(seed));
}

float param_rndi(float minimum, float maximum, float seed) {
	return floor(param_rnd(minimum, maximum + 1.0, seed));
}

const float p_o1_amount = 0.450000000;
const float p_o2_gradient_pos[5] = float[]( 0.000000000, 0.370000005, 0.519999981, 0.769999981, 1.000000000 );
const vec4 p_o2_gradient_col[5] = vec4[]( vec4(0.150000006, 0.129999995, 0.104999997, 1.000000000), vec4(0.200000003, 0.219999999, 0.150000006, 1.000000000), vec4(0.289999992, 0.349999994, 0.200000003, 1.000000000), vec4(0.490000010, 0.529999971, 0.250000000, 1.000000000), vec4(0.649999976, 0.660000026, 0.360000014, 1.000000000) );
const float seed_o3 = 450.000000000;
const float p_o3_scale_x = 5.000000000;
const float p_o3_scale_y = 7.000000000;
const float p_o3_iterations = 3.000000000;
const float p_o3_persistence = 0.610000000;
const float p_o4_gradient_pos[5] = float[]( 0.000000000, 0.219999999, 0.519999981, 0.800000012, 1.000000000 );
const vec4 p_o4_gradient_col[5] = vec4[]( vec4(0.119999997, 0.129999995, 0.104999997, 1.000000000), vec4(0.250000000, 0.259999990, 0.209999993, 1.000000000), vec4(0.469999999, 0.490000010, 0.389999986, 1.000000000), vec4(0.639999986, 0.629999995, 0.500000000, 1.000000000), vec4(0.790000021, 0.769999981, 0.639999986, 1.000000000) );
const float p_o5_default_in1 = 0.000000000;
const float p_o5_default_in2 = 0.000000000;
const float seed_o6 = 220.000000000;
const float p_o6_scale_x = 12.000000000;
const float p_o6_scale_y = 17.000000000;
const float p_o6_iterations = 4.000000000;
const float p_o6_persistence = 0.580000000;
const float seed_o7 = 0.000000000;
const float p_o7_iterations = 6.000000000;
const float p_o7_min_size = 0.240000000;
const float p_o7_randomness = 0.630000000;
const float p_o7_mortar = 0.036000000;
const float p_o7_bevel = 0.076000000;
const float p_o7_round = 0.050000000;
const float p_o7_corner = 0.120000000;

// #globals: wd_cor (o1)

// 'blend_normal'
vec3 blend_normal(vec2 uv, vec3 c1, vec3 c2, float opacity) {
	return opacity*c1 + (1.0-opacity)*c2;
}
// #globals: wd_musgo (o3)

// 'perlin'
float perlin(vec2 uv, vec2 size, int iterations, float persistence, float seed) {
	vec2 seed2 = rand2(vec2(seed, 1.0-seed));
	float rv = 0.0;
	float coef = 1.0;
	float acc = 0.0;
	for (int i = 0; i < iterations; ++i) {
		vec2 step = vec2(1.0)/size;
		vec2 xy = floor(uv*size);
		float f0 = rand(seed2+mod(xy, size));
		float f1 = rand(seed2+mod(xy+vec2(1.0, 0.0), size));
		float f2 = rand(seed2+mod(xy+vec2(0.0, 1.0), size));
		float f3 = rand(seed2+mod(xy+vec2(1.0, 1.0), size));
		vec2 mixval = smoothstep(0.0, 1.0, fract(uv*size));
		rv += coef * mix(mix(f0, f1, mixval.x), mix(f2, f3, mixval.x), mixval.y);
		acc += coef;
		size *= 2.0;
		coef *= persistence;
	}

	return rv / acc;
}
// #globals: bricks

// 'oldbrick'
vec4 oldbrick(vec2 uv, vec2 bmin, vec2 bmax, float mortar, float round_radius, float bevel) {
	float color;
	vec2 size = bmax - bmin;
	float min_size = min(size.x, size.y);
	mortar *= min_size;
	bevel *= min_size;
	round_radius *= min_size;
	vec2 center = 0.5*(bmin+bmax);
	vec2 d = abs(uv-center)-0.5*(size)+vec2(round_radius+mortar);
	color = length(max(d,vec2(0))) + min(max(d.x,d.y),0.0)-round_radius;
	color = clamp(-color/bevel, 0.0, 1.0);
	vec2 tiled_brick_pos = mod(bmin, vec2(1.0, 1.0));
	return vec4(color, center, tiled_brick_pos.x+7.0*tiled_brick_pos.y);
}
// #globals: wd_lajes (o7)

// 'oldbrick2'
vec4 oldbrick2(vec2 uv, vec2 bmin, vec2 bmax, float mortar, float round_radius, float bevel) {
	float color;
	vec2 size = bmax - bmin;
	vec2 center = 0.5*(bmin+bmax);
	vec2 d = abs(uv-center)-0.5*(size)+vec2(round_radius+mortar);
	color = length(max(d,vec2(0))) + min(max(d.x,d.y),0.0)-round_radius;
	color = clamp(-color/bevel, 0.0, 1.0);
	vec2 tiled_brick_pos = mod(bmin, vec2(1.0, 1.0));
	return vec4(color, center, tiled_brick_pos.x+7.0*tiled_brick_pos.y);
}

// 'oldbricks_uneven'
vec4 oldbricks_uneven(vec2 uv, int iterations, float min_size, float randomness, float seed) {
	vec2 a = vec2(0.0);
	vec2 b = vec2(1.0);

	for (int i = 0; i < iterations; ++i) {
		vec2 size = b-a;
		if (max(size.x, size.y) < min_size) {
		break;
		}
		float x = rand(rand2(vec2(rand(a+b), seed)))*randomness+(1.0-randomness)*0.5;
		if (size.x > size.y) {
			x *= size.x;
			if (uv.x > a.x+x) {
				a.x += x;
			} else {
				b.x = a.x + x;
			}
		} else {
			x *= size.y;
			if (uv.y > a.y+x) {
				a.y += x;
			} else {
				b.y = a.y + x;
			}
		}
	}
	return vec4(a, b);
}

vec4 o2_gradient_gradient_fct(float x) {
  if (x < p_o2_gradient_pos[0]) {
    return p_o2_gradient_col[0];
  } else if (x < p_o2_gradient_pos[1]) {
    return mix(p_o2_gradient_col[0], p_o2_gradient_col[1], ((x-p_o2_gradient_pos[0])/(p_o2_gradient_pos[1]-p_o2_gradient_pos[0])));
  } else if (x < p_o2_gradient_pos[2]) {
    return mix(p_o2_gradient_col[1], p_o2_gradient_col[2], ((x-p_o2_gradient_pos[1])/(p_o2_gradient_pos[2]-p_o2_gradient_pos[1])));
  } else if (x < p_o2_gradient_pos[3]) {
    return mix(p_o2_gradient_col[2], p_o2_gradient_col[3], ((x-p_o2_gradient_pos[2])/(p_o2_gradient_pos[3]-p_o2_gradient_pos[2])));
  } else if (x < p_o2_gradient_pos[4]) {
    return mix(p_o2_gradient_col[3], p_o2_gradient_col[4], ((x-p_o2_gradient_pos[3])/(p_o2_gradient_pos[4]-p_o2_gradient_pos[3])));
  }
  return p_o2_gradient_col[4];
}
vec4 o4_gradient_gradient_fct(float x) {
  if (x < p_o4_gradient_pos[0]) {
    return p_o4_gradient_col[0];
  } else if (x < p_o4_gradient_pos[1]) {
    return mix(p_o4_gradient_col[0], p_o4_gradient_col[1], ((x-p_o4_gradient_pos[0])/(p_o4_gradient_pos[1]-p_o4_gradient_pos[0])));
  } else if (x < p_o4_gradient_pos[2]) {
    return mix(p_o4_gradient_col[1], p_o4_gradient_col[2], ((x-p_o4_gradient_pos[1])/(p_o4_gradient_pos[2]-p_o4_gradient_pos[1])));
  } else if (x < p_o4_gradient_pos[3]) {
    return mix(p_o4_gradient_col[2], p_o4_gradient_col[3], ((x-p_o4_gradient_pos[2])/(p_o4_gradient_pos[3]-p_o4_gradient_pos[2])));
  } else if (x < p_o4_gradient_pos[4]) {
    return mix(p_o4_gradient_col[3], p_o4_gradient_col[4], ((x-p_o4_gradient_pos[3])/(p_o4_gradient_pos[4]-p_o4_gradient_pos[3])));
  }
  return p_o4_gradient_col[4];
}

in vec2 wdUv;
out vec4 wdOut;
uniform float wdSeed;
uniform sampler2D wdMacro;
void main(){
vec2 UV=fract(wdUv);
float _seed_variation_=wdSeed;
vec4 _controlled_variation_=vec4(0.0);

// #output0: wd_musgo (o3)
float o3_0_1_f = perlin((UV), vec2(p_o3_scale_x, p_o3_scale_y), int(p_o3_iterations), p_o3_persistence, (seed_o3+fract(_seed_variation_)));

// #output0: wd_lichen (o2)
vec4 o2_0_1_rgba = o2_gradient_gradient_fct(o3_0_1_f);

// #output0: wd_fibras (o6)
float o6_0_1_f = perlin((UV), vec2(p_o6_scale_x, p_o6_scale_y), int(p_o6_iterations), p_o6_persistence, (seed_o6+fract(_seed_variation_)));

// #code: wd_lajes (o7)
vec4 o7_0_rect = oldbricks_uneven((UV), int(p_o7_iterations), p_o7_min_size, p_o7_randomness, float((seed_o7+fract(_seed_variation_))));
vec4 o7_0 = oldbrick2((UV), o7_0_rect.xy, o7_0_rect.zw, p_o7_mortar*1.0, p_o7_round*1.0, max(0.00001, p_o7_bevel*1.0));
// #output0: wd_lajes (o7)
float o7_0_1_f = o7_0.x;

// #code: wd_relevo (o5)
float o5_0_clamp_false = o7_0_1_f*o6_0_1_f;
float o5_0_clamp_true = clamp(o5_0_clamp_false, 0.0, 1.0);
// #output0: wd_relevo (o5)
float o5_0_1_f = o5_0_clamp_true;

// #output0: wd_pedra (o4)
vec4 o4_0_1_rgba = o4_gradient_gradient_fct(o5_0_1_f);

// #code: wd_cor (o1)
vec4 o1_0_s1 = o4_0_1_rgba;
vec4 o1_0_s2 = o2_0_1_rgba;
float o1_0_a = p_o1_amount*1.0;
// #output0: wd_cor (o1)
vec4 o1_0_1_rgba = vec4(blend_normal(UV, o1_0_s1.rgb, o1_0_s2.rgb, o1_0_a*o1_0_s1.a), min(1.0, o1_0_s2.a+o1_0_a*o1_0_s1.a));

vec4 generado=o1_0_1_rgba;
float macro=texture(wdMacro,UV).r;
wdOut=vec4(clamp(generado.rgb*(.88+.24*macro),0.,1.),1.);
}
