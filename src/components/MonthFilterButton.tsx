'use client';

import React, { useId, useRef } from 'react';
import {
  formatMonthLabel,
  fromMonthInputValue,
  MonthSelection,
  toMonthInputValue,
} from '@/utils/date';

interface MonthFilterButtonProps {
  value: MonthSelection;
  onChange: (value: MonthSelection) => void;
}

const MonthFilterButton: React.FC<MonthFilterButtonProps> = ({ value, onChange }) => {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div style={{ position: 'relative' }}>
      <input
        ref={inputRef}
        id={inputId}
        type="month"
        value={toMonthInputValue(value)}
        onChange={(event) => onChange(fromMonthInputValue(event.target.value))}
        style={{
          position: 'absolute',
          opacity: 0,
          width: 0,
          height: 0,
          pointerEvents: 'none',
        }}
      />
      <button
        type="button"
        onClick={() => {
          inputRef.current?.showPicker?.();
          inputRef.current?.click();
        }}
        style={{
          background: '#fff',
          border: '1px solid #D2D3F3',
          borderRadius: '24px',
          padding: '8px 16px',
          color: '#828DA9',
          fontFamily: 'var(--font-red-hat-display)',
          fontSize: '12px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
        }}
      >
        {formatMonthLabel(value)}
        <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M1 1L5 5L9 1" stroke="#828DA9" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  );
};

export default MonthFilterButton;
