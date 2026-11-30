export type UserWebLanguage = 'id' | 'en' | 'ar' | 'zh' | 'ja' | 'ko';
export type UserWebTheme = 'dark' | 'light';
export type UserAccentTheme = 'cosmic' | 'emerald' | 'purple' | 'gold';
export type UserFontScale = 'compact' | 'normal' | 'large';
export type UserLayoutDensity = 'comfortable' | 'compact';
export type UserTargetTrack = 'utbk' | 'kedinasan' | 'both';

export interface UserWebSettings {
  language: UserWebLanguage;
  theme: UserWebTheme;
  accent: UserAccentTheme;
  fontScale: UserFontScale;
  layoutDensity: UserLayoutDensity;
  galaxyEffects: boolean;
  reducedMotion: boolean;
  highContrastCards: boolean;
  soundEffects: boolean;
  confettiEnabled: boolean;
  skipIntroSplash: boolean;
  defaultStudyTrack: UserTargetTrack;
}

export interface WebLanguageOption {
  id: UserWebLanguage;
  flag: string;
  shortCode: string;
  nativeLabel: string;
  indonesianLabel: string;
  dir: 'ltr' | 'rtl';
}

export const USER_WEB_LANGUAGES: WebLanguageOption[] = [
  {
    id: 'id',
    flag: '🇮🇩',
    shortCode: 'ID',
    nativeLabel: 'Bahasa Indonesia',
    indonesianLabel: 'Indonesia',
    dir: 'ltr',
  },
  {
    id: 'en',
    flag: '🇬🇧',
    shortCode: 'EN',
    nativeLabel: 'English',
    indonesianLabel: 'English',
    dir: 'ltr',
  },
  {
    id: 'ar',
    flag: '🇸🇦',
    shortCode: 'AR',
    nativeLabel: 'العربية',
    indonesianLabel: 'Arab',
    dir: 'rtl',
  },
  {
    id: 'zh',
    flag: '🇨🇳',
    shortCode: 'ZH',
    nativeLabel: '中文',
    indonesianLabel: 'China',
    dir: 'ltr',
  },
  {
    id: 'ja',
    flag: '🇯🇵',
    shortCode: 'JA',
    nativeLabel: '日本語',
    indonesianLabel: 'Jepang',
    dir: 'ltr',
  },
  {
    id: 'ko',
    flag: '🇰🇷',
    shortCode: 'KO',
    nativeLabel: '한국어',
    indonesianLabel: 'Korea',
    dir: 'ltr',
  },
];

export const STORAGE_KEY_USER_WEB_SETTINGS = 'hafiz_user_web_settings_v1';
export const STORAGE_KEY_LEGACY_THEME = 'hafiz_theme_v1';

export const DEFAULT_USER_WEB_SETTINGS: UserWebSettings = {
  language: 'id',
  theme: 'dark',
  accent: 'cosmic',
  fontScale: 'normal',
  layoutDensity: 'comfortable',
  galaxyEffects: true,
  reducedMotion: false,
  highContrastCards: false,
  soundEffects: true,
  confettiEnabled: true,
  skipIntroSplash: false,
  defaultStudyTrack: 'utbk',
};

export interface AccentThemeOption {
  id: UserAccentTheme;
  labelId: string;
  labelEn: string;
  descriptionId: string;
  descriptionEn: string;
  localized: Record<UserWebLanguage, { label: string; description: string }>;
  swatchClass: string;
}

export const USER_ACCENT_THEMES: AccentThemeOption[] = [
  {
    id: 'cosmic',
    labelId: 'Kosmik Biru',
    labelEn: 'Cosmic Blue',
    descriptionId: 'Biru langit, indigo & teal khas antariksa',
    descriptionEn: 'Sky blue, indigo & teal deep-space palette',
    localized: {
      id: { label: 'Kosmik Biru', description: 'Biru langit, indigo & teal khas antariksa' },
      en: { label: 'Cosmic Blue', description: 'Sky blue, indigo & teal deep-space palette' },
      ar: { label: 'أزرق كوني', description: 'درجات السماوي والنيلي والتركواز الهادئة' },
      zh: { label: '宇宙蓝', description: '星空蓝、靛青与青绿配色' },
      ja: { label: 'コズミックブルー', description: '空色・インディゴ・ティールの配色' },
      ko: { label: '코스믹 블루', description: '스카이 블루·인디고·틸 컬러 팔레트' },
    },
    swatchClass: 'from-sky-400 via-indigo-500 to-teal-400',
  },
  {
    id: 'emerald',
    labelId: 'Emerald Fokus',
    labelEn: 'Emerald Focus',
    descriptionId: 'Hijau zamrud segar untuk belajar tenang',
    descriptionEn: 'Fresh emerald & cyan tones for calm focus',
    localized: {
      id: { label: 'Emerald Fokus', description: 'Hijau zamrud segar untuk belajar tenang' },
      en: { label: 'Emerald Focus', description: 'Fresh emerald & cyan tones for calm focus' },
      ar: { label: 'زمردي هادئ', description: 'أخضر زمردي نقي للتركيز والطمأنينة' },
      zh: { label: '翡翠专注', description: '清新祖母绿助力平静高效学习' },
      ja: { label: 'エメラルド', description: '集中力を高める爽やかな深緑' },
      ko: { label: '에메랄드 포커스', description: '차분한 집중을 위한 선명한 에메랄드' },
    },
    swatchClass: 'from-emerald-400 via-teal-500 to-cyan-400',
  },
  {
    id: 'purple',
    labelId: 'Aurora Ungu',
    labelEn: 'Purple Aurora',
    descriptionId: 'Ungu violet elegan bernuansa kedinasan',
    descriptionEn: 'Royal purple & fuchsia aurora styling',
    localized: {
      id: { label: 'Aurora Ungu', description: 'Ungu violet elegan bernuansa kedinasan' },
      en: { label: 'Purple Aurora', description: 'Royal purple & fuchsia aurora styling' },
      ar: { label: 'شفق بنفسجي', description: 'بنفسجي ملكي أنيق بلمسة عصرية' },
      zh: { label: '极光紫', description: '典雅紫罗兰与极光渐变风格' },
      ja: { label: 'パープルオーロラ', description: '上品なバイオレットのオーロラ調' },
      ko: { label: '퍼플 오로라', description: '세련된 로열 퍼플 오로라 스타일' },
    },
    swatchClass: 'from-purple-400 via-fuchsia-500 to-indigo-400',
  },
  {
    id: 'gold',
    labelId: 'Emas Juara',
    labelEn: 'Champion Gold',
    descriptionId: 'Aksen emas hangat penuh semangat prestasi',
    descriptionEn: 'Warm amber & gold energetic highlights',
    localized: {
      id: { label: 'Emas Juara', description: 'Aksen emas hangat penuh semangat prestasi' },
      en: { label: 'Champion Gold', description: 'Warm amber & gold energetic highlights' },
      ar: { label: 'ذهبي متألق', description: 'لمسات ذهبية دافئة تبعث على التفوق' },
      zh: { label: '冠军金', description: '温暖琥珀金激发学习动力' },
      ja: { label: 'チャンピオンゴールド', description: '情熱を高める温かなゴールド' },
      ko: { label: '챔피언 골드', description: '성취감을 높이는 따뜻한 골드 포인트' },
    },
    swatchClass: 'from-amber-400 via-orange-500 to-yellow-400',
  },
];

export interface LocalizedUiStrings {
  navHome: string;
  navPortal: string;
  navCampus: string;
  navKedinasan: string;
  navLiveTeaching: string;
  navAbout: string;
  navGuide: string;
  navSettings: string;
  navMusic: string;
  navAvatar: string;
  navAuthSignIn: string;
  navAuthProfile: string;
  navLanguageLabel: string;
  themeDarkLabel: string;
  themeLightLabel: string;
  logoutLabel: string;
  heroQuickUtbk: string;
  heroQuickUtbkSub: string;
  heroQuickKedinasan: string;
  heroQuickKedinasanSub: string;
  heroEnterRoomCta: string;
  backHome: string;
  heroStep1Title: string;
  heroStep1Desc: string;
  heroStep2Title: string;
  heroStep2Desc: string;
  heroStep3Title: string;
  heroStep3Desc: string;
  enterRoomTitle: string;
  enterRoomSubtitle: string;
  quizLobbyLabel: string;
  accountTitle: string;
  accountDesc: string;
  googleSignInLabel: string;
  noGoogleLabel: string;
  createAccountLabel: string;
  passwordLoginLabel: string;
  playerNameLabel: string;
  playerNamePlaceholder: string;
  roomCodeLabel: string;
  roomCodePlaceholder: string;
  joinLobbyCta: string;
  howToPlayLabel: string;
  getAppLabel: string;
  appShortLabel: string;
  appMultiPlatform: string;
  appMultiPlatformDesc: string;
  installAppLabel: string;
  offlineMessage: string;
  spotifyTitle: string;
  spotifyTabPlayer: string;
  spotifyTabPlaylist: string;
  spotifyTabSearch: string;
  spotifyPlay: string;
  spotifyPause: string;
  spotifyQueue: string;
  spotifyTracksSuffix: string;
  spotifySearchPlaceholder: string;
  spotifySearchBtn: string;
  spotifyUrlLabel: string;
  spotifyLoadBtn: string;
  spotifySyncAccount: string;
  spotifyReadyPlay: string;
  footerAboutFounder: string;
  footerMaterials: string;
  footerModulesTka: string;
  heroTagline: string;
  heroTitle: string;
  heroDescription: string;
}

export const UI_TRANSLATIONS: Record<UserWebLanguage, LocalizedUiStrings> = {
  id: {
    navHome: 'Beranda',
    navPortal: 'Portal Belajar',
    navCampus: 'Analisis Kampus',
    navKedinasan: 'Kedinasan',
    navLiveTeaching: 'Live Teaching',
    navAbout: 'Tentang',
    navGuide: 'Panduan',
    navSettings: 'Pengaturan',
    navMusic: 'Musik',
    navAvatar: 'Avatar',
    navAuthSignIn: 'Masuk / Daftar',
    navAuthProfile: 'Profil',
    navLanguageLabel: 'Bahasa',
    themeDarkLabel: '🌙 Gelap',
    themeLightLabel: '☀️ Terang',
    logoutLabel: '🚪 Keluar',
    heroQuickUtbk: 'Analisis Kampus UTBK',
    heroQuickUtbkSub: 'Simulasi 7 Subtes PTN',
    heroQuickKedinasan: 'Analisis Kedinasan SKD',
    heroQuickKedinasanSub: 'TWK · TIU · TKP BKN',
    heroEnterRoomCta: '🚀 Masuk Lobi Kuis & Mulai Kuis',
    backHome: '← Beranda',
    heroStep1Title: 'Daftar & Profil',
    heroStep1Desc: 'Masuk dengan Google atau buat akun peserta dalam hitungan detik',
    heroStep2Title: 'Masuk Kode Room',
    heroStep2Desc: 'Bergabung ke Lobi Kuis real-time bersama peserta lain',
    heroStep3Title: 'Podium & Sertifikat',
    heroStep3Desc: 'Peringkat langsung & E-Sertifikat Islami resmi HD',
    enterRoomTitle: 'Masuk ke Room Kuis',
    enterRoomSubtitle: 'Lengkapi identitas peserta untuk memasuki Lobi Kuis',
    quizLobbyLabel: 'Lobi Kuis',
    accountTitle: 'Akun Peserta & Simpan Progres',
    accountDesc: 'Terhubung otomatis saat masuk, atau hubungkan manual dengan Google maupun Nama & Sandi.',
    googleSignInLabel: 'Masuk / Daftar Google',
    noGoogleLabel: 'Tanpa akun Google?',
    createAccountLabel: 'Buat Akun',
    passwordLoginLabel: 'Masuk Sandi',
    playerNameLabel: 'Nama Lengkap Peserta',
    playerNamePlaceholder: 'Contoh: Aisyah Putri / Hafiz',
    roomCodeLabel: 'Kode Room Kuis',
    roomCodePlaceholder: 'Masukkan kode dari Admin',
    joinLobbyCta: 'Gabung Lobi Kuis',
    howToPlayLabel: 'Cara Main',
    getAppLabel: 'Unduh App',
    appShortLabel: 'App',
    appMultiPlatform: 'Aplikasi Multi-Platform',
    appMultiPlatformDesc: 'Tersedia di Google Play, App Store, Microsoft Store & Mode Offline',
    installAppLabel: 'Pasang App',
    offlineMessage: 'Mode Offline — Data tersimpan lokal tetap aktif',
    spotifyTitle: 'Musik & Murottal Spotify',
    spotifyTabPlayer: 'Pemutar',
    spotifyTabPlaylist: 'Playlist',
    spotifyTabSearch: 'Cari',
    spotifyPlay: 'Putar',
    spotifyPause: 'Jeda',
    spotifyQueue: 'Antrean',
    spotifyTracksSuffix: 'lagu',
    spotifySearchPlaceholder: 'Cari murottal, nasyid, atau lagu fokus...',
    spotifySearchBtn: 'Cari',
    spotifyUrlLabel: 'Putar & Simpan Link Spotify (Playlist, Lagu, Album, Artis)',
    spotifyLoadBtn: 'Muat',
    spotifySyncAccount: 'Sinkronkan Akun Spotify (Opsional)',
    spotifyReadyPlay: 'Siap Putar',
    footerAboutFounder: 'Tentang Founder',
    footerMaterials: 'Materi X–XII',
    footerModulesTka: 'Modul TKA',
    heroTagline: 'Lobi Kuis Interaktif · Pilihan Ganda A–E · Pembahasan & E-Sertifikat',
    heroTitle: 'Belajar Seru & Kompetitif di Arena Kuis Hafiz Education',
    heroDescription:
      'Dandani avatar kamu dengan lebih dari 635+ pilihan baju, rok, celana, sepatu, gaya rambut, dan aksesoris, berinteraksi bersama teman di Lobi Kuis, kerjakan kuis interaktif, dan raih Sertifikat Digital HD!',
  },
  en: {
    navHome: 'Home',
    navPortal: 'Study Portal',
    navCampus: 'Campus Match',
    navKedinasan: 'Civil Service',
    navLiveTeaching: 'Live Teaching',
    navAbout: 'About',
    navGuide: 'Guide',
    navSettings: 'Settings',
    navMusic: 'Music',
    navAvatar: 'Avatar',
    navAuthSignIn: 'Sign In / Up',
    navAuthProfile: 'Profile',
    navLanguageLabel: 'Language',
    themeDarkLabel: '🌙 Dark',
    themeLightLabel: '☀️ Light',
    logoutLabel: '🚪 Sign Out',
    heroQuickUtbk: 'UTBK Campus Analyzer',
    heroQuickUtbkSub: '7-Subtest University Match',
    heroQuickKedinasan: 'SKD Kedinasan Analyzer',
    heroQuickKedinasanSub: 'TWK · TIU · TKP BKN',
    heroEnterRoomCta: '🚀 Enter Quiz Lobby & Start Quiz',
    backHome: '← Home',
    heroStep1Title: 'Sign In & Profile',
    heroStep1Desc: 'Continue via Google or create a student account in seconds',
    heroStep2Title: 'Enter Room Code',
    heroStep2Desc: 'Join the Quiz Lobby together in real-time',
    heroStep3Title: 'Podium & Certificate',
    heroStep3Desc: 'Live leaderboard & official HD Islamic E-Certificate',
    enterRoomTitle: 'Enter Quiz Room',
    enterRoomSubtitle: 'Complete your student identity to enter the Quiz Lobby',
    quizLobbyLabel: 'Quiz Lobby',
    accountTitle: 'Student Account & Progress Sync',
    accountDesc: 'Auto-connects on visit, or sign in manually with Google or Username & Password.',
    googleSignInLabel: 'Sign In with Google',
    noGoogleLabel: 'No Google account?',
    createAccountLabel: 'Create Account',
    passwordLoginLabel: 'Password Login',
    playerNameLabel: 'Student Full Name',
    playerNamePlaceholder: 'Example: Aisyah Putri / Hafiz',
    roomCodeLabel: 'Quiz Room Code',
    roomCodePlaceholder: 'Enter code from Admin',
    joinLobbyCta: 'Join Quiz Lobby',
    howToPlayLabel: 'How to Play',
    getAppLabel: 'Get App',
    appShortLabel: 'App',
    appMultiPlatform: 'Multi-Platform App',
    appMultiPlatformDesc: 'Available on Google Play, App Store, Microsoft Store & Offline PWA',
    installAppLabel: 'Install App',
    offlineMessage: 'Offline Mode — Locally cached data remains active',
    spotifyTitle: 'Spotify Music & Tilawah',
    spotifyTabPlayer: 'Player',
    spotifyTabPlaylist: 'Playlists',
    spotifyTabSearch: 'Search',
    spotifyPlay: 'Play',
    spotifyPause: 'Pause',
    spotifyQueue: 'Queue',
    spotifyTracksSuffix: 'tracks',
    spotifySearchPlaceholder: 'Search nasheed, tilawah, or study beats...',
    spotifySearchBtn: 'Search',
    spotifyUrlLabel: 'Play & Save Spotify Link (Playlist, Track, Album, Artist)',
    spotifyLoadBtn: 'Load',
    spotifySyncAccount: 'Sync Spotify Account (Optional)',
    spotifyReadyPlay: 'Ready',
    footerAboutFounder: 'About Founder',
    footerMaterials: 'Grade X–XII Materials',
    footerModulesTka: 'TKA Modules',
    heroTagline: 'Interactive Quiz Lobby · Multiple Choice A–E · Explanations & E-Certificate',
    heroTitle: 'Learn & Compete Together in Hafiz Education Quiz Arena',
    heroDescription:
      'Customize your avatar with 635+ outfits and accessories, interact with peers in the Quiz Lobby, complete interactive quizzes, and earn an official HD Islamic Digital Certificate!',
  },
  ar: {
    navHome: 'الرئيسية',
    navPortal: 'بوابة التعلم',
    navCampus: 'تحليل الجامعات',
    navKedinasan: 'الكليات الحكومية',
    navLiveTeaching: 'البث المباشر',
    navAbout: 'حول المنصة',
    navGuide: 'الدليل',
    navSettings: 'الإعدادات',
    navMusic: 'الموسيقى',
    navAvatar: 'الأفاتار',
    navAuthSignIn: 'دخول / تسجيل',
    navAuthProfile: 'الملف',
    navLanguageLabel: 'اللغة',
    themeDarkLabel: '🌙 داكن',
    themeLightLabel: '☀️ فاتح',
    logoutLabel: '🚪 خروج',
    heroQuickUtbk: 'محلل القبول الجامعي UTBK',
    heroQuickUtbkSub: 'محاكاة ٧ اختبارات فرعية',
    heroQuickKedinasan: 'محلل الكليات الحكومية SKD',
    heroQuickKedinasanSub: 'TWK · TIU · TKP BKN',
    heroEnterRoomCta: '🚀 دخول قاعة الاختبار والبدء',
    backHome: '→ الرئيسية',
    heroStep1Title: 'التسجيل والملف',
    heroStep1Desc: 'سجّل عبر جوجل أو أنشئ حساب طالب في ثوانٍ معدودة',
    heroStep2Title: 'أدخل رمز الغرفة',
    heroStep2Desc: 'انضم إلى قاعة الاختبار المباشر مع زملائك لحظياً',
    heroStep3Title: 'المنصة والشهادة',
    heroStep3Desc: 'ترتيب فوري وشهادة إلكترونية إسلامية عالية الدقة',
    enterRoomTitle: 'الدخول إلى غرفة الاختبار',
    enterRoomSubtitle: 'أكمل بياناتك للدخول إلى قاعة الاختبار التفاعلية',
    quizLobbyLabel: 'قاعة الاختبار',
    accountTitle: 'حساب الطالب وحفظ التقدم',
    accountDesc: 'يتصل تلقائياً أو يمكنك الدخول يدوياً عبر جوجل أو اسم المستخدم وكلمة المرور.',
    googleSignInLabel: 'الدخول بحساب جوجل',
    noGoogleLabel: 'ليس لديك حساب جوجل؟',
    createAccountLabel: 'إنشاء حساب',
    passwordLoginLabel: 'دخول بكلمة مرور',
    playerNameLabel: 'الاسم الكامل للطالب',
    playerNamePlaceholder: 'مثال: عائشة / حافظ',
    roomCodeLabel: 'رمز غرفة الاختبار',
    roomCodePlaceholder: 'أدخل الرمز من المشرف',
    joinLobbyCta: 'انضم لقاعة الاختبار',
    howToPlayLabel: 'طريقة اللعب',
    getAppLabel: 'تثبيت التطبيق',
    appShortLabel: 'تطبيق',
    appMultiPlatform: 'تطبيق متعدد المنصات',
    appMultiPlatformDesc: 'متاح على Google Play و App Store و Microsoft Store والوضع غير المتصل',
    installAppLabel: 'تثبيت التطبيق',
    offlineMessage: 'وضع عدم الاتصال — البيانات المحفوظة محلياً نشطة',
    spotifyTitle: 'تلاوات وموسيقى سبوتيفاي',
    spotifyTabPlayer: 'المشغّل',
    spotifyTabPlaylist: 'القوائم',
    spotifyTabSearch: 'بحث',
    spotifyPlay: 'تشغيل',
    spotifyPause: 'إيقاف',
    spotifyQueue: 'القائمة',
    spotifyTracksSuffix: 'مقاطع',
    spotifySearchPlaceholder: 'ابحث عن تلاوة أو نشيد أو موسيقى هادئة...',
    spotifySearchBtn: 'بحث',
    spotifyUrlLabel: 'تشغيل وحفظ رابط سبوتيفاي (قائمة، مقطع، ألبوم، فنان)',
    spotifyLoadBtn: 'تحميل',
    spotifySyncAccount: 'ربط حساب سبوتيفاي (اختياري)',
    spotifyReadyPlay: 'جاهز',
    footerAboutFounder: 'عن المؤسس',
    footerMaterials: 'مواد الصف ١٠-١٢',
    footerModulesTka: 'وحدات TKA',
    heroTagline: 'قاعة اختبار تفاعلية · اختبارات متعددة · شروحات وشهادات رقمية',
    heroTitle: 'تعلّم بمتعة وتنافس في ساحة اختبارات Hafiz Education',
    heroDescription:
      'صمّم شخصيتك الافتراضية بأكثر من ٦٣٥ خياراً، وتفاعل مع زملائك في قاعة الاختبار المباشر، وأنجز الاختبارات التفاعلية لتحصل على شهادة رقمية إسلامية عالية الدقة!',
  },
  zh: {
    navHome: '首页',
    navPortal: '学习门户',
    navCampus: '院校分析',
    navKedinasan: '公务员院校',
    navLiveTeaching: '直播课堂',
    navAbout: '关于',
    navGuide: '指南',
    navSettings: '设置',
    navMusic: '音乐',
    navAvatar: '虚拟形象',
    navAuthSignIn: '登录 / 注册',
    navAuthProfile: '个人资料',
    navLanguageLabel: '语言',
    themeDarkLabel: '🌙 深色',
    themeLightLabel: '☀️ 浅色',
    logoutLabel: '🚪 退出',
    heroQuickUtbk: 'UTBK 大学录取分析',
    heroQuickUtbkSub: '7大科目模拟匹配',
    heroQuickKedinasan: 'SKD 公务员院校分析',
    heroQuickKedinasanSub: 'TWK · TIU · TKP BKN',
    heroEnterRoomCta: '🚀 进入测验大厅并开始',
    backHome: '← 返回首页',
    heroStep1Title: '注册与资料',
    heroStep1Desc: '使用 Google 登录或几秒钟创建学员账号',
    heroStep2Title: '输入房间代码',
    heroStep2Desc: '与其他同学实时加入互动测验大厅',
    heroStep3Title: '领奖台与证书',
    heroStep3Desc: '实时排行榜与高清伊斯兰风格电子证书',
    enterRoomTitle: '进入测验房间',
    enterRoomSubtitle: '填写学员信息即可进入互动测验大厅',
    quizLobbyLabel: '测验大厅',
    accountTitle: '学员账号与进度同步',
    accountDesc: '访问时自动连接，或手动使用 Google 或用户名密码登录。',
    googleSignInLabel: 'Google 登录/注册',
    noGoogleLabel: '没有 Google 账号？',
    createAccountLabel: '创建账号',
    passwordLoginLabel: '密码登录',
    playerNameLabel: '学员姓名',
    playerNamePlaceholder: '例如：Aisyah / Hafiz',
    roomCodeLabel: '测验房间代码',
    roomCodePlaceholder: '输入管理员提供的代码',
    joinLobbyCta: '加入测验大厅',
    howToPlayLabel: '玩法说明',
    getAppLabel: '下载应用',
    appShortLabel: '应用',
    appMultiPlatform: '多平台应用',
    appMultiPlatformDesc: '支持 Google Play、App Store、Microsoft Store 及离线模式',
    installAppLabel: '安装应用',
    offlineMessage: '离线模式 — 本地缓存数据仍可正常使用',
    spotifyTitle: 'Spotify 音乐与诵经',
    spotifyTabPlayer: '播放器',
    spotifyTabPlaylist: '歌单',
    spotifyTabSearch: '搜索',
    spotifyPlay: '播放',
    spotifyPause: '暂停',
    spotifyQueue: '播放列表',
    spotifyTracksSuffix: '首',
    spotifySearchPlaceholder: '搜索古兰经诵读、纳希德或专注纯音乐...',
    spotifySearchBtn: '搜索',
    spotifyUrlLabel: '播放并保存 Spotify 链接（歌单、单曲、专辑、歌手）',
    spotifyLoadBtn: '加载',
    spotifySyncAccount: '同步 Spotify 账号（可选）',
    spotifyReadyPlay: '可播放',
    footerAboutFounder: '关于创始人',
    footerMaterials: 'X–XII 年级资料',
    footerModulesTka: 'TKA 课程模块',
    heroTagline: '互动测验大厅 · A–E 单选 · 详细解析与高清电子证书',
    heroTitle: '在 Hafiz Education 测验竞技场快乐学习与比拼',
    heroDescription:
      '使用 635+ 种服装与配饰装扮你的虚拟形象，在测验大厅与同伴实时互动，完成练习并赢得高清伊斯兰风格数字证书！',
  },
  ja: {
    navHome: 'ホーム',
    navPortal: '学習ポータル',
    navCampus: '大学分析',
    navKedinasan: '公務員試験',
    navLiveTeaching: 'ライブ授業',
    navAbout: '概要',
    navGuide: 'ガイド',
    navSettings: '設定',
    navMusic: '音楽',
    navAvatar: 'アバター',
    navAuthSignIn: 'ログイン / 登録',
    navAuthProfile: 'プロフィール',
    navLanguageLabel: '言語',
    themeDarkLabel: '🌙 ダーク',
    themeLightLabel: '☀️ ライト',
    logoutLabel: '🚪 ログアウト',
    heroQuickUtbk: 'UTBK 大学合格分析',
    heroQuickUtbkSub: '7科目シミュレーション',
    heroQuickKedinasan: 'SKD 公務員試験分析',
    heroQuickKedinasanSub: 'TWK · TIU · TKP BKN',
    heroEnterRoomCta: '🚀 クイズロビーへ入る',
    backHome: '← ホームへ',
    heroStep1Title: '登録とプロフィール',
    heroStep1Desc: 'Googleでログイン、または数秒でアカウントを作成',
    heroStep2Title: 'ルームコード入力',
    heroStep2Desc: 'リアルタイムのクイズロビーにみんなで参加',
    heroStep3Title: '表彰台と認定証',
    heroStep3Desc: 'リアルタイム順位＆高画質イスラム風電子証明書',
    enterRoomTitle: 'クイズルームへ入る',
    enterRoomSubtitle: '学習者情報を入力してクイズロビーに参加しましょう',
    quizLobbyLabel: 'クイズロビー',
    accountTitle: 'アカウント・学習記録保存',
    accountDesc: '自動接続、またはGoogle・ユーザー名とパスワードでログインできます。',
    googleSignInLabel: 'Google で続行',
    noGoogleLabel: 'Googleアカウントがない場合',
    createAccountLabel: '新規作成',
    passwordLoginLabel: 'パスワード認証',
    playerNameLabel: '受講者氏名',
    playerNamePlaceholder: '例：Aisyah / Hafiz',
    roomCodeLabel: 'クイズルームコード',
    roomCodePlaceholder: '管理者からのコードを入力',
    joinLobbyCta: 'ロビーに参加',
    howToPlayLabel: '遊び方',
    getAppLabel: 'アプリ入手',
    appShortLabel: 'アプリ',
    appMultiPlatform: 'マルチプラットフォーム対応',
    appMultiPlatformDesc: 'Google Play・App Store・Microsoft Store・オフラインPWA対応',
    installAppLabel: 'インストール',
    offlineMessage: 'オフラインモード — 保存済みデータは引き続き利用可能です',
    spotifyTitle: 'Spotify 音楽・クルアーン朗誦',
    spotifyTabPlayer: 'プレーヤー',
    spotifyTabPlaylist: 'プレイリスト',
    spotifyTabSearch: '検索',
    spotifyPlay: '再生',
    spotifyPause: '一時停止',
    spotifyQueue: '再生キュー',
    spotifyTracksSuffix: '曲',
    spotifySearchPlaceholder: '朗誦、ナシード、集中用BGMを検索...',
    spotifySearchBtn: '検索',
    spotifyUrlLabel: 'Spotifyリンクを再生・保存（プレイリスト・曲・アルバム）',
    spotifyLoadBtn: '読込',
    spotifySyncAccount: 'Spotifyアカウント連携（任意）',
    spotifyReadyPlay: '再生可能',
    footerAboutFounder: '創設者について',
    footerMaterials: '高校1〜3年教材',
    footerModulesTka: 'TKA モジュール',
    heroTagline: 'インタラクティブクイズロビー · 解説付き演習 · 高画質電子証明書',
    heroTitle: 'Hafiz Education クイズアリーナで楽しく競い学ぼう',
    heroDescription:
      '635種類以上の衣装やアクセサリーでアバターを着せ替え、ロビーで仲間と交流しながらクイズに挑戦して、公式HDデジタル証明書を獲得しましょう！',
  },
  ko: {
    navHome: '홈',
    navPortal: '학습 포털',
    navCampus: '대학 분석',
    navKedinasan: '공무원 시험',
    navLiveTeaching: '라이브 수업',
    navAbout: '소개',
    navGuide: '가이드',
    navSettings: '설정',
    navMusic: '음악',
    navAvatar: '아바타',
    navAuthSignIn: '로그인 / 가입',
    navAuthProfile: '프로필',
    navLanguageLabel: '언어',
    themeDarkLabel: '🌙 다크',
    themeLightLabel: '☀️ 라이트',
    logoutLabel: '🚪 로그아웃',
    heroQuickUtbk: 'UTBK 대학 합격 분석',
    heroQuickUtbkSub: '7개 영역 모의 매칭',
    heroQuickKedinasan: 'SKD 공무원 시험 분석',
    heroQuickKedinasanSub: 'TWK · TIU · TKP BKN',
    heroEnterRoomCta: '🚀 퀴즈 로비 입장 및 시작',
    backHome: '← 홈으로',
    heroStep1Title: '가입 및 프로필',
    heroStep1Desc: 'Google 로그인 또는 몇 초 만에 학습자 계정 생성',
    heroStep2Title: '룸 코드 입력',
    heroStep2Desc: '다른 학생들과 실시간 퀴즈 로비에 함께 참여하세요',
    heroStep3Title: '시상대 및 인증서',
    heroStep3Desc: '실시간 순위표 & 고화질 이슬람 스타일 전자 수료증',
    enterRoomTitle: '퀴즈 룸 입장',
    enterRoomSubtitle: '퀴즈 로비에 입장하려면 학생 정보를 입력하세요',
    quizLobbyLabel: '퀴즈 로비',
    accountTitle: '학습자 계정 및 진도 동기화',
    accountDesc: '방문 시 자동 연결되며 Google 또는 아이디·비밀번호로 로그인할 수 있습니다.',
    googleSignInLabel: 'Google 로그인',
    noGoogleLabel: 'Google 계정이 없나요?',
    createAccountLabel: '계정 만들기',
    passwordLoginLabel: '비밀번호 로그인',
    playerNameLabel: '학생 성명',
    playerNamePlaceholder: '예: Aisyah / Hafiz',
    roomCodeLabel: '퀴즈 룸 코드',
    roomCodePlaceholder: '관리자에게 받은 코드 입력',
    joinLobbyCta: '퀴즈 로비 참여',
    howToPlayLabel: '참여 방법',
    getAppLabel: '앱 설치',
    appShortLabel: '앱',
    appMultiPlatform: '멀티 플랫폼 앱',
    appMultiPlatformDesc: 'Google Play, App Store, Microsoft Store 및 오프라인 모드 지원',
    installAppLabel: '앱 설치',
    offlineMessage: '오프라인 모드 — 로컬에 저장된 데이터가 계속 유지됩니다',
    spotifyTitle: 'Spotify 음악 및 낭송',
    spotifyTabPlayer: '플레이어',
    spotifyTabPlaylist: '재생목록',
    spotifyTabSearch: '검색',
    spotifyPlay: '재생',
    spotifyPause: '일시정지',
    spotifyQueue: '대기열',
    spotifyTracksSuffix: '곡',
    spotifySearchPlaceholder: '꾸란 낭송, 나시드 또는 집중 음악 검색...',
    spotifySearchBtn: '검색',
    spotifyUrlLabel: 'Spotify 링크 재생 및 저장 (플레이리스트·트랙·앨범)',
    spotifyLoadBtn: '불러오기',
    spotifySyncAccount: 'Spotify 계정 연동 (선택)',
    spotifyReadyPlay: '재생 가능',
    footerAboutFounder: '설립자 소개',
    footerMaterials: '고1–3 학습 자료',
    footerModulesTka: 'TKA 모듈',
    heroTagline: '인터랙티브 퀴즈 로비 · A–E 객관식 · 해설 및 고화질 전자 수료증',
    heroTitle: 'Hafiz Education 퀴즈 아레나에서 즐겁게 배우고 경쟁하세요',
    heroDescription:
      '635가지 이상의 의상과 액세서리로 아바타를 꾸미고, 퀴즈 로비에서 친구들과 실시간으로 소통하며 퀴즈를 풀어 공식 HD 디지털 수료증을 획득하세요!',
  },
};

export function sanitizeUserWebSettings(
  raw: Partial<UserWebSettings> | null | undefined,
  legacyTheme?: string | null
): UserWebSettings {
  const input = raw ?? {};
  const validLangs: UserWebLanguage[] = ['id', 'en', 'ar', 'zh', 'ja', 'ko'];
  const validThemes: UserWebTheme[] = ['dark', 'light'];
  const validAccents: UserAccentTheme[] = ['cosmic', 'emerald', 'purple', 'gold'];
  const validScales: UserFontScale[] = ['compact', 'normal', 'large'];
  const validDensities: UserLayoutDensity[] = ['comfortable', 'compact'];
  const validTracks: UserTargetTrack[] = ['utbk', 'kedinasan', 'both'];

  let theme: UserWebTheme = DEFAULT_USER_WEB_SETTINGS.theme;
  if (validThemes.includes(input.theme as UserWebTheme)) {
    theme = input.theme as UserWebTheme;
  } else if (legacyTheme === 'light' || legacyTheme === 'dark') {
    theme = legacyTheme;
  }

  return {
    language: validLangs.includes(input.language as UserWebLanguage)
      ? (input.language as UserWebLanguage)
      : DEFAULT_USER_WEB_SETTINGS.language,
    theme,
    accent: validAccents.includes(input.accent as UserAccentTheme)
      ? (input.accent as UserAccentTheme)
      : DEFAULT_USER_WEB_SETTINGS.accent,
    fontScale: validScales.includes(input.fontScale as UserFontScale)
      ? (input.fontScale as UserFontScale)
      : DEFAULT_USER_WEB_SETTINGS.fontScale,
    layoutDensity: validDensities.includes(input.layoutDensity as UserLayoutDensity)
      ? (input.layoutDensity as UserLayoutDensity)
      : DEFAULT_USER_WEB_SETTINGS.layoutDensity,
    galaxyEffects:
      typeof input.galaxyEffects === 'boolean'
        ? input.galaxyEffects
        : DEFAULT_USER_WEB_SETTINGS.galaxyEffects,
    reducedMotion:
      typeof input.reducedMotion === 'boolean'
        ? input.reducedMotion
        : DEFAULT_USER_WEB_SETTINGS.reducedMotion,
    highContrastCards:
      typeof input.highContrastCards === 'boolean'
        ? input.highContrastCards
        : DEFAULT_USER_WEB_SETTINGS.highContrastCards,
    soundEffects:
      typeof input.soundEffects === 'boolean'
        ? input.soundEffects
        : DEFAULT_USER_WEB_SETTINGS.soundEffects,
    confettiEnabled:
      typeof input.confettiEnabled === 'boolean'
        ? input.confettiEnabled
        : DEFAULT_USER_WEB_SETTINGS.confettiEnabled,
    skipIntroSplash:
      typeof input.skipIntroSplash === 'boolean'
        ? input.skipIntroSplash
        : DEFAULT_USER_WEB_SETTINGS.skipIntroSplash,
    defaultStudyTrack: validTracks.includes(input.defaultStudyTrack as UserTargetTrack)
      ? (input.defaultStudyTrack as UserTargetTrack)
      : DEFAULT_USER_WEB_SETTINGS.defaultStudyTrack,
  };
}

export function getFontScalePx(scale: UserFontScale): number {
  if (scale === 'compact') return 15;
  if (scale === 'large') return 17.5;
  return 16;
}

export function loadUserWebSettings(): UserWebSettings {
  try {
    const rawStr = localStorage.getItem(STORAGE_KEY_USER_WEB_SETTINGS);
    const legacyTheme = localStorage.getItem(STORAGE_KEY_LEGACY_THEME);
    if (!rawStr) {
      return sanitizeUserWebSettings(null, legacyTheme);
    }
    const parsed = JSON.parse(rawStr) as Partial<UserWebSettings>;
    return sanitizeUserWebSettings(parsed, legacyTheme);
  } catch {
    return { ...DEFAULT_USER_WEB_SETTINGS };
  }
}

export function saveUserWebSettings(settings: UserWebSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY_USER_WEB_SETTINGS, JSON.stringify(settings));
    localStorage.setItem(STORAGE_KEY_LEGACY_THEME, settings.theme);
  } catch {
    // ignore storage quota
  }
}

export function applyUserWebSettingsToDom(settings: UserWebSettings): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.lang = settings.language;
  root.dir = settings.language === 'ar' ? 'rtl' : 'ltr';
  root.setAttribute('data-theme', settings.theme);
  root.setAttribute('data-accent', settings.accent);
  root.setAttribute('data-contrast', settings.highContrastCards ? 'high' : 'glass');
  root.setAttribute('data-density', settings.layoutDensity);
  root.setAttribute('data-motion', settings.reducedMotion ? 'reduced' : 'full');
  root.style.fontSize = `${getFontScalePx(settings.fontScale)}px`;
}

/**
 * Normalize legacy Firestore copy that might still contain "Lobi 3D" or "Karakter 3D"
 * so all visitors consistently see "Lobi Kuis" and "Avatar".
 */
export function sanitizeLegacySiteCopy(text: string): string {
  return text
    .replace(/Lobi\s+Kampus\s+3D/gi, 'Lobi Kuis')
    .replace(/Lobi\s+Alien\s+3D/gi, 'Lobi Kuis')
    .replace(/Lobi\s+3D/gi, 'Lobi Kuis')
    .replace(/Arena\s+Kuis\s+3D/gi, 'Arena Kuis')
    .replace(/Karakter\s+Manusia\s+3D/g, 'Avatar')
    .replace(/karakter\s+manusia\s+3D/gi, 'avatar')
    .replace(/Karakter\s+3D/g, 'Avatar')
    .replace(/karakter\s+3D/gi, 'avatar')
    .replace(/Alien\s+3D/gi, 'Avatar')
    .replace(/Avatar\s+3D/gi, 'Avatar')
    .replace(/Kostum\s+3D/gi, 'Kostum Avatar');
}
