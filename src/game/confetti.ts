import { BoxGeometry, Color, InstancedMesh, MeshBasicMaterial, Object3D, type Vector3 } from 'three';

const PETALS = 120;
const COLORS = [0xf06ba8, 0xffd43b, 0xffffff, 0xb389f0, 0xff9f6b];

export function createConfetti() {
  const mesh = new InstancedMesh(new BoxGeometry(2, 0.5, 2), new MeshBasicMaterial(), PETALS);
  const petals = Array.from({ length: PETALS }, () => ({ angle: 0, push: 0, rise: 0 }));
  const dummy = new Object3D();
  let age = Infinity;
  petals.forEach((_, index) => mesh.setColorAt(index, new Color(COLORS[index % COLORS.length])));
  mesh.frustumCulled = false;
  mesh.visible = false;

  return {
    mesh,
    burst({ x, z }: Vector3) {
      age = 0;
      mesh.visible = true;
      mesh.position.set(x, 50, z);
      for (const petal of petals)
        Object.assign(petal, { angle: Math.random() * 6.3, push: 12 + Math.random() * 34, rise: 40 + Math.random() * 50 });
    },
    update(elapsed: number) {
      if (!mesh.visible) return;
      age += elapsed;
      petals.forEach(({ angle, push, rise }, index) => {
        const y = Math.max(rise * age - 34 * age ** 2, -49.5);
        dummy.position.set(Math.cos(angle) * push * age ** 0.7, y, Math.sin(angle) * push * age ** 0.7);
        dummy.rotation.set(age * 5 + index, age * 3, index);
        dummy.scale.setScalar(Math.max(1 - Math.max(age - 2.2, 0), 0));
        dummy.updateMatrix();
        mesh.setMatrixAt(index, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
      mesh.visible = age < 3.3;
    },
  };
}
