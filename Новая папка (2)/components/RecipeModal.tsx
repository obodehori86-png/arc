import React, { useState } from 'react';
import { Bestiary } from './Bestiary';
import { EnemyType } from '../types';

interface Props {
  onClose: () => void;
  killCounts: Record<EnemyType, number>;
}

export const RecipeModal: React.FC<Props> = ({ onClose, killCounts }) => {
  return (
    <div className="absolute inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="w-[90vw] h-[90vh] relative border border-slate-700 rounded-lg overflow-hidden shadow-2xl">
         <Bestiary onBack={onClose} killCounts={killCounts} initialTab="GRIMOIRE" />
      </div>
    </div>
  );
};