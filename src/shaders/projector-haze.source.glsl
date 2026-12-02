// Projector Haze - cinematic background for the portfolio home page.
// A warm projector beam cuts through slow, domain-warped haze from the top-right corner.
// The beam aims toward the pointer (iMouse.xy); dust motes catch the light.
// Built against the shader-art-coding library (warpedFbm, hash22, hash13, filmGrain, vignette,
// tonemapNeutral, srgbToLinear, linearToSrgb, ditherTPDF).

#define DEBUG_MODE 0   // 0 final, 5 haze/beam masks, 6 lighting terms (R beam, G haze, B dust)

// ---- Art controls ----------------------------------------------------------------------------
const float FLOW_SPEED    = 0.035;  // how fast the haze drifts
const float HAZE_SCALE    = 1.25;   // haze feature size (higher = finer smoke)
const float WARP          = 1.7;    // domain-warp strength (higher = more swirling)
const float BEAM_WIDTH    = 0.30;   // half-angle of the beam cone, radians
const float BEAM_STRENGTH = 0.36;   // beam brightness in linear light
const float BEAM_SWAY     = 0.18;   // idle drift of the beam target, so it breathes without a pointer
const float HAZE_GLOW     = 0.12;   // ambient haze brightness outside the beam
const float DUST_DENSITY  = 14.0;   // dust grid cells per unit height
const float DUST_STRENGTH = 0.55;   // dust mote brightness inside the beam
const float EXPOSURE      = 1.0;
const float GRAIN         = 0.06;   // signal-dependent film grain
const vec3  BASE_SRGB     = vec3(0.039, 0.039, 0.039); // page background #0a0a0a
const vec3  SHADOW_SRGB   = vec3(0.196, 0.267, 0.267); // brand teal #324444
const vec3  KEY_SRGB      = vec3(0.970, 0.880, 0.740); // warm projector light
const vec3  COOL_SRGB     = vec3(0.560, 0.690, 0.760); // cool haze rim

void mainImage(out vec4 fragColor, in vec2 fragCoord) {
    vec2 uv = (2.0 * fragCoord - iResolution.xy) / iResolution.y;
    float aspect = iResolution.x / iResolution.y;
    float t = iTime * FLOW_SPEED;

    vec3 baseCol   = srgbToLinear(BASE_SRGB);
    vec3 shadowCol = srgbToLinear(SHADOW_SRGB);
    vec3 keyCol    = srgbToLinear(KEY_SRGB);
    vec3 coolCol   = srgbToLinear(COOL_SRGB);

    // ---- Beam geometry: source just outside the top-right corner, aimed at the pointer --------
    vec2 source = vec2(aspect + 0.35, 1.35);
    vec2 aim = dot(iMouse.xy, iMouse.xy) > 0.0
        ? (2.0 * iMouse.xy - iResolution.xy) / iResolution.y
        : vec2(-0.35 * aspect, -0.55);
    aim += BEAM_SWAY * vec2(cos(iTime * 0.13), sin(iTime * 0.17));
    vec2 beamDir = normalize(aim - source + vec2(1e-4));
    vec2 toPixel = uv - source;
    float dist = max(length(toPixel), 1e-3);
    float cosAngle = dot(toPixel / dist, beamDir);
    float angle = acos(clamp(cosAngle, -1.0, 1.0));
    float cone = 1.0 - smoothstep(BEAM_WIDTH * 0.15, BEAM_WIDTH, angle);
    cone *= cone;
    float falloff = 1.0 / (1.0 + 0.35 * dist * dist);
    float beam = cone * falloff;

    // ---- Haze: two-level warped fBm drifting diagonally ------------------------------------------
    vec2 q;
    vec2 r;
    vec2 hp = uv * HAZE_SCALE + vec2(t * 1.0, -t * 0.6);
    float h = warpedFbm(hp, WARP, 5, q, r);
    float haze = smoothstep(-0.35, 0.75, h);
    float swirl = clamp(length(r) * 0.9, 0.0, 1.0);

    // ---- Dust motes: one jittered speck per cell, drifting up slowly, lit only by the beam ----
    vec2 dp = uv * DUST_DENSITY + vec2(0.0, -iTime * 0.08);
    vec2 cell = floor(dp);
    vec2 rnd = hash22(cell);
    vec2 local = fract(dp) - 0.5;
    vec2 jitter = (rnd - 0.5) * 0.6;
    float twinkle = 0.5 + 0.5 * cos(6.2831853 * (rnd.x + iTime * (0.08 + 0.12 * rnd.y)));
    float speck = (1.0 - smoothstep(0.0, 0.075, length(local - jitter))) * step(0.72, rnd.y) * twinkle;
    float dust = speck * beam;

    // ---- Lighting -----------------------------------------------------------------------------
    vec3 col = baseCol;
    col += shadowCol * HAZE_GLOW * 2.2 * haze;                       // teal body of the haze
    col += coolCol * HAZE_GLOW * 0.6 * haze * swirl;                 // cool rims on the swirls
    col += keyCol * BEAM_STRENGTH * beam * (0.35 + 0.65 * haze);     // light scattered by haze
    col += keyCol * DUST_STRENGTH * dust;

    col *= vignette(uv * vec2(0.85, 1.0), 1.6);
    col *= EXPOSURE;

    float n = hash13(vec3(fragCoord, float(iFrame))) * 2.0 - 1.0;
    col = filmGrain(col, GRAIN, n);
    col = max(col, vec3(0.0));

#if DEBUG_MODE == 5
    col = vec3(beam, haze, 0.0);
#elif DEBUG_MODE == 6
    col = vec3(beam * BEAM_STRENGTH * 3.0, haze * HAZE_GLOW * 8.0, dust * 4.0);
#endif

    col = tonemapNeutral(col);
    col = linearToSrgb(col);
    col += ditherTPDF(fragCoord, iFrame);
    fragColor = vec4(col, 1.0);
}
