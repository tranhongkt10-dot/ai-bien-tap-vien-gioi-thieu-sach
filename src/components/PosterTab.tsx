import React from 'react';
import { BookMetadata, BookDNA, BookReviewResult, GenerationConfig } from '../types';
import { PosterEngine } from './PosterEngine';

export interface PosterTabProps {
  metadata: BookMetadata;
  dna: BookDNA;
  reviewResult: BookReviewResult;
  config?: GenerationConfig;
}

export const PosterTab: React.FC<PosterTabProps> = ({
  metadata,
  dna,
  reviewResult,
  config,
}) => {
  return (
    <PosterEngine
      metadata={metadata}
      dna={dna}
      reviewResult={reviewResult}
      config={config}
    />
  );
};

export default PosterTab;