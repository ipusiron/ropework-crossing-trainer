/* Ropework Crossing Trainer - MIT (c) 2026 ipusiron. */
/* Depth-tested cord surfaces and theme colors. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./knot-core.js'));
  else root.KnotTube = factory(root.KnotCore);
}(typeof globalThis !== 'undefined' ? globalThis : this, function (Core) {
  'use strict';
  const RAD = Math.PI / 180;
  const COLORS = {
    bg: '--figure-bg', standing: '--rope-standing', working: '--rope-working',
    edge: '--rope-outline', shine: '--rope-shine', stripe: '--rope-stripe', post: '--post-fill', postEdge: '--post-outline'
  };
  const VERTEX = [
    'attribute vec3 a_position; attribute vec3 a_normal; attribute vec4 a_path;',
    'uniform vec4 u_rotation; uniform vec4 u_bounds; uniform vec2 u_center; uniform float u_inflate;',
    'varying vec3 v_normal; varying vec4 v_path;',
    'vec3 rotate(vec3 p) {',
    ' float x=p.x*u_rotation.x-p.z*u_rotation.y;',
    ' float z=p.x*u_rotation.y+p.z*u_rotation.x;',
    ' return vec3(x,p.y*u_rotation.z+z*u_rotation.w,-p.y*u_rotation.w+z*u_rotation.z);',
    '}',
    'void main() {',
    ' vec3 p=a_position+u_inflate*a_normal; p.xy-=u_center;',
    ' p=rotate(p); p.xy+=u_center; v_normal=rotate(a_normal); v_path=a_path;',
    ' gl_Position=vec4((p.x-u_bounds.x)/u_bounds.z*2.-1.,1.-(p.y-u_bounds.y)/u_bounds.w*2.,-p.z/2048.,1.);',
    '}'
  ].join('\n');
  const FRAGMENT = [
    'precision highp float;',
    'varying vec3 v_normal; varying vec4 v_path;',
    'uniform vec3 u_bg,u_standing,u_working,u_edge,u_shine,u_stripe,u_post,u_postEdge;',
    'uniform float u_rim,u_pass,u_strands,u_focused;',
    'uniform vec4 u_ranges;',
    'void main() {',
    ' if(u_pass>.5) { gl_FragColor=vec4(u_bg,1.); return; }',
    ' vec3 n=normalize(v_normal); bool post=v_path.w>1.5;',
    ' vec3 base=post?u_post:(v_path.w>.5?u_working:u_standing);',
    ' if(!post && v_path.w>.5 && mod(v_path.y,20.)<2.2) base=u_stripe;',
    ' float light=.70+.30*max(0.,dot(n,normalize(vec3(-.35,-.50,1.))));',
    ' vec3 color=mix(base*.75,base,light);',
    ' if(!post && u_strands>.5) {',
    '   float groove=pow(.5+.5*cos(v_path.z*18.84956-v_path.y*.15),14.);',
    '   color=mix(color,u_edge,groove*.12);',
    ' }',
    ' float boundary=smoothstep(u_rim,u_rim+.09,abs(n.z));',
    ' color=mix(post?u_postEdge:u_edge,color,boundary);',
    ' float shine=pow(max(0.,dot(n,normalize(vec3(-.25,-.35,1.)))),22.)*.18;',
    ' color=mix(color,u_shine,shine*boundary);',
    ' bool selected=(v_path.y>=u_ranges.x && v_path.y<=u_ranges.y)',
    '   || (v_path.y>=u_ranges.z && v_path.y<=u_ranges.w);',
    ' if(u_focused>.5 && !selected && !post) color=mix(u_bg,color,.4);',
    ' gl_FragColor=vec4(color,1.);',
    '}'
  ].join('\n');

  function palette(canvas) {
    const computed = getComputedStyle(canvas);
    const result = {};
    Object.keys(COLORS).forEach(key => {
      const value = computed.getPropertyValue(COLORS[key]).trim();
      if (!/^#[0-9a-f]{6}$/i.test(value)) throw new Error('Missing color: ' + COLORS[key]);
      result[key] = [1, 3, 5].map(offset => parseInt(value.slice(offset, offset + 2), 16) / 255);
    });
    return result;
  }

  function create(canvas, hooks) {
    const callbacks = hooks || {};
    let gl = null;
    let available = true;
    let current = null;
    let programs = null;
    let buffers = [];
    let colors = null;
    let theme = null;
    let meshes = [];
    let last = null;
    function unavailable(error) {
      if (!available) return;
      available = false;
      if (callbacks.onUnavailable) callbacks.onUnavailable(error);
    }
    const contextLost = event => {
      event.preventDefault();
      unavailable(new Error('WebGL context lost'));
    };
    canvas.addEventListener('webglcontextlost', contextLost);
    try {
      gl = canvas.getContext('webgl', { alpha: false, antialias: true });
      if (!gl) throw new Error('WebGL unavailable');
      const program = gl.createProgram();
      [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]].forEach(([kind, source]) => {
        const shader = gl.createShader(kind);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
        gl.attachShader(program, shader);
        gl.deleteShader(shader);
      });
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
      const uniforms = {};
      const keys = Object.keys(COLORS).concat(['rotation', 'bounds', 'center', 'inflate', 'rim', 'pass', 'strands', 'focused', 'ranges']);
      keys.forEach(key => { uniforms[key] = gl.getUniformLocation(program, 'u_' + key); });
      programs = { program, uniforms, attributes: ['position', 'normal', 'path'].map(key => gl.getAttribLocation(program, 'a_' + key)) };
    } catch (error) {
      unavailable(error);
    }

    function addMesh(points, radius, role) {
      const mesh = Core.tubeMesh(points, { radius, sides: 12 });
      const count = mesh.positions.length / 3;
      const data = new Float32Array((count + 2) * 10);
      for (let index = 0; index < count; index++) {
        const source = points[Math.min(points.length - 1, Math.floor(index / 12))];
        const length = mesh.lengths ? mesh.lengths[index] : source.len || 0;
        const material = role === 2 ? 2 : mesh.roles ? mesh.roles[index] : source.role === 'working' ? 1 : 0;
        data.set(mesh.positions.subarray(index * 3, index * 3 + 3), index * 10);
        data.set(mesh.normals.subarray(index * 3, index * 3 + 3), index * 10 + 3);
        data.set([mesh.uv[index * 2], length, mesh.uv[index * 2 + 1], material], index * 10 + 6);
      }
      const elementData = new Uint16Array(mesh.indices.length + 72);
      elementData.set(mesh.indices);
      [0, points.length - 1].forEach((pointIndex, end) => {
        const p = points[pointIndex];
        const neighbor = points[pointIndex === 0 ? 1 : pointIndex - 1];
        const length = Math.hypot(p.x - neighbor.x, p.y - neighbor.y, p.z - neighbor.z) || 1;
        const normal = [(p.x - neighbor.x) / length, (p.y - neighbor.y) / length, (p.z - neighbor.z) / length];
        data.set([p.x, p.y, p.z, ...normal, p.u, p.len, 0, role === 2 ? 2 : p.role === 'working' ? 1 : 0], (count + end) * 10);
        for (let side = 0; side < 12; side++) {
          elementData.set([count + end, pointIndex * 12 + side, pointIndex * 12 + (side + 1) % 12],
            mesh.indices.length + end * 36 + side * 3);
        }
      });
      const vertices = gl.createBuffer();
      const indices = gl.createBuffer();
      buffers.push(vertices, indices);
      gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, elementData, gl.STATIC_DRAW);
      meshes.push({ vertices, indices, count: elementData.length, role, radius });
    }

    function prepare(frame) {
      buffers.forEach(buffer => gl.deleteBuffer(buffer));
      buffers = [];
      meshes = [];
      frame.lines.forEach(line => addMesh(line.points, frame.radius, 0));
      (frame.props || []).forEach(prop => {
        if (prop.shape !== 'post') return;
        const half = prop.length / 2;
        const points = [-half, half].map((z, index) => ({
          x: prop.at[0], y: prop.at[1], z, u: index, len: index * prop.length, role: 'post'
        }));
        addMesh(points, prop.radius, 2);
      });
      current = frame;
    }

    function render(frame, options) {
      if (!available) return null;
      const opts = options || {};
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      const rootTheme = canvas.ownerDocument.documentElement.getAttribute('data-theme') || '';
      if (!colors || theme !== rootTheme) {
        colors = palette(canvas);
        theme = rootTheme;
      }
      const ratio = Math.min(globalThis.devicePixelRatio || 1, 2);
      const width = Math.round(rect.width * ratio);
      const height = Math.round(rect.height * ratio);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      const box = opts.viewBox || frame.viewBox;
      const scale = Math.min(rect.width / box[2], rect.height / box[3]);
      const pixelScale = scale * ratio;
      const viewport = [(width - box[2] * pixelScale) / 2, (height - box[3] * pixelScale) / 2];
      gl.viewport(Math.round(viewport[0]), Math.round(viewport[1]), Math.round(box[2] * pixelScale), Math.round(box[3] * pixelScale));
      gl.useProgram(programs.program);
      if (current !== frame) prepare(frame);
      const uniforms = programs.uniforms;
      Object.keys(COLORS).forEach(key => gl.uniform3fv(uniforms[key], colors[key]));
      const turn = (opts.turn || 0) * RAD;
      const tilt = (opts.tilt || 0) * RAD;
      gl.uniform4f(uniforms.rotation, Math.cos(turn), Math.sin(turn), Math.cos(tilt), Math.sin(tilt));
      gl.uniform4fv(uniforms.bounds, box);
      const center = [frame.viewBox[0] + frame.viewBox[2] / 2, frame.viewBox[1] + frame.viewBox[3] / 2];
      gl.uniform2fv(uniforms.center, center);
      const ranges = opts.picked ? Core.highlightRanges(frame, opts.picked) : [];
      const ends = ranges.flatMap(range => [range.from, range.to]);
      while (ends.length < 4) ends.push(-1);
      gl.uniform4fv(uniforms.ranges, ends.slice(0, 4));
      gl.uniform1f(uniforms.focused, ranges.length ? 1 : 0);
      gl.uniform1f(uniforms.strands, opts.strands === true ? 1 : 0);
      gl.clearColor(...colors.bg, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.disable(gl.CULL_FACE);
      const active = meshes.filter(mesh => mesh.role !== 2 || opts.post);
      function draw(mesh, pass) {
        gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vertices);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.indices);
        [3, 3, 4].forEach((size, index) => {
          const attribute = programs.attributes[index];
          gl.enableVertexAttribArray(attribute);
          gl.vertexAttribPointer(attribute, size, gl.FLOAT, false, 40, [0, 12, 24][index]);
        });
        const outline = Math.min(.8, 1.5 / (mesh.radius * scale));
        gl.uniform1f(uniforms.rim, Math.sqrt(1 - (1 - outline) ** 2));
        gl.uniform1f(uniforms.inflate, pass ? 1.5 / scale : 0);
        gl.uniform1f(uniforms.pass, pass);
        gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
      }
      active.forEach(mesh => draw(mesh, 0));
      if (opts.halo) {
        gl.enable(gl.CULL_FACE);
        gl.frontFace(gl.CW);
        gl.cullFace(gl.FRONT);
        gl.depthMask(false);
        active.forEach(mesh => draw(mesh, 1));
        gl.depthMask(true);
        gl.disable(gl.CULL_FACE);
      }
      last = { width, height, scale, viewport, meshCount: active.length };
      return last;
    }

    function destroy() {
      canvas.removeEventListener('webglcontextlost', contextLost);
      if (gl) {
        buffers.forEach(buffer => gl.deleteBuffer(buffer));
        if (programs) gl.deleteProgram(programs.program);
      }
      available = false;
    }
    return Object.freeze({ render, destroy, get available() { return available; } });
  }
  return Object.freeze({ create, palette });
}));
