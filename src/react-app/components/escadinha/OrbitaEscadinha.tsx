import { useFrame, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo } from "react";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { ORBITA_LIVRE } from "./orbitaLivre";

export type ControlesEscadinha = OrbitControls;

interface Props {
  target: [number, number, number];
  minDistance: number;
  maxDistance: number;
  autoRotate?: boolean;
  autoRotateSpeed?: number;
  onStart?: () => void;
}

/** Usa a mesma órbita do Three da Central, que também aproxima no centro da pinça. */
const OrbitaEscadinha = forwardRef<ControlesEscadinha, Props>(function OrbitaEscadinha(
  { target, minDistance, maxDistance, autoRotate = false, autoRotateSpeed = 0.8, onStart }, ref,
) {
  const { camera, gl, get, set } = useThree();
  const orbita = useMemo(() => {
    const controle = new OrbitControls(camera);
    Object.assign(controle, ORBITA_LIVRE);
    return controle;
  }, [camera]);

  useImperativeHandle(ref, () => orbita, [orbita]);

  const [x, y, z] = target;
  useEffect(() => {
    orbita.target.set(x, y, z);
    orbita.update();
  }, [orbita, x, y, z]);

  useEffect(() => {
    orbita.minDistance = minDistance;
    orbita.maxDistance = maxDistance;
    orbita.autoRotate = autoRotate;
    orbita.autoRotateSpeed = autoRotateSpeed;
  }, [orbita, minDistance, maxDistance, autoRotate, autoRotateSpeed]);

  useEffect(() => {
    const canvas = gl.domElement;
    const anterior = get().controls;
    const touchAction = canvas.style.touchAction;
    const impedirScroll = (evento: WheelEvent) => { if (evento.cancelable) evento.preventDefault(); };
    const impedirAutoScroll = (evento: MouseEvent) => {
      if (evento.button === 1 && evento.cancelable) evento.preventDefault();
    };
    canvas.addEventListener("wheel", impedirScroll, { passive: false });
    canvas.addEventListener("mousedown", impedirAutoScroll);
    orbita.connect(canvas);
    set({ controls: orbita });
    return () => {
      canvas.removeEventListener("wheel", impedirScroll);
      canvas.removeEventListener("mousedown", impedirAutoScroll);
      orbita.dispose();
      canvas.style.touchAction = touchAction;
      if (get().controls === orbita) set({ controls: anterior });
    };
  }, [get, gl, orbita, set]);

  useEffect(() => {
    if (!onStart) return;
    orbita.addEventListener("start", onStart);
    return () => orbita.removeEventListener("start", onStart);
  }, [onStart, orbita]);

  useFrame((_, delta) => { orbita.update(delta); }, -1);
  return null;
});

export default OrbitaEscadinha;
