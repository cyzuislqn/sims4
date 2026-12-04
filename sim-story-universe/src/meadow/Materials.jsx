import React, { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

const Cloth = createContext(null);

export function useCloth() { return useContext(Cloth); }

export function Materials({ light, children }) {
  const resources = useMemo(() => {
    // A repeatable flecked yarn swatch shared by all the rounded pieces.
    const side = 96;
    const pixels = new Uint8Array(side * side * 4);
    let seed = 103;
    for (let i = 0; i < pixels.length; i += 4) {
      seed = Math.imul(1664525, seed) + 1013904223 | 0;
      const tone = 213 + ((seed >>> 0) % 43);
      pixels.set([tone, tone, tone, 255], i);
    }
    const swatch = new THREE.DataTexture(pixels, side, side);
    swatch.wrapS = swatch.wrapT = THREE.RepeatWrapping;
    swatch.repeat.set(3, 2);
    swatch.generateMipmaps = true;
    swatch.minFilter = THREE.LinearMipmapLinearFilter;
    swatch.magFilter = THREE.LinearFilter;
    swatch.needsUpdate = true;
    const material = new THREE.MeshStandardMaterial({ map: swatch, roughness: 1, bumpMap: light ? null : swatch, bumpScale: .024 });
    const geometry = new THREE.SphereGeometry(1, light ? 12 : 20, light ? 9 : 14);
    return { swatch, material, geometry };
  }, [light]);
  useEffect(() => () => Object.values(resources).forEach(item => item.dispose()), [resources]);
  return <Cloth.Provider value={resources}>{children}</Cloth.Provider>;
}

// Each batch shares one mesh draw call, including all wool curls and petals.
export function Pieces({ parts }) {
  const ref = useRef(null);
  const { geometry, material } = useContext(Cloth);
  useLayoutEffect(() => {
    const pose = new THREE.Object3D();
    parts.forEach(([position, scale, color, angles = [0, 0, 0]], index) => {
      pose.position.fromArray(position);
      pose.scale.fromArray(scale);
      pose.rotation.set(...angles);
      pose.updateMatrix();
      ref.current.setMatrixAt(index, pose.matrix);
      ref.current.setColorAt(index, new THREE.Color(color));
    });
    ref.current.instanceMatrix.needsUpdate = true;
    ref.current.instanceColor.needsUpdate = true;
    ref.current.computeBoundingSphere();
  }, [parts, geometry, material]);
  return <instancedMesh ref={ref} args={[geometry, material, parts.length]} dispose={null}/>;
}
