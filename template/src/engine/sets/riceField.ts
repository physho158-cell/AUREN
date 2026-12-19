// A lightweight procedural rice paddy set. Scene changes vary the crop stage.
import * as THREE from "three";
import type { Vfx } from "../vfx";

export function buildRiceField(scene: THREE.Scene, p: Record<string, unknown>): Vfx[] {
  const phase = String(p.phase ?? "green");
  const dry = phase === "plowed" || phase === "courtyard";
  const gold = phase === "harvest";
  const mat = (color: string) => new THREE.MeshStandardMaterial({ color, roughness: 0.88 });
  const soil = mat(dry ? "#795b3c" : "#80967a");
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), soil);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  const earth = mat("#82714a");
  // Raised field borders and shallow, reflective irrigation plots.
  if (!dry) {
    const water = new THREE.Mesh(new THREE.PlaneGeometry(140, 80), new THREE.MeshStandardMaterial({color:"#8bbdc0", metalness:0.12, roughness:0.3}));
    water.rotation.x = -Math.PI / 2; water.position.set(0, 0.035, -35); scene.add(water);
    for (let z = -60; z <= 0; z += 10) {
      const bank = new THREE.Mesh(new THREE.BoxGeometry(140, 0.35, 0.9), earth);
      bank.position.set(0, 0.2, z); scene.add(bank);
    }
    for (let x = -50; x <= 50; x += 25) {
      const bank = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.35, 70), earth);
      bank.position.set(x, 0.2, -30); scene.add(bank);
    }
    const crop = new THREE.InstancedMesh(new THREE.ConeGeometry(0.18, gold ? 1.8 : 1.35, 4), mat(gold ? "#d9b84d" : "#64a64c"), 1200);
    const dummy = new THREE.Object3D(); let n = 0;
    for (let x = -45; x <= 45; x += 2.5) for (let z = -60; z < -2; z += 2) {
      dummy.position.set(x + (Math.sin(x * 8 + z) * 0.3), gold ? 0.9 : 0.68, z);
      dummy.rotation.z = Math.sin(x + z) * 0.12;
      dummy.updateMatrix(); crop.setMatrixAt(n++, dummy.matrix);
    }
    crop.count = n; crop.instanceMatrix.needsUpdate = true; scene.add(crop);
  } else if (phase === "plowed") {
    for (let x = -30; x <= 30; x += 2.8) {
      const row = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.25, 65), mat("#5d4633"));
      row.position.set(x, 0.12, -25); scene.add(row);
    }
  }
  // Simple blocky trees along the horizon.
  for (let i = 0; i < 12; i++) {
    const x = -60 + i * 11; const z = -70 - (i % 3) * 5;
    const trunk = new THREE.Mesh(new THREE.BoxGeometry(0.8, 7, 0.8), mat("#765438")); trunk.position.set(x, 3.5, z);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(6, 4, 5), mat(i % 2 ? "#607f46" : "#789956")); canopy.position.set(x, 8, z);
    scene.add(trunk, canopy);
  }
  return [];
}
