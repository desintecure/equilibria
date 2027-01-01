import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  TabType,
  UserSettings,
  WeekData,
  DayData,
} from './types';
import {
  getMondayOfWeek,
  formatDateStr,
  calcWeek,
  getWeekDaysArray,
} from './utils/calculator';
import {
  getDayDataSafe,
  getProductiveStreak,
  hasAnyLoggedData,
  evaluateDayProductivity,
} from './utils/productivity';
import {
  AppState,
  defaultSettings,
  exportState,
  loadState,
  saveState,
} from './utils/storage';
import { loadCloudState, saveCloudState } from './utils/firebaseSync';
import {
  BRAINROT_QUOTES,
  CELEBRATION_IMAGES,
  CELEBRATION_MESSAGES,
  getAchievedMilestone,
  getNextUniqueCelebrationImageIndex,
} from './data/celebrations';
import { Header } from './components/Header';
import { Navigation } from './components/Navigation';
import { HojeTab } from './components/HojeTab';
import { AgendaTab } from './components/AgendaTab';
import { SemanaTab } from './components/SemanaTab';
import { ObjetivosTab } from './components/ObjetivosTab';
import { PesoTab } from './components/PesoTab';
import { ConquistasTab } from './components/ConquistasTab';
import { CelebrationModal } from './components/CelebrationModal';
import { DoomscrollingAlertModal } from './components/DoomscrollingAlertModal';

interface CelebrationState {
  isOpen: boolean;
  milestone: number;
  isWelcome: boolean;
  isTest: boolean;
  imageIndex: number;
  customMessage?: string;
}

export default function App() {
  const [currentTab, setCurrentTab] = useState<TabType>('hoje');
  const todayStr = formatDateStr(new Date());
  const currentMondayStr = formatDateStr(getMondayOfWeek(new Date()));
  const [agendaSelectedDate, setAgendaSelectedDate] = useState<string>(todayStr);
  const [showMoveFreeDayWarning, setShowMoveFreeDayWarning] = useState<string | null>(null);

  const [settings, setSettings] = useState<UserSettings>(() => loadState().settings);
  const [weeksData, setWeeksData] = useState<Record<string, WeekData>>(() => loadState().weeksData);
  const [isCloudLoaded, setIsCloudLoaded] = useState<boolean>(false);
  const [isSyncingToCloud, setIsSyncingToCloud] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  const handleManualSave = () => {
    const currentState = { settings, weeksData };
    saveState(currentState);
    if (isCloudLoaded) {
      saveCloudState(currentState)
        .then(() => {
          setSaveSuccess(true);
          setTimeout(() => setSaveSuccess(false), 3000);
        })
        .catch(() => {
          setSaveSuccess(true);
          setTimeout(() => setSaveSuccess(false), 3000);
        });
    } else {
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }
  };

  // Celebration modal state
  const [celebration, setCelebration] = useState<CelebrationState>({
    isOpen: false,
    milestone: 0,
    isWelcome: false,
    isTest: false,
    imageIndex: 0,
  });

  // Doomscrolling alert modal state
  const [doomModal, setDoomModal] = useState<{
    isOpen: boolean;
    dateStr: string | null;
    quoteIndex: number;
  }>({
    isOpen: false,
    dateStr: null,
    quoteIndex: -1,
  });
  const lastBrainrotIdxRef = useRef<number>(-1);
  const checkedWelcomeRef = useRef<boolean>(false);

  // Load from Firestore on mount (with localStorage fallback)
  useEffect(() => {
    let isMounted = true;
    loadCloudState()
      .then((cloudState) => {
        if (!isMounted) return;
        if (cloudState && (Object.keys(cloudState.weeksData).length > 0 || cloudState.settings)) {
          setSettings(cloudState.settings);
          setWeeksData(cloudState.weeksData);
          setIsCloudLoaded(true);
        } else {
          // Fallback to local storage
          const local = loadState();
          setSettings(local.settings);
          setWeeksData(local.weeksData);
          setIsCloudLoaded(true);
        }
      })
      .catch(() => {
        if (!isMounted) return;
        const local = loadState();
        setSettings(local.settings);
        setWeeksData(local.weeksData);
        setIsCloudLoaded(true);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Auto-save to localStorage AND Firestore cloud when loaded
  useEffect(() => {
    const currentState = { settings, weeksData };
    saveState(currentState);

    if (isCloudLoaded) {
      setIsSyncingToCloud(true);
      saveCloudState(currentState).finally(() => {
        setIsSyncingToCloud(false);
      });
    }
  }, [settings, weeksData, isCloudLoaded]);

  const hasLoggedData = useMemo(() => hasAnyLoggedData(weeksData), [weeksData]);
  const productiveStreak = useMemo(
    () => getProductiveStreak(weeksData, settings, todayStr),
    [weeksData, settings, todayStr]
  );



  // Reset lastCelebratedMilestone when streak drops back to 0 (preserving unlockedMilestones)
  // Trigger CelebrationModal when crossing a new milestone threshold
  useEffect(() => {
    if (celebration.isOpen) return;

    if (productiveStreak === 0) {
      if ((settings.lastCelebratedMilestone ?? 0) !== 0) {
        setSettings((prev) => ({ ...prev, lastCelebratedMilestone: 0 }));
      }
      return;
    }

    const achieved = getAchievedMilestone(productiveStreak);
    const lastCelebrated = settings.lastCelebratedMilestone ?? 0;

    if (achieved !== null && achieved > lastCelebrated) {
      const used = settings.usedCelebrationImages || [];
      const nextImg = getNextUniqueCelebrationImageIndex(used);
      const updatedUsed = used.includes(nextImg) ? used : [...used, nextImg];

      setSettings((prev) => {
        const existingUnlocked = prev.unlockedMilestones || [];
        const updatedUnlocked = existingUnlocked.includes(achieved)
          ? existingUnlocked
          : [...existingUnlocked, achieved].sort((a, b) => a - b);
        return {
          ...prev,
          lastCelebratedMilestone: achieved,
          unlockedMilestones: updatedUnlocked,
          usedCelebrationImages: updatedUsed,
          lastCelebrationImgIdx: nextImg,
        };
      });
      setCelebration({
        isOpen: true,
        milestone: achieved,
        isWelcome: false,
        isTest: false,
        imageIndex: nextImg,
      });
    }
  }, [
    productiveStreak,
    settings.lastCelebratedMilestone,
    settings.usedCelebrationImages,
    celebration.isOpen,
  ]);

  // Trigger celebration modal whenever today reaches 4/6 items for the first time today
  useEffect(() => {
    if (celebration.isOpen) return;
    const todayDay = getDayDataSafe(weeksData, todayStr, settings);
    const summary = evaluateDayProductivity(
      todayDay,
      settings.productivityCfg?.minPillarsForProductiveDay || 1
    );

    if (
      summary.checklistDone >= 4 &&
      settings.lastCelebratedChecklistDate !== todayStr
    ) {
      const used = settings.usedCelebrationImages || [];
      const nextImg = getNextUniqueCelebrationImageIndex(used);
      const updatedUsed = used.includes(nextImg) ? used : [...used, nextImg];

      const randMsgIdx = Math.floor(Math.random() * CELEBRATION_MESSAGES.length);
      const selectedMessage = CELEBRATION_MESSAGES[randMsgIdx];

      setSettings((prev) => ({
        ...prev,
        lastCelebratedChecklistDate: todayStr,
        usedCelebrationImages: updatedUsed,
        lastCelebrationImgIdx: nextImg,
      }));

      setCelebration({
        isOpen: true,
        milestone: summary.checklistDone,
        isWelcome: false,
        isTest: false,
        imageIndex: nextImg,
        customMessage: selectedMessage,
      });
    }
  }, [
    weeksData,
    todayStr,
    settings.lastCelebratedChecklistDate,
    settings.usedCelebrationImages,
    celebration.isOpen,
    settings.productivityCfg?.minPillarsForProductiveDay,
  ]);

  const handleCloseCelebration = () => {
    if (celebration.isWelcome && !settings.hasSeenStartWelcome) {
      setSettings((prev) => ({ ...prev, hasSeenStartWelcome: true }));
    }
    setCelebration((prev) => ({ ...prev, isOpen: false }));
  };

  const handleOpenTestCelebration = () => {
    const used = settings.usedCelebrationImages || [];
    const nextImg = getNextUniqueCelebrationImageIndex(used);
    const updatedUsed = used.includes(nextImg) ? used : [...used, nextImg];

    const previewMilestone =
      productiveStreak >= 5 ? getAchievedMilestone(productiveStreak) ?? 5 : 0;
    setSettings((prev) => ({
      ...prev,
      usedCelebrationImages: updatedUsed,
      lastCelebrationImgIdx: nextImg,
    }));
    setCelebration({
      isOpen: true,
      milestone: previewMilestone,
      isWelcome: previewMilestone === 0,
      isTest: true,
      imageIndex: nextImg,
    });
  };

  const handleDoomscrollingFallen = (dateStr: string) => {
    if (settings.doomAlertEnabled === false) return;
    let nextQuoteIdx = Math.floor(Math.random() * BRAINROT_QUOTES.length);
    if (nextQuoteIdx === lastBrainrotIdxRef.current && BRAINROT_QUOTES.length > 1) {
      nextQuoteIdx = (lastBrainrotIdxRef.current + 1) % BRAINROT_QUOTES.length;
    }
    lastBrainrotIdxRef.current = nextQuoteIdx;
    setDoomModal({
      isOpen: true,
      dateStr,
      quoteIndex: nextQuoteIdx,
    });
  };

  const handleUndoDoomscrolling = () => {
    if (doomModal.dateStr) {
      handleUpdateDay(doomModal.dateStr, { noDoomscrolling: null });
    }
    setDoomModal((prev) => ({ ...prev, isOpen: false, dateStr: null }));
  };

  const handleExportBackup = () => {
    const { json, filename, exportedAt } = exportState({ settings, weeksData });
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setSettings((prev) => ({ ...prev, lastBackupDate: exportedAt }));
  };

  const handleImportBackup = (imported: AppState) => {
    setSettings(imported.settings);
    setWeeksData(imported.weeksData);
  };

  // Get or initialize current week data
  const currentWeekData: WeekData = weeksData[currentMondayStr] || {
    weekStartDate: currentMondayStr,
    format: 'sat_sun',
    days: {},
    extraItems: [],
  };

  const handleUpdateWeekData = (updatedWeek: WeekData) => {
    const key = updatedWeek.weekStartDate || currentMondayStr;
    setWeeksData((prev) => ({
      ...prev,
      [key]: updatedWeek,
    }));
  };

  // Always update the exact week that owns `dateStr`
  const handleUpdateDay = (dateStr: string, partial: Partial<DayData>) => {
    const dObj = new Date(dateStr + 'T00:00:00');
    const monStr = formatDateStr(getMondayOfWeek(dObj));
    setWeeksData((prev) => {
      const existingWeek: WeekData = prev[monStr] || {
        weekStartDate: monStr,
        format: 'sat_sun',
        days: {},
        extraItems: [],
      };
      const baseDay = getDayDataSafe(prev, dateStr, settings);
      return {
        ...prev,
        [monStr]: {
          ...existingWeek,
          days: {
            ...existingWeek.days,
            [dateStr]: {
              ...baseDay,
              ...partial,
            },
          },
        },
      };
    });
  };

  const handleToggleFreeDay = (targetDateStr: string) => {
    const dObj = new Date(targetDateStr + 'T00:00:00');
    const monStr = formatDateStr(getMondayOfWeek(dObj));
    const week = weeksData[monStr] || {
      weekStartDate: monStr,
      format: 'sat_sun',
      days: {},
      extraItems: [],
    };
    const isCurrentlyFree = Boolean(week.days[targetDateStr]?.isFreeDay);

    const existingFreeKey = Object.keys(week.days).find(
      (k) => week.days[k]?.isFreeDay && k !== targetDateStr
    );
    if (!isCurrentlyFree && existingFreeKey) {
      setShowMoveFreeDayWarning(targetDateStr);
      return;
    }

    setWeeksData((prev) => {
      const w: WeekData = prev[monStr] || {
        weekStartDate: monStr,
        format: 'sat_sun',
        days: {},
        extraItems: [],
      };
      const nextDays: Record<string, DayData> = { ...w.days };
      Object.keys(nextDays).forEach((k) => {
        nextDays[k] = { ...nextDays[k], isFreeDay: false };
      });
      if (!isCurrentlyFree) {
        const baseDay = getDayDataSafe(prev, targetDateStr, settings);
        nextDays[targetDateStr] = { ...baseDay, isFreeDay: true };
      }
      return {
        ...prev,
        [monStr]: {
          ...w,
          format: isCurrentlyFree ? w.format : 'one_free',
          days: nextDays,
        },
      };
    });
    setShowMoveFreeDayWarning(null);
  };

  const handleConfirmMoveFreeDay = (newDateStr: string) => {
    const dObj = new Date(newDateStr + 'T00:00:00');
    const monStr = formatDateStr(getMondayOfWeek(dObj));
    setWeeksData((prev) => {
      const w: WeekData = prev[monStr] || {
        weekStartDate: monStr,
        format: 'sat_sun',
        days: {},
        extraItems: [],
      };
      const nextDays: Record<string, DayData> = { ...w.days };
      Object.keys(nextDays).forEach((k) => {
        nextDays[k] = { ...nextDays[k], isFreeDay: false };
      });
      const baseDay = getDayDataSafe(prev, newDateStr, settings);
      nextDays[newDateStr] = { ...baseDay, isFreeDay: true };
      return {
        ...prev,
        [monStr]: {
          ...w,
          format: 'one_free',
          days: nextDays,
        },
      };
    });
    setShowMoveFreeDayWarning(null);
  };

  const handleEnableWeekendWorkout = (weekMondayStr: string) => {
    const mon = new Date(weekMondayStr + 'T00:00:00');
    const weekDates = getWeekDaysArray(mon);
    const satStr = formatDateStr(weekDates[5]);
    const sunStr = formatDateStr(weekDates[6]);
    setWeeksData((prev) => {
      const w: WeekData = prev[weekMondayStr] || {
        weekStartDate: weekMondayStr,
        format: 'sat_sun',
        days: {},
        extraItems: [],
      };
      const satDay = getDayDataSafe(prev, satStr, settings);
      const targetStr = !satDay.enabledWorkout ? satStr : sunStr;
      const targetDay = getDayDataSafe(prev, targetStr, settings);
      return {
        ...prev,
        [weekMondayStr]: {
          ...w,
          days: {
            ...w.days,
            [targetStr]: {
              ...targetDay,
              enabledWorkout: true,
              exerciseStatus: 'pendente',
            },
          },
        },
      };
    });
  };

  const handleApplyExtraToCalories = (calories: number, targetMode: 'free_day' | 'divide') => {
    setSettings((prev) => ({
      ...prev,
      calorieCompensationMode:
        targetMode === 'free_day' ? 'free_day' : 'divide_remaining',
    }));
    const todayRaw = getDayDataSafe(weeksData, todayStr, settings);
    const current = Number(todayRaw.consumedCalories) || 0;
    handleUpdateDay(todayStr, { consumedCalories: current + calories });
  };

  const calculatedWeek = useMemo(
    () => calcWeek(currentMondayStr, currentWeekData, settings),
    [currentMondayStr, currentWeekData, settings]
  );

  const handleResetDefaults = () => {
    setSettings((prev) => ({
      ...defaultSettings,
      weightHistory: prev.weightHistory,
      currentWeight: prev.currentWeight,
      annualGoals: prev.annualGoals,
      hasSeenStartWelcome: prev.hasSeenStartWelcome,
      lastCelebratedMilestone: prev.lastCelebratedMilestone,
      unlockedMilestones: prev.unlockedMilestones,
      lastCelebrationImgIdx: prev.lastCelebrationImgIdx,
      lastBackupDate: prev.lastBackupDate,
    }));
  };

  const handleClearCurrentWeek = () => {
    setWeeksData((prev) => ({
      ...prev,
      [currentMondayStr]: {
        weekStartDate: currentMondayStr,
        format: 'sat_sun',
        days: {},
        extraItems: [],
      },
    }));
  };

  const summaryText = `Próximo dia livre: ${calculatedWeek.nextFreeDayText}`;
  const currentBrainrotQuote =
    doomModal.quoteIndex >= 0 && doomModal.quoteIndex < BRAINROT_QUOTES.length
      ? BRAINROT_QUOTES[doomModal.quoteIndex]
      : BRAINROT_QUOTES[0];

  return (
    <div className="min-h-screen bg-[#f2f7ff] text-[#2a437e] font-sans antialiased flex flex-col justify-between selection:bg-[#d6e4ff]">
      <div className="w-full max-w-md mx-auto flex-1 flex flex-col">
        <Header summaryText={summaryText} />

        <main className="flex-1">
          {currentTab === 'hoje' && (
            <HojeTab
              todayStr={todayStr}
              weeksData={weeksData}
              calculatedWeek={calculatedWeek}
              userSettings={settings}
              onUpdateDay={handleUpdateDay}
              onToggleFreeDay={handleToggleFreeDay}
              onEnableWeekendWorkout={() => handleEnableWeekendWorkout(currentMondayStr)}
              onDoomscrollingFallen={handleDoomscrollingFallen}
              showMoveFreeDayWarning={showMoveFreeDayWarning}
              onCancelMoveFreeDay={() => setShowMoveFreeDayWarning(null)}
              onConfirmMoveFreeDay={handleConfirmMoveFreeDay}
              onSaveManual={handleManualSave}
              saveSuccess={saveSuccess}
              productiveStreak={productiveStreak}
            />
          )}
          {currentTab === 'agenda' && (
            <AgendaTab
              todayStr={todayStr}
              selectedDate={agendaSelectedDate}
              onSelectDate={(dStr) => {
                setAgendaSelectedDate(dStr);
                setShowMoveFreeDayWarning(null);
              }}
              weeksData={weeksData}
              calculatedWeek={calculatedWeek}
              userSettings={settings}
              onUpdateDay={handleUpdateDay}
              onToggleFreeDay={handleToggleFreeDay}
              onEnableWeekendWorkout={handleEnableWeekendWorkout}
              onDoomscrollingFallen={handleDoomscrollingFallen}
              showMoveFreeDayWarning={showMoveFreeDayWarning}
              onCancelMoveFreeDay={() => setShowMoveFreeDayWarning(null)}
              onConfirmMoveFreeDay={handleConfirmMoveFreeDay}
            />
          )}
          {currentTab === 'semana' && (
            <SemanaTab
              currentWeekData={currentWeekData}
              weeksData={weeksData}
              calculatedWeek={calculatedWeek}
              userSettings={settings}
              onUpdateWeekData={handleUpdateWeekData}
              onApplyExtraToCalories={handleApplyExtraToCalories}
            />
          )}
          {currentTab === 'objetivos' && (
            <ObjetivosTab
              userSettings={settings}
              weeksData={weeksData}
              onUpdateSettings={setSettings}
              onGoToPeso={() => setCurrentTab('peso')}
            />
          )}
          {currentTab === 'peso' && (
            <PesoTab
              userSettings={settings}
              hasLoggedData={hasLoggedData}
              onUpdateSettings={setSettings}
              onResetDefaults={handleResetDefaults}
              onClearCurrentWeek={handleClearCurrentWeek}
              onOpenTestCelebration={handleOpenTestCelebration}
              onExportBackup={handleExportBackup}
              onImportBackup={handleImportBackup}
            />
          )}
          {currentTab === 'conquistas' && (
            <ConquistasTab
              userSettings={settings}
              productiveStreak={productiveStreak}
            />
          )}
        </main>
      </div>

      <Navigation
        currentTab={currentTab}
        onTabChange={(tab) => {
          setCurrentTab(tab);
          setShowMoveFreeDayWarning(null);
        }}
      />

      <CelebrationModal
        isOpen={celebration.isOpen}
        milestone={celebration.milestone}
        isWelcome={celebration.isWelcome}
        isTest={celebration.isTest}
        imageIndex={celebration.imageIndex}
        customMessage={celebration.customMessage}
        onClose={handleCloseCelebration}
      />

      <DoomscrollingAlertModal
        isOpen={doomModal.isOpen}
        quote={currentBrainrotQuote}
        hoursEstimate={settings.doomHoursEstimate ?? 6}
        onUpdateHours={(hours) =>
          setSettings((prev) => ({ ...prev, doomHoursEstimate: hours }))
        }
        onConfirmKeep={() => setDoomModal((prev) => ({ ...prev, isOpen: false }))}
        onUndoMark={handleUndoDoomscrolling}
      />
    </div>
  );
}
