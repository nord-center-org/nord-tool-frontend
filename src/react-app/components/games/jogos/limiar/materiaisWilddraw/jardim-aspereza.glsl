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

const float p_o1_gradient_pos[4] = float[]( 0.000000000, 0.349999994, 0.779999971, 1.000000000 );
const vec4 p_o1_gradient_col[4] = vec4[]( vec4(0.920000017, 0.920000017, 0.920000017, 1.000000000), vec4(0.850000024, 0.850000024, 0.850000024, 1.000000000), vec4(0.689999998, 0.689999998, 0.689999998, 1.000000000), vec4(0.629999995, 0.629999995, 0.629999995, 1.000000000) );
const float p_o2_default_in1 = 0.000000000;
const float p_o2_default_in2 = 0.000000000;
const float seed_o3 = 220.000000000;
const float p_o3_scale_x = 12.000000000;
const float p_o3_scale_y = 17.000000000;
const float p_o3_iterations = 4.000000000;
const float p_o3_persistence = 0.580000000;
const float seed_o4 = 0.000000000;
const float p_o4_iterations = 6.000000000;
const float p_o4_min_size = 0.240000000;
const float p_o4_randomness = 0.630000000;
const float p_o4_mortar = 0.036000000;
const float p_o4_bevel = 0.076000000;
const float p_o4_round = 0.050000000;
const float p_o4_corner = 0.120000000;

// #globals: wd_fibras (o3)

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
// #globals: wd_lajes (o4)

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

vec4 o1_gradient_gradient_fct(float x) {
  if (x < p_o1_gradient_pos[0]) {
    return p_o1_gradient_col[0];
  } else if (x < p_o1_gradient_pos[1]) {
    return mix(p_o1_gradient_col[0], p_o1_gradient_col[1], ((x-p_o1_gradient_pos[0])/(p_o1_gradient_pos[1]-p_o1_gradient_pos[0])));
  } else if (x < p_o1_gradient_pos[2]) {
    return mix(p_o1_gradient_col[1], p_o1_gradient_col[2], ((x-p_o1_gradient_pos[1])/(p_o1_gradient_pos[2]-p_o1_gradient_pos[1])));
  } else if (x < p_o1_gradient_pos[3]) {
    return mix(p_o1_gradient_col[2], p_o1_gradient_col[3], ((x-p_o1_gradient_pos[2])/(p_o1_gradient_pos[3]-p_o1_gradient_pos[2])));
  }
  return p_o1_gradient_col[3];
}

in vec2 wdUv;
out vec4 wdOut;
uniform float wdSeed;
uniform sampler2D wdMacro;
void main(){
vec2 UV=fract(wdUv);
float _seed_variation_=wdSeed;
vec4 _controlled_variation_=vec4(0.0);

// #output0: wd_fibras (o3)
float o3_0_1_f = perlin((UV), vec2(p_o3_scale_x, p_o3_scale_y), int(p_o3_iterations), p_o3_persistence, (seed_o3+fract(_seed_variation_)));

// #code: wd_lajes (o4)
vec4 o4_0_rect = oldbricks_uneven((UV), int(p_o4_iterations), p_o4_min_size, p_o4_randomness, float((seed_o4+fract(_seed_variation_))));
vec4 o4_0 = oldbrick2((UV), o4_0_rect.xy, o4_0_rect.zw, p_o4_mortar*1.0, p_o4_round*1.0, max(0.00001, p_o4_bevel*1.0));
// #output0: wd_lajes (o4)
float o4_0_1_f = o4_0.x;

// #code: wd_relevo (o2)
float o2_0_clamp_false = o4_0_1_f*o3_0_1_f;
float o2_0_clamp_true = clamp(o2_0_clamp_false, 0.0, 1.0);
// #output0: wd_relevo (o2)
float o2_0_1_f = o2_0_clamp_true;

// #output0: wd_aspereza (o1)
vec4 o1_0_1_rgba = o1_gradient_gradient_fct(o2_0_1_f);

vec4 generado=o1_0_1_rgba;
float macro=texture(wdMacro,UV).r;
wdOut=vec4(clamp(generado.r+.09*(macro-.5),.56,1.),0.,0.,1.);
}
