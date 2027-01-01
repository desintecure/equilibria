import React from 'react';
import { TabType } from '../types';
import { Zap, Calendar, Target, Trophy, Scale, Award } from 'lucide-react';

interface NavigationProps {
  currentTab: TabType;
  onTabChange: (tab: TabType) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ currentTab, onTabChange }) => {
  const tabs: Array<{ id: TabType; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'hoje', label: 'Hoje', icon: Zap },
    { id: 'agenda', label: 'Agenda', icon: Calendar },
    { id: 'semana', label: 'Semana', icon: Target },
    { id: 'objetivos', label: 'Objetivos', icon: Trophy },
    { id: 'peso', label: 'Peso', icon: Scale },
    { id: 'conquistas', label: 'Conquistas', icon: Award },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#cde1ff] pb-safe shadow-lg">
      <div className="max-w-md mx-auto px-2 py-2 flex items-center justify-between gap-0.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`flex-1 min-w-0 flex flex-col items-center py-1.5 px-1 rounded-2xl transition-all duration-200 ${
                isActive
                  ? 'bg-[#e6f0ff] text-[#2a437e] font-extrabold shadow-xs'
                  : 'text-[#6b8ec4] hover:text-[#2a437e] font-semibold'
              }`}
            >
              <Icon className={`w-5 h-5 mb-0.5 ${isActive ? 'text-[#5289f6]' : ''}`} />
              <span className="text-[10px] leading-tight truncate max-w-full">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
