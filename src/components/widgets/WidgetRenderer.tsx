import React from 'react';
import { GripVertical } from 'lucide-react';
import type { WidgetInstance } from '../../types/tabo';
import { useTaboStore } from '../../store/useTaboStore';
import { handleGlassPointerMove } from '../../utils/usePointerGlass';
import { MarketCard } from './MarketCard';
import { WeatherCard } from './WeatherCard';
import { CalendarCard } from './CalendarCard';

interface WidgetRendererProps {
  widget: WidgetInstance;
  index: number;
  onDragStart: () => void;
  onDrop: () => void;
}

export const WidgetRenderer: React.FC<WidgetRendererProps> = ({
  widget,
  index,
  onDragStart,
  onDrop,
}) => {
  const isEditMode = useTaboStore((s) => s.isEditMode);

  const renderInner = () => {
    switch (widget.type) {
      case 'market':
        return <MarketCard />;
      case 'weather':
        return <WeatherCard />;
      case 'calendar':
        return <CalendarCard />;
      default:
        return null;
    }
  };

  const glassVariant =
    widget.type === 'weather'
      ? 'glass-ios-weather'
      : widget.type === 'market'
        ? 'glass-ios-market'
        : 'glass-ios-calendar';

  return (
    <div
      className={`glass ${glassVariant} ${isEditMode ? 'edit-wiggle' : ''}`}
      style={{
        ['--float-delay' as string]: `${index * 1.1}s`,
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}
      onPointerMove={handleGlassPointerMove}
      draggable={isEditMode}
      onDragStart={onDragStart}
      onDragOver={(e) => {
        if (isEditMode) e.preventDefault();
      }}
      onDrop={onDrop}
    >
      {isEditMode && (
        <div
          style={{
            position: 'absolute',
            top: 10,
            insetInlineEnd: 10,
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            zIndex: 12,
          }}
        >
          <span
            style={{
              width: 24,
              height: 24,
              borderRadius: 999,
              background: 'rgba(255,255,255,0.14)',
              border: '1px solid var(--glass-border)',
              display: 'grid',
              placeItems: 'center',
              cursor: 'grab',
            }}
            aria-label="Drag widget"
          >
            <GripVertical size={13} />
          </span>
        </div>
      )}

      {renderInner()}
    </div>
  );
};
