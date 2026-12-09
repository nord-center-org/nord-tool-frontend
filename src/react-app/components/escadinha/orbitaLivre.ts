import * as THREE from "three";

/** Ajustes dos controles de órbita para navegar livre: arrastar move, roda gira e o zoom segue o ponteiro ou a pinça. */
export const ORBITA_LIVRE = {
  enableDamping: true,
  dampingFactor: 0.09,
  zoomSpeed: 0.87,
  zoomToCursor: true,
  screenSpacePanning: false,
  enablePan: true,
  maxPolarAngle: Math.PI * 0.98,
  mouseButtons: { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.ROTATE, RIGHT: THREE.MOUSE.ROTATE },
  touches: { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_ROTATE },
} as const;
