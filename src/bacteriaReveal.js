// GPU version of the "bacteria" circle: the same maths as the old SVG
// feTurbulence + feDisplacementMap mask (edge displaced by up to +-40px of
// fractal noise at frequency 0.04), but evaluated per-pixel in a shader.
// The image itself is never distorted; only the circle's edge is.

const VERT = 'attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }';

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uSize;
uniform float uScale;
uniform float uRadius;
uniform vec2 uImgSize;
uniform sampler2D uImg;

vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}
float gnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = dot(hash22(i) * 2.0 - 1.0, f);
  float b = dot(hash22(i + vec2(1.0, 0.0)) * 2.0 - 1.0, f - vec2(1.0, 0.0));
  float c = dot(hash22(i + vec2(0.0, 1.0)) * 2.0 - 1.0, f - vec2(0.0, 1.0));
  float d = dot(hash22(i + vec2(1.0, 1.0)) * 2.0 - 1.0, f - vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
vec2 turbulence(vec2 p) {
  vec2 sum = vec2(0.0);
  float amp = 1.0;
  for (int i = 0; i < 6; i++) {
    sum.x += amp * gnoise(p);
    sum.y += amp * gnoise(p + vec2(31.7, 17.3));
    p *= 2.0;
    amp *= 0.5;
  }
  return sum * 0.5 + 0.5;
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, uSize.y * uScale - gl_FragCoord.y) / uScale;
  vec2 c = uSize * 0.5;
  vec2 q = p + 80.0 * (turbulence(p * 0.04) - 0.5);
  float a = 1.0 - smoothstep(-0.75, 0.75, length(q - c) - uRadius);
  if (a <= 0.0) { gl_FragColor = vec4(0.0); return; }
  // SVG "slice" fit of the image over a box 1.5x the viewport, centred.
  vec2 box = uSize * 1.5;
  float s = max(box.x / uImgSize.x, box.y / uImgSize.y);
  vec2 uv = ((p - c) / s + uImgSize * 0.5) / uImgSize;
  gl_FragColor = vec4(texture2D(uImg, uv).rgb * a, a);
}`;

export function createBacteriaReveal(canvas, imageUrl, { onFail } = {}) {
    let gl = null;
    let isGL2 = false;
    let program, buffer, texture, loc;
    let ready = false;
    let disposed = false;
    let radius = 0;
    let cssW = 0;
    let cssH = 0;
    let scale = 1;

    const opts = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' };
    const image = new Image();
    image.decoding = 'async';

    function compile(type, src) {
        const sh = gl.createShader(type);
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
        return sh;
    }

    function init() {
        gl = canvas.getContext('webgl2', opts) || canvas.getContext('webgl', opts);
        if (!gl) throw new Error('no webgl');
        isGL2 = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;
        program = gl.createProgram();
        gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
        gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG));
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
        gl.useProgram(program);
        buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const aPos = gl.getAttribLocation(program, 'aPos');
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
        loc = {
            size: gl.getUniformLocation(program, 'uSize'),
            scale: gl.getUniformLocation(program, 'uScale'),
            radius: gl.getUniformLocation(program, 'uRadius'),
            imgSize: gl.getUniformLocation(program, 'uImgSize'),
            img: gl.getUniformLocation(program, 'uImg'),
        };
        gl.disable(gl.BLEND);
        ready = false;
        if (image.complete && image.naturalWidth) upload();
    }

    function upload() {
        texture = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        if (isGL2) {
            gl.generateMipmap(gl.TEXTURE_2D);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        } else {
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        }
        gl.uniform1i(loc.img, 0);
        gl.uniform2f(loc.imgSize, image.naturalWidth, image.naturalHeight);
        ready = true;
    }

    function draw() {
        if (!ready || disposed || !gl || gl.isContextLost()) return;
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        if (radius <= 0.5) return;
        gl.uniform2f(loc.size, cssW, cssH);
        gl.uniform1f(loc.scale, scale);
        gl.uniform1f(loc.radius, radius);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    function resize() {
        const rect = canvas.getBoundingClientRect();
        cssW = rect.width;
        cssH = rect.height;
        if (!cssW || !cssH) return;
        // Cap resolution: crisp on retina, but never more than ~4 megapixels.
        scale = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(4e6 / (cssW * cssH)));
        const w = Math.round(cssW * scale);
        const h = Math.round(cssH * scale);
        if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
        }
        draw();
    }

    const onLost = (e) => { e.preventDefault(); ready = false; };
    const onRestored = () => { try { init(); resize(); } catch (err) { onFail && onFail(err); } };

    try {
        init();
    } catch (err) {
        return null;
    }
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', onRestored);
    image.onload = () => {
        if (disposed) return;
        try { upload(); resize(); } catch (err) { onFail && onFail(err); }
    };
    image.onerror = () => onFail && onFail(new Error('image failed'));
    image.src = imageUrl;
    resize();

    return {
        setRadius(r) {
            if (r === radius) return;
            radius = r;
            draw();
        },
        resize,
        dispose() {
            disposed = true;
            canvas.removeEventListener('webglcontextlost', onLost);
            canvas.removeEventListener('webglcontextrestored', onRestored);
            const ext = gl && gl.getExtension('WEBGL_lose_context');
            if (ext) ext.loseContext();
        },
    };
}
