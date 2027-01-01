import React from 'react';
import { TabType } from '../types';
import { Heart, Calendar, Target, Trophy, Scale } from 'lucide-react';

interface NavigationProps {
  currentTab: TabType;
  onTabChange: (tab: TabType) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ currentTab, onTabChange }) => {
  const tabs: Array<{ id: TabType; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'hoje', label: 'Hoje', icon: Heart },
    { id: 'agenda', label: 'Agenda', icon: Calendar },
    { id: 'semana', label: 'Semana', icon: Target },
    { id: 'objetivos', label: 'Objetivos', icon: Trophy },
    { id: 'peso', label: 'Peso', icon: Scale },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t-2 border-dashed border-[#ffb3c6] pb-safe shadow-lg">
      <div className="max-w-md mx-auto px-2 py-2.5 flex items-center justify-between gap-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`flex-1 min-w-0 flex flex-col items-center py-2 px-1 rounded-2xl transition-all duration-200 ${
                isActive
                  ? 'bg-[#ffe0e6] text-[#6b3a4a] font-extrabold shadow-xs border border-[#ffb3c6]'
                  : 'text-[#9c6375] hover:text-[#6b3a4a] font-bold'
              }`}
            >
              <Icon className={`w-5 h-5 mb-0.5 ${isActive ? 'text-[#ff758c] fill-[#ff758c]' : ''}`} />
              <span className="text-[10px] leading-tight truncate max-w-full">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
