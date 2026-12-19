import React from 'react';
import { AbsoluteFill } from 'remotion';
import { CanvasHost } from './CanvasHost';
import energy from './riceEnergy.json';

// Visual-only approval preview. The original audio is muxed without re-encoding
// after Remotion renders. Accurate captions await speaker-timed transcript data.
export const RicePreview3D: React.FC = () => (
  <AbsoluteFill>
    <CanvasHost program="ricePreview3d" props={{energy}} scale={1} />
  </AbsoluteFill>
);
