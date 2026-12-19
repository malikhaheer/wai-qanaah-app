import { AppLanguage } from '../types/journal';

export interface TrialPackStrings {
  badge: string;
  packName: string;
  packSubtitle: string;
  openHub: string;
  closeHub: string;
  enabledLabel: string;
  disabledLabel: string;
  manageInSettings: string;
  hubTabs: {
    overview: string;
    kahf: string;
    prayer: string;
    adhkar: string;
    calendar: string;
    backup: string;
  };
  cards: {
    biometricTitle: string;
    biometricDesc: string;
    autoBackupTitle: string;
    autoBackupDesc: string;
    kahfTitle: string;
    kahfDesc: string;
    prayerTitle: string;
    prayerDesc: string;
    adhkarTitle: string;
    adhkarDesc: string;
    calendarTitle: string;
    calendarDesc: string;
    muhasabahTitle: string;
    muhasabahDesc: string;
    quoteCardTitle: string;
    quoteCardDesc: string;
  };
  biometric: {
    heading: string;
    desc: string;
    enableBtn: string;
    disableBtn: string;
    testBtn: string;
    enabledStatus: string;
    unsupported: string;
    registeredOk: string;
    verifyFailed: string;
    unlockWithBiometric: string;
    lockVoiceNotesLabel: string;
    lockVoiceNotesDesc: string;
    voiceLockedMessage: string;
    widgetShieldHeading: string;
    widgetShieldDesc: string;
  };
  backup: {
    heading: string;
    desc: string;
    frequencyLabel: string;
    freqOff: string;
    freqDaily: string;
    freqWeekly: string;
    chooseFolderBtn: string;
    changeFolderBtn: string;
    folderConnected: string;
    folderUnsupported: string;
    runNowBtn: string;
    lastBackupLabel: string;
    neverBackedUp: string;
    dueBannerTitle: string;
    dueBannerBody: string;
    dueBannerAction: string;
    savedOk: string;
    driveHeading: string;
    driveDesc: string;
    driveBadge: string;
  };
  kahf: {
    heading: string;
    subheading: string;
    fridayBanner: string;
    loadingFull: string;
    showingOfflineCore: string;
    loadedFullCount: string;
    loadFullBtn: string;
    showEn: string;
    showUr: string;
    showBoth: string;
    searchPlaceholder: string;
    saveToTadabbur: string;
    savedMarkDone: string;
    markReadDone: string;
    ayahLabel: string;
  };
  prayer: {
    heading: string;
    nextPrayerLabel: string;
    cityLabel: string;
    useLocationBtn: string;
    locating: string;
    locationError: string;
    liveLocationToggle: string;
    liveLocationActive: string;
    liveLocationHint: string;
    citySearchPlaceholder: string;
    citySearchEmpty: string;
    clearSearchLabel: string;
    nearCityPrefix: string;
    methodLabel: string;
    schoolLabel: string;
    hanafi: string;
    notifyToggle: string;
    qiblaHeading: string;
    qiblaBearingLabel: string;
    qiblaLiveCompass: string;
    qiblaEnableCompass: string;
    qiblaStaticNote: string;
    qiblaArrowLegend: string;
    qiblaAligned: string;
    qiblaTurnLeft: string;
    qiblaTurnRight: string;
    qiblaFacingLabel: string;
    qiblaDistanceLabel: string;
    qiblaRelativeSensorNote: string;
    qiblaGpsAccuracyLabel: string;
    qiblaCalibrateLabel: string;
    qiblaManualHeadingLabel: string;
    fajr: string;
    sunrise: string;
    dhuhr: string;
    asr: string;
    maghrib: string;
    isha: string;
  };
  adhkar: {
    heading: string;
    morning: string;
    evening: string;
    duas: string;
    tapToCount: string;
    completed: string;
    resetItem: string;
    resetGroup: string;
    doneCount: string;
  };
  calendar: {
    heading: string;
    todayHijri: string;
    sunnahFastLabel: string;
    mondayFast: string;
    thursdayFast: string;
    ayyamBeed: string;
    namazStreakLabel: string;
    daysLabel: string;
    zikrTodayLabel: string;
    legendPrayedAll: string;
    legendPartial: string;
    legendFast: string;
    adjustHijriLabel: string;
    selectedDayHeading: string;
    noPrayersLogged: string;
    prayersLogged: string;
  };
  voice: {
    voiceNotesOnly: string;
    renameNote: string;
    renamePlaceholder: string;
    saveName: string;
    speedLabel: string;
  };
  tags: {
    heartStateHeading: string;
    tagsHeading: string;
    addTagPlaceholder: string;
    addTagBtn: string;
    allStates: string;
    allTags: string;
    insightsHeading: string;
    topTagsLabel: string;
    topStatesLabel: string;
    clearTagFilters: string;
  };
  muhasabah: {
    ctaLabel: string;
    modalTitle: string;
    modalSubtitle: string;
    stepBlessing: string;
    stepBlessingPlaceholder: string;
    stepSlip: string;
    stepSlipPlaceholder: string;
    stepIntention: string;
    stepIntentionPlaceholder: string;
    savePrivateLabel: string;
    saveCheckInBtn: string;
    completedTodayBadge: string;
    entryTitlePrefix: string;
  };
  media: {
    photosHeading: string;
    photosDesc: string;
    addPhotoBtn: string;
    photoLimitNote: string;
    photoCaptionPlaceholder: string;
    photoViewerTitle: string;
    shareCardBtn: string;
    quoteCardTitle: string;
    quoteCardDesc: string;
    themeLabel: string;
    themeParchment: string;
    themeForest: string;
    themeMidnight: string;
    downloadCardBtn: string;
    nativeShareBtn: string;
    cardSavedOk: string;
  };
}

const EN: TrialPackStrings = {
  badge: 'Companion',
  packName: 'Spiritual Companion',
  packSubtitle: 'Prayer times, Qibla, Surah Al-Kahf, Masnoon Adhkar, Hijri calendar, backups, and reflection tools.',
  openHub: 'Open Tools',
  closeHub: 'Close',
  enabledLabel: 'Active',
  disabledLabel: 'Paused',
  manageInSettings: 'Customize Tools',
  hubTabs: {
    overview: 'Overview',
    kahf: 'Al-Kahf',
    prayer: 'Prayer & Qibla',
    adhkar: 'Adhkar',
    calendar: 'Hijri Calendar',
    backup: 'Auto-Backup',
  },
  cards: {
    biometricTitle: 'Fingerprint / Biometric Lock & Shield',
    biometricDesc: 'Unlock private reflections and voice notes with biometrics and hide sensitive categories from widgets.',
    autoBackupTitle: 'Scheduled Folder / Cloud Backup',
    autoBackupDesc: 'Automatically keep periodic backups of notes, voice clips, and photos.',
    kahfTitle: 'Surah Al-Kahf Reader',
    kahfDesc: 'Read in Arabic with English & Urdu translation and save any ayah straight to Tadabbur.',
    prayerTitle: 'Offline Prayer Times & Qibla',
    prayerDesc: 'Local calculation for your city with live countdown, reminders, and Qibla compass.',
    adhkarTitle: 'Morning & Evening Adhkar',
    adhkarDesc: 'Authentic Masnoon Azkar al-Sabah wal-Masa’ and du‘as with tap counters.',
    calendarTitle: 'Hijri Date & Monthly Calendar',
    calendarDesc: 'Sunnah fasting highlights (Mon, Thu, Ayyam al-Beed) with Namaz & Zikr streaks.',
    muhasabahTitle: 'Guided Nightly Muhasabah',
    muhasabahDesc: 'A calm 2-minute evening check-in paired with your 10 PM daily report.',
    quoteCardTitle: 'Photos & Shareable Quote Cards',
    quoteCardDesc: 'Attach page photos to notes and export favorite lessons as clean image cards.',
  },
  biometric: {
    heading: 'Fingerprint / Biometric Lock',
    desc: 'Use your phone’s fingerprint, Face ID, or screen biometric to unlock private reflections alongside your PIN.',
    enableBtn: 'Enable Biometric Lock',
    disableBtn: 'Disable Biometric',
    testBtn: 'Test Biometric',
    enabledStatus: 'Biometric lock is enabled on this device.',
    unsupported: 'Biometric authentication is unavailable in this browser or device. Your PIN lock remains active.',
    registeredOk: 'Biometric lock enabled successfully.',
    verifyFailed: 'Biometric verification was cancelled or did not match.',
    unlockWithBiometric: 'Unlock with Biometric',
    lockVoiceNotesLabel: 'Hide voice notes while locked',
    lockVoiceNotesDesc: 'Prevents voice clip playback inside locked private reflections until unlocked.',
    voiceLockedMessage: 'Voice note locked — unlock private reflections to play.',
    widgetShieldHeading: 'Hide Sensitive Categories from Home Widget',
    widgetShieldDesc: 'Selected categories will never appear on the in-app or Android home screen widget.',
  },
  backup: {
    heading: 'Automatic Scheduled Backup',
    desc: 'Keep periodic backups of your reflections, worship logs, voice notes, and photo attachments.',
    frequencyLabel: 'Auto-backup schedule',
    freqOff: 'Manual only',
    freqDaily: 'Daily',
    freqWeekly: 'Weekly',
    chooseFolderBtn: 'Choose Backup Folder',
    changeFolderBtn: 'Change Folder',
    folderConnected: 'Folder linked:',
    folderUnsupported: 'Direct folder saving is unavailable in this browser/webview. Scheduled backups will prompt a one-tap download instead.',
    runNowBtn: 'Run Backup Now',
    lastBackupLabel: 'Last backup:',
    neverBackedUp: 'Not backed up yet',
    dueBannerTitle: 'Scheduled Backup Ready',
    dueBannerBody: 'Your periodic backup is due so your reflections and recordings stay safe.',
    dueBannerAction: 'Save Backup Now',
    savedOk: 'Backup saved successfully.',
    driveHeading: 'Google Drive Cloud Sync',
    driveDesc: 'Optional cloud sync to your Google Drive requires connecting Google Drive authorization. Local and folder backups work automatically right now.',
    driveBadge: 'Optional Setup',
  },
  kahf: {
    heading: 'Surah Al-Kahf',
    subheading: 'The Cave · 110 Ayat · Read every Friday for light between the two Fridays.',
    fridayBanner: 'It is Friday window — Surah Al-Kahf reading time.',
    loadingFull: 'Fetching full 110 ayat (Arabic, English & Urdu) for offline cache…',
    showingOfflineCore: 'Showing curated offline verses. Tap below to cache all 110 ayat offline when connected.',
    loadedFullCount: 'All 110 ayat cached locally for offline reading.',
    loadFullBtn: 'Load Full 110 Ayat',
    showEn: 'English',
    showUr: 'اردو',
    showBoth: 'Both',
    searchPlaceholder: 'Search ayah number or text…',
    saveToTadabbur: 'Save to Tadabbur',
    savedMarkDone: 'Surah Al-Kahf marked complete for this Friday.',
    markReadDone: 'Mark Friday Reading Done',
    ayahLabel: 'Ayah',
  },
  prayer: {
    heading: 'Prayer Times & Qibla',
    nextPrayerLabel: 'Next prayer',
    cityLabel: 'Location',
    useLocationBtn: 'Use My Location',
    locating: 'Locating…',
    locationError: 'Could not read location permission. Please pick a city from the list.',
    liveLocationToggle: 'Live GPS location (auto-update)',
    liveLocationActive: 'Live GPS active',
    liveLocationHint: 'Updates prayer times and Qibla automatically as you travel.',
    citySearchPlaceholder: 'Search any city or province…',
    citySearchEmpty: 'No matching city found. Try another spelling or use Live Location.',
    clearSearchLabel: 'Clear search',
    nearCityPrefix: 'Near',
    methodLabel: 'Calculation Method',
    schoolLabel: 'Asr School',
    hanafi: 'Hanafi',
    notifyToggle: 'Prayer-time reminder banners & notifications',
    qiblaHeading: 'Qibla Direction',
    qiblaBearingLabel: 'Bearing from North',
    qiblaLiveCompass: 'Live compass active',
    qiblaEnableCompass: 'Enable Live Compass',
    qiblaStaticNote: 'Hold phone flat and turn until the arrow meets the top marker.',
    qiblaArrowLegend: 'This arrow points directly to the Qibla (Kaaba).',
    qiblaAligned: 'Aligned with Qibla',
    qiblaTurnLeft: 'Turn left',
    qiblaTurnRight: 'Turn right',
    qiblaFacingLabel: 'Heading',
    qiblaDistanceLabel: 'Distance to Makkah',
    qiblaRelativeSensorNote: 'Move phone in a figure-8 to calibrate magnetic North.',
    qiblaGpsAccuracyLabel: 'GPS accuracy',
    qiblaCalibrateLabel: 'Magnetic offset',
    qiblaManualHeadingLabel: 'Preview compass turn',
    fajr: 'Fajr',
    sunrise: 'Sunrise',
    dhuhr: 'Dhuhr',
    asr: 'Asr',
    maghrib: 'Maghrib',
    isha: 'Isha',
  },
  adhkar: {
    heading: 'Masnoon Adhkar & Du‘as',
    morning: 'Morning',
    evening: 'Evening',
    duas: 'Du‘as',
    tapToCount: 'Tap to count',
    completed: 'Completed',
    resetItem: 'Reset',
    resetGroup: 'Reset Section',
    doneCount: 'done',
  },
  calendar: {
    heading: 'Hijri Date & Worship Calendar',
    todayHijri: 'Today (Hijri)',
    sunnahFastLabel: 'Sunnah Fasting Days',
    mondayFast: 'Monday',
    thursdayFast: 'Thursday',
    ayyamBeed: 'Ayyam al-Beed (13–15)',
    namazStreakLabel: 'Full Namaz Streak',
    daysLabel: 'days',
    zikrTodayLabel: 'Today’s Zikr',
    legendPrayedAll: '5/5 Prayers',
    legendPartial: 'Partial',
    legendFast: 'Sunnah Fast',
    adjustHijriLabel: 'Hijri date adjustment',
    selectedDayHeading: 'Selected Day',
    noPrayersLogged: 'No prayers logged on this date.',
    prayersLogged: 'prayers completed',
  },
  voice: {
    voiceNotesOnly: 'Voice Notes',
    renameNote: 'Rename clip',
    renamePlaceholder: 'Clip name…',
    saveName: 'Save',
    speedLabel: 'Speed',
  },
  tags: {
    heartStateHeading: 'Heart State',
    tagsHeading: 'Tags',
    addTagPlaceholder: 'Add custom tag (e.g. patience)…',
    addTagBtn: 'Add',
    allStates: 'All states',
    allTags: 'All tags',
    insightsHeading: 'Reflection Patterns',
    topTagsLabel: 'Frequent tags',
    topStatesLabel: 'Heart states',
    clearTagFilters: 'Reset',
  },
  muhasabah: {
    ctaLabel: '2-Min Muhasabah',
    modalTitle: 'Nightly Muhasabah Check-in',
    modalSubtitle: 'Pause calmly before sleep. Take two quiet minutes with Allah Ta‘ala.',
    stepBlessing: '1. One blessing from today to thank Allah for',
    stepBlessingPlaceholder: 'Something small or big that brought mercy or ease…',
    stepSlip: '2. One slip or moment to seek forgiveness for',
    stepSlipPlaceholder: 'An honest note between you and Allah…',
    stepIntention: '3. One sincere intention for tomorrow',
    stepIntentionPlaceholder: 'A prayer, kindness, or habit to protect tomorrow…',
    savePrivateLabel: 'Keep this check-in private',
    saveCheckInBtn: 'Save Evening Check-in',
    completedTodayBadge: 'Done tonight',
    entryTitlePrefix: 'Nightly Muhasabah',
  },
  media: {
    photosHeading: 'Photo & Page Attachments',
    photosDesc: 'Attach photos of handwritten notes, book pages, or reminders (stored locally offline).',
    addPhotoBtn: 'Attach Photo',
    photoLimitNote: 'Up to 6 photos per reflection, compressed locally.',
    photoCaptionPlaceholder: 'Optional caption…',
    photoViewerTitle: 'Photo Preview',
    shareCardBtn: 'Share Card',
    quoteCardTitle: 'Shareable Quote Card',
    quoteCardDesc: 'Export this reflection as a clean image card.',
    themeLabel: 'Card Style',
    themeParchment: 'Alabaster',
    themeForest: 'Forest Pine',
    themeMidnight: 'Midnight',
    downloadCardBtn: 'Download PNG',
    nativeShareBtn: 'Share Image',
    cardSavedOk: 'Image card saved.',
  },
};

const UR: TrialPackStrings = {
  badge: 'روحانی ٹولز',
  packName: 'روحانی ساتھی',
  packSubtitle: 'نماز کے اوقات، قبلہ، سورۃ الکہف، مسنون اذکار، ہجری کیلنڈر، بیک اپ اور محاسبہ کے ٹولز۔',
  openHub: 'ٹولز کھولیں',
  closeHub: 'بند کریں',
  enabledLabel: 'فعال',
  disabledLabel: 'بند',
  manageInSettings: 'ٹولز کی ترتیبات',
  hubTabs: {
    overview: 'جائزہ',
    kahf: 'سورۃ الکہف',
    prayer: 'اوقات و قبلہ',
    adhkar: 'اذکار',
    calendar: 'ہجری کیلنڈر',
    backup: 'آٹو بیک اپ',
  },
  cards: {
    biometricTitle: 'فنگر پرنٹ / بایومیٹرک لاک اور شیلڈ',
    biometricDesc: 'نجی تحریروں اور وائس نوٹس کو بایومیٹرک سے محفوظ رکھیں اور حساس زمرے وِجٹ سے چھپائیں۔',
    autoBackupTitle: 'شیڈولڈ فولڈر / کلاؤڈ بیک اپ',
    autoBackupDesc: 'تحریروں، وائس نوٹس اور تصاویر کا خودکار بیک اپ محفوظ کریں۔',
    kahfTitle: 'سورۃ الکہف ریڈر',
    kahfDesc: 'عربی متن کے ساتھ اردو اور انگریزی ترجمہ پڑھیں اور کسی بھی آیت کو تدبر میں محفوظ کریں۔',
    prayerTitle: 'آف لائن نماز کے اوقات اور قبلہ',
    prayerDesc: 'آپ کے شہر کے مطابق نماز کے اوقات، اگلی نماز کی گنتی اور قبلہ کمپاس۔',
    adhkarTitle: 'صبح و شام کے مسنون اذکار',
    adhkarDesc: 'مستند اذکارِ صباح و مساء اور دعائیں ٹیپ کاؤنٹر کے ساتھ۔',
    calendarTitle: 'ہجری تاریخ اور ماہانہ کیلنڈر',
    calendarDesc: 'پیر، جمعرات اور ایامِ بیض کے روزوں کی نشاندہی اور نماز و ذکر کا تسلسل۔',
    muhasabahTitle: 'شبانہ محاسبہ چیک اِن',
    muhasabahDesc: 'رات 10 بجے کی رپورٹ کے ساتھ دو منٹ کا پُرسکون محاسبہ۔',
    quoteCardTitle: 'تصاویر اور خوبصورت کوٹ کارڈ',
    quoteCardDesc: 'صفحات کی تصاویر منسلک کریں اور پسندیدہ اسباق کو تصویر کارڈ میں محفوظ کریں۔',
  },
  biometric: {
    heading: 'فنگر پرنٹ / بایومیٹرک لاک',
    desc: 'نجی تحریروں کو پن کے ساتھ ساتھ اپنے فون کے فنگر پرنٹ یا چہرے کی شناخت سے کھولیں۔',
    enableBtn: 'بایومیٹرک فعال کریں',
    disableBtn: 'بایومیٹرک بند کریں',
    testBtn: 'آزمائیں',
    enabledStatus: 'اس ڈیوائس پر بایومیٹرک لاک فعال ہے۔',
    unsupported: 'اس براؤزر یا ڈیوائس پر بایومیٹرک دستیاب نہیں ہے۔ آپ کا پن لاک فعال رہے گا۔',
    registeredOk: 'بایومیٹرک لاک کامیابی سے فعال ہو گیا۔',
    verifyFailed: 'بایومیٹرک تصدیق مکمل نہ ہو سکی۔',
    unlockWithBiometric: 'بایومیٹرک سے کھولیں',
    lockVoiceNotesLabel: 'لاک ہونے پر وائس نوٹس چھپائیں',
    lockVoiceNotesDesc: 'نجی تحریریں ان لاک ہونے تک وائس نوٹ چلنے سے روکتا ہے۔',
    voiceLockedMessage: 'وائس نوٹ بند ہے — سننے کے لیے نجی حصہ کھولیں۔',
    widgetShieldHeading: 'حساس زمرے ہوم وِجٹ سے چھپائیں',
    widgetShieldDesc: 'منتخب زمرے ایپ یا اینڈرائیڈ ہوم وِجٹ پر کبھی ظاہر نہیں ہوں گے۔',
  },
  backup: {
    heading: 'خودکار شیڈولڈ بیک اپ',
    desc: 'اپنی تحریروں، عبادات کے ریکارڈ، وائس نوٹس اور تصاویر کا باقاعدہ بیک اپ رکھیں۔',
    frequencyLabel: 'آٹو بیک اپ وقفہ',
    freqOff: 'صرف دستی',
    freqDaily: 'روزانہ',
    freqWeekly: 'ہفتہ وار',
    chooseFolderBtn: 'بیک اپ فولڈر منتخب کریں',
    changeFolderBtn: 'فولڈر تبدیل کریں',
    folderConnected: 'منسلک فولڈر:',
    folderUnsupported: 'اس ڈیوائس میں براہ راست فولڈر محفوظ کرنا دستیاب نہیں ہے۔ مقررہ وقت پر ڈاؤن لوڈ کی یاد دہانی ملے گی۔',
    runNowBtn: 'ابھی بیک اپ بنائیں',
    lastBackupLabel: 'آخری بیک اپ:',
    neverBackedUp: 'ابھی کوئی بیک اپ نہیں بنا',
    dueBannerTitle: 'شیڈولڈ بیک اپ کا وقت ہو گیا ہے',
    dueBannerBody: 'اپنی تحریروں اور ریکارڈنگز کو محفوظ رکھنے کے لیے بیک اپ بنا لیں۔',
    dueBannerAction: 'ابھی محفوظ کریں',
    savedOk: 'بیک اپ کامیابی سے محفوظ ہو گیا۔',
    driveHeading: 'گوگل ڈرائیو کلاؤڈ سنک',
    driveDesc: 'گوگل ڈرائیو پر خودکار بیک اپ کے لیے گوگل اجازت درکار ہوتی ہے۔ فی الحال لوکل یا فولڈر بیک اپ استعمال کریں۔',
    driveBadge: 'اختیاری سیٹ اپ',
  },
  kahf: {
    heading: 'سورۃ الکہف',
    subheading: '110 آیات · ہر جمعہ کی تلاوت دو جمعوں کے درمیان نور ہے۔',
    fridayBanner: 'جمعہ کا مبارک وقت ہے — سورۃ الکہف کی تلاوت کریں۔',
    loadingFull: 'مکمل 110 آیات آف لائن محفوظ کرنے کے لیے ڈاؤن لوڈ ہو رہی ہیں…',
    showingOfflineCore: 'منتخب آیات دستیاب ہیں۔ انٹرنیٹ ہونے پر نیچے سے مکمل 110 آیات محفوظ کریں۔',
    loadedFullCount: 'تمام 110 آیات آف لائن پڑھنے کے لیے محفوظ ہیں۔',
    loadFullBtn: 'مکمل 110 آیات لائیں',
    showEn: 'English',
    showUr: 'اردو',
    showBoth: 'دونوں',
    searchPlaceholder: 'آیت نمبر یا لفظ تلاش کریں…',
    saveToTadabbur: 'تدبر میں محفوظ کریں',
    savedMarkDone: 'اس جمعہ کی تلاوت مکمل درج ہو گئی۔',
    markReadDone: 'جمعہ کی تلاوت مکمل نشان زد کریں',
    ayahLabel: 'آیت',
  },
  prayer: {
    heading: 'نماز کے اوقات اور قبلہ',
    nextPrayerLabel: 'اگلی نماز',
    cityLabel: 'مقام',
    useLocationBtn: 'میرا مقام استعمال کریں',
    locating: 'مقام تلاش ہو رہا ہے…',
    locationError: 'مقام کی اجازت نہیں ملی۔ براہ کرم فہرست سے شہر منتخب کریں۔',
    liveLocationToggle: 'لائیو GPS لوکیشن (خودکار اپ ڈیٹ)',
    liveLocationActive: 'لائیو GPS فعال ہے',
    liveLocationHint: 'سفر کے دوران نماز کے اوقات اور قبلہ خود بخود اپ ڈیٹ ہوں گے۔',
    citySearchPlaceholder: 'کوئی بھی شہر یا صوبہ تلاش کریں…',
    citySearchEmpty: 'کوئی شہر نہیں ملا۔ دوسرا نام لکھیں یا لائیو لوکیشن استعمال کریں۔',
    clearSearchLabel: 'تلاش صاف کریں',
    nearCityPrefix: 'قریب',
    methodLabel: 'طریقۂ حساب',
    schoolLabel: 'عصر کا مسلک',
    hanafi: 'حنفی',
    notifyToggle: 'نماز کے وقت یاد دہانی بینر اور اطلاع',
    qiblaHeading: 'قبلہ کی سمت',
    qiblaBearingLabel: 'شمال سے زاویہ',
    qiblaLiveCompass: 'لائیو کمپاس فعال ہے',
    qiblaEnableCompass: 'لائیو کمپاس چلائیں',
    qiblaStaticNote: 'فون کو سیدھا رکھ کر گھمائیں جب تک تیر اوپر والے نشان سے نہ مل جائے۔',
    qiblaArrowLegend: 'یہ تیر براہِ راست قبلہ (کعبہ شریف) کی سمت بتاتا ہے۔',
    qiblaAligned: 'قبلہ کی سمت درست ہے',
    qiblaTurnLeft: 'بائیں مڑیں',
    qiblaTurnRight: 'دائیں مڑیں',
    qiblaFacingLabel: 'موجودہ رخ',
    qiblaDistanceLabel: 'مکہ مکرمہ سے فاصلہ',
    qiblaRelativeSensorNote: 'درست شمال کے لیے فون کو 8 کی شکل میں ہلائیں۔',
    qiblaGpsAccuracyLabel: 'GPS درستگی',
    qiblaCalibrateLabel: 'مقناطیسی ایڈجسٹمنٹ',
    qiblaManualHeadingLabel: 'کمپاس کا رخ آزمائیں',
    fajr: 'فجر',
    sunrise: 'طلوع آفتاب',
    dhuhr: 'ظہر',
    asr: 'عصر',
    maghrib: 'مغرب',
    isha: 'عشاء',
  },
  adhkar: {
    heading: 'مسنون اذکار اور دعائیں',
    morning: 'صبح',
    evening: 'شام',
    duas: 'دعائیں',
    tapToCount: 'گننے کے لیے ٹیپ کریں',
    completed: 'مکمل',
    resetItem: 'دوبارہ',
    resetGroup: 'سیکشن صفر کریں',
    doneCount: 'مکمل',
  },
  calendar: {
    heading: 'ہجری تاریخ اور ماہانہ کیلنڈر',
    todayHijri: 'آج (ہجری)',
    sunnahFastLabel: 'مسنون روزوں کے ایام',
    mondayFast: 'پیر',
    thursdayFast: 'جمعرات',
    ayyamBeed: 'ایامِ بیض (13–15)',
    namazStreakLabel: 'مکمل نماز کا تسلسل',
    daysLabel: 'دن',
    zikrTodayLabel: 'آج کا ذکر',
    legendPrayedAll: '5/5 نمازیں',
    legendPartial: 'جزوی',
    legendFast: 'سنت روزہ',
    adjustHijriLabel: 'ہجری تاریخ ایڈجسٹمنٹ',
    selectedDayHeading: 'منتخب دن',
    noPrayersLogged: 'اس دن کوئی نماز درج نہیں ہوئی۔',
    prayersLogged: 'نمازیں مکمل',
  },
  voice: {
    voiceNotesOnly: 'وائس نوٹس',
    renameNote: 'نام بدلیں',
    renamePlaceholder: 'کلپ کا نام…',
    saveName: 'محفوظ',
    speedLabel: 'رفتار',
  },
  tags: {
    heartStateHeading: 'دل کی کیفیت',
    tagsHeading: 'ٹیگز',
    addTagPlaceholder: 'ٹیگ لکھیں (مثلاً صبر)…',
    addTagBtn: 'شامل کریں',
    allStates: 'تمام کیفیات',
    allTags: 'تمام ٹیگز',
    insightsHeading: 'تحریروں کے رجحانات',
    topTagsLabel: 'اہم ٹیگز',
    topStatesLabel: 'دل کی کیفیات',
    clearTagFilters: 'ری سیٹ',
  },
  muhasabah: {
    ctaLabel: '2 منٹ محاسبہ',
    modalTitle: 'شبانہ محاسبہ چیک اِن',
    modalSubtitle: 'سونے سے پہلے دو پُرسکون لمحے اللہ تعالیٰ کے ساتھ گزاریں۔',
    stepBlessing: '1۔ آج کی ایک نعمت جس پر اللہ کا شکر ہے',
    stepBlessingPlaceholder: 'کوئی چھوٹی یا بڑی رحمت یا آسانی…',
    stepSlip: '2۔ ایک لغزش جس پر استغفار کرنا ہے',
    stepSlipPlaceholder: 'آپ اور اللہ کے درمیان ایک سچی بات…',
    stepIntention: '3۔ کل کے لیے ایک مخلص نیت',
    stepIntentionPlaceholder: 'کل کون سی نماز، نیکی یا عادت بہتر کرنی ہے…',
    savePrivateLabel: 'اس محاسبے کو نجی رکھیں',
    saveCheckInBtn: 'محاسبہ محفوظ کریں',
    completedTodayBadge: 'آج مکمل',
    entryTitlePrefix: 'شبانہ محاسبہ',
  },
  media: {
    photosHeading: 'تصاویر اور صفحات',
    photosDesc: 'ہاتھ سے لکھے نوٹس یا کتاب کے صفحات کی تصاویر منسلک کریں (آف لائن محفوظ)۔',
    addPhotoBtn: 'تصویر لگائیں',
    photoLimitNote: 'ہر تحریر میں زیادہ سے زیادہ 6 تصاویر۔',
    photoCaptionPlaceholder: 'مختصر وضاحت…',
    photoViewerTitle: 'تصویر کا پیش نظارہ',
    shareCardBtn: 'کوٹ کارڈ',
    quoteCardTitle: 'خوبصورت کوٹ کارڈ',
    quoteCardDesc: 'اس تحریر کو صاف ستھری تصویر میں محفوظ یا شیئر کریں۔',
    themeLabel: 'کارڈ اسٹائل',
    themeParchment: 'الاباسٹر',
    themeForest: 'سبز پائن',
    themeMidnight: 'شب تاریک',
    downloadCardBtn: 'PNG ڈاؤن لوڈ',
    nativeShareBtn: 'تصویر شیئر کریں',
    cardSavedOk: 'کوٹ کارڈ محفوظ ہو گیا۔',
  },
};

export function getTrialPackTranslations(language: AppLanguage): TrialPackStrings {
  return language === 'ur' ? UR : EN;
}
