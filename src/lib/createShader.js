const vertex = '#version 300 es\nin vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }';

/** Compiles a full-screen fragment shader. Returns null where WebGL 2 is missing. */
export function createShader(canvas, fragment, uniforms, options) {
  const gl = canvas.getContext('webgl2', { antialias: false, powerPreference: 'low-power', ...options });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'a');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const locations = Object.fromEntries(uniforms.map((name) => [name, gl.getUniformLocation(program, name)]));
  return { gl, locations, draw: () => gl.drawArrays(gl.TRIANGLES, 0, 3) };
}
