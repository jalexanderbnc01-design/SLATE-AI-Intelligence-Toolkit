import React from 'react';
import { SlateDesignEngine } from '../../design-engine/SlateDesignEngine';

export const PrototypeStudioModule: React.FC = () => {
  return (
    <SlateDesignEngine
      initialWorkspace="application"
      moduleContext="prototype-studio"
    />
  );
};
