import React, { useState } from 'react';
import {
  Crown,
  Dices,
  Lock,
  LogOut,
  PauseCircle,
  Play,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import type {
  AvatarConfig,
  LobbyChatMessage,
  LobbyPlayer,
  QuizRoom,
} from '../types/quiz';
import { CHARACTER_ITEMS, findWardrobeItem } from '../data/wardrobeCatalog';

interface LobbyViewProps {
  room: QuizRoom;
  playerName: string;
  avatar: AvatarConfig;
  players: LobbyPlayer[];
  chatMessages: LobbyChatMessage[];
  isAdmin: boolean;
  roomStatus: 'waiting' | 'started';
  countdownValue: number | 'go' | null;
  onSendChat: (text: string) => void;
  onOpenWardrobe: () => void;
  onSelectAvatarCharacter?: (characterId: string, skinColor: string) => void;
  onAdminStartQuiz: () => void;
  onAdminPauseQuiz?: () => void;
  onOpenAdminGate?: () => void;
  onLeaveLobby: () => void;
}

export const LobbyView: React.FC<LobbyViewProps> = ({
  room,
  avatar,
  players,
  isAdmin,
  roomStatus,
  countdownValue,
  onOpenWardrobe,
  onSelectAvatarCharacter,
  onAdminStartQuiz,
  onAdminPauseQuiz,
  onOpenAdminGate,
  onLeaveLobby,
}) => {
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [avatarSearch, setAvatarSearch] = useState('');
  const [visibleAvatarCount, setVisibleAvatarCount] = useState(48);
  const [failedPhotoKeys, setFailedPhotoKeys] = useState<Record<string, boolean>>({});

  const markPhotoFailed = (key: string) =>
    setFailedPhotoKeys((prev) => (prev[key] ? prev : { ...prev, [key]: true }));

  const filteredAvatars = React.useMemo(() => {
    const q = avatarSearch.trim().toLowerCase();
    if (!q) return CHARACTER_ITEMS;
    return CHARACTER_ITEMS.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.emoji.includes(q)
    );
  }, [avatarSearch]);

  const visibleAvatars = filteredAvatars.slice(0, visibleAvatarCount);

  return (
    <section id="view-lobby" className="space-y-6 relative max-w-6xl mx-auto">
      {/* 10 -> 0 -> LET'S GO! Countdown Overlay */}
      {countdownValue !== null && (
        <div
          id="lobby-countdown-overlay"
          role="alert"
          aria-live="assertive"
          className="fixed inset-0 z-50 bg-[#021412]/94 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center select-none"
        >
          <div className="space-y-4 max-w-lg anim-pop-in">
            <p className="text-sm sm:text-base font-extrabold uppercase tracking-[0.25em] text-amber-200">
              {countdownValue === 'go' ? 'ARENA KUIS DIMULAI!' : 'KUIS SEGERA DIMULAI'}
            </p>
            {countdownValue === 'go' ? (
              <div className="text-6xl sm:text-8xl font-black tracking-tight text-gold-gradient animate-bounce">
                LET&apos;S GO!
              </div>
            ) : (
              <div
                key={countdownValue}
                className="w-40 h-40 sm:w-52 sm:h-52 mx-auto rounded-full bg-[#042a27] border-4 border-amber-400 shadow-[0_0_50px_rgba(251,191,36,0.35)] flex items-center justify-center animate-pulse"
              >
                <span className="text-7xl sm:text-9xl font-black text-white tabular-nums">
                  {countdownValue}
                </span>
              </div>
            )}
            <p className="text-xs sm:text-sm font-semibold text-emerald-100/90">
              {countdownValue === 'go'
                ? 'Semangat! Kerjakan dengan jujur & raih Peringkat #1'
                : 'Admin telah memulai kuis! Bersiaplah dan tetap fokus di layar.'}
            </p>
          </div>
        </div>
      )}

      {/* Clean Lobby Header Bar */}
      <div className="hero-glow-card holo-top-beam p-5 sm:p-6 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-lg bg-amber-500/15 border border-amber-400/35 text-amber-200 text-[11px] font-extrabold font-mono tracking-wider">
              KODE: {room.code}
            </span>
            <span className="text-xs font-bold text-emerald-300 inline-flex items-center gap-1">
              <Users className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{players.length} Peserta di Lobi</span>
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold border inline-flex items-center gap-1 ${
                roomStatus === 'started'
                  ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200'
                  : 'bg-amber-500/15 border-amber-400/35 text-amber-200'
              }`}
            >
              {roomStatus === 'started' ? (
                <>
                  <Play className="w-3 h-3" aria-hidden="true" />
                  <span>Kuis Aktif</span>
                </>
              ) : (
                <>
                  <Lock className="w-3 h-3" aria-hidden="true" />
                  <span>Menunggu Admin</span>
                </>
              )}
            </span>
          </div>
          <h2 id="lobby-quiz-title" className="font-display text-xl sm:text-2xl font-extrabold text-white">
            {room.title}
          </h2>
          <p className="text-xs text-slate-300">
            Lobi Peserta — Pilih dari {CHARACTER_ITEMS.length} avatar atau tampilkan foto profil dan tunggu Admin memulai kuis.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            id="btn-lobby-pick-avatar"
            onClick={() => setShowAvatarPicker((prev) => !prev)}
            className="px-4 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-emerald-100 font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 transition whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4 text-amber-300" aria-hidden="true" />
            <span>
              {showAvatarPicker ? 'Tutup Pilihan Avatar' : `Pilih Avatar (${CHARACTER_ITEMS.length})`}
            </span>
          </button>

          {!isAdmin && (
            <div
              id="lobby-waiting-status"
              className="px-4 py-2.5 rounded-xl bg-[#031a17]/90 border border-amber-400/30 text-amber-200 font-bold text-xs sm:text-sm inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Lock className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
              <span>
                {roomStatus === 'started'
                  ? 'Kuis Dimulai Admin! Memasuki Arena...'
                  : 'Menunggu Admin Memulai Kuis'}
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={onLeaveLobby}
            className="px-3.5 py-2.5 rounded-xl bg-[#031a17]/90 hover:bg-rose-950/75 border border-emerald-400/20 text-slate-200 hover:text-rose-200 font-bold text-xs sm:text-sm transition whitespace-nowrap inline-flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Keluar</span>
          </button>
        </div>
      </div>

      {/* Dedicated Admin-Exclusive Start Control Deck OR Participant Lock Notice */}
      {isAdmin ? (
        <div
          id="lobby-admin-control-deck"
          className="glass-card p-5 rounded-3xl border border-amber-400/45 bg-gradient-to-r from-[#042823]/95 via-[#052e27]/95 to-[#1a2818]/90 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-[0_12px_36px_rgba(251,191,36,0.14)]"
        >
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-400/45 text-amber-200 text-[11px] font-extrabold inline-flex items-center gap-1.5">
                <Crown className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                <span>Kendali Khusus Admin · Memulai Kuis</span>
              </span>
              <span className="text-xs font-bold text-emerald-300">
                {players.length} Peserta Siap di Lobi
              </span>
            </div>
            <h3 className="font-display text-base sm:text-lg font-extrabold text-white">
              Anda Masuk sebagai Admin Terverifikasi
            </h3>
            <p className="text-xs text-slate-200 leading-relaxed max-w-2xl">
              Peserta tidak memiliki akses memulai kuis secara mandiri. Tekan{' '}
              <strong className="text-amber-300">Mulai Kuis Sekarang</strong> apabila seluruh peserta sudah berkumpul di Lobi.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              id="btn-lobby-start-quiz"
              onClick={onAdminStartQuiz}
              className="btn-gold px-5 py-3 rounded-2xl font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 whitespace-nowrap shadow-lg"
            >
              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              <span>Mulai Kuis Sekarang ({room.questions.length} Soal)</span>
            </button>

            {roomStatus === 'started' && onAdminPauseQuiz && (
              <button
                type="button"
                id="btn-lobby-pause-quiz"
                onClick={onAdminPauseQuiz}
                className="px-4 py-3 rounded-2xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/45 text-amber-100 font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 whitespace-nowrap transition"
              >
                <PauseCircle className="w-4 h-4" aria-hidden="true" />
                <span>Tahan ke Mode Menunggu</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div
          id="lobby-admin-only-notice"
          className="px-5 py-4 rounded-2xl bg-[#042421]/90 border border-amber-400/30 text-xs text-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-400/35 flex items-center justify-center shrink-0 text-amber-300">
              <Lock className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="space-y-0.5">
              <p className="font-extrabold text-amber-200">
                Terkunci Khusus Admin — Hanya Admin yang Dapat Memulai Kuis
              </p>
              <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed">
                Setiap peserta wajib menunggu di Lobi. Kuis otomatis memulai hitungan mundur 10 detik serentak begitu Admin menekan tombol Mulai Kuis.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/30 text-[11px] font-bold text-emerald-200">
              Status: {roomStatus === 'started' ? 'Segera Mulai...' : 'Menunggu Admin'}
            </span>
            {onOpenAdminGate && (
              <button
                type="button"
                id="btn-lobby-open-admin-gate"
                onClick={onOpenAdminGate}
                className="px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 font-bold text-[11px] inline-flex items-center gap-1.5 whitespace-nowrap transition"
              >
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Saya Admin? Verifikasi Akun</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Quick 548+ Cute Avatar Selector Panel directly inside Lobby */}
      {showAvatarPicker && (
        <div
          id="lobby-avatar-picker"
          className="glass-card anim-pop-in p-5 rounded-3xl border border-amber-400/30 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-extrabold text-white">
                Pilih Avatar ({CHARACTER_ITEMS.length} Pilihan)
              </h3>
              <p className="text-xs text-slate-300">
                Menampilkan {visibleAvatars.length} dari {filteredAvatars.length} avatar — klik untuk langsung mengganti avatarmu
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const pick = CHARACTER_ITEMS[Math.floor(Math.random() * CHARACTER_ITEMS.length)];
                  onSelectAvatarCharacter?.(pick.id, pick.color);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-emerald-100 text-xs font-bold transition whitespace-nowrap inline-flex items-center gap-1.5"
              >
                <Dices className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                <span>Acak Avatar</span>
              </button>
              <button
                type="button"
                onClick={onOpenWardrobe}
                className="btn-gold px-3.5 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap shadow-sm"
              >
                Kostum Lengkap →
              </button>
            </div>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-emerald-300/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input
              type="text"
              value={avatarSearch}
              onChange={(e) => {
                setAvatarSearch(e.target.value);
                setVisibleAvatarCount(48);
              }}
              placeholder="Cari avatar (misal: Kucing, Panda, Alien, Slime, Kapibara, Dino, Sakura)..."
              aria-label="Cari avatar lucu"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#031a17]/90 border border-emerald-400/25 focus:border-amber-400/70 outline-none text-xs text-white placeholder-slate-400"
            />
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-8 gap-2.5 max-h-80 overflow-y-auto custom-scrollbar pr-1">
            {visibleAvatars.map((item) => {
              const isSelected = avatar.characterId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectAvatarCharacter?.(item.id, item.color);
                  }}
                  className={`p-2.5 rounded-2xl border flex flex-col items-center gap-1.5 text-center transition ${
                    isSelected
                      ? 'bg-emerald-500/20 border-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.28)] scale-[1.03]'
                      : 'bg-[#031a17]/85 border-emerald-400/15 hover:border-amber-400/45 hover:bg-[#052924]'
                  }`}
                >
                  <div
                    className="w-11 h-11 rounded-full flex items-center justify-center text-2xl shadow-inner border border-white/25"
                    style={{
                      background: `radial-gradient(circle at 30% 30%, ${item.color}dd, ${item.color}44)`,
                    }}
                  >
                    {item.emoji}
                  </div>
                  <span className="text-[10px] font-bold text-slate-200 leading-tight line-clamp-2">
                    {item.name}
                  </span>
                </button>
              );
            })}
          </div>

          {visibleAvatarCount < filteredAvatars.length && (
            <div className="text-center pt-1">
              <button
                type="button"
                onClick={() => setVisibleAvatarCount((c) => c + 64)}
                className="px-5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-emerald-100 text-xs font-extrabold transition"
              >
                Tampilkan Lebih Banyak (+{Math.min(64, filteredAvatars.length - visibleAvatarCount)} dari {filteredAvatars.length - visibleAvatarCount} sisa)
              </button>
            </div>
          )}
        </div>
      )}

      {/* Clean Participant Roster: Photo / Avatar & Nama Peserta */}
      <div className="glass-card p-6 sm:p-8 rounded-3xl space-y-5">
        <div className="flex items-center justify-between gap-2 border-b border-emerald-400/15 pb-3">
          <h3 className="font-display text-lg font-extrabold text-white">
            Peserta di Lobi ({players.length})
          </h3>
          <span className="text-xs text-emerald-200/80 font-semibold">
            Foto Profil &amp; Nama Peserta
          </span>
        </div>

        <div
          id="lobby-participants-grid"
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4"
        >
          {players.map((p, idx) => {
            const charItem = findWardrobeItem(p.avatar.characterId, CHARACTER_ITEMS);
            const ringColor = charItem?.color || p.avatar.skinColor || '#34d399';
            const photoKey = `${p.id}:${p.photoUrl || ''}`;
            const showPhoto = Boolean(p.photoUrl && !failedPhotoKeys[photoKey]);
            return (
              <div
                key={p.id}
                style={{ '--stagger': idx % 10 } as React.CSSProperties}
                className={`anim-card-enter p-4 rounded-2xl border flex flex-col items-center text-center gap-3 transition hover:-translate-y-1 ${
                  p.isLocal
                    ? 'bg-emerald-500/15 border-amber-400/60 shadow-[0_0_24px_rgba(251,191,36,0.18)]'
                    : 'bg-[#042421]/85 border-emerald-400/20 hover:border-amber-400/40'
                }`}
              >
                <div
                  className="w-20 h-20 rounded-full flex items-center justify-center text-4xl border-2 shadow-lg relative overflow-visible"
                  style={{
                    borderColor: showPhoto ? 'rgba(251,191,36,0.75)' : ringColor,
                    background: `radial-gradient(circle at 30% 28%, ${ringColor}66, #031a17 85%)`,
                  }}
                >
                  {showPhoto ? (
                    <>
                      <img
                        src={p.photoUrl}
                        alt={`Foto ${p.name}`}
                        referrerPolicy="no-referrer"
                        onError={() => markPhotoFailed(photoKey)}
                        className="w-full h-full rounded-full object-cover"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#031a17] border border-amber-400/40 flex items-center justify-center text-base shadow"
                      >
                        {charItem?.emoji || '👽'}
                      </span>
                    </>
                  ) : (
                    <span aria-hidden="true">{charItem?.emoji || '👽'}</span>
                  )}
                </div>

                <p className="text-sm font-extrabold text-white leading-snug break-words w-full">
                  {p.name}
                  {p.isLocal && (
                    <span className="block text-[11px] font-bold text-amber-300 mt-0.5">
                      (Kamu)
                    </span>
                  )}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
