/* Adapted with the project owner’s permission from yangdasu/yunshang-guicai 5fe1ee5 (v0.1.7). */
import * as THREE from 'three'
  const Lt = (n) => document.getElementById(n), QO = ["16:9", "3:2", "4:3", "1:1", "3:4", "2:3", "9:16"], _O = [14, 24, 35, 50, 70, 85, 135, 200], { clamp: Vd } = THREE.MathUtils, Ed = (n) => (n > 0 ? "+" : "") + (n / 3).toFixed(1);
  function $O(n) {
    return n >= 1 ? Math.min(24, 36 / n) : Math.min(36, 24 / n);
  }
  function ew(n) {
    let e = { frame: { value: null }, gain: { value: 1 } }, t = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: e, depthTest: false, depthWrite: false, vertexShader: "varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: `
    varying vec2 coord;
    uniform sampler2D frame;
    uniform float gain;
    void main(){
      vec3 c=texture2D(frame,coord).rgb;
      vec3 linear=mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));
      linear=clamp(linear*gain,0.,1.);
      vec3 outColor=mix(12.92*linear,1.055*pow(linear,vec3(1./2.4))-.055,step(.0031308,linear));
      gl_FragColor=vec4(outColor,1.);
    }` }));
    t.frustumCulled = false;
    let f = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    function r() {
      e.frame.value?.dispose(), e.frame.value = null;
    }
    function s(i) {
      if (!i) return;
      let { width: u, height: c } = n.domElement, d = e.frame.value;
      (d?.image.width !== u || d.image.height !== c) && (r(), e.frame.value = new THREE.FramebufferTexture(u, c)), e.gain.value = 2 ** (i / 3), n.copyFramebufferToTexture(e.frame.value), n.render(t, f);
    }
    return { apply: s, release: r };
  }
  export function cameraKit({ renderer: n, drawScene: e, camera: t, exit: f, shoot: r, level: s }) {
    let i = ew(n), u = n.domElement, c = false, d = "focal", v = 24, o = 0, z, a = true, b = false, m = "", x = 24, P = [1, 1], H = [1, 1], h = 1, p = /* @__PURE__ */ new Map(), T = [...document.querySelectorAll("#camTabs button")], O = Lt("camDial");
    function Z(J) {
      a = J, Lt("camGrid").setAttribute("aria-pressed", a), Lt("finder").classList.toggle("thirds", a);
    }
    function j(J) {
      b = J, Lt("camActor").setAttribute("aria-pressed", J), Lt("camActor").textContent = J ? "隐藏角色" : "显示角色";
    }
    function R() {
      let [J, ee] = z.split(":").map(Number);
      h = J / ee;
      let ie = 2400 / Math.max(J, ee);
      H = [ie * J, ie * ee];
      let ve = Lt("camStage").getBoundingClientRect(), xe = Math.min(ve.width / h, ve.height), ue = xe * h;
      for (let g of [u, Lt("finder")]) Object.assign(g.style, { width: ue + "px", height: xe + "px", left: ve.left + (ve.width - ue) / 2 + "px", top: ve.top + (ve.height - xe) / 2 + "px" });
      let re = Math.min(devicePixelRatio, 2, Math.sqrt(3e6 / (ue * xe)));
      P = [Math.max(1, Math.round(ue * re)), Math.max(1, Math.round(xe * re))], n.setPixelRatio(1), n.setSize(...P, false), Lt("camSize").textContent = H.join(" × ");
    }
    function l() {
      Lt("camMM").textContent = v + " mm", Lt("camAspect").textContent = z, Lt("camEV").textContent = Ed(o) + " EV", O.value = d === "focal" ? v : o, O.setAttribute("aria-valuetext", d === "focal" ? v + " mm" : Ed(o) + " EV");
      for (let J of Lt("camStops").children) {
        let ee = J.dataset.value === String(d === "focal" ? v : d === "ratio" ? z : o);
        J.setAttribute("aria-pressed", ee);
      }
    }
    function X(J) {
      d === "ratio" ? (z = J, R()) : d === "focal" ? v = Vd(Math.round(+J), 14, 200) : o = Vd(Math.round(+J), -9, 9), l();
    }
    function w(J) {
      d = J;
      for (let ie of T) ie.setAttribute("aria-pressed", ie.dataset.tab === d);
      let ee = d === "focal" ? _O : d === "ratio" ? QO : [-9, -6, -3, 0, 3, 6, 9];
      Lt("camStops").replaceChildren(...ee.map((ie) => {
        let ve = document.createElement("button");
        return ve.textContent = d === "ev" ? Ed(ie) : ie, ve.dataset.value = ie, ve.onclick = () => X(ie), ve;
      })), Lt("camAdjustment").hidden = d === "ratio", O.min = d === "focal" ? 14 : -9, O.max = d === "focal" ? 200 : 9, O.setAttribute("aria-label", d === "focal" ? "等效焦距，毫米" : "曝光补偿，每格三分之一档"), l();
    }
    for (let J of T) J.onclick = () => w(J.dataset.tab);
    O.oninput = () => X(O.value), Lt("camLess").onclick = () => X(+O.value - 1), Lt("camMore").onclick = () => X(+O.value + 1), Lt("camGrid").onclick = () => Z(!a), Lt("camActor").onclick = () => j(!b), Lt("camPitch").onclick = s, Lt("camShutter").onclick = r, Lt("camExit").onclick = f;
    function M() {
      v = x, o = 0, z = innerWidth < innerHeight ? "9:16" : "16:9";
    }
    Lt("camReset").onclick = () => {
      M(), w("focal"), R();
    };
    function y(J) {
      c = true, m = J, x = J === "drone" ? 20 : 24, M();
      let ee = p.get(J);
      ee && ({ mm: v, ratio: z, steps: o } = ee), document.body.classList.add("shooting"), Lt("proCamera").hidden = false, Lt("camSource").textContent = { drone: "无人机", walk: "地面", room: "阅览室", tour: "巡游" }[J], Lt("camAir").textContent="", Lt("camPitch").hidden = J !== "drone", Lt("camTrack").hidden = J !== "drone", Lt("camActor").hidden = J !== "walk", j(false), Z(a), w("focal"), R();
    }
    function N() {
      p.set(m, { mm: v, ratio: z, steps: o }), c = false, W.clear(), i.release(), Lt("proCamera").hidden = true, document.body.classList.remove("shooting");
      for (let J of ["width", "height", "left", "top"]) u.style[J] = "";
    }
    function L(J) {
      c && (J.aspect = h, J.fov = 2 * Math.atan($O(h) / (2 * v)) * 180 / Math.PI, J.updateProjectionMatrix());
    }
    function I() {
      if (!c) {
        e();
        return;
      }
      let J = t.fov, ee = t.aspect;
      L(t);
      try {
        e(), i.apply(o);
      } finally {
        t.aspect = ee, t.fov = J, t.updateProjectionMatrix();
      }
    }
    function G(J) {
      let ee = document.createElement("a"), ie = c ? "-" + v + "mm-" + z.replace(":", "x") + "_" + Ed(o) + "EV" : "";
      ee.download = "云上贵民-" + J + ie + "-" + Date.now() + ".png";
      try {
        if (c && n.setSize(...H, false), I(), ee.href = u.toDataURL("image/png"), ee.href === "data:,") throw new Error("照片生成失败");
        ee.click();
      } finally {
        c && (n.setSize(...P, false), I());
      }
      c && Lt("finder").animate([{ backgroundColor: "#ffffff8c" }, { backgroundColor: "transparent" }], 190);
    }
    function F(J) {
      v = Vd(Math.round(J), 14, 200), d !== "focal" ? w("focal") : l();
    }
    function D(J) {
      F(v * Math.exp(-J * 16e-4));
    }
    let W = /* @__PURE__ */ new Map(), Y = 0, K = 0;
    function S() {
      let [J, ee] = W.values();
      return Math.max(1, Math.hypot(J.x - ee.x, J.y - ee.y));
    }
    u.addEventListener("pointerdown", (J) => {
      !c || J.pointerType !== "touch" || W.size >= 2 || (u.setPointerCapture(J.pointerId), W.set(J.pointerId, J), W.size === 2 && (Y = S(), K = v));
    }, true), u.addEventListener("pointermove", (J) => {
      W.has(J.pointerId) && (W.set(J.pointerId, J), W.size === 2 && F(K * S() / Y));
    }, true);
    for (let J of ["pointerup", "pointercancel", "lostpointercapture"]) u.addEventListener(J, (ee) => W.delete(ee.pointerId), true);
    function fe(J) {
      let ee = Math.round(J.heightMetres) + " m  ·  " + Math.round(-J.pitch * 180 / Math.PI) + "°";
      Lt("camAir").textContent !== ee && (Lt("camAir").textContent = ee);
      let ie = J.vertical ? "恢复斜拍" : "垂直俯拍";
      Lt("camPitch").textContent !== ie && (Lt("camPitch").textContent = ie);
    }
    return { open: y, close: N, render: I, save: G, layout: R, wheel: D, telemetry: fe, applyLens: L, clearTouches: () => W.clear(), get actorVisible(){return b}, get active() {
      return c;
    }, get pinching() {
      return W.size === 2;
    }, get landscape() {
      return c && !b;
    }, get sensitivity() {
      return c ? Vd(20 / v, 0.1, 1) : 1;
    } };
  }

