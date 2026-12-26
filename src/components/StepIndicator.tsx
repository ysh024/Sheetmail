'use client';

import React from 'react';
import { FileSpreadsheet, SlidersHorizontal, Send, Check } from 'lucide-react';

interface StepIndicatorProps {
  currentStep: number;
  onStepClick?: (step: number) => void;
  canNavigateToStep?: (step: number) => boolean;
}

export const StepIndicator: React.FC<StepIndicatorProps> = ({
  currentStep,
  onStepClick,
  canNavigateToStep,
}) => {
  const steps = [
    { number: 1, label: 'Select Sheet', icon: FileSpreadsheet, desc: 'Google Drive picker' },
    { number: 2, label: 'Map Columns', icon: SlidersHorizontal, desc: 'Email & Name headers' },
    { number: 3, label: 'Compose & Send', icon: Send, desc: 'Template & Live sender' },
  ];

  return (
    <div style={{ margin: '24px 0 32px' }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '16px',
        }}
      >
        {steps.map((step) => {
          const isCompleted = currentStep > step.number;
          const isActive = currentStep === step.number;
          const isAccessible = canNavigateToStep ? canNavigateToStep(step.number) : isCompleted || isActive;
          const Icon = step.icon;

          return (
            <div
              key={step.number}
              onClick={() => isAccessible && onStepClick && onStepClick(step.number)}
              className="glass-panel"
              style={{
                padding: '16px 20px',
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                cursor: isAccessible ? 'pointer' : 'not-allowed',
                border: isActive
                  ? '1px solid var(--accent-primary)'
                  : isCompleted
                  ? '1px solid rgba(16, 185, 129, 0.4)'
                  : '1px solid var(--bg-surface-border)',
                background: isActive
                  ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(15, 23, 42, 0.8) 100%)'
                  : 'var(--bg-surface-glass)',
                opacity: isAccessible ? 1 : 0.6,
                transition: 'all 0.2s ease',
              }}
            >
              <div
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '700',
                  fontSize: '15px',
                  background: isCompleted
                    ? 'rgba(16, 185, 129, 0.2)'
                    : isActive
                    ? 'var(--accent-gradient)'
                    : 'rgba(255, 255, 255, 0.05)',
                  color: isCompleted ? '#34d399' : isActive ? '#ffffff' : 'var(--text-muted)',
                  border: isCompleted
                    ? '1px solid rgba(16, 185, 129, 0.3)'
                    : '1px solid rgba(255, 255, 255, 0.05)',
                }}
              >
                {isCompleted ? <Check size={18} /> : <Icon size={18} />}
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span
                    style={{
                      fontSize: '11px',
                      textTransform: 'uppercase',
                      fontWeight: '700',
                      letterSpacing: '0.05em',
                      color: isActive ? 'var(--accent-primary)' : isCompleted ? '#34d399' : 'var(--text-muted)',
                    }}
                  >
                    Step {step.number}
                  </span>
                </div>
                <div
                  style={{
                    fontSize: '14px',
                    fontWeight: '700',
                    color: isActive ? '#ffffff' : 'var(--text-primary)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {step.label}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
