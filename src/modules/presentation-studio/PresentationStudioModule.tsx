import React from 'react';
import { SlateDesignEngine } from '../../design-engine/SlateDesignEngine';

export const PresentationStudioModule: React.FC = () => {
  return (
    <SlateDesignEngine
      initialWorkspace="presentation"
      moduleContext="presentation-studio"
    />
  );
};
