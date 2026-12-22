import { AppLanguage, EntryCategory } from '../types/journal';

export interface CategoryTranslation {
  label: string;
  shortLabel: string;
  description: string;
  titlePlaceholder: string;
  bodyLabel: string;
  bodyPlaceholder: string;
}

export interface UITranslations {
  appName: string;
  nav: {
    today: string;
    worship: string;
    journal: string;
    schedule: string;
    settings: string;
    openMenu: string;
    closeMenu: string;
  };
  menu: {
    subtitle: string;
    navigationSection: string;
    writeSection: string;
    browseSection: string;
    controlsSection: string;
    widgetControl: string;
    soundControl: string;
    languageControl: string;
    themeControl: string;
    activeLabel: string;
    offLabel: string;
    playingLabel: string;
    pausedLabel: string;
  };
  actions: {
    newEntry: string;
    letterToAllah: string;
    writeReflection: string;
    writeFirstReflection: string;
    openFullJournal: string;
    read: string;
    save: string;
    saveChanges: string;
    cancel: string;
    edit: string;
    delete: string;
    keep: string;
    confirmDelete: string;
    close: string;
    copy: string;
    copied: string;
    open: string;
    pin: string;
    unpin: string;
    favorite: string;
    favorited: string;
    currentSlot: string;
    nightQuiet: string;
    daylight: string;
    removeSampleEntries: string;
    turnWidgetOn: string;
    turnWidgetOff: string;
    addToHomeScreen: string;
    exportBackup: string;
    importBackup: string;
  };
  today: {
    pillarsHeading: string;
    pillarsSubheading: string;
    recentHeading: string;
    noteSingular: string;
    notePlural: string;
    writeNote: string;
  };
  widget: {
    pinnedForNow: string;
    browsingArchive: string;
    nextChangeIn: string;
    pausedTitle: string;
    pausedDesc: string;
    emptyTitle: string;
    emptyDesc: string;
    sampleReflection: string;
    savedPrefix: string;
    inRotation: string;
    whatTaughtMe: string;
    howStronger: string;
    weightCarried: string;
    duaShared: string;
    purelyForAllah: string;
    rotatesEvery: string;
    nextIn: string;
  };
  journal: {
    heading: string;
    subheading: string;
    searchPlaceholder: string;
    all: string;
    favorites: string;
    widgetOnly: string;
    dateAll: string;
    dateToday: string;
    dateWeek: string;
    dateMonth: string;
    sortNewest: string;
    sortOldest: string;
    clearFilters: string;
    showingLabel: string;
    ofLabel: string;
    exportPdf: string;
    exportingPdf: string;
    pdfSavedSuccess: string;
    pdfCancelled: string;
    pdfEmptyError: string;
    pdfExportError: string;
    sampleBanner: string;
    emptyTitle: string;
    emptyDesc: string;
    sampleTag: string;
  };
  schedule: {
    heading: string;
    descriptionPrefix: string;
    hoursLabel: string;
    descriptionMiddle: string;
    nextSwitchIn: string;
    activeNow: string;
    emptySlot: string;
    rhythmHeading: string;
    rhythmDesc: string;
    pillarsIncludedHeading: string;
    pillarsIncludedDesc: string;
  };
  composer: {
    newTitle: string;
    editTitle: string;
    pillarLabel: string;
    surahLabel: string;
    surahPlaceholder: string;
    memoryLabel: string;
    memoryPlaceholder: string;
    titleLabel: string;
    problemLabel: string;
    problemPlaceholder: string;
    lessonHardshipLabel: string;
    lessonTadabburLabel: string;
    lessonRegretLabel: string;
    lessonDefaultLabel: string;
    lessonPlaceholder: string;
    strengthLabel: string;
    strengthPlaceholder: string;
    duaLabel: string;
    istighfarDuaLabel: string;
    duaPlaceholder: string;
    istighfarPlaceholder: string;
    intentionLabel: string;
    intentionPlaceholder: string;
    includeInWidget: string;
    saveToFavorites: string;
    errorNoTitle: string;
    errorNoBody: string;
  };
  detail: {
    writtenPrefix: string;
    problemHeading: string;
    lessonHeading: string;
    strengthHeading: string;
    duaHeading: string;
    intentionHeading: string;
    showInWidget: string;
  };
  ambient: {
    ambientSound: string;
    quietAudio: string;
    onSuffix: string;
    panelTitle: string;
    play: string;
    pause: string;
    softness: string;
    chooseFromPhone: string;
    replaceFile: string;
    customLabel: string;
    customEmptyDesc: string;
    customActivePrefix: string;
    errorInvalidAudio: string;
  };
  settings: {
    heading: string;
    subheading: string;
    languageHeading: string;
    languageDesc: string;
    englishLabel: string;
    urduLabel: string;
    widgetHeading: string;
    widgetDesc: string;
    widgetStatusOn: string;
    widgetStatusOff: string;
    widgetPinSuccess: string;
    widgetPinUnsupported: string;
    widgetBrowserNote: string;
    widgetPreviewSampleTitle: string;
    widgetPreviewSampleBody: string;
    themeHeading: string;
    themeDesc: string;
    soundHeading: string;
    soundDesc: string;
    backupHeading: string;
    backupDescPrefix: string;
    backupDescSuffix: string;
    restoredPrefix: string;
    restoredSingular: string;
    restoredPlural: string;
    restoredSuffix: string;
    restoredWorshipSuffix: string;
    backupReadError: string;
    backupSavedSuccess: string;
    backupCancelled: string;
    backupCopyButton: string;
    backupCopySuccess: string;
    backupPasteToggle: string;
    backupPastePlaceholder: string;
    backupRestoreTextBtn: string;
    installAppTitle: string;
    installAppDesc: string;
    installAppButton: string;
    installedLabel: string;
    iosInstallHint: string;
    fontSizeHeading: string;
    fontSizeDesc: string;
    fontSizeLabel: string;
    fontSizeReset: string;
    fontSizeCompact: string;
    fontSizeStandard: string;
    fontSizeLarge: string;
    fontSizeExtraLarge: string;
    fontSizePreviewLabel: string;
    fontSizeWriteSample: string;
  };
  voice: {
    voiceNotesHeading: string;
    voiceNoteLabel: string;
    playNote: string;
    pauseNote: string;
    deleteNote: string;
    audioUnavailable: string;
    recorderHeading: string;
    recorderDesc: string;
    recordVoiceNote: string;
    stopAndSaveNote: string;
    startLiveWriting: string;
    stopLiveWriting: string;
    writingIntoPrefix: string;
    liveWritingHint: string;
    speechLangLabel: string;
    listeningSpeakNow: string;
    speakShort: string;
    stopShort: string;
    micPermissionDenied: string;
    recordingUnsupported: string;
    dictationUnsupported: string;
    dictationNetworkError: string;
    dictationGenericError: string;
    dictationBrowserNote: string;
  };
  privacy: {
    label: string;
    filterPrivate: string;
    markPrivate: string;
    markPrivateHintOnWidget: string;
    markPrivateHintHidden: string;
    masterHiddenFromWidgetHint: string;
    unlockBtn: string;
    lockBtn: string;
    lockedCardTitle: string;
    lockedCardDescPin: string;
    lockedCardDescNoPin: string;
    emptyPrivateTitle: string;
    emptyPrivateDesc: string;
    hiddenCountNote: string;
    settingsHeading: string;
    settingsDesc: string;
    pinStatusSet: string;
    pinStatusNotSet: string;
    setPinBtn: string;
    changePinBtn: string;
    removePinBtn: string;
    widgetSwitchLabel: string;
    widgetSwitchDesc: string;
    autoLockLabel: string;
    autoLockDesc: string;
    modalUnlockTitle: string;
    modalUnlockDesc: string;
    modalSetupTitle: string;
    modalSetupDesc: string;
    modalChangeTitle: string;
    modalChangeDesc: string;
    modalRemoveTitle: string;
    modalRemoveDesc: string;
    currentPinLabel: string;
    newPinLabel: string;
    confirmPinLabel: string;
    pinPlaceholder: string;
    pinErrorFormat: string;
    pinErrorMismatch: string;
    pinErrorWrong: string;
    pinSavedNotice: string;
    pinRemovedNotice: string;
    privateInWidgetNote: string;
    privateLockedWidgetMask: string;
    privateLockedWidgetBody: string;
    privateLockedPdfNote: string;
  };
  worship: {
    heading: string;
    subheading: string;
    tabZikr: string;
    tabNamaz: string;
    tabKahf: string;
    todayCardZikrTitle: string;
    todayCardNamazTitle: string;
    todayCardKahfTitle: string;
    todayTapToOpen: string;
    todayCompleted: string;
    todayRemaining: string;
    zikrHeading: string;
    zikrTapHint: string;
    zikrTargetLabel: string;
    zikrTodayTotal: string;
    zikrLifetimeTotal: string;
    zikrUndo: string;
    zikrReset: string;
    zikrNextPhrase: string;
    zikrCompletedNotice: string;
    zikrAddCustom: string;
    zikrEditCustom: string;
    zikrFormTitleAdd: string;
    zikrFormTitleEdit: string;
    zikrArabicPlaceholder: string;
    zikrTranslitPlaceholder: string;
    zikrMeaningPlaceholder: string;
    zikrTargetPlaceholder: string;
    zikrStartingCountPlaceholder: string;
    zikrQuickTargetLabel: string;
    zikrSaveCustom: string;
    zikrUpdateCustom: string;
    zikrCustomLabel: string;
    zikrReminderHeading: string;
    zikrReminderDesc: string;
    zikrReminderEvery: string;
    zikrReminderActiveBannerTitle: string;
    zikrReminderActiveBannerBody: string;
    zikrReminderStartNow: string;
    zikrReminderDismiss: string;
    enableNotifications: string;
    notificationsEnabled: string;
    notificationsBlocked: string;
    namazHeading: string;
    namazSubheading: string;
    namazFardProgress: string;
    namazWeeklyTitle: string;
    namazStreakLabel: string;
    namazDaysUnit: string;
    namazStatusNone: string;
    namazStatusPrayed: string;
    namazStatusJamaah: string;
    namazStatusQada: string;
    namazSunnahHeading: string;
    namazTahajjud: string;
    namazWitr: string;
    namazTodayBtn: string;
    prayers: {
      fajr: { label: string; arabic: string };
      dhuhr: { label: string; arabic: string };
      asr: { label: string; arabic: string };
      maghrib: { label: string; arabic: string };
      isha: { label: string; arabic: string };
    };
    kahfHeading: string;
    kahfArabicTitle: string;
    kahfVirtueQuote: string;
    kahfFridayNowBadge: string;
    kahfUpcomingDesc: string;
    kahfToggleLabel: string;
    kahfMarkDone: string;
    kahfCompletedThisFriday: string;
    kahfFridaysCountLabel: string;
    kahfNotifNote: string;
    handTasbihHeading: string;
    handTasbihDesc: string;
    handTasbihPlaceholder: string;
    handTasbihAddBtn: string;
    handTasbihAddedToast: string;
    dailyReportHeading: string;
    dailyReportDesc: string;
    dailyReportTimeLabel: string;
    dailyReportTestBtn: string;
    dailyReportTestSent: string;
    dailyReportBannerTitle: string;
    dailyReportOpenTracker: string;
    enablePhoneNotifications: string;
    notificationsPromptHint: string;
  };
  offlineBanner: string;
  windows: Record<string, string>;
  categories: Record<EntryCategory, CategoryTranslation>;
}

const EN_TRANSLATIONS: UITranslations = {
  appName: "Wa'i & Qana'ah",
  nav: {
    today: 'Today',
    worship: 'Worship',
    journal: 'Journal',
    schedule: '3-Hour Schedule',
    settings: 'Settings',
    openMenu: 'Open navigation menu',
    closeMenu: 'Close navigation menu',
  },
  menu: {
    subtitle: 'All reflection tools & categories',
    navigationSection: 'Main Views',
    writeSection: 'Write by Reflection Category',
    browseSection: 'Browse Journal by Category',
    controlsSection: 'Widget, Sound & Atmosphere',
    widgetControl: '3-Hour Rotating Widget',
    soundControl: 'Contemplation Sound',
    languageControl: 'App Language',
    themeControl: 'Reading Atmosphere',
    activeLabel: 'On',
    offLabel: 'Off',
    playingLabel: 'Playing',
    pausedLabel: 'Paused',
  },
  actions: {
    newEntry: 'New Entry',
    letterToAllah: 'Letter to Allah',
    writeReflection: 'Write a Reflection',
    writeFirstReflection: 'Write Your First Reflection',
    openFullJournal: 'Open full journal',
    read: 'Read',
    save: 'Save Reflection',
    saveChanges: 'Save Changes',
    cancel: 'Cancel',
    edit: 'Edit',
    delete: 'Delete',
    keep: 'Keep',
    confirmDelete: 'Confirm Delete',
    close: 'Close',
    copy: 'Copy',
    copied: 'Copied',
    open: 'Open',
    pin: 'Pin',
    unpin: 'Unpin',
    favorite: 'Favorite',
    favorited: 'Favorited',
    currentSlot: 'Current Slot',
    nightQuiet: 'Night Quiet',
    daylight: 'Daylight',
    removeSampleEntries: 'Remove sample entries',
    turnWidgetOn: 'Turn Widget On',
    turnWidgetOff: 'Turn Widget Off',
    addToHomeScreen: 'Add Widget to Phone Home Screen',
    exportBackup: 'Export Backup',
    importBackup: 'Import Backup',
  },
  today: {
    pillarsHeading: "Write Today's Reflection",
    pillarsSubheading: 'Everything you write joins your rotating reflection widget.',
    recentHeading: 'Recent Reflections',
    noteSingular: 'note',
    notePlural: 'notes',
    writeNote: 'Write note',
  },
  widget: {
    pinnedForNow: 'Pinned for now',
    browsingArchive: 'Browsing archive',
    nextChangeIn: 'Next change in',
    pausedTitle: 'Your reflection widget is turned off',
    pausedDesc:
      'Turn the widget back on whenever you want your Tadabbur notes, lessons, good deeds, and du‘a to rotate here and on your phone home screen.',
    emptyTitle: 'Your rotating reflection widget is waiting for your first note',
    emptyDesc:
      "Write a Tadabbur lesson, a hardship that strengthened you, a quiet good deed, or a du'a to Allah Ta'ala.",
    sampleReflection: 'Sample reflection',
    savedPrefix: 'Saved',
    inRotation: 'in rotation',
    whatTaughtMe: 'What this taught me',
    howStronger: 'How it made me stronger',
    weightCarried: 'Weight carried to Allah',
    duaShared: "Du'a shared with Allah Ta'ala",
    purelyForAllah: 'Purely for Allah',
    rotatesEvery: 'Rotates every',
    nextIn: 'Next in',
  },
  journal: {
    heading: 'Your Journal',
    subheading: 'saved reflections across eight spiritual pillars',
    searchPlaceholder: "Search notes, ayat, or du'a...",
    all: 'All',
    favorites: 'Favorites',
    widgetOnly: 'In Widget',
    dateAll: 'All Time',
    dateToday: 'Today',
    dateWeek: 'Last 7 Days',
    dateMonth: 'Last 30 Days',
    sortNewest: 'Newest First',
    sortOldest: 'Oldest First',
    clearFilters: 'Clear filters',
    showingLabel: 'Showing',
    ofLabel: 'of',
    exportPdf: 'Export PDF',
    exportingPdf: 'Creating PDF...',
    pdfSavedSuccess: 'Journal PDF exported.',
    pdfCancelled: 'PDF export cancelled.',
    pdfEmptyError: 'There are no reflections matching this view to export.',
    pdfExportError: 'Could not generate the PDF file.',
    sampleBanner:
      'Sample reflections are included so your 3-hour widget works right away. Edit any of them or clear them anytime.',
    emptyTitle: 'No reflections match this view yet',
    emptyDesc:
      "Begin capturing your quiet moments of Tadabbur, gratitude, hardships, and du'a.",
    sampleTag: 'Sample',
  },
  schedule: {
    heading: 'Daily Rotation Schedule',
    descriptionPrefix: 'Your reflection widget refreshes automatically every',
    hoursLabel: 'hours',
    descriptionMiddle:
      "weaving your Tadabbur notes, worldly lessons, hardships, pure good deeds, du'a, and past memories across the day. Next automatic switch in",
    nextSwitchIn: 'Next switch in',
    activeNow: 'Active now',
    emptySlot: 'Add reflections to fill this window.',
    rhythmHeading: 'Rotation Rhythm',
    rhythmDesc: 'Default is every 3 hours (8 calm moments per day). You can adjust anytime.',
    pillarsIncludedHeading: 'Pillars Included in Widget',
    pillarsIncludedDesc: 'Choose which kinds of reflections rotate on your widget.',
  },
  composer: {
    newTitle: 'New Reflection',
    editTitle: 'Edit Reflection',
    pillarLabel: 'Reflection Pillar',
    surahLabel: 'Surah & Ayah Reference (optional)',
    surahPlaceholder: 'e.g., Surah Al-Baqarah 2:286',
    memoryLabel: 'When or Where This Happened (optional)',
    memoryPlaceholder: 'e.g., Winter 2024, during exams, or a quiet turning point',
    titleLabel: 'Title',
    problemLabel: "What Problem I'm Facing Right Now",
    problemPlaceholder: 'Name the struggle, worry, or burden honestly...',
    lessonHardshipLabel: 'What This Hardship Taught Me',
    lessonTadabburLabel: 'Daily Lesson from Tadabbur',
    lessonRegretLabel: 'How I Will Make Amends & Guard Against It',
    lessonDefaultLabel: 'Lesson I Want to Remember',
    lessonPlaceholder: 'Distill the core truth you want to revisit on your widget...',
    strengthLabel: 'How It Made Me Stronger Ultimately',
    strengthPlaceholder: 'In what way did this difficulty refine your patience, courage, or tawakkul?',
    duaLabel: "Du'a Shared with Allah Ta'ala",
    istighfarDuaLabel: "Istighfar & Du'a for Forgiveness",
    duaPlaceholder: "Write your du'a in your own words or Arabic...",
    istighfarPlaceholder: 'e.g., Astaghfirullah — Ya Allah, forgive my slip and strengthen my heart...',
    intentionLabel: 'Sincerity Note (Purely for Allah)',
    intentionPlaceholder: 'e.g., Done quietly without seeking praise — Ya Allah, accept it.',
    includeInWidget: 'Include in 3-hour reflection widget',
    saveToFavorites: 'Save to favorites',
    errorNoTitle: 'Please give this reflection a short title.',
    errorNoBody: 'Write a few lines of reflection before saving.',
  },
  detail: {
    writtenPrefix: 'Written',
    problemHeading: "Problem I'm Facing",
    lessonHeading: 'What This Taught Me',
    strengthHeading: 'How It Made Me Stronger Ultimately',
    duaHeading: "Du'a Shared with Allah Ta'ala",
    intentionHeading: 'Purely for Allah',
    showInWidget: 'Show in 3-hour reflection widget rotation',
  },
  ambient: {
    ambientSound: 'Ambient Sound',
    quietAudio: 'Quiet Audio',
    onSuffix: 'On',
    panelTitle: 'Contemplation Sound',
    play: 'Play',
    pause: 'Pause',
    softness: 'Softness',
    chooseFromPhone: 'Choose audio file from phone',
    replaceFile: 'Change local audio file',
    customLabel: 'My Local Audio',
    customEmptyDesc: 'Pick any calming audio or recitation from your phone storage',
    customActivePrefix: 'Saved on device:',
    errorInvalidAudio: 'Please select a valid audio file from your device.',
  },
  settings: {
    heading: 'Settings & Preferences',
    subheading:
      'Customize your language, home screen widget, peaceful contemplation sounds, reading theme, and personal backup.',
    languageHeading: 'App Language',
    languageDesc: 'Switch between English and Urdu (Nastaleeq script).',
    englishLabel: 'English',
    urduLabel: 'اُردُو (نستعلیق)',
    widgetHeading: 'Home Screen & App Widget',
    widgetDesc:
      'Control whether your 3-hour rotating reflection widget is active inside the app and on your phone home screen.',
    widgetStatusOn: 'Widget is currently active',
    widgetStatusOff: 'Widget is turned off',
    widgetPinSuccess:
      'A prompt was sent to your launcher to place the Wa‘i widget on your home screen. If it does not appear, long-press your home screen → Widgets → Wa‘i.',
    widgetPinUnsupported:
      'Long-press an empty area on your phone home screen → tap Widgets → drag Wa‘i · وَعْيٌ onto your screen.',
    widgetBrowserNote:
      'Tip: Outside-the-app home screen widgets are available in the installed Android app; inside the app, toggling this controls your homepage widget.',
    widgetPreviewSampleTitle: 'Ease is woven inside the hardship, not only after it',
    widgetPreviewSampleBody:
      'Surah Ash-Sharh 94:5–6 — Hidden mercies accompany every heavy hour.',
    themeHeading: 'Reading Atmosphere',
    themeDesc:
      'Choose crisp parchment for daytime clarity or deep slate-olive for late-night reflections.',
    soundHeading: 'Relaxing Sounds & Local Audio',
    soundDesc:
      'Choose a built-in peaceful soundscape or select any gentle audio file from your phone storage for contemplation while writing.',
    backupHeading: 'Personal Backup',
    backupDescPrefix: 'Your',
    backupDescSuffix:
      'reflections stay privately on this device. Export a copy anytime to safeguard your notes or move to another phone.',
    restoredPrefix: 'Restored',
    restoredSingular: 'reflection',
    restoredPlural: 'reflections',
    restoredSuffix: 'from your backup.',
    restoredWorshipSuffix: '(including Zikr, Namaz & Surah Kahf progress)',
    backupReadError: 'Could not read that backup. Make sure it is a valid Wa‘i & Qana‘ah backup file or text.',
    backupSavedSuccess: 'Backup file saved to your device.',
    backupCancelled: 'Backup was cancelled.',
    backupCopyButton: 'Copy Backup Text',
    backupCopySuccess: 'Backup copied — paste it in Notes or another device to keep safe.',
    backupPasteToggle: 'Paste Backup Text',
    backupPastePlaceholder: "Paste previously copied Wa'i & Qana'ah backup text here...",
    backupRestoreTextBtn: 'Restore Text Backup',
    installAppTitle: "Install Wa'i & Qana'ah on Your Phone",
    installAppDesc: 'Use offline anytime with your crescent-lotus icon.',
    installAppButton: 'Install App',
    installedLabel: 'Installed on this device',
    iosInstallHint: 'In Safari, tap Share and choose Add to Home Screen.',
    fontSizeHeading: 'Reading & Writing Text Size',
    fontSizeDesc:
      'Adjust the slider to make journal reflections, du‘a, and writing boxes larger and easier to read.',
    fontSizeLabel: 'Text size scale',
    fontSizeReset: 'Reset 100%',
    fontSizeCompact: 'Compact',
    fontSizeStandard: 'Standard',
    fontSizeLarge: 'Large',
    fontSizeExtraLarge: 'Extra Large',
    fontSizePreviewLabel: 'Live Reading & Writing Preview',
    fontSizeWriteSample: 'Sample writing field — type or speak your reflection here...',
  },
  voice: {
    voiceNotesHeading: 'Voice Reflections',
    voiceNoteLabel: 'Voice Note',
    playNote: 'Play voice note',
    pauseNote: 'Pause voice note',
    deleteNote: 'Delete voice note',
    audioUnavailable: 'Audio file unavailable on this device.',
    recorderHeading: 'Record a Voice Note',
    recorderDesc: 'Save a spoken reflection in any category — playable right from your journal and widget.',
    recordVoiceNote: 'Record Voice Note',
    stopAndSaveNote: 'Save Voice Note',
    startLiveWriting: 'Live Voice Writing',
    stopLiveWriting: 'Stop Listening',
    writingIntoPrefix: 'Writing into:',
    liveWritingHint: 'Turn on and speak — the app hears you and writes into your selected box.',
    speechLangLabel: 'Speech language',
    listeningSpeakNow: 'Listening… speak naturally and your words will appear here.',
    speakShort: 'Speak',
    stopShort: 'Stop',
    micPermissionDenied: 'Microphone permission is needed to record voice notes or write by voice.',
    recordingUnsupported: 'Audio recording is not supported on this browser.',
    dictationUnsupported: 'Live voice-to-text requires Chrome, Edge, or Android Speech Services.',
    dictationNetworkError: 'Speech recognition needs a network connection or offline speech pack.',
    dictationGenericError: 'Could not continue listening. Please tap Live Voice Writing again.',
    dictationBrowserNote: 'Tip: Live voice-to-text works in Chrome, Edge, and Android phones with Speech Services.',
  },
  privacy: {
    label: 'Private',
    filterPrivate: 'Private',
    markPrivate: 'Keep private (hide from others)',
    markPrivateHintOnWidget: 'Hidden in Journal & search until unlocked, but allowed on your rotating widget.',
    markPrivateHintHidden: 'Hidden from Journal, Recent, Search, PDF export, and widget rotation.',
    masterHiddenFromWidgetHint: 'All private entries are currently paused from widgets in Settings.',
    unlockBtn: 'Unlock Private',
    lockBtn: 'Lock Private',
    lockedCardTitle: 'Private Reflections Are Locked',
    lockedCardDescPin: 'Enter your Privacy PIN to view private reflections across all categories.',
    lockedCardDescNoPin: 'Tap below to reveal your private reflections. Set an optional PIN in Settings for stronger protection.',
    emptyPrivateTitle: 'No private reflections yet',
    emptyPrivateDesc: 'Mark any reflection, lesson, du‘a, or slip as private when writing or editing.',
    hiddenCountNote: 'private hidden',
    settingsHeading: 'Privacy & Private Reflections',
    settingsDesc: 'Keep sensitive reflections, lessons, slips, or du‘a hidden from others across all 8 categories, with an optional local PIN lock and widget control.',
    pinStatusSet: 'Privacy PIN lock is active',
    pinStatusNotSet: 'No Privacy PIN set yet (optional)',
    setPinBtn: 'Set Privacy PIN',
    changePinBtn: 'Change PIN',
    removePinBtn: 'Remove PIN',
    widgetSwitchLabel: 'Allow private entries on widget',
    widgetSwitchDesc: 'When turned on, only the private entries you explicitly mark "Include in widget" can appear. Turn off to hide all private entries from both in-app and home screen widgets instantly.',
    autoLockLabel: 'Auto-lock when leaving app',
    autoLockDesc: 'Automatically re-lock private reflections whenever you switch apps or lock your screen.',
    modalUnlockTitle: 'Unlock Private Reflections',
    modalUnlockDesc: 'Enter your 4–6 digit Privacy PIN to view hidden entries.',
    modalSetupTitle: 'Set Privacy PIN',
    modalSetupDesc: 'Choose a 4–6 digit PIN to lock your private reflections on this device.',
    modalChangeTitle: 'Change Privacy PIN',
    modalChangeDesc: 'Verify your current PIN and choose a new 4–6 digit PIN.',
    modalRemoveTitle: 'Remove Privacy PIN',
    modalRemoveDesc: 'Enter your current PIN to disable the lock requirement.',
    currentPinLabel: 'Current PIN',
    newPinLabel: 'New PIN (4–6 digits)',
    confirmPinLabel: 'Confirm PIN',
    pinPlaceholder: '••••',
    pinErrorFormat: 'Please enter a 4 to 6 digit number.',
    pinErrorMismatch: 'The new PIN entries do not match.',
    pinErrorWrong: 'Incorrect PIN. Please try again.',
    pinSavedNotice: 'Privacy PIN saved on this device.',
    pinRemovedNotice: 'Privacy PIN removed.',
    privateInWidgetNote: 'Private reflection',
    privateLockedWidgetMask: 'Private Reflection',
    privateLockedWidgetBody: 'Locked from view — unlock in Journal to read or change widget privacy.',
    privateLockedPdfNote: 'Private reflections stay excluded from PDF export while locked.',
  },
  offlineBanner: 'Offline mode — your journal stays saved locally on this device.',
  windows: {
    'Late Night': 'Late Night',
    'Pre-Dawn': 'Pre-Dawn',
    Morning: 'Morning',
    Forenoon: 'Forenoon',
    Midday: 'Midday',
    Afternoon: 'Afternoon',
    Evening: 'Evening',
    Night: 'Night',
  },
  categories: {
    tadabbur: {
      label: 'Tadabbur Notes',
      shortLabel: 'Tadabbur',
      description: "Deep contemplation of the Qur'an and the lesson it awakened in your heart.",
      titlePlaceholder: 'What verse or meaning paused your heart today?',
      bodyLabel: 'Reflection & Context',
      bodyPlaceholder: 'Write what you noticed while reflecting on the ayah...',
    },
    world_lesson: {
      label: 'Lessons from Life',
      shortLabel: 'Life Lesson',
      description: 'Wisdom observed from people, nature, conversations, and the wider world.',
      titlePlaceholder: 'What truth did the world teach you today?',
      bodyLabel: 'What Happened',
      bodyPlaceholder: 'Describe the moment, observation, or insight from today...',
    },
    hardship: {
      label: 'Hardships & Strength',
      shortLabel: 'Hardship',
      description: 'Daily difficulties, what they taught you, and how they shaped your resilience.',
      titlePlaceholder: 'Name the hardship or test you faced today',
      bodyLabel: 'What Hardship I Faced',
      bodyPlaceholder: 'Write honestly about the weight or difficulty you experienced...',
    },
    good_deed: {
      label: 'Pure Good Deeds',
      shortLabel: 'Good Deed',
      description: 'Quiet acts of goodness done purely for the sake of Allah alone.',
      titlePlaceholder: 'What good deed did you offer purely for Allah?',
      bodyLabel: 'The Act of Goodness',
      bodyPlaceholder: 'Keep this private record to nurture gratitude and sincerity...',
    },
    regret_deed: {
      label: "Deeds I Did Which I Shouldn't",
      shortLabel: 'Slips & Tawbah',
      description: "Honest self-accountability for slips you shouldn't have done today, amends, and istighfar.",
      titlePlaceholder: "What did I do today that I shouldn't have done?",
      bodyLabel: 'What Happened Honestly',
      bodyPlaceholder: "Acknowledge what happened honestly without despair, turning back to Allah...",
    },
    heart_to_allah: {
      label: "Heart to Allah & Du'a",
      shortLabel: "Du'a & Heart",
      description: "Problems you carry, what you wish to confide in Allah Ta'ala, and your du'a.",
      titlePlaceholder: "What is on your heart for Allah Ta'ala today?",
      bodyLabel: 'What I Want to Share with Allah',
      bodyPlaceholder: 'Speak freely and honestly to your Lord without filter...',
    },
    letter_to_allah: {
      label: 'Letter to Allah',
      shortLabel: 'Letter to Allah',
      description: "Write a quiet, personal letter straight to Allah Ta'ala — gratitude, tears, hopes, and unhurried honesty.",
      titlePlaceholder: 'Subject of your letter (e.g., Dear Allah, on patience)…',
      bodyLabel: 'Your Letter to Allah',
      bodyPlaceholder: 'Ya Allah, You already know what lies inside my heart better than I do...',
    },
    past_experience: {
      label: 'Past Experiences',
      shortLabel: 'Past Memory',
      description: 'Past seasons and moments that remind you how far Allah has carried you.',
      titlePlaceholder: 'Which past experience still guides you?',
      bodyLabel: 'The Experience',
      bodyPlaceholder: 'Recall what happened and how Allah saw you through it...',
    },
  },
  worship: {
    heading: 'Zikr, Namaz & Jumu‘ah',
    subheading: 'Keep your tongue moist with dhikr, guard your five daily prayers, and illuminate Fridays with Surah Al-Kahf.',
    tabZikr: 'Zikr Counter',
    tabNamaz: 'Namaz Tracker',
    tabKahf: 'Surah Al-Kahf',
    todayCardZikrTitle: 'Daily Zikr',
    todayCardNamazTitle: 'Namaz Today',
    todayCardKahfTitle: 'Friday · Surah Al-Kahf',
    todayTapToOpen: 'Open',
    todayCompleted: 'Completed',
    todayRemaining: 'Not yet read',
    zikrHeading: 'Digital Tasbih & Zikr',
    zikrTapHint: 'Tap anywhere on the circle to count',
    zikrTargetLabel: 'Target',
    zikrTodayTotal: 'Today total',
    zikrLifetimeTotal: 'All-time',
    zikrUndo: 'Undo',
    zikrReset: 'Reset',
    zikrNextPhrase: 'Next Dhikr',
    zikrCompletedNotice: 'MashaAllah — target completed! Continue or switch dhikr.',
    zikrAddCustom: 'Add Custom Zikr',
    zikrEditCustom: 'Edit custom zikr',
    zikrFormTitleAdd: 'Create Custom Zikr',
    zikrFormTitleEdit: 'Edit Custom Zikr',
    zikrArabicPlaceholder: 'Arabic phrase (optional)',
    zikrTranslitPlaceholder: 'Name / transliteration (required)',
    zikrMeaningPlaceholder: 'Meaning / translation (optional)',
    zikrTargetPlaceholder: 'Target count (e.g. 33 or 100)',
    zikrStartingCountPlaceholder: 'Already recited today (optional)',
    zikrQuickTargetLabel: 'Target presets',
    zikrSaveCustom: 'Add to Zikr List',
    zikrUpdateCustom: 'Save Changes',
    zikrCustomLabel: 'Custom',
    zikrReminderHeading: 'Zikr Reminder',
    zikrReminderDesc: 'Gentle reminder to pause for a few moments of remembrance during your day.',
    zikrReminderEvery: 'Remind every',
    zikrReminderActiveBannerTitle: 'Time for a quiet moment of Zikr',
    zikrReminderActiveBannerBody: 'Pause for a minute and glorify Allah Ta‘ala — even 33 tasbih refreshes the heart.',
    zikrReminderStartNow: 'Count Zikr Now',
    zikrReminderDismiss: 'Later',
    enableNotifications: 'Allow Browser Notifications',
    notificationsEnabled: 'Notifications enabled',
    notificationsBlocked: 'Browser notifications blocked in site settings',
    namazHeading: 'Five Daily Prayers',
    namazSubheading: 'Record each obligatory prayer honestly to nurture consistency and khushu.',
    namazFardProgress: 'Fard prayers completed',
    namazWeeklyTitle: 'Last 7 Days Consistency',
    namazStreakLabel: 'Full 5/5 streak',
    namazDaysUnit: 'days',
    namazStatusNone: 'Pending',
    namazStatusPrayed: 'On Time',
    namazStatusJamaah: "Jama'ah",
    namazStatusQada: 'Qada',
    namazSunnahHeading: 'Extra Night & Witr Prayers',
    namazTahajjud: 'Tahajjud',
    namazWitr: 'Witr Prayer',
    namazTodayBtn: 'Today',
    prayers: {
      fajr: { label: 'Fajr', arabic: 'فَجْر' },
      dhuhr: { label: 'Dhuhr', arabic: 'ظُهْر' },
      asr: { label: 'Asr', arabic: 'عَصْر' },
      maghrib: { label: 'Maghrib', arabic: 'مَغْرِب' },
      isha: { label: 'Isha', arabic: 'عِشَاء' },
    },
    kahfHeading: 'Friday Surah Al-Kahf Reminder',
    kahfArabicTitle: 'سُورَةُ الْكَهْفِ · Suratul Kahf (18)',
    kahfVirtueQuote:
      '“Whoever recites Surah Al-Kahf on Friday, a light will shine for him between the two Fridays.” (Al-Hakim & Al-Bayhaqi)',
    kahfFridayNowBadge: 'Blessed Jumu‘ah Day / Night',
    kahfUpcomingDesc:
      'Every Thursday evening & Friday, your Surah Al-Kahf reminder activates automatically at the top of your app.',
    kahfToggleLabel: 'Show automatic Friday Surah Al-Kahf reminder',
    kahfMarkDone: 'Mark Surah Al-Kahf Read',
    kahfCompletedThisFriday: 'Alhamdulillah — Completed for This Friday',
    kahfFridaysCountLabel: 'Fridays completed',
    kahfNotifNote:
      'Phone notifications remind you on Thursday evening (7:00 PM) and Friday morning (9:00 AM) until marked read.',
    handTasbihHeading: 'Log Hand / Physical Tasbih',
    handTasbihDesc:
      'Recited on your fingers or tasbih beads? Add that number to the selected dhikr for a complete daily & all-time count.',
    handTasbihPlaceholder: 'Count (e.g. 50)',
    handTasbihAddBtn: 'Add Count',
    handTasbihAddedToast: 'Added to count',
    dailyReportHeading: '10:00 PM Daily Namaz & Azkar Report',
    dailyReportDesc:
      'Sends a nightly notification summarizing how many prayers you offered and how many azkar you counted today.',
    dailyReportTimeLabel: 'Report time',
    dailyReportTestBtn: 'Send Test Notification',
    dailyReportTestSent: 'Test notification sent!',
    dailyReportBannerTitle: "Tonight's Worship Report",
    dailyReportOpenTracker: 'Update Namaz / Zikr',
    enablePhoneNotifications: 'Allow Phone Notifications',
    notificationsPromptHint:
      'Allow notifications so 10 PM reports, Zikr reminders & Friday Surah Al-Kahf alerts arrive even when the app is closed.',
  },
};

const UR_TRANSLATIONS: UITranslations = {
  appName: 'وَعْيٌ وَقَنَاعَةٌ',
  nav: {
    today: 'آج',
    worship: 'عبادات',
    journal: 'ڈائری',
    schedule: 'تین گھنٹے کا شیڈول',
    settings: 'ترتیبات',
    openMenu: 'سائیڈ مینو کھولیں',
    closeMenu: 'سائیڈ مینو بند کریں',
  },
  menu: {
    subtitle: 'ایپ کے تمام حصے اور خصوصیات',
    navigationSection: 'بنیادی صفحات',
    writeSection: 'عنوان کے مطابق تحریر لکھیں',
    browseSection: 'ڈائری کے حصے دیکھیں',
    controlsSection: 'وِجٹ، آواز اور ماحول',
    widgetControl: 'تین گھنٹے والا وِجٹ',
    soundControl: 'پُرسکون آواز',
    languageControl: 'ایپ کی زبان',
    themeControl: 'مطالعے کا ماحول',
    activeLabel: 'آن',
    offLabel: 'بند',
    playingLabel: 'جاری ہے',
    pausedLabel: 'رُکی ہوئی',
  },
  actions: {
    newEntry: 'نیا اندراج',
    letterToAllah: 'اللہ کے نام خط',
    writeReflection: 'نئی تحریر لکھیں',
    writeFirstReflection: 'اپنی پہلی تحریر لکھیں',
    openFullJournal: 'مکمل ڈائری کھولیں',
    read: 'پڑھیں',
    save: 'تحریر محفوظ کریں',
    saveChanges: 'تبدیلیاں محفوظ کریں',
    cancel: 'منسوخ کریں',
    edit: 'ترمیم',
    delete: 'حذف کریں',
    keep: 'رہنے دیں',
    confirmDelete: 'حذف کرنے کی تصدیق',
    close: 'بند کریں',
    copy: 'نقل کریں',
    copied: 'نقل ہو گیا',
    open: 'کھولیں',
    pin: 'پن کریں',
    unpin: 'ان پن کریں',
    favorite: 'پسندیدہ',
    favorited: 'پسندیدہ میں شامل',
    currentSlot: 'موجودہ وقت',
    nightQuiet: 'شبِ سکون',
    daylight: 'روشنی',
    removeSampleEntries: 'نمونے کی تحریریں ہٹائیں',
    turnWidgetOn: 'وِجٹ آن کریں',
    turnWidgetOff: 'وِجٹ بند کریں',
    addToHomeScreen: 'فون کی ہوم اسکرین پر وِجٹ لگائیں',
    exportBackup: 'بیک اپ ڈاؤن لوڈ کریں',
    importBackup: 'بیک اپ واپس لائیں',
  },
  today: {
    pillarsHeading: 'آج کا غور و فکر لکھیں',
    pillarsSubheading: 'آپ جو کچھ لکھتے ہیں وہ ہر تین گھنٹے بعد آپ کے وِجٹ میں تازہ ہو کر سامنے آتا ہے۔',
    recentHeading: 'حالیہ تحریریں',
    noteSingular: 'تحریر',
    notePlural: 'تحریریں',
    writeNote: 'تحریر لکھیں',
  },
  widget: {
    pinnedForNow: 'فی الحال پن کیا گیا',
    browsingArchive: 'پرانی تحریریں',
    nextChangeIn: 'اگلی تبدیلی',
    pausedTitle: 'آپ کا وِجٹ اس وقت بند ہے',
    pausedDesc:
      'جب چاہیں وِجٹ دوبارہ آن کریں تاکہ آپ کے تدبر کے نکات، اسباق، نیک اعمال اور دعائیں یہاں اور فون کی ہوم اسکرین پر نظر آتی رہیں۔',
    emptyTitle: 'آپ کا وِجٹ آپ کی پہلی تحریر کا منتظر ہے',
    emptyDesc:
      'تدبر کا کوئی سبق، کسی آزمائش سے ملنے والی مضبوطی، کوئی خالص نیکی یا اللہ تعالیٰ سے کی گئی دعا لکھیں۔',
    sampleReflection: 'نمونے کی تحریر',
    savedPrefix: 'محفوظ شدہ:',
    inRotation: 'گردش میں شامل',
    whatTaughtMe: 'اس سے مجھے کیا سبق ملا',
    howStronger: 'اس نے مجھے کس طرح مضبوط بنایا',
    weightCarried: 'دل کا بوجھ جو اللہ کے سامنے رکھا',
    duaShared: 'اللہ تعالیٰ سے کی گئی دعا',
    purelyForAllah: 'خالص اللہ کی رضا کے لیے',
    rotatesEvery: 'تبدیلی کا وقفہ:',
    nextIn: 'اگلی تبدیلی:',
  },
  journal: {
    heading: 'آپ کی ڈائری',
    subheading: 'آٹھ روحانی گوشوں میں محفوظ تحریریں',
    searchPlaceholder: 'تحریریں، آیات یا دعائیں تلاش کریں...',
    all: 'تمام',
    favorites: 'پسندیدہ',
    widgetOnly: 'وِجٹ میں شامل',
    dateAll: 'تمام اوقات',
    dateToday: 'آج',
    dateWeek: 'گزشتہ ۷ دن',
    dateMonth: 'گزشتہ ۳۰ دن',
    sortNewest: 'نئی تحریریں پہلے',
    sortOldest: 'پرانی تحریریں پہلے',
    clearFilters: 'فلٹر صاف کریں',
    showingLabel: 'نمائش:',
    ofLabel: 'از',
    exportPdf: 'پی ڈی ایف بنائیں',
    exportingPdf: 'پی ڈی ایف بن رہی ہے...',
    pdfSavedSuccess: 'ڈائری کی پی ڈی ایف محفوظ ہو گئی۔',
    pdfCancelled: 'پی ڈی ایف محفوظ کرنا منسوخ ہوا۔',
    pdfEmptyError: 'برآمد کرنے کے لیے اس فہرست میں کوئی تحریر موجود نہیں۔',
    pdfExportError: 'پی ڈی ایف فائل تیار نہیں ہو سکی۔',
    sampleBanner:
      'آپ کی آسانی کے لیے چند نمونے شامل کیے گئے ہیں تاکہ تین گھنٹے والا وِجٹ فوراً کام کرے۔ آپ انہیں تبدیل یا حذف کر سکتے ہیں۔',
    emptyTitle: 'اس حصے میں ابھی کوئی تحریر نہیں',
    emptyDesc: 'تدبر، شکرگزاری، آزمائشوں اور دعاؤں کے لمحات یہاں محفوظ کرنا شروع کریں۔',
    sampleTag: 'نمونہ',
  },
  schedule: {
    heading: 'روزانہ گردش کا شیڈول',
    descriptionPrefix: 'آپ کا وِجٹ ہر',
    hoursLabel: 'گھنٹے بعد',
    descriptionMiddle:
      'آپ کے تدبر، دنیا کے اسباق، مشکلات، خالص نیکیوں، دعاؤں اور ماضی کے تجربات کو باری باری سامنے لاتا ہے۔ اگلی تبدیلی:',
    nextSwitchIn: 'اگلی تبدیلی:',
    activeNow: 'اس وقت فعال',
    emptySlot: 'اس وقت کے لیے تحریریں شامل کریں۔',
    rhythmHeading: 'تبدیلی کا وقفہ',
    rhythmDesc: 'معیاری وقفہ ہر تین گھنٹے (دن میں ۸ پُرسکون لمحات) ہے۔ آپ جب چاہیں بدل سکتے ہیں۔',
    pillarsIncludedHeading: 'وِجٹ میں شامل گوشے',
    pillarsIncludedDesc: 'منتخب کریں کہ وِجٹ میں کن موضوعات کی تحریریں آئیں۔',
  },
  composer: {
    newTitle: 'نئی تحریر',
    editTitle: 'تحریر میں ترمیم',
    pillarLabel: 'تحریر کا گوشہ',
    surahLabel: 'سورۃ اور آیت کا حوالہ (اختیاری)',
    surahPlaceholder: 'مثلاً: سورۃ البقرۃ ۲:۲۸۶',
    memoryLabel: 'یہ واقعہ کب یا کہاں پیش آیا (اختیاری)',
    memoryPlaceholder: 'مثلاً: سردیوں کی ایک شام یا زندگی کا کوئی اہم موڑ',
    titleLabel: 'عنوان',
    problemLabel: 'اس وقت میں کس مشکل کا سامنا کر رہا ہوں',
    problemPlaceholder: 'اپنی پریشانی یا دل کی بات سچائی سے لکھیں...',
    lessonHardshipLabel: 'اس مشکل نے مجھے کیا سکھایا',
    lessonTadabburLabel: 'تدبر سے حاصل ہونے والا سبق',
    lessonRegretLabel: 'تلافی اور آئندہ بچاؤ کی نیت',
    lessonDefaultLabel: 'وہ سبق جو میں یاد رکھنا چاہتا ہوں',
    lessonPlaceholder: 'وہ بنیادی بات لکھیں جو آپ بار بار یاد رکھنا چاہتے ہیں...',
    strengthLabel: 'آخرکار اس نے مجھے کس طرح مضبوط بنایا',
    strengthPlaceholder: 'اس آزمائش نے آپ کے صبر، حوصلے یا توکل کو کیسے نکھارا؟',
    duaLabel: 'اللہ تعالیٰ سے کی گئی دعا',
    istighfarDuaLabel: 'استغفار اور معافی کی دعا',
    duaPlaceholder: 'اپنی دعا اپنے الفاظ یا عربی میں لکھیں...',
    istighfarPlaceholder: 'مثلاً: أَسْتَغْفِرُ اللَّهَ — یا اللہ میری کوتاہی معاف فرما اور آئندہ بچنے کی توفیق دے...',
    intentionLabel: 'اخلاص کی نیت (خالص اللہ کے لیے)',
    intentionPlaceholder: 'مثلاً: بغیر کسی دکھاوے کے صرف اللہ کی رضا کے لیے — یا اللہ قبول فرما۔',
    includeInWidget: 'تین گھنٹے والے وِجٹ میں شامل کریں',
    saveToFavorites: 'پسندیدہ میں محفوظ کریں',
    errorNoTitle: 'براہِ کرم اس تحریر کا مختصر عنوان لکھیں۔',
    errorNoBody: 'محفوظ کرنے سے پہلے چند سطریں تحریر کریں۔',
  },
  detail: {
    writtenPrefix: 'تحریر کی تاریخ:',
    problemHeading: 'موجودہ مشکل',
    lessonHeading: 'اس سے کیا سبق ملا',
    strengthHeading: 'اس نے مجھے کس طرح مضبوط بنایا',
    duaHeading: 'اللہ تعالیٰ سے کی گئی دعا',
    intentionHeading: 'خالص اللہ کے لیے',
    showInWidget: 'تین گھنٹے والے وِجٹ میں دکھائیں',
  },
  ambient: {
    ambientSound: 'پُرسکون آواز',
    quietAudio: 'مدھم آواز',
    onSuffix: 'چالو',
    panelTitle: 'تفکر کے لیے پُرسکون آوازیں',
    play: 'چلائیں',
    pause: 'روکیں',
    softness: 'آواز کی نرمی',
    chooseFromPhone: 'فون سے اپنی آڈیو فائل منتخب کریں',
    replaceFile: 'فون کی آڈیو فائل تبدیل کریں',
    customLabel: 'فون کی منتخب آڈیو',
    customEmptyDesc: 'اپنے فون سے کوئی بھی تلاوت یا پُرسکون آواز منتخب کریں',
    customActivePrefix: 'منتخب فائل:',
    errorInvalidAudio: 'براہِ کرم اپنے فون سے کوئی درست آڈیو فائل منتخب کریں۔',
  },
  settings: {
    heading: 'ترتیبات اور سہولیات',
    subheading:
      'ایپ کی زبان، ہوم اسکرین وِجٹ، پُرسکون آوازیں، مطالعے کا ماحول اور ذاتی بیک اپ اپنی مرضی سے ترتیب دیں۔',
    languageHeading: 'ایپ کی زبان',
    languageDesc: 'انگریزی اور اُردو (نستعلیق رسم الخط) کے درمیان انتخاب کریں۔',
    englishLabel: 'English',
    urduLabel: 'اُردُو (نستعلیق)',
    widgetHeading: 'ہوم اسکرین اور ایپ وِجٹ',
    widgetDesc:
      'ایپ کے اندر اور فون کی ہوم اسکرین پر تین گھنٹے والا وِجٹ یہاں سے آن یا بند کریں۔',
    widgetStatusOn: 'وِجٹ اس وقت آن ہے',
    widgetStatusOff: 'وِجٹ اس وقت بند ہے',
    widgetPinSuccess:
      'فون کی ہوم اسکرین پر وِجٹ شامل کرنے کی درخواست بھیجی گئی ہے۔ اگر فوراً نہ آئے تو ہوم اسکرین پر خالی جگہ دبا کر Widgets میں جائیں اور Wa‘i منتخب کریں۔',
    widgetPinUnsupported:
      'اپنے فون کی ہوم اسکرین پر خالی جگہ کو کچھ دیر دبا کر رکھیں، Widgets کھولیں اور Wa‘i · وَعْيٌ کو اسکرین پر رکھیں۔',
    widgetBrowserNote:
      'نوٹ: فون کی ہوم اسکرین کے باہر والا وِجٹ صرف انسٹال شدہ اینڈرائیڈ ایپ میں کام کرتا ہے؛ یہاں سے آپ اندرونی اور بیرونی دونوں وِجٹ آن یا بند کر سکتے ہیں۔',
    widgetPreviewSampleTitle: 'مشکل کے ساتھ ہی آسانی بُنی ہوئی ہے',
    widgetPreviewSampleBody: 'سورۃ الشرح ۹۴:۵–۶ — ہر بھاری گھڑی کے ساتھ پوشیدہ رحمتیں شامل ہیں۔',
    themeHeading: 'مطالعے کا ماحول',
    themeDesc: 'دن کے لیے روشن کاغذی رنگ یا رات کے سکون کے لیے گہرا رنگ منتخب کریں۔',
    soundHeading: 'پُرسکون آوازیں اور فون کی آڈیو',
    soundDesc:
      'لکھتے وقت سکون کے لیے ایپ کی قدرتی آوازیں چلائیں یا اپنے فون سے کوئی بھی آڈیو فائل منتخب کریں۔',
    backupHeading: 'ذاتی بیک اپ',
    backupDescPrefix: 'آپ کی',
    backupDescSuffix:
      'تحریریں محفوظ طور پر آپ کے اپنے فون پر رہتی ہیں۔ کسی بھی وقت بیک اپ فائل محفوظ کر لیں۔',
    restoredPrefix: 'بیک اپ سے',
    restoredSingular: 'تحریر',
    restoredPlural: 'تحریریں',
    restoredSuffix: 'واپس شامل کر دی گئیں۔',
    restoredWorshipSuffix: '(مع ذکر، نماز اور سورۃ الکہف کا ریکارڈ)',
    backupReadError: 'یہ بیک اپ پڑھا نہیں جا سکا۔ براہِ کرم درست بیک اپ فائل یا ٹیکسٹ منتخب کریں۔',
    backupSavedSuccess: 'بیک اپ فائل آپ کے فون میں محفوظ ہو گئی ہے۔',
    backupCancelled: 'بیک اپ منسوخ کر دیا گیا۔',
    backupCopyButton: 'بیک اپ ٹیکسٹ کاپی کریں',
    backupCopySuccess: 'بیک اپ کاپی ہو گیا — اسے محفوظ جگہ یا نئی ایپ میں پیسٹ کر سکتے ہیں۔',
    backupPasteToggle: 'بیک اپ ٹیکسٹ پیسٹ کریں',
    backupPastePlaceholder: 'پہلے سے کاپی کیا ہوا بیک اپ ٹیکسٹ یہاں پیسٹ کریں...',
    backupRestoreTextBtn: 'ٹیکسٹ بیک اپ بحال کریں',
    installAppTitle: 'فون میں وَعْيٌ وَقَنَاعَةٌ انسٹال کریں',
    installAppDesc: 'انٹرنیٹ کے بغیر بھی ہر وقت آسانی سے استعمال کریں۔',
    installAppButton: 'ایپ انسٹال کریں',
    installedLabel: 'آپ کے فون میں انسٹال ہے',
    iosInstallHint: 'سفاری میں Share بٹن دبا کر Add to Home Screen منتخب کریں۔',
    fontSizeHeading: 'مطالعے اور تحریر کا فونٹ سائز',
    fontSizeDesc:
      'تحریریں، دعائیں اور لکھنے والے خانوں کا حجم سلائیڈر سے بڑا یا چھوٹا کریں تاکہ پڑھنا اور لکھنا آسان ہو۔',
    fontSizeLabel: 'تحریر کا حجم',
    fontSizeReset: 'معیاری ۱۰۰٪',
    fontSizeCompact: 'مختصر',
    fontSizeStandard: 'معیاری',
    fontSizeLarge: 'بڑا',
    fontSizeExtraLarge: 'بہت بڑا',
    fontSizePreviewLabel: 'تحریر و مطالعہ کا براہِ راست نمونہ',
    fontSizeWriteSample: 'لکھنے کا نمونہ — یہاں اپنی بات ٹائپ کریں یا بول کر لکھیں...',
  },
  voice: {
    voiceNotesHeading: 'آواز میں محفوظ تحریریں',
    voiceNoteLabel: 'وائس نوٹ',
    playNote: 'آواز چلائیں',
    pauseNote: 'آواز روکیں',
    deleteNote: 'وائس نوٹ حذف کریں',
    audioUnavailable: 'یہ آڈیو فائل اس ڈیوائس پر دستیاب نہیں۔',
    recorderHeading: 'آواز میں نوٹ ریکارڈ کریں',
    recorderDesc: 'ہر گوشے کے لیے اپنی آواز میں یادداشت محفوظ کریں — ڈائری اور وِجٹ میں سنیں۔',
    recordVoiceNote: 'وائس نوٹ ریکارڈ کریں',
    stopAndSaveNote: 'آڈیو محفوظ کریں',
    startLiveWriting: 'بول کر براہِ راست لکھیں',
    stopLiveWriting: 'سننا بند کریں',
    writingIntoPrefix: 'تحریر ہو رہی ہے:',
    liveWritingHint: 'اسے آن کر کے بولیں — ایپ آپ کی آواز سن کر منتخب خانے میں لکھتی جائے گی۔',
    speechLangLabel: 'بولنے کی زبان',
    listeningSpeakNow: 'ایپ سن رہی ہے… آرام سے بولیں، الفاظ یہاں لکھے جائیں گے۔',
    speakShort: 'بولیں',
    stopShort: 'روکیں',
    micPermissionDenied: 'آواز ریکارڈ کرنے یا بول کر لکھنے کے لیے مائیکروفون کی اجازت ضروری ہے۔',
    recordingUnsupported: 'اس براؤزر میں آڈیو ریکارڈنگ دستیاب نہیں۔',
    dictationUnsupported: 'بول کر لکھنے کی سہولت کروم، ایج یا اینڈرائیڈ اسپیچ سروسز پر دستیاب ہے۔',
    dictationNetworkError: 'آواز سے تحریر کے لیے انٹرنیٹ یا آف لائن لینگویج پیک درکار ہے۔',
    dictationGenericError: 'آواز سننے میں رکاوٹ آئی۔ براہِ کرم دوبارہ شروع کریں۔',
    dictationBrowserNote: 'مشورہ: بول کر لکھنے کی سہولت کروم اور اینڈرائیڈ فون کی اسپیچ سروس کے ساتھ کام کرتی ہے۔',
  },
  privacy: {
    label: 'نجی',
    filterPrivate: 'نجی تحریریں',
    markPrivate: 'نجی رکھیں (دوسروں سے چھپائیں)',
    markPrivateHintOnWidget: 'ڈائری اور تلاش میں لاک کھلنے تک چھپی رہے گی، مگر وِجٹ پر دکھانے کی اجازت ہے',
    markPrivateHintHidden: 'ڈائری، حالیہ تحریروں، تلاش، پی ڈی ایف اور وِجٹ سب سے محفوظ طور پر چھپی رہے گی۔',
    masterHiddenFromWidgetHint: 'ترتیبات سے اس وقت تمام نجی تحریریں وِجٹ پر بند ہیں۔',
    unlockBtn: 'نجی تحریریں کھولیں',
    lockBtn: 'دوبارہ لاک کریں',
    lockedCardTitle: 'نجی تحریریں محفوظ اور مقفل ہیں',
    lockedCardDescPin: 'تمام گوشوں کی نجی تحریریں دیکھنے کے لیے اپنا پرائیویسی پِن درج کریں۔',
    lockedCardDescNoPin: 'نجی تحریریں دیکھنے کے لیے نیچے ٹیپ کریں۔ مضبوط تحفظ کے لیے ترتیبات میں اختیاری پِن مقرر کریں۔',
    emptyPrivateTitle: 'ابھی کوئی نجی تحریر نہیں',
    emptyPrivateDesc: 'تحریر لکھتے یا ترمیم کرتے وقت کسی بھی سبق، دعا یا لغزش کو نجی نشان زد کر سکتے ہیں۔',
    hiddenCountNote: 'نجی تحریریں پوشیدہ',
    settingsHeading: 'رازداری اور نجی تحریریں',
    settingsDesc: 'آٹھوں گوشوں کی حساس تحریروں، اسباق، لغزشوں اور دعاؤں کو دوسروں سے چھپائیں اور خود طے کریں کہ کون سی نجی تحریر وِجٹ پر نظر آئے یا نہ آئے۔',
    pinStatusSet: 'پرائیویسی پِن لاک فعال ہے',
    pinStatusNotSet: 'ابھی کوئی پرائیویسی پِن مقرر نہیں (اختیاری)',
    setPinBtn: 'پرائیویسی پِن مقرر کریں',
    changePinBtn: 'پِن تبدیل کریں',
    removePinBtn: 'پِن ہٹائیں',
    widgetSwitchLabel: 'نجی تحریروں کو وِجٹ پر دکھانے کی اجازت',
    widgetSwitchDesc: 'جب آن ہو تو صرف وہی نجی تحریریں وِجٹ پر آئیں گی جن پر آپ نے خود "وِجٹ میں شامل کریں" منتخب کیا ہو۔ بند کرنے سے ایپ اور ہوم اسکرین وِجٹ دونوں سے تمام نجی تحریریں فوراً چھپ جائیں گی۔',
    autoLockLabel: 'ایپ بند یا پسِ منظر میں جانے پر خودکار لاک',
    autoLockDesc: 'ایپ سے باہر نکلنے یا اسکرین بند کرنے پر نجی تحریریں خودبخود دوبارہ لاک ہو جائیں گی۔',
    modalUnlockTitle: 'نجی تحریریں کھولیں',
    modalUnlockDesc: 'چھپی ہوئی تحریریں دیکھنے کے لیے اپنا ۴ تا ۶ ہندسوں کا پِن درج کریں۔',
    modalSetupTitle: 'پرائیویسی پِن مقرر کریں',
    modalSetupDesc: 'اس ڈیوائس پر نجی تحریریں محفوظ کرنے کے لیے ۴ تا ۶ ہندسوں کا پِن منتخب کریں۔',
    modalChangeTitle: 'پرائیویسی پِن تبدیل کریں',
    modalChangeDesc: 'موجودہ پِن کی تصدیق کریں اور نیا ۴ تا ۶ ہندسوں کا پِن مقرر کریں۔',
    modalRemoveTitle: 'پرائیویسی پِن ہٹائیں',
    modalRemoveDesc: 'پِن لاک ختم کرنے کے لیے اپنا موجودہ پِن درج کریں۔',
    currentPinLabel: 'موجودہ پِن',
    newPinLabel: 'نیا پِن (۴ تا ۶ ہندسے)',
    confirmPinLabel: 'نئے پِن کی تصدیق',
    pinPlaceholder: '••••',
    pinErrorFormat: 'براہِ کرم ۴ تا ۶ ہندسوں پر مشتمل نمبر درج کریں۔',
    pinErrorMismatch: 'دونوں نئے پِن ایک جیسے نہیں ہیں۔',
    pinErrorWrong: 'پِن درست نہیں۔ براہِ کرم دوبارہ کوشش کریں۔',
    pinSavedNotice: 'پرائیویسی پِن اس ڈیوائس پر محفوظ کر دیا گیا ہے۔',
    pinRemovedNotice: 'پرائیویسی پِن ہٹا دیا گیا ہے۔',
    privateInWidgetNote: 'نجی تحریر',
    privateLockedWidgetMask: 'نجی تحریر',
    privateLockedWidgetBody: 'دوسروں کی نظر سے محفوظ — پڑھنے کے لیے ڈائری میں لاک کھولیں۔',
    privateLockedPdfNote: 'لاک ہونے کی صورت میں نجی تحریریں پی ڈی ایف میں شامل نہیں ہوتیں۔',
  },
  offlineBanner: 'آف لائن موڈ — آپ کی تمام تحریریں آپ کے فون پر محفوظ ہیں۔',
  windows: {
    'Late Night': 'تہجد و قیام',
    'Pre-Dawn': 'سحری کا وقت',
    Morning: 'صبح',
    Forenoon: 'چاشت',
    Midday: 'دوپہر',
    Afternoon: 'عصر',
    Evening: 'شام',
    Night: 'رات',
  },
  categories: {
    tadabbur: {
      label: 'تدبرِ قرآن',
      shortLabel: 'تدبر',
      description: 'قرآنِ پاک پر غور و فکر اور وہ سبق جو دل میں اتر گیا۔',
      titlePlaceholder: 'آج کس آیت یا مفہوم نے آپ کے دل کو چھو لیا؟',
      bodyLabel: 'غور و فکر اور پس منظر',
      bodyPlaceholder: 'آیت پر غور کرتے ہوئے جو احساس یا نکتہ ملا وہ یہاں لکھیں...',
    },
    world_lesson: {
      label: 'دنیا کے اسباق',
      shortLabel: 'سبقِ حیات',
      description: 'لوگوں، فطرت، گفتگو اور روزمرہ زندگی سے حاصل ہونے والی حکمت۔',
      titlePlaceholder: 'آج دنیا اور حالات نے آپ کو کیا سچ سکھایا؟',
      bodyLabel: 'کیا واقعہ پیش آیا',
      bodyPlaceholder: 'آج کا واقعہ، مشاہدہ یا تجربہ تفصیل سے لکھیں...',
    },
    hardship: {
      label: 'مشکلات اور حوصلہ',
      shortLabel: 'آزمائش',
      description: 'روزمرہ مشکلات، ان سے ملنے والا سبق اور آپ کی اندرونی مضبوطی۔',
      titlePlaceholder: 'آج کس مشکل یا آزمائش کا سامنا ہوا؟',
      bodyLabel: 'آج کیا مشکل پیش آئی',
      bodyPlaceholder: 'جس کیفیت یا دباؤ سے گزرے اسے سچائی کے ساتھ لکھیں...',
    },
    good_deed: {
      label: 'خالص نیک اعمال',
      shortLabel: 'نیک عمل',
      description: 'صرف اللہ کی رضا کے لیے کیے گئے خاموش نیک اعمال۔',
      titlePlaceholder: 'آج خالص اللہ کے لیے کون سا نیک کام کیا؟',
      bodyLabel: 'نیکی کی تفصیل',
      bodyPlaceholder: 'شکرگزاری اور اخلاص کو تازہ رکھنے کے لیے یہ نجی یادداشت لکھیں...',
    },
    regret_deed: {
      label: 'آج کے وہ اعمال جو نہیں کرنے چاہیے تھے',
      shortLabel: 'محاسبہ و توبہ',
      description: 'سچا محاسبہ: آج کی وہ لغزش یا عمل جس سے بچنا چاہیے تھا، تلافی اور استغفار۔',
      titlePlaceholder: 'آج کون سا ایسا عمل یا بات ہوئی جو نہیں ہونی چاہیے تھی؟',
      bodyLabel: 'سچائی کے ساتھ اعتراف',
      bodyPlaceholder: 'مایوس ہوئے بغیر سچائی سے لکھیں کہ آج کیا کوتاہی ہوئی اور اللہ سے معافی مانگیں...',
    },
    heart_to_allah: {
      label: 'اللہ سے مناجات اور دعا',
      shortLabel: 'دعا و مناجات',
      description: 'آپ کی پریشانیاں، دل کی بات جو اللہ سے کہنا چاہتے ہیں اور آپ کی دعا۔',
      titlePlaceholder: 'آج اللہ تعالیٰ سے دل کی کون سی بات کہنا چاہتے ہیں؟',
      bodyLabel: 'اللہ سے دل کی بات',
      bodyPlaceholder: 'بغیر کسی جھجک کے اپنے رب سے دل کی تمام باتیں کہہ دیں...',
    },
    letter_to_allah: {
      label: 'اللہ کے نام خط',
      shortLabel: 'اللہ کے نام خط',
      description: 'اللہ تعالیٰ کے حضور ایک پُرسکون اور سچا خط — شکر، آنسو، امیدیں اور دل کی گہری باتیں۔',
      titlePlaceholder: 'خط کا عنوان (مثلاً: یا اللہ! صبر کی درخواست)…',
      bodyLabel: 'اللہ کے نام آپ کا خط',
      bodyPlaceholder: 'یا اللہ! آپ میرے دل کے ہر حال کو مجھ سے بہتر جانتے ہیں...',
    },
    past_experience: {
      label: 'ماضی کے تجربات',
      shortLabel: 'ماضی کی یاد',
      description: 'گزرا ہوا وقت اور وہ واقعات جو یاد دلاتے ہیں کہ اللہ نے آپ کو کیسے سنبھالا۔',
      titlePlaceholder: 'ماضی کا کون سا تجربہ آج بھی آپ کو حوصلہ دیتا ہے؟',
      bodyLabel: 'واقعے کی تفصیل',
      bodyPlaceholder: 'یاد کریں کہ تب کیا ہوا تھا اور اللہ نے کیسے راستہ نکالا...',
    },
  },
  worship: {
    heading: 'ذکر، نماز اور جمعہ',
    subheading: 'زبان کو اللہ کے ذکر سے تر رکھیں، پانچوں نمازوں کی پابندی کریں اور جمعہ کو سورۃ الکہف سے منور کریں۔',
    tabZikr: 'تسبیح و ذکر',
    tabNamaz: 'نماز ٹریکر',
    tabKahf: 'سورۃ الکہف',
    todayCardZikrTitle: 'آج کا ذکر',
    todayCardNamazTitle: 'آج کی نمازیں',
    todayCardKahfTitle: 'جمعہ · سورۃ الکہف',
    todayTapToOpen: 'کھولیں',
    todayCompleted: 'مکمل ہو گئی',
    todayRemaining: 'ابھی باقی ہے',
    zikrHeading: 'ڈیجیٹل تسبیح و ذکر',
    zikrTapHint: 'تسبیح گننے کے لیے دائرے پر ٹیپ کریں',
    zikrTargetLabel: 'ہدف',
    zikrTodayTotal: 'آج کا کل ذکر',
    zikrLifetimeTotal: 'مجموعی ذکر',
    zikrUndo: 'ایک کم',
    zikrReset: 'صفر کریں',
    zikrNextPhrase: 'اگلا ذکر',
    zikrCompletedNotice: 'ماشاءاللہ — ہدف مکمل ہو گیا! جاری رکھیں یا اگلا ذکر منتخب کریں۔',
    zikrAddCustom: 'اپنا ذکر شامل کریں',
    zikrEditCustom: 'ذکر میں ترمیم کریں',
    zikrFormTitleAdd: 'نیا ذاتی ذکر شامل کریں',
    zikrFormTitleEdit: 'ذاتی ذکر میں ترمیم',
    zikrArabicPlaceholder: 'عربی الفاظ (اختیاری)',
    zikrTranslitPlaceholder: 'ذکر کا نام یا الفاظ (ضروری)',
    zikrMeaningPlaceholder: 'مفہوم یا ترجمہ (اختیاری)',
    zikrTargetPlaceholder: 'تعداد کا ہدف (مثلاً ۳۳ یا ۱۰۰)',
    zikrStartingCountPlaceholder: 'آج پہلے سے پڑھی ہوئی تعداد (اختیاری)',
    zikrQuickTargetLabel: 'ہدف منتخب کریں',
    zikrSaveCustom: 'فہرست میں شامل کریں',
    zikrUpdateCustom: 'تبدیلیاں محفوظ کریں',
    zikrCustomLabel: 'ذاتی',
    zikrReminderHeading: 'ذکر کی یاددہانی',
    zikrReminderDesc: 'دن کے دوران اللہ کے ذکر کے لیے پُرسکون وقفے کی یاددہانی۔',
    zikrReminderEvery: 'یاددہانی کا وقفہ:',
    zikrReminderActiveBannerTitle: 'ذکرِ الٰہی کا پُرسکون لمحہ',
    zikrReminderActiveBannerBody: 'تھوڑا رک کر اللہ کی تسبیح پڑھ لیں — چند تسبیحات دل کو تازگی دیتی ہیں۔',
    zikrReminderStartNow: 'ابھی ذکر کریں',
    zikrReminderDismiss: 'بعد میں',
    enableNotifications: 'فون نوٹیفکیشن آن کریں',
    notificationsEnabled: 'نوٹیفکیشن آن ہیں',
    notificationsBlocked: 'براؤزر کی سیٹنگز میں نوٹیفکیشن بند ہیں',
    namazHeading: 'پانچ وقت کی نماز',
    namazSubheading: 'نمازوں کی پابندی اور خشوع بڑھانے کے لیے اپنی روزانہ نمازیں درج کریں۔',
    namazFardProgress: 'فرض نمازیں ادا ہوئیں',
    namazWeeklyTitle: 'گزشتہ ۷ دن کی پابندی',
    namazStreakLabel: 'مکمل ۵/۵ تسلسل',
    namazDaysUnit: 'دن',
    namazStatusNone: 'باقی ہے',
    namazStatusPrayed: 'وقت پر ادا',
    namazStatusJamaah: 'باجماعت',
    namazStatusQada: 'قضا ادا',
    namazSunnahHeading: 'تہجد اور وتر',
    namazTahajjud: 'تہجد',
    namazWitr: 'نمازِ وتر',
    namazTodayBtn: 'آج',
    prayers: {
      fajr: { label: 'فجر', arabic: 'فَجْر' },
      dhuhr: { label: 'ظہر', arabic: 'ظُهْر' },
      asr: { label: 'عصر', arabic: 'عَصْر' },
      maghrib: { label: 'مغرب', arabic: 'مَغْرِب' },
      isha: { label: 'عشاء', arabic: 'عِشَاء' },
    },
    kahfHeading: 'جمعہ کو سورۃ الکہف کی یاددہانی',
    kahfArabicTitle: 'سُورَةُ الْكَهْفِ · پارہ ۱۵–۱۶',
    kahfVirtueQuote:
      '«جو شخص جمعہ کے دن سورۃ الکہف کی تلاوت کرے اس کے لیے دو جمعوں کے درمیان نور روشن ہو جاتا ہے۔» (مستدرک حاکم و بیہقی)',
    kahfFridayNowBadge: 'جمعۃ المبارک کا بابرکت وقت',
    kahfUpcomingDesc:
      'ہر جمعرات کی شام اور جمعہ کے پورے دن سورۃ الکہف کی یاددہانی خودکار طور پر ایپ میں ظاہر ہو جاتی ہے۔',
    kahfToggleLabel: 'جمعہ کو سورۃ الکہف کی خودکار یاددہانی دکھائیں',
    kahfMarkDone: 'سورۃ الکہف مکمل ہو گئی',
    kahfCompletedThisFriday: 'الحمدللہ — اس جمعہ کی تلاوت مکمل',
    kahfFridaysCountLabel: 'مکمل جمعے',
    kahfNotifNote:
      'فون پر جمعرات شام ۷ بجے اور جمعہ صبح ۹ بجے سورۃ الکہف کا نوٹیفکیشن خودکار آتا ہے جب تک مکمل نہ نشان لگائیں۔',
    handTasbihHeading: 'ہاتھ یا تسبیح پر پڑھے گئے اذکار شامل کریں',
    handTasbihDesc:
      'اگر آپ نے انگلیوں یا تسبیح پر ذکر پڑھا ہے تو مکمل یومیہ اور مجموعی حساب کے لیے یہاں تعداد درج کریں۔',
    handTasbihPlaceholder: 'تعداد لکھیں (مثلاً ۵۰)',
    handTasbihAddBtn: 'شامل کریں',
    handTasbihAddedToast: 'تعداد شامل ہو گئی',
    dailyReportHeading: 'روزانہ رات ۱۰ بجے نماز اور اذکار کی رپورٹ',
    dailyReportDesc:
      'رات کو خودکار نوٹیفکیشن موصول کریں کہ آج آپ نے کتنی نمازیں ادا کیں اور کتنے اذکار گنے۔',
    dailyReportTimeLabel: 'رپورٹ کا وقت',
    dailyReportTestBtn: 'ٹیسٹ نوٹیفکیشن بھیجیں',
    dailyReportTestSent: 'ٹیسٹ نوٹیفکیشن بھیج دیا گیا!',
    dailyReportBannerTitle: 'آج کی عبادت کی رپورٹ',
    dailyReportOpenTracker: 'نماز یا ذکر اپڈیٹ کریں',
    enablePhoneNotifications: 'فون نوٹیفکیشن کی اجازت دیں',
    notificationsPromptHint:
      'نوٹیفکیشن آن کریں تاکہ رات ۱۰ بجے کی رپورٹ، ذکر کی یاددہانی اور جمعہ سورۃ الکہف کا پیغام ایپ بند ہونے پر بھی ملے۔',
  },
};

export const TRANSLATIONS: Record<AppLanguage, UITranslations> = {
  en: EN_TRANSLATIONS,
  ur: UR_TRANSLATIONS,
};

export function getTranslations(lang: AppLanguage): UITranslations {
  return TRANSLATIONS[lang] ?? EN_TRANSLATIONS;
}
