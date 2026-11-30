import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookmarkPlus,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Disc3,
  ExternalLink,
  Headphones,
  Link2,
  ListMusic,
  Music2,
  Pause,
  Play,
  RefreshCw,
  Repeat,
  Search,
  SkipBack,
  SkipForward,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  X,
  LogOut,
} from 'lucide-react';
import type { ToastMessage } from '../types/quiz';
import { UI_TRANSLATIONS, type UserWebLanguage } from '../utils/webSettings';

interface SpotifyMusicSidebarProps {
  open: boolean;
  theme: 'dark' | 'light';
  language?: UserWebLanguage;
  onClose: () => void;
  onNotify: (text: string, type?: ToastMessage['type']) => void;
}

interface SpotifyProfileSummary {
  id: string;
  displayName: string;
  email?: string;
  image?: string;
  product?: string;
}

interface SpotifyPlaylistItem {
  id: string;
  name: string;
  uri: string;
  url: string;
  image: string;
  tracksTotal: number;
  owner: string;
}

interface SpotifyTrackItem {
  id: string;
  name: string;
  artist: string;
  album: string;
  image: string;
  uri: string;
  url: string;
  durationMs?: number;
  progressMs?: number;
  previewUrl?: string;
}

type SpotifyEntityType = 'track' | 'playlist' | 'album' | 'artist';

interface EmbedPreset {
  id: string;
  title: string;
  shortLabel: string;
  subtitle: string;
  badge: string;
  type: SpotifyEntityType;
  spotifyId: string;
  image?: string;
}

const BOOKMARKS_STORAGE_KEY = 'hafiz_spotify_bookmarks_v1';

const CURATED_PRESETS: EmbedPreset[] = [
  {
    id: 'top-indonesia',
    title: 'Top 50 · Hits Indonesia',
    shortLabel: '🇮🇩 Top Indonesia',
    subtitle: 'Lagu-lagu Indonesia paling populer & viral hari ini',
    badge: 'ID Top',
    type: 'playlist',
    spotifyId: '37i9dQZEVXbObFQZ3JLcXt',
  },
  {
    id: 'top-english-hits',
    title: "Today's Top Hits · Inggris & Barat",
    shortLabel: '🇬🇧 Top Inggris',
    subtitle: 'Lagu pop berbahasa Inggris teratas dunia minggu ini',
    badge: 'EN Top',
    type: 'playlist',
    spotifyId: '37i9dQZF1DXcBWIGoYBM5M',
  },
  {
    id: 'top-global-50',
    title: 'Top 50 · Global Charts',
    shortLabel: '🌍 Top Global',
    subtitle: 'Tangga lagu internasional paling banyak diputar di Spotify',
    badge: 'Global',
    type: 'playlist',
    spotifyId: '37i9dQZEVXbMDoHDwVN2tF',
  },
  {
    id: 'tulus-id',
    title: 'Tulus · Pilihan Indonesia',
    shortLabel: '✨ Tulus',
    subtitle: 'Deretan lagu terbaik Tulus untuk menemani belajar santai',
    badge: 'ID Pop',
    type: 'artist',
    spotifyId: '2iDVt6mFbtbDEZG5ax0dTi',
  },
  {
    id: 'coldplay-en',
    title: 'Coldplay · Top English',
    shortLabel: '🎸 Coldplay',
    subtitle: 'Karya populer Coldplay yang ikonik & penuh energi',
    badge: 'EN Rock',
    type: 'artist',
    spotifyId: '4gzpq5DPGxSnKTe4SA8HAU',
  },
  {
    id: 'ed-sheeran-en',
    title: 'Ed Sheeran · Acoustic Hits',
    shortLabel: '🎵 Ed Sheeran',
    subtitle: 'Lagu akustik berbahasa Inggris paling populer sepanjang masa',
    badge: 'EN Pop',
    type: 'artist',
    spotifyId: '6eUKZXaKkcviH0Ku9w2n3V',
  },
  {
    id: 'islamic-nasheed',
    title: 'Sami Yusuf · Relaksasi Islami',
    shortLabel: '🕌 Islami',
    subtitle: 'Alunan Islami menenangkan hati sebelum & saat belajar',
    badge: 'Islami',
    type: 'artist',
    spotifyId: '7GnedB795OhbMbojdC3bzj',
  },
];

const QUICK_SEARCH_CHIPS = [
  'Tulus',
  'Mahalini',
  'Hindia',
  'Coldplay',
  'Ed Sheeran',
  'Taylor Swift',
  'Sami Yusuf',
];

export function parseSpotifyInputToEmbed(
  rawInput: string
): { type: SpotifyEntityType; id: string; uri: string } | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  const uriMatch = trimmed.match(/^spotify:(track|playlist|album|artist):([A-Za-z0-9]+)$/i);
  if (uriMatch) {
    const type = uriMatch[1].toLowerCase() as SpotifyEntityType;
    const id = uriMatch[2];
    return { type, id, uri: `spotify:${type}:${id}` };
  }

  const urlMatch = trimmed.match(
    /^https?:\/\/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|playlist|album|artist)\/([A-Za-z0-9]+)(?:[?#].*)?$/i
  );
  if (urlMatch) {
    const type = urlMatch[1].toLowerCase() as SpotifyEntityType;
    const id = urlMatch[2];
    return { type, id, uri: `spotify:${type}:${id}` };
  }

  return null;
}

function formatSecondsClock(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const SpotifyMusicSidebar: React.FC<SpotifyMusicSidebarProps> = ({
  open,
  theme,
  language = 'id',
  onClose,
  onNotify,
}) => {
  const t = UI_TRANSLATIONS[language] || UI_TRANSLATIONS.id;
  const [configured, setConfigured] = useState<boolean>(false);
  const [connected, setConnected] = useState<boolean>(false);
  const [profile, setProfile] = useState<SpotifyProfileSummary | null>(null);
  const [callbackUrl, setCallbackUrl] = useState<string>('');
  const [appCallbackUrl, setAppCallbackUrl] = useState<string>('');
  const [statusLoading, setStatusLoading] = useState<boolean>(false);
  const [connecting, setConnecting] = useState<boolean>(false);
  const [showSetupGuide, setShowSetupGuide] = useState<boolean>(false);
  const [copiedCallback, setCopiedCallback] = useState<boolean>(false);

  // Kept strictly in React state/ref (never written to localStorage/sessionStorage)
  const [spotifySessionToken, setSpotifySessionToken] = useState<string>('');
  const sessionTokenRef = useRef<string>('');
  sessionTokenRef.current = spotifySessionToken;

  const [activeTab, setActiveTab] = useState<'player' | 'playlists' | 'search'>('player');
  const [showWidgetEmbed, setShowWidgetEmbed] = useState<boolean>(false);
  const [selectedEmbed, setSelectedEmbed] = useState<{
    type: SpotifyEntityType;
    id: string;
    label: string;
  }>({
    type: CURATED_PRESETS[0].type,
    id: CURATED_PRESETS[0].spotifyId,
    label: CURATED_PRESETS[0].title,
  });

  const [savedBookmarks, setSavedBookmarks] = useState<EmbedPreset[]>(() => {
    try {
      const raw = localStorage.getItem(BOOKMARKS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          return parsed.filter(
            (x): x is EmbedPreset =>
              Boolean(x && typeof x.spotifyId === 'string' && typeof x.title === 'string')
          );
        }
      }
    } catch {
      // ignore storage read error
    }
    return [];
  });

  const [customUrlInput, setCustomUrlInput] = useState<string>('');
  const [playlistLoading, setPlaylistLoading] = useState<boolean>(false);
  const [queueTracks, setQueueTracks] = useState<SpotifyTrackItem[]>([]);
  const [activeTrackIdx, setActiveTrackIdx] = useState<number>(0);

  // Built-in Web Audio Engine state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [activeTrack, setActiveTrack] = useState<SpotifyTrackItem | null>(null);
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);
  const [audioCurrentTime, setAudioCurrentTime] = useState<number>(0);
  const [audioDuration, setAudioDuration] = useState<number>(0);
  const [loopTrack, setLoopTrack] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(0.85);

  const [playlists, setPlaylists] = useState<SpotifyPlaylistItem[]>([]);
  const [playlistsLoading, setPlaylistsLoading] = useState<boolean>(false);
  const [remoteNowPlaying, setRemoteNowPlaying] = useState<{
    isPlaying: boolean;
    track: SpotifyTrackItem | null;
  }>({ isPlaying: false, track: null });

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchResults, setSearchResults] = useState<SpotifyTrackItem[]>([]);
  const [searchLoading, setSearchLoading] = useState<boolean>(false);
  const [controlBusy, setControlBusy] = useState<boolean>(false);

  const buildHeaders = useCallback((tokenOverride?: string): Record<string, string> => {
    const token = tokenOverride ?? sessionTokenRef.current;
    return token ? { 'X-Hafiz-Spotify-Token': token } : {};
  }, []);

  const persistBookmarks = useCallback((next: EmbedPreset[]) => {
    setSavedBookmarks(next);
    try {
      localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(next.slice(0, 20)));
    } catch {
      // ignore quota error
    }
  }, []);

  const playTrackInBuiltInPlayer = useCallback(
    async (track: SpotifyTrackItem, sourceList?: SpotifyTrackItem[], idx?: number) => {
      if (sourceList && sourceList.length > 0) {
        setQueueTracks(sourceList);
        if (typeof idx === 'number') setActiveTrackIdx(idx);
      }
      setActiveTrack(track);

      if (!track.previewUrl) {
        if (track.id && /^[A-Za-z0-9]{10,40}$/.test(track.id) && track.uri?.startsWith('spotify:')) {
          setSelectedEmbed({ type: 'track', id: track.id, label: track.name });
          setShowWidgetEmbed(true);
        }
        onNotify(
          `Pratinjau MP3 langsung tidak tersedia untuk "${track.name}". Silakan putar lewat Widget Spotify atau tombol Buka Spotify.`,
          'info'
        );
        return;
      }

      const audio = audioRef.current;
      if (!audio) return;
      try {
        if (audio.src !== track.previewUrl) {
          audio.src = track.previewUrl;
        }
        audio.volume = muted ? 0 : volume;
        audio.loop = loopTrack;
        await audio.play();
        setIsAudioPlaying(true);
      } catch {
        setIsAudioPlaying(false);
        onNotify('Klik tombol Putar untuk memulai audio.', 'warning');
      }
    },
    [loopTrack, muted, onNotify, volume]
  );

  const loadSpotifyCollection = useCallback(
    async (
      type: SpotifyEntityType,
      id: string,
      label: string,
      autoPlayFirst = false
    ): Promise<EmbedPreset | null> => {
      setSelectedEmbed({ type, id, label });
      setPlaylistLoading(true);
      try {
        const res = await fetch(
          `/api/spotify/resolve-embed?type=${encodeURIComponent(type)}&id=${encodeURIComponent(id)}`,
          { credentials: 'include' }
        );
        const data = (await res.json()) as {
          ok?: boolean;
          entity?: {
            type?: SpotifyEntityType;
            id?: string;
            title?: string;
            subtitle?: string;
            coverImage?: string;
          };
          tracks?: SpotifyTrackItem[];
          error?: string;
        };
        if (!res.ok || !data.ok) {
          onNotify(data.error || 'Gagal memuat daftar lagu Spotify.', 'warning');
          return null;
        }

        const resolvedTitle = data.entity?.title || label;
        const tracks = Array.isArray(data.tracks) ? data.tracks : [];
        setSelectedEmbed({ type, id, label: resolvedTitle });
        setQueueTracks(tracks);
        setActiveTrackIdx(0);

        const firstPlayableIdx = tracks.findIndex((tItem) => Boolean(tItem.previewUrl));
        if (firstPlayableIdx >= 0) {
          const chosen = tracks[firstPlayableIdx];
          setActiveTrackIdx(firstPlayableIdx);
          if (autoPlayFirst) {
            playTrackInBuiltInPlayer(chosen, tracks, firstPlayableIdx);
          } else {
            setActiveTrack((prev) => prev || chosen);
          }
        } else if (tracks[0] && !activeTrack) {
          setActiveTrack(tracks[0]);
        }

        return {
          id: `custom-${type}-${id}`,
          title: resolvedTitle,
          shortLabel: resolvedTitle,
          subtitle: data.entity?.subtitle || `${tracks.length} lagu Spotify`,
          badge: type.toUpperCase(),
          type,
          spotifyId: id,
          image: data.entity?.coverImage || '',
        };
      } catch {
        onNotify('Gagal memuat konten Spotify.', 'warning');
        return null;
      } finally {
        setPlaylistLoading(false);
      }
    },
    [activeTrack, onNotify, playTrackInBuiltInPlayer]
  );

  // Resolve Top 50 Indonesia immediately on mount
  useEffect(() => {
    loadSpotifyCollection(
      CURATED_PRESETS[0].type,
      CURATED_PRESETS[0].spotifyId,
      CURATED_PRESETS[0].title,
      false
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Wire HTML5 audio events cleanly
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTime = () => setAudioCurrentTime(audio.currentTime || 0);
    const onMeta = () => setAudioDuration(audio.duration || 0);
    const onPlay = () => setIsAudioPlaying(true);
    const onPause = () => setIsAudioPlaying(false);
    const onEnded = () => {
      if (loopTrack) {
        audio.currentTime = 0;
        audio.play().catch(() => {});
        return;
      }
      if (queueTracks.length > 1) {
        for (let step = 1; step <= queueTracks.length; step++) {
          const nextIdx = (activeTrackIdx + step) % queueTracks.length;
          const nextTrack = queueTracks[nextIdx];
          if (nextTrack?.previewUrl) {
            playTrackInBuiltInPlayer(nextTrack, queueTracks, nextIdx);
            return;
          }
        }
      }
      setIsAudioPlaying(false);
    };

    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('loadedmetadata', onMeta);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onEnded);
    return () => {
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('loadedmetadata', onMeta);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onEnded);
    };
  }, [activeTrackIdx, loopTrack, playTrackInBuiltInPlayer, queueTracks]);

  const fetchSpotifyAccountData = useCallback(
    async (tokenOverride?: string) => {
      const headers = buildHeaders(tokenOverride);
      setPlaylistsLoading(true);
      try {
        const [plRes, curRes] = await Promise.all([
          fetch('/api/spotify/playlists', { credentials: 'include', headers }),
          fetch('/api/spotify/currently-playing', { credentials: 'include', headers }),
        ]);
        if (plRes.ok) {
          const plData = (await plRes.json()) as {
            ok?: boolean;
            playlists?: SpotifyPlaylistItem[];
          };
          if (plData.ok && Array.isArray(plData.playlists)) {
            setPlaylists(plData.playlists);
          }
        }
        if (curRes.ok) {
          const curData = (await curRes.json()) as {
            ok?: boolean;
            isPlaying?: boolean;
            track?: SpotifyTrackItem | null;
          };
          if (curData.ok) {
            setRemoteNowPlaying({
              isPlaying: Boolean(curData.isPlaying),
              track: curData.track ?? null,
            });
          }
        }
      } catch {
        // silent background sync
      } finally {
        setPlaylistsLoading(false);
      }
    },
    [buildHeaders]
  );

  const fetchStatus = useCallback(async () => {
    setStatusLoading(true);
    try {
      const res = await fetch('/api/spotify/status', {
        method: 'GET',
        credentials: 'include',
        headers: buildHeaders(),
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        ok?: boolean;
        configured?: boolean;
        connected?: boolean;
        profile?: SpotifyProfileSummary | null;
        callbackUrl?: string;
        appCallbackUrl?: string;
      };
      if (!data.ok) return;
      setConfigured(Boolean(data.configured));
      setConnected(Boolean(data.connected));
      setProfile(data.profile ?? null);
      if (data.callbackUrl) setCallbackUrl(data.callbackUrl);
      if (data.appCallbackUrl) setAppCallbackUrl(data.appCallbackUrl);
      if (data.connected) {
        fetchSpotifyAccountData();
      }
    } catch {
      // ignore offline error
    } finally {
      setStatusLoading(false);
    }
  }, [buildHeaders, fetchSpotifyAccountData]);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  useEffect(() => {
    if (open && connected) {
      fetchSpotifyAccountData();
    }
  }, [open, connected, fetchSpotifyAccountData]);

  // Listen for OAuth popup completion via postMessage
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const payload = event.data as
        | {
            type?: string;
            spotifySessionToken?: string;
            profile?: SpotifyProfileSummary;
            message?: string;
          }
        | undefined;
      if (!payload || !payload.type) return;

      if (payload.type === 'SPOTIFY_AUTH_SUCCESS') {
        setConnecting(false);
        const token = typeof payload.spotifySessionToken === 'string' ? payload.spotifySessionToken : '';
        if (token) {
          setSpotifySessionToken(token);
          sessionTokenRef.current = token;
        }
        setConnected(true);
        setShowSetupGuide(false);
        if (payload.profile) {
          setProfile(payload.profile);
        }
        setActiveTab('playlists');
        onNotify(
          `Akun Spotify berhasil terhubung (${payload.profile?.displayName || 'Spotify'})!`,
          'success'
        );
        fetchSpotifyAccountData(token);
      } else if (payload.type === 'SPOTIFY_AUTH_ERROR') {
        setConnecting(false);
        onNotify(payload.message || 'Otorisasi Spotify dibatalkan.', 'warning');
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [fetchSpotifyAccountData, onNotify]);

  const handleConnectSpotify = async () => {
    if (!configured && !statusLoading) {
      setShowSetupGuide((v) => !v);
      return;
    }

    setConnecting(true);
    try {
      const origin = encodeURIComponent(window.location.origin);
      const res = await fetch(`/api/spotify/auth/url?origin=${origin}`, {
        method: 'GET',
        credentials: 'include',
      });
      const data = (await res.json()) as {
        ok?: boolean;
        url?: string;
        configured?: boolean;
        callbackUrl?: string;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.url) {
        if (data.callbackUrl) setCallbackUrl(data.callbackUrl);
        setConnecting(false);
        setShowSetupGuide(true);
        return;
      }

      const width = 520;
      const height = 700;
      const left = Math.max(0, Math.round(window.screenX + (window.outerWidth - width) / 2));
      const top = Math.max(0, Math.round(window.screenY + (window.outerHeight - height) / 2));
      const popup = window.open(
        data.url,
        'spotify_oauth_popup',
        `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes`
      );
      if (!popup) {
        setConnecting(false);
        onNotify('Popup login diblokir browser. Izinkan popup untuk menghubungkan Spotify.', 'warning');
        return;
      }

      const pollTimer = window.setInterval(() => {
        if (popup.closed) {
          window.clearInterval(pollTimer);
          setConnecting(false);
        }
      }, 600);
    } catch {
      setConnecting(false);
      onNotify('Gagal memulai koneksi ke Spotify.', 'error');
    }
  };

  const handleDisconnect = async () => {
    try {
      await fetch('/api/spotify/disconnect', {
        method: 'POST',
        credentials: 'include',
        headers: buildHeaders(),
      });
    } catch {
      // ignore
    }
    setSpotifySessionToken('');
    sessionTokenRef.current = '';
    setConnected(false);
    setProfile(null);
    setPlaylists([]);
    setRemoteNowPlaying({ isPlaying: false, track: null });
    onNotify('Koneksi akun Spotify diputuskan.', 'info');
  };

  const handleTogglePlayPause = async () => {
    const audio = audioRef.current;
    if (activeTrack?.previewUrl && audio) {
      if (isAudioPlaying) {
        audio.pause();
      } else {
        try {
          if (audio.src !== activeTrack.previewUrl) {
            audio.src = activeTrack.previewUrl;
          }
          audio.volume = muted ? 0 : volume;
          await audio.play();
        } catch {
          onNotify('Tidak dapat memutar audio. Silakan coba lagu lain.', 'warning');
        }
      }
      return;
    }

    if (connected) {
      await handleRemotePlayerAction(remoteNowPlaying.isPlaying ? 'pause' : 'play');
      return;
    }

    const firstPlayableIdx = queueTracks.findIndex((tItem) => Boolean(tItem.previewUrl));
    if (firstPlayableIdx >= 0) {
      playTrackInBuiltInPlayer(queueTracks[firstPlayableIdx], queueTracks, firstPlayableIdx);
    } else {
      onNotify('Pilih lagu di daftar putar atau cari lagu di tab Cari.', 'info');
    }
  };

  const handleStepTrack = async (dir: 1 | -1) => {
    if (queueTracks.length > 0) {
      for (let step = 1; step <= queueTracks.length; step++) {
        const candidateIdx =
          (activeTrackIdx + dir * step + queueTracks.length * 4) % queueTracks.length;
        const candidate = queueTracks[candidateIdx];
        if (candidate?.previewUrl) {
          await playTrackInBuiltInPlayer(candidate, queueTracks, candidateIdx);
          return;
        }
      }
    }
    if (connected) {
      await handleRemotePlayerAction(dir > 0 ? 'next' : 'previous');
    }
  };

  const handleRemotePlayerAction = async (
    action: 'play' | 'pause' | 'next' | 'previous',
    bodyPayload?: { contextUri?: string; trackUri?: string }
  ) => {
    if (!connected) return;
    setControlBusy(true);
    try {
      const res = await fetch(`/api/spotify/player/${action}`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...buildHeaders(),
        },
        body: JSON.stringify(bodyPayload || {}),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        onNotify(data.error || 'Perangkat Spotify tidak aktif.', 'warning');
      } else {
        window.setTimeout(() => fetchSpotifyAccountData(), 500);
      }
    } catch {
      onNotify('Gagal menghubungi perangkat Spotify.', 'error');
    } finally {
      setControlBusy(false);
    }
  };

  const runSearch = useCallback(
    async (rawQuery: string) => {
      const q = rawQuery.trim();
      if (!q) return;
      setSearchLoading(true);
      try {
        const res = await fetch(`/api/spotify/search?q=${encodeURIComponent(q)}`, {
          method: 'GET',
          credentials: 'include',
          headers: buildHeaders(),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          tracks?: SpotifyTrackItem[];
          error?: string;
        };
        if (res.ok && data.ok && Array.isArray(data.tracks)) {
          setSearchResults(data.tracks);
        } else {
          onNotify(data.error || 'Pencarian musik gagal.', 'warning');
        }
      } catch {
        onNotify('Gagal mencari lagu. Periksa koneksi internet.', 'error');
      } finally {
        setSearchLoading(false);
      }
    },
    [buildHeaders, onNotify]
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(searchQuery);
  };

  const handleSaveCustomSpotifyUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseSpotifyInputToEmbed(customUrlInput);
    if (!parsed) {
      onNotify(
        'Masukkan link Spotify valid (contoh: https://open.spotify.com/playlist/... atau spotify:track:...)',
        'warning'
      );
      return;
    }

    const resolved = await loadSpotifyCollection(
      parsed.type,
      parsed.id,
      `Spotify ${parsed.type.toUpperCase()}`,
      true
    );
    if (resolved) {
      const alreadySaved = savedBookmarks.some(
        (b) => b.spotifyId === resolved.spotifyId && b.type === resolved.type
      );
      if (!alreadySaved) {
        persistBookmarks([resolved, ...savedBookmarks]);
      }
      setCustomUrlInput('');
      setActiveTab('player');
      onNotify(`Berhasil memuat & menyimpan "${resolved.title}"!`, 'success');
    }
  };

  const handleCopyCallback = () => {
    const urlToCopy = appCallbackUrl || callbackUrl;
    if (!urlToCopy) return;
    navigator.clipboard?.writeText(urlToCopy).catch(() => {});
    setCopiedCallback(true);
    onNotify('Callback URL Spotify disalin ke clipboard.', 'info');
    window.setTimeout(() => setCopiedCallback(false), 2000);
  };

  const embedSrc = `https://open.spotify.com/embed/${selectedEmbed.type}/${selectedEmbed.id}?utm_source=generator&theme=${theme === 'dark' ? '0' : '1'}`;
  const displayCallbackUrl =
    appCallbackUrl || callbackUrl || `${window.location.origin}/auth/spotify/callback`;
  const isLight = theme === 'light';

  const cardSurfaceClass = isLight
    ? 'bg-white/90 border-emerald-500/20 text-slate-900 shadow-sm'
    : 'bg-slate-900/65 border-white/10 text-white';

  const subTextClass = isLight ? 'text-slate-600' : 'text-slate-400';
  const headingTextClass = isLight ? 'text-slate-900' : 'text-white';

  return (
    <aside
      id="spotify-music-sidebar"
      dir="ltr"
      aria-label="Sidebar Musik Spotify"
      aria-hidden={!open}
      className={`fixed top-16 right-0 bottom-0 z-40 w-[345px] sm:w-[400px] max-w-[calc(100vw-0.5rem)] transition-all duration-300 ease-out flex flex-col border-l shadow-2xl ${
        open
          ? 'translate-x-0 opacity-100 pointer-events-auto'
          : 'translate-x-full opacity-0 pointer-events-none'
      } ${
        isLight
          ? 'bg-gradient-to-b from-[#f0fdf8]/98 via-[#f0f9ff]/98 to-[#fffbeb]/98 border-emerald-500/25 text-slate-900 backdrop-blur-2xl'
          : 'bg-[#031c1a]/96 border-amber-400/25 text-slate-100 backdrop-blur-2xl'
      }`}
    >
      {/* Persistent Audio Player Element (continues across view changes!) */}
      <audio ref={audioRef} preload="none" />

      {/* Top Header */}
      <div
        className={`px-4 py-3 border-b flex items-center justify-between gap-2 shrink-0 ${
          isLight ? 'border-emerald-500/20' : 'border-emerald-400/20'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-lg shadow-emerald-500/25 shrink-0">
            <Music2 className="w-4.5 h-4.5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="font-display font-bold text-sm text-gold-gradient truncate">
                {t.spotifyTitle}
              </h2>
              {isAudioPlaying && (
                <span className="inline-flex items-end gap-0.5 h-3 shrink-0" aria-hidden="true">
                  <span className="w-0.5 h-full bg-emerald-500 rounded-full eq-bar-1" />
                  <span className="w-0.5 h-full bg-amber-500 rounded-full eq-bar-2" />
                  <span className="w-0.5 h-full bg-emerald-500 rounded-full eq-bar-3" />
                </span>
              )}
            </div>
            <p className={`text-[11px] truncate ${subTextClass}`}>
              {connected && profile
                ? `Akun: ${profile.displayName}`
                : activeTrack
                  ? `${activeTrack.name} · ${activeTrack.artist}`
                  : 'Top Indonesia & Top Inggris'}
            </p>
          </div>
        </div>
        <button
          type="button"
          id="btn-close-music-sidebar"
          onClick={onClose}
          aria-label="Tutup Sidebar Musik"
          className={`interactive-pop p-2 rounded-xl border transition shrink-0 ${
            isLight
              ? 'bg-emerald-50 hover:bg-rose-50 border-emerald-500/20 text-slate-700 hover:text-rose-700'
              : 'bg-white/[0.05] hover:bg-rose-500/20 border-white/15 text-slate-300 hover:text-rose-200'
          }`}
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Built-In Interactive Audio Control Deck (Always Accessible!) */}
      <div
        className={`mx-4 mt-3 rounded-2xl border p-3 space-y-2.5 shrink-0 ${
          isLight
            ? 'bg-white/95 border-emerald-500/25 shadow-sm'
            : 'bg-[#052a26]/90 border-emerald-400/25 shadow-lg'
        }`}
      >
        <div className="flex items-center gap-2.5">
          {activeTrack?.image ? (
            <img
              src={activeTrack.image}
              alt={activeTrack.name}
              className={`w-11 h-11 rounded-xl object-cover border border-amber-400/40 shrink-0 ${
                isAudioPlaying ? 'shadow-md shadow-emerald-500/30' : ''
              }`}
            />
          ) : (
            <div className="w-11 h-11 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-500 shrink-0">
              <Disc3 className={`w-5 h-5 ${isAudioPlaying ? 'animate-spin' : ''}`} aria-hidden="true" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className={`text-xs font-bold truncate ${headingTextClass}`}>
              {activeTrack?.name || selectedEmbed.label}
            </p>
            <p className={`text-[11px] truncate ${subTextClass}`}>
              {activeTrack?.artist || (playlistLoading ? 'Memuat daftar lagu...' : 'Pilih lagu di bawah')}
            </p>
          </div>
          {activeTrack?.url && (
            <a
              href={activeTrack.url}
              target="_blank"
              rel="noopener noreferrer"
              title="Buka di Spotify"
              aria-label="Buka lagu di Spotify"
              className={`p-1.5 rounded-lg shrink-0 ${
                isLight
                  ? 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800'
                  : 'bg-emerald-500/15 hover:bg-emerald-500/30 text-emerald-300'
              }`}
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          )}
        </div>

        {/* Scrubber */}
        <div className="space-y-1">
          <input
            type="range"
            aria-label="Posisi pemutaran lagu"
            min={0}
            max={audioDuration || 30}
            step={0.2}
            value={Math.min(audioCurrentTime, audioDuration || 30)}
            onChange={(e) => {
              const nextSec = Number(e.target.value);
              setAudioCurrentTime(nextSec);
              if (audioRef.current) {
                audioRef.current.currentTime = nextSec;
              }
            }}
            className="w-full h-1.5 rounded-lg accent-emerald-500 cursor-pointer"
          />
          <div className={`flex items-center justify-between text-[10px] font-mono tabular-nums ${subTextClass}`}>
            <span>{formatSecondsClock(audioCurrentTime)}</span>
            <span>{formatSecondsClock(audioDuration || (activeTrack?.durationMs ? 30 : 0))}</span>
          </div>
        </div>

        {/* Playback Transport Buttons */}
        <div className="flex items-center justify-between gap-1.5">
          <button
            type="button"
            onClick={() => {
              const nextLoop = !loopTrack;
              setLoopTrack(nextLoop);
              if (audioRef.current) audioRef.current.loop = nextLoop;
            }}
            title={loopTrack ? 'Ulang Lagu Aktif' : 'Ulang Lagu Mati'}
            aria-label="Ulang lagu"
            className={`p-2 rounded-xl border text-xs transition ${
              loopTrack
                ? 'bg-amber-500/20 border-amber-400/55 text-amber-500'
                : isLight
                  ? 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900'
                  : 'bg-white/[0.04] border-white/10 text-slate-400 hover:text-white'
            }`}
          >
            <Repeat className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              id="btn-spotify-prev"
              disabled={controlBusy}
              onClick={() => handleStepTrack(-1)}
              aria-label="Lagu sebelumnya"
              className={`interactive-pop p-2 rounded-xl border disabled:opacity-50 ${
                isLight
                  ? 'bg-slate-100 hover:bg-emerald-100 border-slate-200 text-slate-700'
                  : 'bg-white/[0.06] hover:bg-emerald-500/20 border-white/15 text-slate-200'
              }`}
            >
              <SkipBack className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              id="btn-spotify-play-pause"
              disabled={controlBusy}
              onClick={handleTogglePlayPause}
              aria-label={isAudioPlaying ? t.spotifyPause : t.spotifyPlay}
              className="interactive-pop px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-md shadow-emerald-600/30 disabled:opacity-50"
            >
              {isAudioPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.spotifyPause}</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.spotifyPlay}</span>
                </>
              )}
            </button>
            <button
              type="button"
              id="btn-spotify-next"
              disabled={controlBusy}
              onClick={() => handleStepTrack(1)}
              aria-label="Lagu berikutnya"
              className={`interactive-pop p-2 rounded-xl border disabled:opacity-50 ${
                isLight
                  ? 'bg-slate-100 hover:bg-emerald-100 border-slate-200 text-slate-700'
                  : 'bg-white/[0.06] hover:bg-emerald-500/20 border-white/15 text-slate-200'
              }`}
            >
              <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              const nextMuted = !muted;
              setMuted(nextMuted);
              if (audioRef.current) {
                audioRef.current.volume = nextMuted ? 0 : volume;
              }
            }}
            aria-label={muted ? 'Aktifkan suara' : 'Bisukan suara'}
            title={muted ? 'Aktifkan suara' : 'Bisukan suara'}
            className={`p-2 rounded-xl border text-xs transition ${
              muted
                ? 'bg-rose-500/20 border-rose-400/45 text-rose-500'
                : isLight
                  ? 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900'
                  : 'bg-white/[0.04] border-white/10 text-slate-400 hover:text-white'
            }`}
          >
            {muted ? (
              <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Volume slider */}
        <div className="flex items-center gap-2 pt-0.5">
          <Volume2 className={`w-3 h-3 shrink-0 ${subTextClass}`} aria-hidden="true" />
          <input
            type="range"
            aria-label="Volume musik"
            min={0}
            max={1}
            step={0.05}
            value={muted ? 0 : volume}
            onChange={(e) => {
              const v = Number(e.target.value);
              setVolume(v);
              setMuted(v === 0);
              if (audioRef.current) audioRef.current.volume = v;
            }}
            className="w-full h-1 rounded-lg accent-amber-400 cursor-pointer"
          />
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="px-4 pt-3 shrink-0">
        <div
          className={`grid grid-cols-3 gap-1.5 p-1 rounded-xl border ${
            isLight
              ? 'bg-emerald-50/90 border-emerald-500/20'
              : 'bg-slate-900/75 border-white/10'
          }`}
        >
          <button
            type="button"
            id="tab-spotify-embed"
            onClick={() => setActiveTab('player')}
            className={`py-1.5 px-2 rounded-lg text-[11px] font-bold inline-flex items-center justify-center gap-1 transition ${
              activeTab === 'player'
                ? 'btn-gold shadow'
                : isLight
                  ? 'text-slate-700 hover:text-emerald-900'
                  : 'text-slate-300 hover:text-white'
            }`}
          >
            <Sparkles className="w-3 h-3" aria-hidden="true" />
            <span>{t.spotifyTabPlayer}</span>
          </button>
          <button
            type="button"
            id="tab-spotify-playlists"
            onClick={() => setActiveTab('playlists')}
            className={`py-1.5 px-2 rounded-lg text-[11px] font-bold inline-flex items-center justify-center gap-1 transition ${
              activeTab === 'playlists'
                ? 'btn-gold shadow'
                : isLight
                  ? 'text-slate-700 hover:text-emerald-900'
                  : 'text-slate-300 hover:text-white'
            }`}
          >
            <ListMusic className="w-3 h-3" aria-hidden="true" />
            <span>{t.spotifyTabPlaylist}</span>
          </button>
          <button
            type="button"
            id="tab-spotify-search"
            onClick={() => setActiveTab('search')}
            className={`py-1.5 px-2 rounded-lg text-[11px] font-bold inline-flex items-center justify-center gap-1 transition ${
              activeTab === 'search'
                ? 'btn-gold shadow'
                : isLight
                  ? 'text-slate-700 hover:text-emerald-900'
                  : 'text-slate-300 hover:text-white'
            }`}
          >
            <Search className="w-3 h-3" aria-hidden="true" />
            <span>{t.spotifyTabSearch}</span>
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-3.5">
        {/* TAB 1: Active Playlist Queue + Instant ID / EN Top Chart Switcher + Collapsible Embed */}
        {activeTab === 'player' && (
          <div className="space-y-3.5">
            {/* Quick Top Indonesia / English Chart Switcher */}
            <div className="flex flex-wrap gap-1.5">
              {CURATED_PRESETS.slice(0, 4).map((preset) => {
                const isSelected = selectedEmbed.id === preset.spotifyId;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      loadSpotifyCollection(preset.type, preset.spotifyId, preset.title, true)
                    }
                    className={`interactive-pop px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition ${
                      isSelected
                        ? 'bg-emerald-600 border-emerald-400 text-white shadow-sm'
                        : isLight
                          ? 'bg-white border-emerald-500/25 text-emerald-900 hover:bg-emerald-50'
                          : 'bg-slate-900/70 border-white/15 text-slate-200 hover:border-emerald-400/50'
                    }`}
                  >
                    {preset.shortLabel}
                  </button>
                );
              })}
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <p
                  className={`text-[11px] font-bold uppercase tracking-wider truncate ${
                    isLight ? 'text-amber-700' : 'text-amber-300'
                  }`}
                >
                  {t.spotifyQueue}: {selectedEmbed.label}
                </p>
                <span className={`text-[10px] font-mono shrink-0 ${subTextClass}`}>
                  {queueTracks.length} {t.spotifyTracksSuffix}
                </span>
              </div>

              {playlistLoading ? (
                <p className={`text-xs text-center py-5 ${subTextClass}`}>Memuat daftar lagu...</p>
              ) : queueTracks.length === 0 ? (
                <p className={`text-xs text-center py-4 ${subTextClass}`}>
                  Pilih playlist di tab Playlist atau cari lagu di tab Cari.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {queueTracks.slice(0, 30).map((track, idx) => {
                    const isCurrent = activeTrack?.id === track.id;
                    return (
                      <button
                        key={`${track.id}-${idx}`}
                        type="button"
                        onClick={() => playTrackInBuiltInPlayer(track, queueTracks, idx)}
                        className={`interactive-pop w-full text-left p-2 rounded-xl border transition flex items-center gap-2.5 ${
                          isCurrent
                            ? isLight
                              ? 'bg-emerald-50 border-emerald-500/60 shadow-sm'
                              : 'bg-emerald-950/60 border-amber-400/55 shadow-md'
                            : isLight
                              ? 'bg-white/90 border-emerald-500/15 hover:border-emerald-500/45'
                              : 'bg-slate-900/55 border-white/10 hover:border-emerald-400/40'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-bold shrink-0 ${
                            isLight
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-emerald-600/20 text-emerald-300'
                          }`}
                        >
                          {isCurrent && isAudioPlaying ? (
                            <Pause className="w-3 h-3" aria-hidden="true" />
                          ) : (
                            <Play className="w-3 h-3" aria-hidden="true" />
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className={`text-xs font-bold truncate ${headingTextClass}`}>
                            {track.name}
                          </p>
                          <p className={`text-[10px] truncate ${subTextClass}`}>{track.artist}</p>
                        </div>
                        {track.previewUrl && (
                          <span
                            className={`px-1.5 py-0.5 rounded text-[9px] font-semibold shrink-0 ${
                              isLight
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-emerald-500/15 text-emerald-300'
                            }`}
                          >
                            {t.spotifyReadyPlay}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Collapsible Official Spotify Embed */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowWidgetEmbed((v) => !v)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl border text-[11px] font-bold ${
                  isLight
                    ? 'bg-white border-emerald-500/20 text-slate-700 hover:text-slate-950'
                    : 'bg-slate-900/60 border-white/10 text-slate-300 hover:text-white'
                }`}
              >
                <span>Widget Resmi Spotify Embed</span>
                {showWidgetEmbed ? (
                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
              {showWidgetEmbed && (
                <div className="mt-2 rounded-2xl overflow-hidden border border-emerald-400/25 bg-slate-950/80 shadow-lg">
                  <iframe
                    key={embedSrc}
                    title={`Spotify Player - ${selectedEmbed.label}`}
                    src={embedSrc}
                    width="100%"
                    height="152"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                    className="block w-full border-0"
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: Curated Top Indonesia & English Playlists + Custom URL Saver + Connected Account */}
        {activeTab === 'playlists' && (
          <div className="space-y-4">
            <form onSubmit={handleSaveCustomSpotifyUrl} className="space-y-2">
              <label
                htmlFor="spotify-custom-url"
                className={`block text-[11px] font-bold ${
                  isLight ? 'text-slate-700' : 'text-slate-300'
                }`}
              >
                {t.spotifyUrlLabel}
              </label>
              <div className="flex gap-1.5">
                <div className="relative flex-1 min-w-0">
                  <Link2
                    className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="spotify-custom-url"
                    type="text"
                    value={customUrlInput}
                    onChange={(e) => setCustomUrlInput(e.target.value)}
                    placeholder="https://open.spotify.com/playlist/..."
                    className={`w-full pl-8 pr-2.5 py-2 rounded-xl border text-xs focus:outline-none focus:border-emerald-500 ${
                      isLight
                        ? 'bg-white border-emerald-500/25 text-slate-900 placeholder:text-slate-400'
                        : 'bg-slate-900/80 border-white/15 text-white placeholder:text-slate-400'
                    }`}
                  />
                </div>
                <button
                  type="submit"
                  disabled={playlistLoading}
                  className="interactive-pop px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1 shrink-0 disabled:opacity-50"
                >
                  <BookmarkPlus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{playlistLoading ? '...' : t.spotifyLoadBtn}</span>
                </button>
              </div>
            </form>

            {savedBookmarks.length > 0 && (
              <div className="space-y-2">
                <p
                  className={`text-[11px] font-bold uppercase tracking-wider ${
                    isLight ? 'text-amber-700' : 'text-amber-300'
                  }`}
                >
                  Playlist Tersimpanmu
                </p>
                {savedBookmarks.map((bm) => (
                  <div
                    key={bm.id}
                    className={`interactive-pop p-2.5 rounded-xl border hover:border-amber-400/50 flex items-center gap-2.5 ${cardSurfaceClass}`}
                  >
                    {bm.image ? (
                      <img
                        src={bm.image}
                        alt={bm.title}
                        className="w-10 h-10 rounded-lg object-cover shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-emerald-900/20 flex items-center justify-center text-emerald-500 shrink-0">
                        <Music2 className="w-4 h-4" aria-hidden="true" />
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={async () => {
                        await loadSpotifyCollection(bm.type, bm.spotifyId, bm.title, true);
                        setActiveTab('player');
                      }}
                      className="min-w-0 flex-1 text-left"
                    >
                      <p className={`text-xs font-bold truncate ${headingTextClass}`}>{bm.title}</p>
                      <p className={`text-[10px] truncate ${subTextClass}`}>{bm.subtitle}</p>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        persistBookmarks(savedBookmarks.filter((item) => item.id !== bm.id))
                      }
                      aria-label={`Hapus ${bm.title}`}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/15 shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-2">
              <p
                className={`text-[11px] font-bold uppercase tracking-wider ${
                  isLight ? 'text-emerald-700' : 'text-emerald-300'
                }`}
              >
                Top Musik Indonesia &amp; Inggris Pilihan
              </p>
              {CURATED_PRESETS.map((preset) => {
                const isSelected =
                  selectedEmbed.id === preset.spotifyId && selectedEmbed.type === preset.type;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={async () => {
                      await loadSpotifyCollection(
                        preset.type,
                        preset.spotifyId,
                        preset.title,
                        true
                      );
                      setActiveTab('player');
                    }}
                    className={`interactive-pop w-full text-left p-3 rounded-2xl border transition flex items-center justify-between gap-2.5 ${
                      isSelected
                        ? isLight
                          ? 'bg-emerald-50 border-emerald-500 shadow-sm'
                          : 'bg-emerald-950/75 border-amber-400/60 shadow-lg'
                        : cardSurfaceClass
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`text-xs font-bold truncate ${headingTextClass}`}
                        >
                          {preset.title}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[9px] font-bold shrink-0 ${
                            isLight
                              ? 'bg-amber-100 text-amber-800 border border-amber-300'
                              : 'bg-amber-400/15 text-amber-300 border border-amber-400/30'
                          }`}
                        >
                          {preset.badge}
                        </span>
                      </div>
                      <p className={`text-[11px] line-clamp-1 mt-0.5 ${subTextClass}`}>
                        {preset.subtitle}
                      </p>
                    </div>
                    <span className="p-2 rounded-xl bg-emerald-600 text-white shrink-0">
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </button>
                );
              })}
            </div>

            {connected && (
              <div className="space-y-2 pt-2 border-t border-emerald-500/20">
                <p
                  className={`text-[11px] font-bold uppercase tracking-wider ${
                    isLight ? 'text-sky-700' : 'text-sky-300'
                  }`}
                >
                  Playlist Akun Spotify Kamu
                </p>
                {playlistsLoading ? (
                  <p className={`text-xs py-3 ${subTextClass}`}>Memuat daftar putar akun...</p>
                ) : playlists.length === 0 ? (
                  <p className={`text-xs py-2 ${subTextClass}`}>Belum ada playlist di akun Spotify-mu.</p>
                ) : (
                  playlists.map((pl) => (
                    <div
                      key={pl.id}
                      className={`interactive-pop p-2.5 rounded-xl border flex items-center gap-2.5 ${cardSurfaceClass}`}
                    >
                      {pl.image ? (
                        <img
                          src={pl.image}
                          alt={pl.name}
                          className="w-10 h-10 rounded-lg object-cover shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-emerald-950 flex items-center justify-center text-emerald-300 shrink-0">
                          <ListMusic className="w-4 h-4" aria-hidden="true" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className={`text-xs font-bold truncate ${headingTextClass}`}>
                          {pl.name}
                        </p>
                        <p className={`text-[10px] truncate ${subTextClass}`}>
                          {pl.tracksTotal} {t.spotifyTracksSuffix} · {pl.owner}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await loadSpotifyCollection('playlist', pl.id, pl.name, true);
                          setActiveTab('player');
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold shrink-0"
                      >
                        {t.spotifyPlay}
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Instant Working Music Search */}
        {activeTab === 'search' && (
          <div className="space-y-3">
            <form onSubmit={handleSearchSubmit} className="flex gap-1.5">
              <input
                id="spotify-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.spotifySearchPlaceholder}
                className={`flex-1 min-w-0 px-3 py-2 rounded-xl border text-xs focus:outline-none focus:border-emerald-500 ${
                  isLight
                    ? 'bg-white border-emerald-500/25 text-slate-900 placeholder:text-slate-400'
                    : 'bg-slate-900/80 border-white/15 text-white placeholder:text-slate-400'
                }`}
              />
              <button
                type="submit"
                id="btn-spotify-search-submit"
                disabled={searchLoading}
                className="interactive-pop px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shrink-0 disabled:opacity-50"
              >
                {searchLoading ? '...' : t.spotifySearchBtn}
              </button>
            </form>

            {/* Quick Suggestion Chips: Indonesian & English Top Artists */}
            <div className="flex flex-wrap gap-1.5">
              {QUICK_SEARCH_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => {
                    setSearchQuery(chip);
                    runSearch(chip);
                  }}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border transition ${
                    isLight
                      ? 'bg-emerald-50 hover:bg-emerald-100 border-emerald-500/30 text-emerald-800'
                      : 'bg-emerald-500/12 hover:bg-emerald-500/25 border-emerald-400/25 text-emerald-300'
                  }`}
                >
                  {chip}
                </button>
              ))}
            </div>

            {searchLoading ? (
              <p className={`text-xs text-center py-6 ${subTextClass}`}>Mencari lagu...</p>
            ) : searchResults.length === 0 ? (
              <p className={`text-[11px] text-center py-5 ${subTextClass}`}>
                Cari lagu hits Indonesia atau Inggris favoritmu, atau pilih artis di atas untuk
                langsung memutar!
              </p>
            ) : (
              <div className="space-y-2">
                {searchResults.map((track, idx) => {
                  const isCurrent = activeTrack?.id === track.id;
                  return (
                    <div
                      key={`${track.id}-${idx}`}
                      className={`interactive-pop p-2.5 rounded-xl border flex items-center gap-2.5 ${
                        isCurrent
                          ? isLight
                            ? 'bg-emerald-50 border-emerald-500/60'
                            : 'bg-emerald-950/60 border-amber-400/55'
                          : cardSurfaceClass
                      }`}
                    >
                      {track.image ? (
                        <img
                          src={track.image}
                          alt={track.name}
                          className="w-10 h-10 rounded-lg object-cover shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-emerald-950 flex items-center justify-center text-emerald-300 shrink-0">
                          <Music2 className="w-4 h-4" aria-hidden="true" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className={`text-xs font-bold truncate ${headingTextClass}`}>
                          {track.name}
                        </p>
                        <p className={`text-[10px] truncate ${subTextClass}`}>{track.artist}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => playTrackInBuiltInPlayer(track, searchResults, idx)}
                        aria-label={`Putar ${track.name}`}
                        className="interactive-pop p-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white shrink-0"
                      >
                        {isCurrent && isAudioPlaying ? (
                          <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Play className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Compact Optional Spotify Account Connection Card */}
        <section
          className={`rounded-2xl border p-3 space-y-2 ${
            isLight
              ? 'border-emerald-500/20 bg-emerald-50/75'
              : 'border-emerald-400/20 bg-emerald-950/25'
          }`}
        >
          {connected && profile ? (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                {profile.image ? (
                  <img
                    src={profile.image}
                    alt={profile.displayName}
                    className="w-8 h-8 rounded-full object-cover border border-emerald-400/50 shrink-0"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                    {profile.displayName.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <p className={`text-xs font-bold truncate ${headingTextClass}`}>
                    {profile.displayName}
                  </p>
                  <p
                    className={`text-[10px] truncate ${
                      isLight ? 'text-emerald-700' : 'text-emerald-300'
                    }`}
                  >
                    Spotify {profile.product || 'Terhubung'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => fetchSpotifyAccountData()}
                  aria-label="Segarkan akun Spotify"
                  className="p-1.5 rounded-lg bg-white/[0.06] hover:bg-white/15 text-slate-400"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleDisconnect}
                  title="Putuskan Koneksi Spotify"
                  className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/30 text-[10px] font-semibold text-rose-400"
                >
                  <LogOut className="w-3 h-3" aria-hidden="true" />
                  <span>Putus</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Headphones
                    className={`w-4 h-4 shrink-0 ${
                      isLight ? 'text-emerald-700' : 'text-emerald-300'
                    }`}
                    aria-hidden="true"
                  />
                  <span
                    className={`text-[11px] font-semibold truncate ${
                      isLight ? 'text-slate-700' : 'text-slate-300'
                    }`}
                  >
                    {t.spotifySyncAccount}
                  </span>
                </div>
                <button
                  type="button"
                  id="btn-connect-spotify-oauth"
                  onClick={handleConnectSpotify}
                  disabled={connecting || statusLoading}
                  className="interactive-pop px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] inline-flex items-center gap-1 shrink-0 disabled:opacity-60"
                >
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  <span>{connecting ? 'Membuka...' : configured ? 'Hubungkan' : 'Info Akun'}</span>
                </button>
              </div>

              {showSetupGuide && !configured && (
                <div
                  className={`rounded-xl border p-2.5 text-[10px] space-y-1.5 ${
                    isLight
                      ? 'bg-amber-50 border-amber-300 text-amber-900'
                      : 'bg-amber-950/60 border-amber-400/35 text-amber-200'
                  }`}
                >
                  <p className="font-semibold leading-relaxed">
                    Semua fitur putar &amp; cari lagu sudah langsung berfungsi! Jika admin ingin
                    mengaktifkan login akun Spotify, tambahkan{' '}
                    <code className="font-mono">SPOTIFY_CLIENT_ID</code> &amp;{' '}
                    <code className="font-mono">SPOTIFY_CLIENT_SECRET</code> di Secrets lalu
                    daftarkan Redirect URI:
                  </p>
                  <div className="flex items-center gap-1.5">
                    <code
                      className={`flex-1 truncate font-mono text-[10px] px-2 py-1 rounded-lg border ${
                        isLight
                          ? 'bg-white border-amber-300 text-amber-950'
                          : 'bg-slate-950/70 border-amber-400/25 text-amber-100'
                      }`}
                    >
                      {displayCallbackUrl}
                    </code>
                    <button
                      type="button"
                      onClick={handleCopyCallback}
                      aria-label="Salin Callback URL Spotify"
                      className={`p-1.5 rounded-lg shrink-0 ${
                        isLight
                          ? 'bg-amber-200/80 hover:bg-amber-300 text-amber-900'
                          : 'bg-amber-500/20 hover:bg-amber-500/35 text-amber-200'
                      }`}
                    >
                      {copiedCallback ? (
                        <Check className="w-3 h-3" aria-hidden="true" />
                      ) : (
                        <Copy className="w-3 h-3" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </aside>
  );
};
