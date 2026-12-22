// The look: light grey training figure, charcoal shorts, working muscles in solid orange, soft even studio light.
import * as T from '../vendor/three.module.js';
export function studio(R, scene) {
  R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.2;
  const e = new T.Scene(), box = (i, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(i, i, i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
  e.background = new T.Color(.34, .34, .35); box(3.2, 6, 4, -3, 5, 4); box(1.6, 3, 6, 6, 2, 1); box(1.1, 5, 4, 0, 1, 7); box(1.8, 3, 6, -5, 2, -4);
  const pm = new T.PMREMGenerator(R); scene.environment = pm.fromScene(e, .05).texture; scene.environmentIntensity = .72; pm.dispose();
  const key = new T.DirectionalLight(0xffffff, 1.45); key.castShadow = true; key.shadow.intensity = .5; key.shadow.mapSize.set(1536, 1536); key.shadow.radius = 7; key.shadow.bias = -.0004; key.shadow.normalBias = .02;
  Object.assign(key.shadow.camera, { left: -2.2, right: 2.2, top: 2.2, bottom: -2.2, near: .5, far: 10 }); scene.add(key, key.target);
  scene.rim = new T.DirectionalLight(0xffffff, .7); scene.rim2 = new T.DirectionalLight(0xffffff, .25); scene.add(scene.rim, scene.rim2, scene.rim.target, scene.rim2.target);
  return key;
}
export function bodyMaterial() {
  const mat = new T.MeshStandardMaterial({ color: 0xc3c4c7, roughness: .52, metalness: 0 }), top = mat.userData.top = { value: 0 };
  mat.onBeforeCompile = s => {
    s.uniforms.uTop = top;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 rp;attribute vec3 glow;attribute float cut;attribute float ao;varying vec3 vRp;varying vec3 vGlow;varying float vCut;varying float vAo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRp=rp;vGlow=glow;vCut=cut;vAo=ao;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vRp;varying vec3 vGlow;varying float vCut;varying float vAo;uniform float uTop;
float edge(float d){return smoothstep(-.7,.7,d/max(fwidth(d),1e-5));}
float shorts(){float x=abs(vRp.x),y=vRp.y;return edge(.2+.02*x-y)*edge(y+.4-.1*x)*edge(1.6-x);}
float bra(){float x=abs(vRp.x),y=vRp.y;float body=edge(y-.525)*edge(.835+x*.1-smoothstep(.0,.42,.42-x)*.06-y)*edge(1.06-x);float strap=edge(.085-abs(x-.52))*edge(y-.7)*edge(1.2-y);return max(body,strap)*uTop;}`)
      .replace('#include <color_fragment>', `
float cl=max(shorts(),bra());float hem=max(shorts()*max(edge(vRp.y-.165-.02*abs(vRp.x)),edge(-.372+.1*abs(vRp.x)-vRp.y)),bra()*edge(.55-vRp.y));
float inM=vGlow.x-.30,gl=edge(inM)*smoothstep(.02,.2,vGlow.y),line=gl*(1.-smoothstep(.0,.13,inM));
float glS=edge(vGlow.z-.30)*smoothstep(.02,.2,vGlow.y);
vec3 orange=mix(vec3(1.,.42,.16),vec3(1.,.175,.004),smoothstep(.3,.6,vGlow.y));
diffuseColor.rgb*=1.-vCut*.62;
vec3 mus=orange*(1.-.30*line)*(1.-vCut*.62);
diffuseColor.rgb=mix(diffuseColor.rgb,mus,gl);
vec3 fab=mix(vec3(.045,.046,.049),vec3(.066,.068,.072),hem);
diffuseColor.rgb=mix(diffuseColor.rgb,mix(fab,orange*.8,glS*.85),cl);
float occ=mix(.42,1.,smoothstep(.12,.92,vAo));diffuseColor.rgb*=mix(1.,occ,.75);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,.85,cl);')
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse*=occ;reflectedLight.indirectSpecular*=occ;');
  };
  return mat;
}
