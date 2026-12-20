import React from 'react';
import { cn } from '@/lib/utils/cn';

interface StepTrackProps {
  currentStepIndex: number; // 0 = Posted, 1 = Claimed/Allocated, 2 = Pickup/In Transit, 3 = Delivered/Completed
  labels?: [string, string, string, string];
}

export function StepTrack({
  currentStepIndex,
  labels = ['Posted', 'Allocated', 'Pickup', 'Verified'],
}: StepTrackProps) {
  return (
    <div className="grid grid-cols-4 gap-2 pt-1">
      {labels.map((label, idx) => {
        const isDone = idx < currentStepIndex;
        const isCurrent = idx === currentStepIndex;
        return (
          <div
            key={label}
            className={cn(
              'flex flex-col gap-1 text-[11px]',
              isDone || isCurrent ? 'text-[#0F3D2E] font-semibold' : 'text-[#5E6B62]'
            )}
          >
            <div className="h-[5px] rounded-full bg-[rgba(20,32,26,0.08)] overflow-hidden">
              <div
                className={cn(
                  'h-full rounded-full transition-all',
                  isDone ? 'w-full bg-[#0F3D2E]' : isCurrent ? 'w-full bg-[#2BB5A0]' : 'w-0'
                )}
              />
            </div>
            <span className="truncate">{label}</span>
          </div>
        );
      })}
    </div>
  );
}
