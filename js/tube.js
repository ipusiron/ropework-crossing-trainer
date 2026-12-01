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
    'attribute vec3 a_position; attribute vec3 a_normal; attribute vec4 a_path; attribute vec3 a_tangent;',
    'uniform vec4 u_rotation; uniform vec4 u_bounds; uniform vec2 u_center; uniform float u_inflate;',
    'varying vec3 v_normal,v_tangent; varying vec4 v_path;',
    'vec3 rotate(vec3 p) {',
    ' float x=p.x*u_rotation.x-p.z*u_rotation.y;',
    ' float z=p.x*u_rotation.y+p.z*u_rotation.x;',
    ' return vec3(x,p.y*u_rotation.z+z*u_rotation.w,-p.y*u_rotation.w+z*u_rotation.z);',
    '}',
    'void main() {',
    ' vec3 p=a_position+u_inflate*a_normal; p.xy-=u_center;',
    ' p=rotate(p); p.xy+=u_center; v_normal=rotate(a_normal); v_tangent=rotate(a_tangent); v_path=a_path;',
    ' gl_Position=vec4((p.x-u_bounds.x)/u_bounds.z*2.-1.,1.-(p.y-u_bounds.y)/u_bounds.w*2.,-p.z/2048.,1.);',
    '}'
  ].join('\n');
  const FRAGMENT_HEAD = [
    'precision highp float;',
    'varying vec3 v_normal,v_tangent; varying vec4 v_path;',
    'uniform vec3 u_bg,u_standing,u_working,u_edge,u_shine,u_stripe,u_post,u_postEdge;',
    'uniform float u_rim,u_pass,u_strands,u_focused,u_scale,u_radius;',
    'uniform vec4 u_ranges;',
    'void main() {',
    ' if(u_pass>.5) { gl_FragColor=vec4(u_bg,1.); return; }',
    ' vec3 n=normalize(v_normal); bool post=v_path.w>1.5;',
    ' vec3 tangent=normalize(v_tangent);',
    ' float facing=min(1.,abs(n.z)/max(.001,sqrt(max(0.,1.-tangent.z*tangent.z))));',
    ' vec3 base=post?u_post:(v_path.w>.5?u_working:u_standing);',
    // Material .75 is a working part with dots instead of stripes.
    ' bool dots=v_path.w>.5 && v_path.w<.875;',
    ' if(!post && v_path.w>.875 && abs(mod(v_path.y+10.,20.)-10.)<.65/u_scale) base=u_stripe;',
    ' float across=(fract(v_path.z*2.)-.5)*3.14159*u_radius, along=mod(v_path.y+7.,14.)-7.;',
    ' if(!post && dots && across*across+along*along<u_radius*u_radius*.16) base=u_stripe;'
  ];
  const FRAGMENT_END = [
    ' bool selected=(v_path.y>=u_ranges.x && v_path.y<=u_ranges.y)',
    '   || (v_path.y>=u_ranges.z && v_path.y<=u_ranges.w);',
    ' if(u_focused>.5 && !selected && !post) color=mix(u_bg,color,.4);',
    ' gl_FragColor=vec4(color,1.);',
    '}'
  ];
  const REAL_FRAGMENT = FRAGMENT_HEAD.concat([
    ' float light=.70+.30*max(0.,dot(n,normalize(vec3(-.35,-.50,1.))));',
    ' vec3 color=mix(base*.75,base,light);',
    // Three grooves wind round the rope as in a three-strand Z-laid rope, the
    // most common lay: held upright, the strands slope up to the right like
    // the middle of a Z. The y axis points down the screen, which turns the
    // winding over, so along a groove the angle round the rope falls as the
    // length grows.
    ' if(!post && u_strands>.5) {',
    '   float groove=pow(.5+.5*cos(v_path.z*18.84956+v_path.y*.15),14.);',
    '   color=mix(color,u_edge,groove*.12);',
    ' }',
    ' float boundary=smoothstep(u_rim,u_rim+.09,facing);',
    ' color=mix(post?u_postEdge:u_edge,color,boundary);',
    ' float shine=pow(max(0.,dot(n,normalize(vec3(-.25,-.35,1.)))),22.)*.18;',
    ' color=mix(color,u_shine,shine*boundary);',
  ], FRAGMENT_END).join('\n');
  const ILLUST_FRAGMENT = FRAGMENT_HEAD.concat([
    ' float boundary=step(u_rim,facing);',
    ' vec3 color=mix(post?u_postEdge:u_edge,base,boundary);',
    ' float halfLine=max(.5/u_scale,u_radius*.12)/u_radius;',
    ' float centerLine=step(sqrt(max(0.,1.-halfLine*halfLine)),facing);',
    ' if(!post) color=mix(color,u_shine,centerLine*.32*boundary);'
  ], FRAGMENT_END).join('\n');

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

  // A browser that has just started can drop every WebGL context once while
  // it sets up drawing, and gives each one back about a second later. Only a
  // context that fails to start, or is not given back within this time,
  // counts as unusable.
  const RESTORE_WAIT = 4000;
  function create(canvas, hooks) {
    const callbacks = hooks || {};
    let gl = null;
    let available = false;
    let waiting = 0;
    let pending = false;
    let failed = false;
    let current = null;
    let programs = null;
    let buffers = [];
    let colors = null;
    let theme = null;
    let meshes = [];
    let last = null;
    function unavailable(error) {
      clearTimeout(waiting);
      waiting = 0;
      pending = false;
      available = false;
      if (failed) return;
      failed = true;
      if (callbacks.onUnavailable) callbacks.onUnavailable(error);
    }
    function wait() {
      available = false;
      if (pending || failed) return;
      pending = true;
      if (callbacks.onLost) callbacks.onLost();
      waiting = setTimeout(() => { waiting = 0; unavailable(new Error('WebGL context not restored')); }, RESTORE_WAIT);
    }
    function makeProgram(fragment) {
      const program = gl.createProgram();
      [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]].forEach(([kind, source]) => {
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
      const keys = Object.keys(COLORS).concat(['rotation', 'bounds', 'center', 'inflate', 'rim', 'pass',
        'strands', 'focused', 'ranges', 'scale', 'radius']);
      keys.forEach(key => { uniforms[key] = gl.getUniformLocation(program, 'u_' + key); });
      const attributes = ['position', 'normal', 'path', 'tangent'].map(key => gl.getAttribLocation(program, 'a_' + key));
      return { program, uniforms, attributes };
    }
    // Programs and buffers belong to one context, so a context given back
    // after a loss is set up again from nothing.
    function setup() {
      buffers = [];
      meshes = [];
      current = null;
      colors = null;
      programs = null;
      try {
        if (!gl) gl = canvas.getContext('webgl', { alpha: false, antialias: true });
        if (!gl) throw new Error('WebGL unavailable');
        programs = { real: makeProgram(REAL_FRAGMENT), illust: makeProgram(ILLUST_FRAGMENT) };
        clearTimeout(waiting);
        waiting = 0;
        pending = false;
        available = true;
        return true;
      } catch (error) {
        if (gl && gl.isContextLost()) wait();
        else unavailable(error);
        return false;
      }
    }
    const contextLost = event => {
      event.preventDefault();
      wait();
    };
    const contextRestored = () => {
      if (!pending) return;
      if (setup() && callbacks.onRestored) callbacks.onRestored();
    };
    canvas.addEventListener('webglcontextlost', contextLost);
    canvas.addEventListener('webglcontextrestored', contextRestored);
    setup();

    function addMesh(points, radius, role, line) {
      const dotted = new Set(((line && line.parts) || []).filter(part => part.pattern === 'dots').map(part => part.id));
      const material = point => role === 2 ? 2 : point.role === 'working' ? (dotted.has(point.part) ? .75 : 1) : 0;
      const mesh = Core.tubeMesh(points, { radius, sides: 12 });
      const count = mesh.positions.length / 3;
      const data = new Float32Array((count + 2) * 13);
      for (let index = 0; index < count; index++) {
        const source = points[Math.min(points.length - 1, Math.floor(index / 12))];
        const length = mesh.lengths ? mesh.lengths[index] : source.len || 0;
        const ring = Math.floor(index / 12), a = points[Math.max(0, ring - 1)], b = points[Math.min(points.length - 1, ring + 1)];
        const tangent = [b.x - a.x, b.y - a.y, b.z - a.z];
        const magnitude = Math.hypot(...tangent) || 1;
        data.set(mesh.positions.subarray(index * 3, index * 3 + 3), index * 13);
        data.set(mesh.normals.subarray(index * 3, index * 3 + 3), index * 13 + 3);
        data.set([mesh.uv[index * 2], length, mesh.uv[index * 2 + 1], material(source)], index * 13 + 6);
        data.set(tangent.map(value => value / magnitude), index * 13 + 10);
      }
      const elementData = new Uint16Array(mesh.indices.length + 72);
      elementData.set(mesh.indices);
      [0, points.length - 1].forEach((pointIndex, end) => {
        const p = points[pointIndex];
        const neighbor = points[pointIndex === 0 ? 1 : pointIndex - 1];
        const length = Math.hypot(p.x - neighbor.x, p.y - neighbor.y, p.z - neighbor.z) || 1;
        const normal = [(p.x - neighbor.x) / length, (p.y - neighbor.y) / length, (p.z - neighbor.z) / length];
        data.set([p.x, p.y, p.z, ...normal, p.u, p.len, 0, material(p),
          ...normal], (count + end) * 13);
        for (let side = 0; side < 12; side++) {
          const a = pointIndex * 12 + side, b = pointIndex * 12 + (side + 1) % 12;
          elementData.set(end ? [count + end, a, b] : [count + end, b, a],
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
      meshes.push({ vertices, indices, count: elementData.length, role, radius, rope: line ? line.id : null });
    }

    function prepare(frame) {
      buffers.forEach(buffer => gl.deleteBuffer(buffer));
      buffers = [];
      meshes = [];
      frame.lines.forEach(line => addMesh(line.points, frame.radius, 0, line));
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
      gl.viewport(0, 0, width, height);
      const program = programs[opts.draw === 'real' ? 'real' : 'illust'];
      gl.useProgram(program.program);
      if (current !== frame) prepare(frame);
      const uniforms = program.uniforms;
      Object.keys(COLORS).forEach(key => gl.uniform3fv(uniforms[key], colors[key]));
      const turn = (opts.turn || 0) * RAD;
      const tilt = (opts.tilt || 0) * RAD;
      gl.uniform4f(uniforms.rotation, Math.cos(turn), Math.sin(turn), Math.cos(tilt), Math.sin(tilt));
      gl.uniform4fv(uniforms.bounds, [box[0] - viewport[0] / pixelScale, box[1] - viewport[1] / pixelScale,
        width / pixelScale, height / pixelScale]);
      const center = [frame.viewBox[0] + frame.viewBox[2] / 2, frame.viewBox[1] + frame.viewBox[3] / 2];
      gl.uniform2fv(uniforms.center, center);
      const ranges = opts.picked ? Core.highlightRanges(frame, opts.picked) : [];
      // Each rope lights only its own ranges, measured along that rope.
      const rangesFor = mesh => {
        const ends = ranges.filter(range => range.rope === mesh.rope).flatMap(range => [range.from, range.to]);
        while (ends.length < 4) ends.push(-1);
        return ends.slice(0, 4);
      };
      gl.uniform1f(uniforms.focused, ranges.length ? 1 : 0);
      gl.uniform1f(uniforms.strands, opts.strands === true ? 1 : 0);
      gl.uniform1f(uniforms.scale, scale);
      gl.clearColor(...colors.bg, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.disable(gl.CULL_FACE);
      const active = meshes.filter(mesh => mesh.role !== 2 || opts.post);
      function draw(mesh, pass) {
        gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vertices);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.indices);
        [3, 3, 4, 3].forEach((size, index) => {
          const attribute = program.attributes[index];
          if (attribute < 0) return;
          gl.enableVertexAttribArray(attribute);
          gl.vertexAttribPointer(attribute, size, gl.FLOAT, false, 52, [0, 12, 24, 40][index]);
        });
        const outline = Math.min(.8, 1.5 / (mesh.radius * scale));
        gl.uniform1f(uniforms.rim, Math.sqrt(1 - (1 - outline) ** 2));
        gl.uniform1f(uniforms.radius, mesh.radius);
        gl.uniform1f(uniforms.inflate, pass ? 1.5 / scale : 0);
        gl.uniform1f(uniforms.pass, pass);
        gl.uniform4fv(uniforms.ranges, rangesFor(mesh));
        gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
      }
      active.forEach(mesh => draw(mesh, 0));
      if (opts.draw !== 'real' || opts.halo !== false) {
        gl.enable(gl.CULL_FACE);
        gl.frontFace(gl.CW);
        gl.cullFace(gl.FRONT);
        gl.depthMask(false);
        active.forEach(mesh => draw(mesh, 1));
        gl.depthMask(true);
        gl.disable(gl.CULL_FACE);
      }
      last = { width, height, scale, viewport, meshCount: active.length, draw: opts.draw === 'real' ? 'real' : 'illust' };
      return last;
    }

    function destroy() {
      clearTimeout(waiting);
      waiting = 0;
      pending = false;
      failed = true;
      canvas.removeEventListener('webglcontextlost', contextLost);
      canvas.removeEventListener('webglcontextrestored', contextRestored);
      if (gl && !gl.isContextLost()) {
        buffers.forEach(buffer => gl.deleteBuffer(buffer));
        if (programs) Object.values(programs).forEach(value => gl.deleteProgram(value.program));
      }
      available = false;
    }
    return Object.freeze({ render, destroy, get available() { return available; } });
  }
  return Object.freeze({ create, palette });
}));
