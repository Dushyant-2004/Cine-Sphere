import {
  AdditiveBlending, BufferAttribute, BufferGeometry, CircleGeometry, Color,
  DirectionalLight, DoubleSide, ExtrudeGeometry, Group, Mesh, MeshBasicMaterial,
  MeshPhysicalMaterial, MeshStandardMaterial, Path, PerspectiveCamera, PMREMGenerator, Points,
  PointsMaterial, Scene, Shape, TorusGeometry, WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export function mountReel(holder: HTMLDivElement, started: number) {
  const renderer = new WebGLRenderer({alpha:true, antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.setClearColor(new Color(0), 0);
  const scene = new Scene();
  const camera = new PerspectiveCamera(34, 1, .1, 20);
  camera.position.z = 4;

  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const envTarget = pmrem.fromScene(room, .04);
  scene.environment = envTarget.texture;
  pmrem.dispose();
  room.dispose();
  const sun = new DirectionalLight(0xffd6b8, 2.4);
  sun.position.set(2.5, 3, 4);
  scene.add(sun);

  // Glossy iridescent film reel, echoing Kora's polished 3D centrepiece.
  const metal = new MeshPhysicalMaterial({
    color:0x9a5b48, metalness:1, roughness:.15, clearcoat:1, clearcoatRoughness:.08,
    iridescence:.8, iridescenceIOR:1.45, iridescenceThicknessRange:[180, 520], envMapIntensity:1.2,
    side:DoubleSide,
  });
  const rimMetal = new MeshStandardMaterial({
    color:0x3a1c15, metalness:.7, roughness:.28, emissive:0xff6a3d, emissiveIntensity:2.4,
  });
  const stock = new MeshStandardMaterial({color:0x2b171b, roughness:.65, metalness:.15, side:DoubleSide});

  const face = new Shape();
  face.absarc(0, 0, 1, 0, Math.PI * 2, false);
  function perforate(x: number, y: number, radius: number) {
    const hole = new Path();
    hole.absarc(x, y, radius, 0, Math.PI * 2, true);
    face.holes.push(hole);
  }
  perforate(0, 0, .09);
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * 2 * Math.PI;
    perforate(Math.cos(angle) * .56, Math.sin(angle) * .56, .215);
  }
  const plate = new ExtrudeGeometry(face, {
    depth:.045, bevelEnabled:true, bevelSegments:3, bevelThickness:.022, bevelSize:.022, curveSegments:40,
  });
  const rim = new TorusGeometry(.985, .026, 12, 128);
  const hub = new TorusGeometry(.158, .036, 12, 64);
  const winding = new CircleGeometry(.9, 96);

  const reel = new Group();
  for (const z of [-.12, .12]) {
    for (const [geometry, material, offset] of [[plate, metal, 0], [rim, rimMetal, .052], [hub, rimMetal, .06]] as const) {
      const part = new Mesh(geometry, material);
      part.position.z = z + offset;
      reel.add(part);
    }
  }
  const film = new Mesh(winding, stock);
  reel.add(film);
  scene.add(reel);

  const orbit = new Mesh(
    new TorusGeometry(1.42, .006, 8, 160),
    new MeshBasicMaterial({color:0xffb48a, transparent:true, opacity:.5, blending:AdditiveBlending, depthWrite:false}),
  );
  orbit.rotation.set(1.15, .35, 0);
  scene.add(orbit);

  const sparkCount = 90;
  const positions = new Float32Array(sparkCount * 3);
  for (let i = 0; i < sparkCount; i++) {
    const r = 1.25 + Math.random() * 1.5;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi) * .6;
  }
  const sparkGeometry = new BufferGeometry();
  sparkGeometry.setAttribute("position", new BufferAttribute(positions, 3));
  const sparks = new Points(sparkGeometry, new PointsMaterial({
    color:0xffd9bd, size:.038, sizeAttenuation:true, transparent:true, opacity:.85,
    blending:AdditiveBlending, depthWrite:false,
  }));
  scene.add(sparks);

  holder.appendChild(renderer.domElement);
  const resize = () => renderer.setSize(Math.max(1, holder.clientWidth), Math.max(1, holder.clientHeight), false);
  const observer = new ResizeObserver(resize);
  observer.observe(holder);
  resize();

  const stop = () => renderer.setAnimationLoop(null);
  const onLost = () => { stop(); renderer.domElement.remove(); };
  renderer.domElement.addEventListener("webglcontextlost", onLost);
  renderer.setAnimationLoop(() => {
    const t = (performance.now() - started) / 1000;
    reel.rotation.set(.34 * Math.cos(t * 1.5) + .12, -.72 + .55 * Math.sin(t * 1.8), t * 2.35);
    reel.position.y = Math.sin(t * 1.6) * .05;
    orbit.rotation.z = t * .45;
    sparks.rotation.set(t * .1, t * .16, 0);
    camera.position.set(Math.sin(t * 1.15) * .32, Math.cos(t * 1.4) * .16, 4 + Math.sin(t * 1.1) * .22);
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  });

  return () => {
    stop();
    observer.disconnect();
    renderer.domElement.removeEventListener("webglcontextlost", onLost);
    renderer.domElement.remove();
    for (const geometry of [plate, rim, hub, winding, orbit.geometry, sparkGeometry]) geometry.dispose();
    for (const material of [metal, rimMetal, stock, orbit.material, sparks.material]) material.dispose();
    envTarget.dispose();
    renderer.dispose();
  };
}
