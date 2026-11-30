import React, { useState } from 'react';
import {
  DEFAULT_USER_WEB_SETTINGS,
  USER_ACCENT_THEMES,
  USER_WEB_LANGUAGES,
  type UserFontScale,
  type UserLayoutDensity,
  type UserTargetTrack,
  type UserWebLanguage,
  type UserWebSettings,
} from '../utils/webSettings';
import { PWAInstallButton } from './PWAInstallButton';

interface WebSettingsModalProps {
  open: boolean;
  settings: UserWebSettings;
  playerName: string;
  playStoreUrl?: string;
  appStoreUrl?: string;
  microsoftStoreUrl?: string;
  microsoftStoreId?: string;
  onChangeSettings: (next: UserWebSettings) => void;
  onChangePlayerName: (name: string) => void;
  onResetDefaults: () => void;
  onClose: () => void;
}

type SettingsTab = 'all' | 'language-profile' | 'appearance' | 'experience';

interface SettingsModalCopy {
  subtitle: string;
  title: string;
  closeLabel: string;
  tabAll: string;
  tabLangProfile: string;
  tabAppearance: string;
  tabExperience: string;
  langSectionTitle: string;
  appliesImmediately: string;
  interfaceLangLabel: string;
  displayNameLabel: string;
  displayNamePlaceholder: string;
  studyTrackLabel: string;
  trackUtbk: string;
  trackKedinasan: string;
  trackBoth: string;
  appearanceSectionTitle: string;
  perDeviceLabel: string;
  darkModeTitle: string;
  darkModeDesc: string;
  lightModeTitle: string;
  lightModeDesc: string;
  accentLabel: string;
  textSizeLabel: string;
  sizeSmall: string;
  sizeNormal: string;
  sizeLarge: string;
  spacingLabel: string;
  spacingComfortable: string;
  spacingCompact: string;
  effectsSectionTitle: string;
  galaxyTitle: string;
  galaxyDesc: string;
  motionTitle: string;
  motionDesc: string;
  contrastTitle: string;
  contrastDesc: string;
  soundTitle: string;
  soundDesc: string;
  confettiTitle: string;
  confettiDesc: string;
  splashTitle: string;
  splashDesc: string;
  pwaTitle: string;
  pwaDesc: string;
  resetDefault: string;
  savedAuto: string;
  doneBtn: string;
}

const SETTINGS_COPY: Record<UserWebLanguage, SettingsModalCopy> = {
  id: {
    subtitle: 'Preferensi Web Pribadi',
    title: '⚙️ Pengaturan Web Anda',
    closeLabel: 'Tutup pengaturan',
    tabAll: 'Semua',
    tabLangProfile: 'Bahasa & Profil',
    tabAppearance: 'Tampilan & Tata Letak',
    tabExperience: 'Efek, Suara & Lainnya',
    langSectionTitle: '🌐 Bahasa & Profil Pengguna',
    appliesImmediately: 'Aktif langsung',
    interfaceLangLabel: 'Bahasa Antarmuka Web (6 Bahasa)',
    displayNameLabel: 'Nama Tampilan Anda',
    displayNamePlaceholder: 'Masukkan nama panggilan...',
    studyTrackLabel: 'Fokus Jalur Studi Utama',
    trackUtbk: '🎯 PTN (UTBK)',
    trackKedinasan: '🏛️ Kedinasan',
    trackBoth: '✨ Keduanya',
    appearanceSectionTitle: '🎨 Tampilan, Tema & Tata Letak',
    perDeviceLabel: 'Khusus perangkat Anda',
    darkModeTitle: 'Mode Gelap Islami',
    darkModeDesc: 'Nyaman di mata dengan nuansa zamrud & emas',
    lightModeTitle: 'Mode Terang Cerah',
    lightModeDesc: 'Latar cerah bersih untuk belajar siang',
    accentLabel: 'Warna Aksen Antarmuka',
    textSizeLabel: 'Ukuran Teks Web',
    sizeSmall: 'Kecil',
    sizeNormal: 'Normal',
    sizeLarge: 'Besar',
    spacingLabel: 'Kepadatan Tata Letak',
    spacingComfortable: 'Nyaman',
    spacingCompact: 'Kompak',
    effectsSectionTitle: '✨ Efek Visual, Suara & Lain-Lain',
    galaxyTitle: 'Latar Belakang Islami, Lentera & Bintang',
    galaxyDesc: 'Matikan jika ingin latar polos yang tenang & hemat baterai',
    motionTitle: 'Kurangi Gerak & Animasi',
    motionDesc: 'Menghentikan animasi lentera, ornamen & gerak di seluruh halaman',
    contrastTitle: 'Kartu Kontras Tinggi (Lebih Tegas)',
    contrastDesc: 'Mengurangi transparansi kaca agar teks soal lebih jelas dibaca',
    soundTitle: 'Efek Suara Kuis & Hitungan Mundur',
    soundDesc: 'Suara bip hitungan mundur saat admin memulai kuis di lobi',
    confettiTitle: 'Efek Konfeti Selebrasi Juara',
    confettiDesc: 'Efek konfeti meriah saat menyelesaikan ujian/try out',
    splashTitle: 'Lewati Layar Pembuka Otomatis',
    splashDesc: 'Langsung masuk ke beranda tanpa menunggu animasi intro awal',
    pwaTitle: 'Download Aplikasi Web (PWA)',
    pwaDesc: 'Pasang HafizEdu ke HP Android, iPhone, atau desktop agar bisa dibuka layaknya aplikasi.',
    resetDefault: 'Reset ke Awal',
    savedAuto: 'Tersimpan otomatis di perangkat Anda',
    doneBtn: 'Selesai',
  },
  en: {
    subtitle: 'Personal Web Preferences',
    title: '⚙️ Customize Your Web Experience',
    closeLabel: 'Close settings',
    tabAll: 'All Settings',
    tabLangProfile: 'Language & Profile',
    tabAppearance: 'Appearance & Layout',
    tabExperience: 'Effects, Audio & More',
    langSectionTitle: '🌐 Language & Student Profile',
    appliesImmediately: 'Applies immediately',
    interfaceLangLabel: 'Web Interface Language (6 Languages)',
    displayNameLabel: 'Display Name',
    displayNamePlaceholder: 'Enter your name...',
    studyTrackLabel: 'Default Campus Analysis Target',
    trackUtbk: '🎯 UTBK PTN',
    trackKedinasan: '🏛️ Civil Service',
    trackBoth: '✨ Both Tracks',
    appearanceSectionTitle: '🎨 Appearance, Theme & Typography',
    perDeviceLabel: 'Per-device styling',
    darkModeTitle: 'Islamic Dark Mode',
    darkModeDesc: 'Comfortable night emerald & gold contrast',
    lightModeTitle: 'Bright Noor Light Mode',
    lightModeDesc: 'Crisp daylight study mode',
    accentLabel: 'Color Accent Theme',
    textSizeLabel: 'Text Size',
    sizeSmall: 'Small',
    sizeNormal: 'Normal',
    sizeLarge: 'Large',
    spacingLabel: 'Layout Spacing',
    spacingComfortable: 'Spacious',
    spacingCompact: 'Compact',
    effectsSectionTitle: '✨ Visual Effects, Audio & Preferences',
    galaxyTitle: 'Islamic Ornaments, Lanterns & Starlight',
    galaxyDesc: 'Turn off for a clean minimal background and battery saving',
    motionTitle: 'Reduce Motion & Animations',
    motionDesc: 'Pauses swinging lanterns, mandalas & animations across the site',
    contrastTitle: 'High-Contrast Solid Cards',
    contrastDesc: 'Makes card backgrounds less transparent for sharper reading',
    soundTitle: 'Quiz & Countdown Sound Effects',
    soundDesc: 'Audio cues during lobby countdown and quiz start',
    confettiTitle: 'Celebration Confetti Effects',
    confettiDesc: 'Particle bursts when finishing a quiz or starting a match',
    splashTitle: 'Skip Startup Intro Splash',
    splashDesc: 'Open directly to the main page on next visit',
    pwaTitle: 'Install Web App (Offline-Ready)',
    pwaDesc: 'Install HafizEdu onto your phone or desktop home screen.',
    resetDefault: 'Reset to Default',
    savedAuto: 'Saved automatically in your browser',
    doneBtn: 'Done',
  },
  ar: {
    subtitle: 'تفضيلات الموقع الشخصية',
    title: '⚙️ إعدادات المنصة واللغة',
    closeLabel: 'إغلاق الإعدادات',
    tabAll: 'الكل',
    tabLangProfile: 'اللغة والملف',
    tabAppearance: 'المظهر والتنسيق',
    tabExperience: 'المؤثرات والصوت',
    langSectionTitle: '🌐 اللغة والملف الشخصي للطالب',
    appliesImmediately: 'يُطبّق فوراً',
    interfaceLangLabel: 'لغة واجهة الموقع (٦ لغات)',
    displayNameLabel: 'اسم العرض',
    displayNamePlaceholder: 'أدخل اسمك...',
    studyTrackLabel: 'المسار الدراسي المفضل',
    trackUtbk: '🎯 الجامعات UTBK',
    trackKedinasan: '🏛️ الكليات الحكومية',
    trackBoth: '✨ كلاهما',
    appearanceSectionTitle: '🎨 المظهر والسمة والخطوط',
    perDeviceLabel: 'حفظ خاص بهذا الجهاز',
    darkModeTitle: 'الوضع الليلي الإسلامي',
    darkModeDesc: 'مريح للعين بدرجات الزمرد والذهب',
    lightModeTitle: 'الوضع النهاري المشرق',
    lightModeDesc: 'خلفية مضيئة ونقية للدراسة نهاراً',
    accentLabel: 'لون التمييز',
    textSizeLabel: 'حجم النص',
    sizeSmall: 'صغير',
    sizeNormal: 'عادي',
    sizeLarge: 'كبير',
    spacingLabel: 'تباعد الواجهة',
    spacingComfortable: 'مريح',
    spacingCompact: 'مضغوط',
    effectsSectionTitle: '✨ المؤثرات البصرية والصوتية',
    galaxyTitle: 'الزخارف الإسلامية والفوانيس والنجوم',
    galaxyDesc: 'أوقفها للحصول على خلفية هادئة وتوفير البطارية',
    motionTitle: 'تقليل الحركة والرسوم المتحركة',
    motionDesc: 'إيقاف حركة الفوانيس والزخارف في جميع الصفحات',
    contrastTitle: 'بطاقات عالية التباين',
    contrastDesc: 'تقليل الشفافية لقراءة الأسئلة بوضوح أعلى',
    soundTitle: 'المؤثرات الصوتية للاختبار',
    soundDesc: 'تنبيهات صوتية للعد التنازلي وبدء المسابقة',
    confettiTitle: 'مؤثرات الاحتفال عند الفوز',
    confettiDesc: 'قصاصات احتفالية عند إنهاء الاختبار',
    splashTitle: 'تخطي شاشة الترحيب التلقائية',
    splashDesc: 'الدخول مباشرة إلى الصفحة الرئيسية',
    pwaTitle: 'تثبيت تطبيق الويب (PWA)',
    pwaDesc: 'ثبّت HafizEdu على هاتفك أو جهازك للوصول السريع.',
    resetDefault: 'إعادة للافتراضي',
    savedAuto: 'يُحفظ تلقائياً على جهازك',
    doneBtn: 'تم',
  },
  zh: {
    subtitle: '个人网页偏好设置',
    title: '⚙️ 网页与语言设置',
    closeLabel: '关闭设置',
    tabAll: '全部设置',
    tabLangProfile: '语言与资料',
    tabAppearance: '外观与布局',
    tabExperience: '动效与音效',
    langSectionTitle: '🌐 界面语言与个人资料',
    appliesImmediately: '立即生效',
    interfaceLangLabel: '网页界面语言（6 种语言）',
    displayNameLabel: '显示名称',
    displayNamePlaceholder: '请输入您的昵称...',
    studyTrackLabel: '默认升学分析方向',
    trackUtbk: '🎯 UTBK 大学',
    trackKedinasan: '🏛️ 公务员院校',
    trackBoth: '✨ 全部',
    appearanceSectionTitle: '🎨 外观主题与排版',
    perDeviceLabel: '仅保存在当前设备',
    darkModeTitle: '伊斯兰翡翠深色模式',
    darkModeDesc: '护眼翡翠绿与金色夜间对比',
    lightModeTitle: '明亮日间模式',
    lightModeDesc: '清爽透亮，适合白天高效学习',
    accentLabel: '主题强调色',
    textSizeLabel: '字体大小',
    sizeSmall: '较小',
    sizeNormal: '标准',
    sizeLarge: '较大',
    spacingLabel: '页面间距',
    spacingComfortable: '宽松',
    spacingCompact: '紧凑',
    effectsSectionTitle: '✨ 视觉动效、音效与其他',
    galaxyTitle: '伊斯兰纹样、灯笼与星光背景',
    galaxyDesc: '关闭可获得纯色背景并节省电量',
    motionTitle: '减少动态效果',
    motionDesc: '暂停全站灯笼摇曳与装饰动画',
    contrastTitle: '高对比度卡片',
    contrastDesc: '降低透明感，让题目文字更清晰易读',
    soundTitle: '测验与倒计时音效',
    soundDesc: '大厅倒计时和开始测验时的提示音',
    confettiTitle: '获胜庆祝彩带动效',
    confettiDesc: '完成测验或模拟考时的庆祝粒子效果',
    splashTitle: '跳过开屏动画',
    splashDesc: '下次访问直接进入主页',
    pwaTitle: '安装网页应用（支持离线）',
    pwaDesc: '将 HafizEdu 安装到手机或电脑桌面，随时像原生应用一样打开。',
    resetDefault: '恢复默认',
    savedAuto: '已自动保存至您的设备',
    doneBtn: '完成',
  },
  ja: {
    subtitle: '個人ウェブ設定',
    title: '⚙️ ウェブ・言語設定',
    closeLabel: '設定を閉じる',
    tabAll: 'すべて',
    tabLangProfile: '言語とプロフィール',
    tabAppearance: '外観とレイアウト',
    tabExperience: '演出・サウンド',
    langSectionTitle: '🌐 言語とユーザープロフィール',
    appliesImmediately: '即時反映',
    interfaceLangLabel: '表示言語（6言語対応）',
    displayNameLabel: '表示名',
    displayNamePlaceholder: 'お名前を入力...',
    studyTrackLabel: 'メイン学習ターゲット',
    trackUtbk: '🎯 UTBK 大学',
    trackKedinasan: '🏛️ 公務員試験',
    trackBoth: '✨ 両方',
    appearanceSectionTitle: '🎨 外観・テーマ・文字サイズ',
    perDeviceLabel: 'この端末に保存',
    darkModeTitle: 'イスラーム風ダークモード',
    darkModeDesc: '目に優しい深緑とゴールドの夜間配色',
    lightModeTitle: 'ライトモード',
    lightModeDesc: '昼間の学習に最適な明るいデザイン',
    accentLabel: 'アクセントカラー',
    textSizeLabel: '文字サイズ',
    sizeSmall: '小',
    sizeNormal: '標準',
    sizeLarge: '大',
    spacingLabel: 'レイアウト余白',
    spacingComfortable: 'ゆったり',
    spacingCompact: 'コンパクト',
    effectsSectionTitle: '✨ アニメーション・音声・その他',
    galaxyTitle: 'イスラーム装飾・ランタン・星空背景',
    galaxyDesc: 'オフにするとシンプルな背景で省電力になります',
    motionTitle: 'モーション・アニメを抑える',
    motionDesc: '画面全体の揺れやアニメーションを停止します',
    contrastTitle: '高コントラストカード',
    contrastDesc: '透過を抑えて問題文をくっきり表示します',
    soundTitle: 'クイズ・カウントダウン効果音',
    soundDesc: 'ロビーでの開始カウントダウン通知音',
    confettiTitle: 'お祝い紙吹雪エフェクト',
    confettiDesc: '試験完了時の祝福エフェクトを有効にします',
    splashTitle: '起動画面をスキップ',
    splashDesc: '次回から直接メイン画面を開きます',
    pwaTitle: 'Webアプリをインストール (PWA)',
    pwaDesc: 'スマホやPCのホーム画面にHafizEduを追加して快適に利用できます。',
    resetDefault: '初期設定に戻す',
    savedAuto: 'ブラウザに自動保存されます',
    doneBtn: '完了',
  },
  ko: {
    subtitle: '개인 웹 환경설정',
    title: '⚙️ 웹 및 언어 설정',
    closeLabel: '설정 닫기',
    tabAll: '전체 설정',
    tabLangProfile: '언어 및 프로필',
    tabAppearance: '테마 및 레이아웃',
    tabExperience: '효과 및 사운드',
    langSectionTitle: '🌐 언어 및 학습자 프로필',
    appliesImmediately: '즉시 적용됨',
    interfaceLangLabel: '웹 인터페이스 언어 (6개 언어)',
    displayNameLabel: '표시 이름',
    displayNamePlaceholder: '이름을 입력하세요...',
    studyTrackLabel: '기본 학습 목표',
    trackUtbk: '🎯 UTBK 대학',
    trackKedinasan: '🏛️ 공무원 시험',
    trackBoth: '✨ 모두',
    appearanceSectionTitle: '🎨 화면 테마 및 글꼴 크기',
    perDeviceLabel: '현재 기기에 저장',
    darkModeTitle: '이슬람 에메랄드 다크 모드',
    darkModeDesc: '눈이 편안한 깊은 에메랄드·골드 야간 테마',
    lightModeTitle: '밝은 라이트 모드',
    lightModeDesc: '낮 시간 집중 학습을 위한 산뜻한 화면',
    accentLabel: '포인트 컬러 테마',
    textSizeLabel: '글자 크기',
    sizeSmall: '작게',
    sizeNormal: '보통',
    sizeLarge: '크게',
    spacingLabel: '레이아웃 간격',
    spacingComfortable: '여유롭게',
    spacingCompact: '촘촘하게',
    effectsSectionTitle: '✨ 시각 효과, 사운드 및 기타',
    galaxyTitle: '이슬람 장식, 랜턴 및 별빛 배경',
    galaxyDesc: '끄면 깔끔한 단색 배경과 배터리 절약 모드가 됩니다',
    motionTitle: '움직임 및 애니메이션 줄이기',
    motionDesc: '화면 전체의 랜턴과 장식 애니메이션을 멈춥니다',
    contrastTitle: '고대비 카드 모드',
    contrastDesc: '배경 투명도를 줄여 문제 가독성을 높입니다',
    soundTitle: '퀴즈 및 카운트다운 효과음',
    soundDesc: '로비 카운트다운 및 퀴즈 시작 시 알림음 재생',
    confettiTitle: '우승 축하 컨페티 효과',
    confettiDesc: '시험 또는 퀴즈 완료 시 축하 효과 표시',
    splashTitle: '시작 인트로 화면 건너뛰기',
    splashDesc: '다음 방문 시 바로 메인 화면으로 이동합니다',
    pwaTitle: '웹 앱 설치 (오프라인 지원)',
    pwaDesc: '스마트폰이나 PC 홈 화면에 HafizEdu 앱을 설치해 빠르게 여세요.',
    resetDefault: '기본값으로 초기화',
    savedAuto: '기기에 자동으로 저장됩니다',
    doneBtn: '완료',
  },
};

export const WebSettingsModal: React.FC<WebSettingsModalProps> = ({
  open,
  settings,
  playerName,
  playStoreUrl = '',
  appStoreUrl = '',
  microsoftStoreUrl = '',
  microsoftStoreId = '',
  onChangeSettings,
  onChangePlayerName,
  onResetDefaults,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('all');

  if (!open) return null;

  const copy = SETTINGS_COPY[settings.language] || SETTINGS_COPY.id;
  const showSection = (sec: Exclude<SettingsTab, 'all'>) =>
    activeTab === 'all' || activeTab === sec;

  const update = (patch: Partial<UserWebSettings>) => {
    onChangeSettings({ ...settings, ...patch });
  };

  return (
    <div
      id="modal-web-settings"
      role="dialog"
      aria-modal="true"
      aria-labelledby="web-settings-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md"
    >
      <div className="hero-glow-card w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl overflow-hidden border border-sky-400/35">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-sky-400/20 flex items-center justify-between gap-3 shrink-0">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-teal-300">
              {copy.subtitle}
            </p>
            <h2
              id="web-settings-title"
              className="font-display text-xl sm:text-2xl font-bold text-gold-gradient"
            >
              {copy.title}
            </h2>
          </div>
          <button
            type="button"
            id="btn-close-web-settings"
            onClick={onClose}
            aria-label={copy.closeLabel}
            className="w-9 h-9 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-sky-400/30 text-slate-200 font-bold flex items-center justify-center transition"
          >
            ✕
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div className="px-6 py-3 border-b border-sky-400/15 bg-slate-900/60 flex flex-wrap gap-1.5 shrink-0">
          {(
            [
              { id: 'all', label: copy.tabAll },
              { id: 'language-profile', label: copy.tabLangProfile },
              { id: 'appearance', label: copy.tabAppearance },
              { id: 'experience', label: copy.tabExperience },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeTab === tab.id
                  ? 'btn-gold text-white'
                  : 'bg-slate-900/90 border border-slate-700 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Scrollable Body */}
        <div className="p-6 space-y-6 overflow-y-auto custom-scrollbar flex-1">
          {/* 1. BAHASA & PROFIL */}
          {showSection('language-profile') && (
            <section className="space-y-4">
              <div className="flex items-center justify-between border-b border-sky-400/15 pb-2">
                <h3 className="font-display text-base font-bold text-white">
                  {copy.langSectionTitle}
                </h3>
                <span className="text-[11px] text-slate-400">{copy.appliesImmediately}</span>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-2">
                    {copy.interfaceLangLabel}
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {USER_WEB_LANGUAGES.map((lang) => {
                      const active = settings.language === lang.id;
                      return (
                        <button
                          key={lang.id}
                          type="button"
                          id={`btn-setting-lang-${lang.id}`}
                          onClick={() => update({ language: lang.id })}
                          className={`interactive-pop py-2.5 px-3 rounded-xl border text-left transition flex items-center gap-2.5 ${
                            active
                              ? 'bg-emerald-500/25 border-amber-400/75 text-white shadow-[0_0_18px_rgba(16,185,129,0.28)]'
                              : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:bg-slate-800 hover:border-emerald-400/40'
                          }`}
                        >
                          <span className="text-base leading-none shrink-0" aria-hidden="true">
                            {lang.flag}
                          </span>
                          <span className="min-w-0">
                            <span className="block text-xs font-bold truncate">
                              {lang.nativeLabel}
                            </span>
                            <span className="block text-[10px] text-slate-400 truncate">
                              {lang.indonesianLabel}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="input-settings-player-name"
                    className="block text-xs font-semibold text-slate-300 mb-2"
                  >
                    {copy.displayNameLabel}
                  </label>
                  <input
                    id="input-settings-player-name"
                    type="text"
                    maxLength={28}
                    value={playerName}
                    onChange={(e) => onChangePlayerName(e.target.value)}
                    placeholder={copy.displayNamePlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-sky-400/25 focus:border-sky-400 outline-none text-xs sm:text-sm text-white placeholder:text-slate-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">
                  {copy.studyTrackLabel}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'utbk' as UserTargetTrack, label: copy.trackUtbk },
                      { id: 'kedinasan' as UserTargetTrack, label: copy.trackKedinasan },
                      { id: 'both' as UserTargetTrack, label: copy.trackBoth },
                    ]
                  ).map((tr) => (
                    <button
                      key={tr.id}
                      type="button"
                      onClick={() => update({ defaultStudyTrack: tr.id })}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition ${
                        settings.defaultStudyTrack === tr.id
                          ? 'bg-teal-500/25 border-teal-400 text-teal-100'
                          : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {tr.label}
                    </button>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* 2. TAMPILAN & TATA LETAK */}
          {showSection('appearance') && (
            <section className="space-y-4">
              <div className="flex items-center justify-between border-b border-sky-400/15 pb-2">
                <h3 className="font-display text-base font-bold text-white">
                  {copy.appearanceSectionTitle}
                </h3>
                <span className="text-[11px] text-slate-400">{copy.perDeviceLabel}</span>
              </div>

              {/* Theme Mode */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  id="btn-setting-theme-dark"
                  onClick={() => update({ theme: 'dark' })}
                  className={`p-3.5 rounded-2xl border text-left transition ${
                    settings.theme === 'dark'
                      ? 'bg-indigo-500/25 border-sky-400 text-white'
                      : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <p className="text-xs font-bold">🌙 {copy.darkModeTitle}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">{copy.darkModeDesc}</p>
                </button>
                <button
                  type="button"
                  id="btn-setting-theme-light"
                  onClick={() => update({ theme: 'light' })}
                  className={`p-3.5 rounded-2xl border text-left transition ${
                    settings.theme === 'light'
                      ? 'bg-sky-500/25 border-sky-400 text-white'
                      : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <p className="text-xs font-bold">☀️ {copy.lightModeTitle}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">{copy.lightModeDesc}</p>
                </button>
              </div>

              {/* Accent Palette */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">
                  {copy.accentLabel}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {USER_ACCENT_THEMES.map((opt) => {
                    const loc = opt.localized[settings.language] || opt.localized.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        id={`btn-setting-accent-${opt.id}`}
                        onClick={() => update({ accent: opt.id })}
                        className={`p-3 rounded-2xl border text-left transition ${
                          settings.accent === opt.id
                            ? 'border-white bg-slate-800/95 ring-2 ring-sky-400/60'
                            : 'border-slate-700 bg-slate-900/80 hover:bg-slate-800'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`block h-3 w-full rounded-full bg-gradient-to-r ${opt.swatchClass} mb-2`}
                        />
                        <p className="text-xs font-bold text-white">{loc.label}</p>
                        <p className="text-[10px] text-slate-400 line-clamp-2 mt-0.5">
                          {loc.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Font Scale & Layout Density */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-2">
                    {copy.textSizeLabel}
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'compact' as UserFontScale, label: copy.sizeSmall },
                        { id: 'normal' as UserFontScale, label: copy.sizeNormal },
                        { id: 'large' as UserFontScale, label: copy.sizeLarge },
                      ]
                    ).map((sc) => (
                      <button
                        key={sc.id}
                        type="button"
                        id={`btn-setting-font-${sc.id}`}
                        onClick={() => update({ fontScale: sc.id })}
                        className={`py-2 px-2 rounded-xl border text-xs font-bold transition ${
                          settings.fontScale === sc.id
                            ? 'bg-sky-500/25 border-sky-400 text-sky-100'
                            : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        {sc.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-2">
                    {copy.spacingLabel}
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: 'comfortable' as UserLayoutDensity, label: copy.spacingComfortable },
                        { id: 'compact' as UserLayoutDensity, label: copy.spacingCompact },
                      ]
                    ).map((dn) => (
                      <button
                        key={dn.id}
                        type="button"
                        id={`btn-setting-density-${dn.id}`}
                        onClick={() => update({ layoutDensity: dn.id })}
                        className={`py-2 px-2 rounded-xl border text-xs font-bold transition ${
                          settings.layoutDensity === dn.id
                            ? 'bg-sky-500/25 border-sky-400 text-sky-100'
                            : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        {dn.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* 3. EFEK, SUARA & LAIN-LAIN */}
          {showSection('experience') && (
            <section className="space-y-3">
              <div className="flex items-center justify-between border-b border-sky-400/15 pb-2">
                <h3 className="font-display text-base font-bold text-white">
                  {copy.effectsSectionTitle}
                </h3>
              </div>

              {(
                [
                  {
                    key: 'galaxyEffects' as const,
                    title: copy.galaxyTitle,
                    desc: copy.galaxyDesc,
                    value: settings.galaxyEffects,
                  },
                  {
                    key: 'reducedMotion' as const,
                    title: copy.motionTitle,
                    desc: copy.motionDesc,
                    value: settings.reducedMotion,
                  },
                  {
                    key: 'highContrastCards' as const,
                    title: copy.contrastTitle,
                    desc: copy.contrastDesc,
                    value: settings.highContrastCards,
                  },
                  {
                    key: 'soundEffects' as const,
                    title: copy.soundTitle,
                    desc: copy.soundDesc,
                    value: settings.soundEffects,
                  },
                  {
                    key: 'confettiEnabled' as const,
                    title: copy.confettiTitle,
                    desc: copy.confettiDesc,
                    value: settings.confettiEnabled,
                  },
                  {
                    key: 'skipIntroSplash' as const,
                    title: copy.splashTitle,
                    desc: copy.splashDesc,
                    value: settings.skipIntroSplash,
                  },
                ]
              ).map((item) => (
                <div
                  key={item.key}
                  className="p-3.5 rounded-2xl bg-slate-900/80 border border-sky-400/20 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-white">{item.title}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{item.desc}</p>
                  </div>
                  <button
                    type="button"
                    id={`toggle-setting-${item.key}`}
                    role="switch"
                    aria-checked={item.value}
                    aria-label={item.title}
                    onClick={() => update({ [item.key]: !item.value })}
                    className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition ${
                      item.value
                        ? 'bg-teal-500 border-teal-300'
                        : 'bg-slate-800 border-slate-600'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                        item.value ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              ))}

              <div className="p-4 rounded-2xl bg-teal-950/35 border border-teal-400/30 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-white">{copy.pwaTitle}</p>
                  <p className="text-[11px] text-slate-300 mt-0.5">{copy.pwaDesc}</p>
                </div>
                <PWAInstallButton
                  variant="settings"
                  language={settings.language}
                  playStoreUrl={playStoreUrl}
                  appStoreUrl={appStoreUrl}
                  microsoftStoreUrl={microsoftStoreUrl}
                  microsoftStoreId={microsoftStoreId}
                />
              </div>
            </section>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-sky-400/20 bg-slate-950/75 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            id="btn-reset-web-settings"
            onClick={() => {
              if (
                JSON.stringify(settings) === JSON.stringify(DEFAULT_USER_WEB_SETTINGS)
              ) {
                return;
              }
              onResetDefaults();
            }}
            className="px-4 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-slate-200 transition"
          >
            🔄 {copy.resetDefault}
          </button>

          <div className="flex items-center gap-3">
            <span className="text-[11px] text-emerald-300 font-semibold hidden sm:inline">
              {copy.savedAuto}
            </span>
            <button
              type="button"
              id="btn-save-close-web-settings"
              onClick={onClose}
              className="btn-gold px-5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold"
            >
              ✅ {copy.doneBtn}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
