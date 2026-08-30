'use client';

import React from 'react';
import MonthFilterButton from '@/components/MonthFilterButton';
import { MonthSelection } from '@/utils/date';

interface LeaderBoardProps {
  title: string;
  children: React.ReactNode;
  colors?: {
    background: string;
    border: string;
  };
  selectedMonth: MonthSelection;
  onMonthChange: (month: MonthSelection) => void;
  onRefresh: () => void;
  refreshing?: boolean;
}

const LeaderBoard: React.FC<LeaderBoardProps> = ({
  title,
  children,
  colors = { background: '#EFF2FF', border: '#D7DDFF' },
  selectedMonth,
  onMonthChange,
  onRefresh,
  refreshing = false,
}) => {
  return (
    <div
      style={{
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        background: colors.background,
        border: `0.6px solid ${colors.border}`,
        borderRadius: '16px',
        padding: '8px',
        gap: '10px',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '4px 8px',
        }}
      >
        <h2
          style={{
            fontFamily: 'var(--font-maven-pro)',
            fontWeight: 700,
            fontSize: '16px',
            color: '#828DA9',
            margin: 0,
            textTransform: 'uppercase',
          }}
        >
          {title}
        </h2>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            style={{
              background: '#fff',
              border: '1px solid #D2D3F3',
              borderRadius: '24px',
              padding: '8px 16px',
              color: '#828DA9',
              fontFamily: 'var(--font-red-hat-display)',
              fontSize: '12px',
              cursor: refreshing ? 'not-allowed' : 'pointer',
              opacity: refreshing ? 0.7 : 1,
            }}
          >
            {refreshing ? 'Refreshing...' : 'Refresh List'}
          </button>
          <MonthFilterButton value={selectedMonth} onChange={onMonthChange} />
        </div>
      </div>

      <div
        style={{
          flexGrow: 1,
          background: '#FFFFFF',
          borderRadius: '12px',
          padding: '16px',
          overflowY: 'auto',
        }}
      >
        {children}
      </div>
    </div>
  );
};

export default LeaderBoard;
