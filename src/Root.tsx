import React from 'react';
import { Composition } from 'remotion';
import { SportCadreMotion, MotionProps } from './SportCadreMotion';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="SportCadreMotion"
      component={SportCadreMotion}
      durationInFrames={300}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ clips: [], fps: 30 } as MotionProps}
    />
  );
};
