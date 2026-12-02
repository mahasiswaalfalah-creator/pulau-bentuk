import { useCallback, useEffect, useRef, useState } from "react";
import Swal from "sweetalert2";
import LevelOne from "./components/LevelOne";
import {
  startBackgroundMusic,
  stopBackgroundMusic,
} from "./audio/backgroundMusic";
import "sweetalert2/dist/sweetalert2.min.css";
import "./App.css";

const gameAlert = Swal.mixin({
  buttonsStyling: false,
  customClass: {
    popup: "game-alert-popup",
    title: "game-alert-title",
    htmlContainer: "game-alert-content",
    actions: "game-alert-actions",
    confirmButton: "game-alert-confirm",
    cancelButton: "game-alert-cancel",
  },
});

const worlds = [
  { id: 1, name: "Pulau Bentuk", icon: "🔺", levels: 6, color: "green" },
  { id: 2, name: "Hutan Geometri", icon: "🌳", levels: 6, color: "blue" },
  { id: 3, name: "Lembah Lingkaran", icon: "🔵", levels: 6, color: "purple" },
  { id: 4, name: "Pegunungan Pola", icon: "⛰️", levels: 6, color: "orange" },
  { id: 5, name: "Kerajaan Bangun", icon: "🏰", levels: 6, color: "pink" },
  { id: 6, name: "Final Boss", icon: "👹", levels: 6, color: "boss" },
];

const BASE_GAME_LEVELS = 30;
const TOTAL_GAME_LEVELS = BASE_GAME_LEVELS + 6;
const FINAL_BOSS_TEST_UNLOCKED = true;

const tabs = [
  { id: "map", icon: "🗺️", label: "Peta" },
  { id: "achievements", icon: "🏆", label: "Pencapaian" },
  { id: "collection", icon: "🎒", label: "Koleksi" },
  { id: "profile", icon: "👤", label: "Profil" },
];

function starsForScore(score, total = 5) {
  if (score <= 0 || total <= 0) return 0;
  if (score >= total) return 3;
  if (score >= Math.ceil(total * 0.6)) return 2;
  return 1;
}

const characters = [
  {
    id: "player",
    name: "Raka",
    role: "Penjelajah",
    src: "/assets/characters/player.svg",
  },
  {
    id: "sari",
    name: "Sari",
    role: "Pemberani",
    src: "/assets/characters/player-sari.svg",
  },
  {
    id: "bimo",
    name: "Bimo",
    role: "Penjaga alam",
    src: "/assets/characters/player-bimo.svg",
  },
  {
    id: "piko",
    name: "Piko",
    role: "Robot pintar",
    src: "/assets/characters/player-piko.svg",
  },
];

const mobileIntroQuery = "(max-width: 700px) and (orientation: portrait)";

function getLevelStorageKey(worldId, levelNumber) {
  return worldId === 1
    ? `pulauBentukLevel${levelNumber}Complete`
    : `pulauBentukWorld${worldId}Level${levelNumber}Complete`;
}

function readAllProgress() {
  const progress = {};
  worlds.forEach((world) => {
    progress[world.id] = Array.from(
      { length: world.levels },
      (_, index) =>
        localStorage.getItem(getLevelStorageKey(world.id, index + 1)) ===
        "true",
    );
  });
  return progress;
}

function allMainWorldsHaveThreeStars() {
  return worlds.slice(0, 5).every((world) =>
    Array.from({ length: world.levels }, (_, index) => {
      const scoreKey = world.id === 1
        ? `pulauBentukLevel${index + 1}Score`
        : `pulauBentukWorld${world.id}Level${index + 1}Score`;
      return localStorage.getItem(getLevelStorageKey(world.id, index + 1)) === "true"
        && localStorage.getItem(scoreKey) === "5";
    }).every(Boolean),
  );
}

function App() {
  const [activeTab, setActiveTab] = useState("map");
  const [showWorlds, setShowWorlds] = useState(false);
  const [selectedWorld, setSelectedWorld] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [activeLevel, setActiveLevel] = useState(null);
  const [playerName, setPlayerName] = useState(
    () => localStorage.getItem("pulauBentukPlayerName") || "",
  );
  const [nameDraft, setNameDraft] = useState(
    () => localStorage.getItem("pulauBentukPlayerName") || "",
  );
  const [playerCharacter, setPlayerCharacter] = useState(
    () => localStorage.getItem("pulauBentukCharacter") || "player",
  );
  const [characterDraft, setCharacterDraft] = useState(
    () => localStorage.getItem("pulauBentukCharacter") || "player",
  );
  const [showNameDialog, setShowNameDialog] = useState(
    () => !localStorage.getItem("pulauBentukPlayerName"),
  );
  const [showOpeningScreen, setShowOpeningScreen] = useState(
    () => sessionStorage.getItem("pulauBentukZpIntroSeen") !== "true",
  );
  const [introSoundEnabled, setIntroSoundEnabled] = useState(false);
  const [introSoundNeedsGesture, setIntroSoundNeedsGesture] = useState(false);
  const introVideoRef = useRef(null);
  const [isMobileIntro, setIsMobileIntro] = useState(
    () => window.matchMedia(mobileIntroQuery).matches,
  );
  const [showGameLoading, setShowGameLoading] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(
    () => localStorage.getItem("pulauBentukSound") !== "false",
  );
  const [musicEnabled, setMusicEnabled] = useState(
    () => localStorage.getItem("pulauBentukMusic") !== "false",
  );
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const handleIntroComplete = useCallback(() => {
    setShowOpeningScreen(false);
    setShowGameLoading(true);
  }, []);

  function toggleIntroSound() {
    const nextEnabled = !introSoundEnabled;
    const video = introVideoRef.current;
    setIntroSoundEnabled(nextEnabled);
    setIntroSoundNeedsGesture(false);

    if (!video) return;
    video.muted = !nextEnabled;
    if (nextEnabled) {
      video.play().catch(() => {
        video.muted = true;
        setIntroSoundEnabled(false);
        setIntroSoundNeedsGesture(true);
      });
    }
  }

  useEffect(() => {
    if (!showOpeningScreen) return undefined;

    const video = introVideoRef.current;
    if (!video) return undefined;
    let cancelled = false;

    // Coba putar dengan audio. Jika kebijakan browser menolak autoplay bersuara,
    // intro tetap berjalan tanpa suara dan tombol aktivasi menjadi fallback.
    video.muted = false;
    video.play().then(() => {
      if (cancelled) return;
      setIntroSoundEnabled(true);
      setIntroSoundNeedsGesture(false);
      setAudioUnlocked(true);
    }).catch(() => {
      if (cancelled) return;
      video.muted = true;
      setIntroSoundEnabled(false);
      setIntroSoundNeedsGesture(true);
      video.play().catch(() => {});
    });

    return () => {
      cancelled = true;
    };
  }, [isMobileIntro, showOpeningScreen]);

  useEffect(() => {
    const mediaQuery = window.matchMedia(mobileIntroQuery);
    const updateIntroForViewport = (event) => setIsMobileIntro(event.matches);
    mediaQuery.addEventListener("change", updateIntroForViewport);
    return () => mediaQuery.removeEventListener("change", updateIntroForViewport);
  }, []);

  useEffect(() => {
    const unlockAudio = () => {
      if (!audioUnlocked) setAudioUnlocked(true);
      if (musicEnabled && !showOpeningScreen && !showGameLoading) {
        startBackgroundMusic(activeLevel?.worldId === 6 ? "boss" : activeLevel === null ? "home" : "game");
      }
    };
    window.addEventListener("pointerdown", unlockAudio);
    window.addEventListener("keydown", unlockAudio);
    return () => {
      window.removeEventListener("pointerdown", unlockAudio);
      window.removeEventListener("keydown", unlockAudio);
    };
  }, [activeLevel, audioUnlocked, musicEnabled, showGameLoading, showOpeningScreen]);

  useEffect(() => {
    if (musicEnabled && audioUnlocked && !showOpeningScreen && !showGameLoading) {
      startBackgroundMusic(activeLevel?.worldId === 6 ? "boss" : activeLevel === null ? "home" : "game");
    } else {
      stopBackgroundMusic();
    }
    return stopBackgroundMusic;
  }, [activeLevel, audioUnlocked, musicEnabled, showGameLoading, showOpeningScreen]);

  useEffect(() => {
    if (!showNameDialog && !showSettings) return undefined;

    const previousBodyOverflow = document.body.style.overflow;
    const previousRootOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousRootOverflow;
    };
  }, [showNameDialog, showSettings]);

  useEffect(() => {
    if (sessionStorage.getItem("pulauBentukZpIntroSeen") !== "true") {
      setShowOpeningScreen(true);
    }
  }, []);

  useEffect(() => {
    if (!showOpeningScreen) return undefined;

    // Tandai sebelum animasi selesai agar refresh langsung masuk ke beranda.
    sessionStorage.setItem("pulauBentukZpIntroSeen", "true");
    const timer = window.setTimeout(handleIntroComplete, 15000);
    return () => window.clearTimeout(timer);
  }, [handleIntroComplete, showOpeningScreen]);

  useEffect(() => {
    if (!showGameLoading) return undefined;
    const timer = window.setTimeout(() => setShowGameLoading(false), 1900);
    return () => window.clearTimeout(timer);
  }, [showGameLoading]);

  const [coins, setCoins] = useState(
    () => Number(localStorage.getItem("pulauBentukCoins")) || 0,
  );
  const coinsRef = useRef(coins);
  const [diamonds, setDiamonds] = useState(
    () => Number(localStorage.getItem("pulauBentukDiamonds")) || 0,
  );

  const [worldProgress, setWorldProgress] = useState(readAllProgress);

  // Satu bentuk yang dikumpulkan menghasilkan 10 koin dan 1 diamond.
  const collectReward = useCallback((coinsEarned, diamondsEarned) => {
    const updatedCoins = coinsRef.current + coinsEarned;
    coinsRef.current = updatedCoins;
    localStorage.setItem("pulauBentukCoins", String(updatedCoins));
    setCoins(updatedCoins);

    setDiamonds((current) => {
      const updated = current + diamondsEarned;
      localStorage.setItem("pulauBentukDiamonds", String(updated));
      return updated;
    });
  }, []);

  const spendCoins = useCallback((amount) => {
    if (coinsRef.current < amount) return false;
    const updatedCoins = coinsRef.current - amount;
    coinsRef.current = updatedCoins;
    localStorage.setItem("pulauBentukCoins", String(updatedCoins));
    setCoins(updatedCoins);
    return true;
  }, []);

  const isWorldUnlocked = useCallback(
    (worldId) => {
      if (worldId === 1) return true;
      if (worldId === 6) {
        return FINAL_BOSS_TEST_UNLOCKED || allMainWorldsHaveThreeStars();
      }
      const previousWorld = worldProgress[worldId - 1] || [];
      return previousWorld.length > 0 && previousWorld.every(Boolean);
    },
    [worldProgress],
  );

  const totalCompleted = Object.values(worldProgress).reduce(
    (sum, levels) => sum + levels.filter(Boolean).length,
    0,
  );
  const isGameFinished = totalCompleted === TOTAL_GAME_LEVELS;
  const currentPlayerLevel = Math.min(totalCompleted + 1, TOTAL_GAME_LEVELS);
  const progressPercent = (totalCompleted / TOTAL_GAME_LEVELS) * 100;
  const selectedCharacter =
    characters.find((character) => character.id === playerCharacter) ||
    characters[0];
  const previewCharacter =
    characters.find((character) => character.id === characterDraft) ||
    characters[0];

  function openNameDialog() {
    setNameDraft(playerName);
    setCharacterDraft(playerCharacter);
    setShowNameDialog(true);
  }

  function savePlayerName(event) {
    event.preventDefault();
    const cleanName = nameDraft.trim().replace(/\s+/g, " ").slice(0, 16);
    if (!cleanName) return;
    localStorage.setItem("pulauBentukPlayerName", cleanName);
    localStorage.setItem("pulauBentukCharacter", characterDraft);
    setPlayerName(cleanName);
    setPlayerCharacter(characterDraft);
    setShowNameDialog(false);
  }

  function toggleMusic() {
    const next = !musicEnabled;
    setMusicEnabled(next);
    localStorage.setItem("pulauBentukMusic", String(next));
    if (next) {
      setAudioUnlocked(true);
      startBackgroundMusic(activeLevel?.worldId === 6 ? "boss" : activeLevel === null ? "home" : "game");
    } else {
      stopBackgroundMusic();
    }
  }

  function openWorld(world) {
    if (!isWorldUnlocked(world.id)) {
      gameAlert.fire({
        icon: "info",
        title: "Dunia masih terkunci",
        text: "Selesaikan semua level di dunia sebelumnya untuk membuka dunia ini.",
        confirmButtonText: "Mengerti",
      });
      return;
    }
    setSelectedWorld(world);
  }

  function backToMap() {
    setSelectedWorld(null);
    setActiveTab("map");
  }

  async function resetAllProgress() {
    const result = await gameAlert.fire({
      icon: "warning",
      title: "Ulangi progres?",
      text: "Semua progres, koin, dan diamond akan diatur kembali dari awal.",
      showCancelButton: true,
      confirmButtonText: "Ya, ulangi",
      cancelButtonText: "Batal",
      reverseButtons: true,
      focusCancel: true,
    });
    if (!result.isConfirmed) return;

    Object.keys(localStorage).forEach((key) => {
      if (
        key.startsWith("pulauBentuk") &&
        key !== "pulauBentukPlayerName" &&
        key !== "pulauBentukCharacter" &&
        key !== "pulauBentukMusic"
      ) {
        localStorage.removeItem(key);
      }
    });

    setCoins(0);
    coinsRef.current = 0;
    setDiamonds(0);
    setWorldProgress(readAllProgress());
    setSelectedWorld(null);
    setActiveLevel(null);
    setShowSettings(false);
  }

  if (activeLevel !== null) {
    return (
      <LevelOne
        key={`${activeLevel.worldId}-${activeLevel.levelNumber}`}
        worldId={activeLevel.worldId}
        levelNumber={activeLevel.levelNumber}
        worldName={worlds.find((world) => world.id === activeLevel.worldId)?.name}
        characterId={selectedCharacter.id}
        characterSrc={selectedCharacter.src}
        musicEnabled={musicEnabled}
        onToggleMusic={toggleMusic}
        soundEnabled={soundEnabled}
        coins={coins}
        diamonds={diamonds}
        onCollectItem={collectReward}
        onSpendCoins={spendCoins}
        nextWorldUnlocked={isWorldUnlocked(activeLevel.worldId + 1)}
        onLevelComplete={() => setWorldProgress(readAllProgress())}
        onNextLevel={(nextWorldId, nextLevelNumber) => {
          setWorldProgress(readAllProgress());
          const targetWorld =
            worlds.find((w) => w.id === nextWorldId) || worlds[0];
          setSelectedWorld(targetWorld);
          setActiveLevel({
            worldId: nextWorldId,
            levelNumber: nextLevelNumber,
          });
        }}
        onBack={() => {
          setWorldProgress(readAllProgress());
          setActiveLevel(null);
        }}
      />
    );
  }

  const currentWorldLevels = selectedWorld
    ? worldProgress[selectedWorld.id] || []
    : [];
  const unlockedLevels = currentWorldLevels.map((_, index) => {
    if (index === 0) return true;
    return currentWorldLevels[index - 1];
  });

  const achievements = [
    {
      title: "Langkah Pertama",
      desc: "Selesaikan Level 1 di Pulau Bentuk",
      done: worldProgress[1]?.[0],
    },
    {
      title: "Penakluk Pulau Bentuk",
      desc: "Selesaikan seluruh 6 level Dunia 1",
      done: worldProgress[1]?.every(Boolean),
    },
    {
      title: "Penjelajah Hutan Geometri",
      desc: "Selesaikan seluruh 6 level Dunia 2",
      done: worldProgress[2]?.every(Boolean),
    },
    {
      title: "Master Lembah Lingkaran",
      desc: "Selesaikan seluruh 6 level Dunia 3",
      done: worldProgress[3]?.every(Boolean),
    },
    {
      title: "Pendaki Pegunungan Pola",
      desc: "Selesaikan seluruh 6 level Dunia 4",
      done: worldProgress[4]?.every(Boolean),
    },
    {
      title: "Master Kerajaan Bangun",
      desc: "Selesaikan seluruh 6 level Dunia 5",
      done: worldProgress[5]?.every(Boolean),
    },
    {
      title: "Penakluk Final Boss (Tamat!)",
      desc: "Selesaikan semua 36 level dan kalahkan Final Boss",
      done: isGameFinished,
    },
  ];

  const isMapScreen = !selectedWorld && activeTab === "map";
  const isHomeScreen = isMapScreen && !showWorlds;
  const startLatestLevel = () => {
    const latestUnlocked =
      [...worlds].reverse().find((world) => isWorldUnlocked(world.id)) || worlds[0];
    openWorld(latestUnlocked);
  };
  const showAppTab = (tabId) => {
    setSelectedWorld(null);
    setShowWorlds(false);
    setActiveTab(tabId);
  };
  const openWorldMap = () => {
    setSelectedWorld(null);
    setActiveTab("map");
    setShowWorlds(true);
  };
  const goHome = () => {
    setSelectedWorld(null);
    setShowWorlds(false);
    setActiveTab("map");
  };

  return (
    <main className={`game game-hub ${isMapScreen ? "game-map" : ""} ${isHomeScreen ? "game-home" : ""}`}>
      {!activeLevel ? (
      <header className="home-topbar" inert={showNameDialog || showSettings}>
        <button className="home-brand" onClick={goHome} aria-label="Kembali ke beranda"><span>◆</span><strong>PULAU BENTUK</strong></button>
        <button className="home-player" onClick={() => showAppTab("profile")} aria-label="Lihat profil peserta">
          <img src={selectedCharacter.src} alt="" />
          <span><small>SISWA</small><strong>{playerName || "Isi nama"}</strong><small>LEVEL {currentPlayerLevel}</small></span>
          <i><b style={{ width: `${progressPercent}%` }} /></i>
        </button>
        <div className="home-utilities"><span title="Koin">🪙 {coins}</span><span title="Diamond">💎 {diamonds}</span><button className="home-settings" onClick={() => setShowSettings(true)} aria-label="Pengaturan" title="Pengaturan" aria-haspopup="dialog" aria-expanded={showSettings}>⚙</button></div>
      </header>
      ) : <header className="topbar">
        <div className="brand">
          <span className="brand-icon">🔷</span>
          <div>
            <h1>PULAU BENTUK</h1>
            <p>Petualangan Dunia Geometri</p>
          </div>
        </div>

        <section className="student-card" aria-label="Profil peserta">
          <button
            className="student-avatar"
            onClick={openNameDialog}
            aria-label="Ubah nama peserta"
          >
            <img src={selectedCharacter.src} alt="" />
          </button>
          <div className="student-details">
            <span className="student-label">Siswa</span>
            <button className="student-name" onClick={openNameDialog}>
              {playerName || "Isi nama kamu"}
            </button>
            <div
              className="student-progress-track"
              role="progressbar"
              aria-label="Progres petualangan"
              aria-valuemin={0}
              aria-valuemax={TOTAL_GAME_LEVELS}
              aria-valuenow={totalCompleted}
            >
              <span style={{ width: `${progressPercent}%` }} />
            </div>
            <span className="student-level">
              Level {currentPlayerLevel} <span>·</span> {totalCompleted}/{TOTAL_GAME_LEVELS}
            </span>
          </div>
          <button
            className="student-edit"
            onClick={openNameDialog}
            aria-label="Edit nama"
            title="Edit nama"
          >
            ✎
          </button>
        </section>

        <div className="player-info">
          <div className="currency">
            🪙 <strong>{coins}</strong>
          </div>
          <div className="currency">
            💎 <strong>{diamonds}</strong>
          </div>
          <button
            className="settings"
            onClick={() => setShowSettings(true)}
            aria-label="Pengaturan"
          >
            ⚙️
          </button>
        </div>
      </header>}

      {selectedWorld ? (
        <section className="world-detail">
          <button className="back-button" onClick={backToMap}>
            ← Kembali ke Peta
          </button>

          <div className={`detail-hero ${selectedWorld.color}`}>
            <div className="detail-icon">{selectedWorld.icon}</div>
            <span className="eyebrow">DUNIA {selectedWorld.id}</span>
            <h2>{selectedWorld.name}</h2>
            <p>
              Progress Dunia: {currentWorldLevels.filter(Boolean).length} /{" "}
              {selectedWorld.levels} Level Selesai
            </p>
          </div>

          <div className="level-grid">
            {Array.from({ length: selectedWorld.levels }, (_, index) => {
              const isCompleted = currentWorldLevels[index];
              const isUnlocked = unlockedLevels[index];
              const scoreKey =
                selectedWorld.id === 1
                  ? `pulauBentukLevel${index + 1}Score`
                  : `pulauBentukWorld${selectedWorld.id}Level${index + 1}Score`;
              const savedScore = localStorage.getItem(scoreKey);
              const savedStars = starsForScore(Number(savedScore) || 0);

              return (
                <button
                  className={`level-card ${isCompleted ? "completed" : isUnlocked ? "available" : "locked"}`}
                  key={index}
                  onClick={() => {
                    if (!isUnlocked) {
                      gameAlert.fire({
                        icon: "info",
                        title: "Level masih terkunci",
                        text: "Selesaikan level sebelumnya untuk membuka level ini.",
                        confirmButtonText: "Mengerti",
                      });
                      return;
                    }
                    setActiveLevel({
                      worldId: selectedWorld.id,
                      levelNumber: index + 1,
                    });
                  }}
                >
                  {isCompleted ? (
                    <span className="level-card-star-row" aria-label={`${savedStars} dari 3 bintang`}>
                      {Array.from({ length: 3 }, (_, starIndex) => (
                        <span className={`level-card-star ${starIndex < savedStars ? "earned" : "empty"}`} key={starIndex}>
                          {starIndex < savedStars ? "★" : "☆"}
                        </span>
                      ))}
                    </span>
                  ) : (
                    <span>{isUnlocked ? "⭐" : "🔒"}</span>
                  )}
                  <strong>Level {index + 1}</strong>
                  <small>
                    {isCompleted
                      ? savedScore !== null
                        ? `Selesai · ${savedStars} bintang`
                        : "Selesai"
                      : isUnlocked
                        ? "Mulai"
                        : "Terkunci"}
                  </small>
                </button>
              );
            })}
          </div>
        </section>
      ) : (
        <>
          {activeTab === "map" && (
            <>
              <section className="welcome">
                <div className="welcome-text">
                  <span className="eyebrow">SELAMAT DATANG, PETUALANG!</span>
                  <h2>
                    Jelajahi Dunia
                    <br />
                    <span>Bangun Datar!</span>
                  </h2>
                  <p>
                    Kumpulkan bentuk, selesaikan tantangan, dan jadilah
                    penjelajah geometri terbaik!
                  </p>
                  <button
                    className="primary-button"
                    onClick={() => {
                      const latestUnlocked =
                        [...worlds]
                          .reverse()
                          .find((w) => isWorldUnlocked(w.id)) || worlds[0];
                      openWorld(latestUnlocked);
                    }}
                  >
                    ▶ MULAI BERMAIN
                  </button>
                </div>
                <div className="hero-art">
                  <div className="sun">☀️</div>
                  <div className="cloud cloud-one">☁️</div>
                  <div className="cloud cloud-two">☁️</div>
                  <div className="island" />
                  <div
                    className="hero-party"
                    role="group"
                    aria-label="Semua karakter petualangan"
                  >
                    {characters.map((character, index) => (
                      <div
                        className={`hero-party-member ${playerCharacter === character.id ? "selected" : ""}`}
                        key={character.id}
                        style={{ "--step-delay": `${index * 110}ms` }}
                        title={`${character.name} · ${character.role}`}
                      >
                        <span className="hero-party-shadow" aria-hidden="true" />
                        <img src={character.src} alt={character.name} />
                      </div>
                    ))}
                  </div>
                  <div className="floating-shape triangle">▲</div>
                  <div className="floating-shape circle">●</div>
                  <div className="floating-shape square">■</div>
                </div>
              </section>

              {showWorlds && <section className="world-section">
                <button className="map-home-button" onClick={() => setShowWorlds(false)}>← Beranda</button>
                <div className="section-heading">
                  <div>
                    <span className="eyebrow">PETA PETUALANGAN</span>
                    <h2>Pilih Dunia</h2>
                  </div>
                  <span className="progress-label">
                    {isGameFinished
                      ? `👑 ${TOTAL_GAME_LEVELS} / ${TOTAL_GAME_LEVELS} LEVEL SELESAI (TAMAT!)`
                      : `${totalCompleted} / ${TOTAL_GAME_LEVELS} LEVEL SELESAI`}
                  </span>
                </div>
                <div className="world-grid">
                  {worlds.map((world) => {
                    const unlocked = isWorldUnlocked(world.id);
                    const worldDoneCount = (
                      worldProgress[world.id] || []
                    ).filter(Boolean).length;
                    const worldFinished = worldDoneCount === world.levels;
                    const worldStarTotal = Array.from(
                      { length: world.levels },
                      (_, index) => {
                        const scoreKey = world.id === 1
                          ? `pulauBentukLevel${index + 1}Score`
                          : `pulauBentukWorld${world.id}Level${index + 1}Score`;
                        return starsForScore(Number(localStorage.getItem(scoreKey)) || 0);
                      },
                    ).reduce((sum, stars) => sum + stars, 0);
                    const averageWorldStars = worldStarTotal / world.levels;
                    const worldRating = worldStarTotal === 0
                      ? 0
                      : worldFinished && worldStarTotal === world.levels * 3
                        ? 3
                        : averageWorldStars >= 2 ? 2 : 1;

                    return (
                      <article
                        className={`world-card ${world.color}`}
                        key={world.id}
                      >
                        <div className="world-icon">{world.icon}</div>
                        <div className="world-number">DUNIA {world.id}</div>
                        <h3>{world.name}</h3>
                        <p>
                          {world.id === 6 && !unlocked
                            ? `${world.levels} level spesial · masih terkunci`
                            : `${worldDoneCount} / ${world.levels} Level Selesai`}
                        </p>
                        <div className="world-achievement-row">
                          {worldRating === 0 ? (
                            <span className="world-no-stars">Belum ada bintang</span>
                          ) : (
                            <span
                              className="world-rating-stars"
                              aria-label={`Peringkat dunia ${worldRating} dari 3 bintang`}
                            >
                              {Array.from({ length: 3 }, (_, index) => (
                                <span
                                  className={`world-rating-star ${index < worldRating ? "earned" : "empty"}`}
                                  key={index}
                                >
                                  {index < worldRating ? "★" : "☆"}
                                </span>
                              ))}
                            </span>
                          )}
                          {worldFinished && (
                            <span className="world-complete-badge">✓ MISI COMPLETE</span>
                          )}
                        </div>
                        {world.id === 6 && !unlocked && (
                          <small className="world-unlock-hint">
                            Syarat: 3 bintang di semua level Dunia 1–5
                          </small>
                        )}
                        <button
                          className="world-button"
                          onClick={() => openWorld(world)}
                          disabled={!unlocked}
                        >
                          {!unlocked
                            ? "🔒 TERKUNCI"
                            : worldFinished
                              ? "🏆 SELESAI"
                              : "MASUK DUNIA →"}
                        </button>
                      </article>
                    );
                  })}
                </div>
              </section>}
            </>
          )}

          {activeTab === "achievements" && (
            <section className="simple-page">
              <div className="page-icon">🏆</div>
              <h2>Pencapaian</h2>
              <p>
                {achievements.filter((a) => a.done).length} /{" "}
                {achievements.length} Pencapaian Terbuka
              </p>
              <div className="achievements-grid">
                {achievements.map((item, idx) => (
                  <div
                    key={idx}
                    className={`achievement-card ${item.done ? "unlocked" : "locked"}`}
                  >
                    <span className="achievement-badge">
                      {item.done ? "✅" : "🔒"}
                    </span>
                    <div>
                      <strong>{item.title}</strong>
                      <small>{item.desc}</small>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {activeTab === "collection" && (
            <section className="simple-page">
              <div className="page-icon">🎒</div>
              <h2>Koleksi Bentuk</h2>
              <p>Kumpulan bangun datar yang ditemukan selama permainan.</p>
              <div className="collection-grid">
                <div className="shape-card">
                  <div className="shape-card-icon">🔺</div>
                  <strong>Segitiga</strong>
                  <small>3 Sisi · 3 Sudut</small>
                  <p>Jumlah besar ketiga sudutnya selalu 180°.</p>
                </div>
                <div className="shape-card">
                  <div className="shape-card-icon">🟦</div>
                  <strong>Persegi</strong>
                  <small>4 Sisi Sama · 4 Sudut 90°</small>
                  <p>Memiliki 4 simetri lipat dan 4 simetri putar.</p>
                </div>
                <div className="shape-card">
                  <div className="shape-card-icon">⚪</div>
                  <strong>Lingkaran</strong>
                  <small>1 Sisi Lengkung · 0 Sudut</small>
                  <p>Memiliki titik pusat, jari-jari, dan diameter.</p>
                </div>
                <div className="shape-card">
                  <div className="shape-card-icon">▬</div>
                  <strong>Persegi Panjang</strong>
                  <small>2 Pasang Sisi Sejajar</small>
                  <p>Keempat sudutnya siku-siku sebesar 90°.</p>
                </div>
                <div className="shape-card">
                  <div className="shape-card-icon">💠</div>
                  <strong>Belah Ketupat</strong>
                  <small>4 Sisi Sama Panjang</small>
                  <p>Memiliki 2 diagonal yang saling tegak lurus.</p>
                </div>
              </div>
            </section>
          )}

          {activeTab === "profile" && (
            <section className="simple-page">
              <button className="profile-edit-button" onClick={openNameDialog}>Edit nama dan karakter</button>
              <div className="page-icon">{isGameFinished ? "👑" : "👤"}</div>
              <h2>Profil Petualang</h2>
              <p>
                {isGameFinished
                  ? "Juara Geometri (Tamat!)"
                  : totalCompleted >= 18
                    ? "Penjelajah Ahli"
                    : totalCompleted >= 6
                      ? "Petualang Tangguh"
                      : "Petualang Pemula"}
              </p>

              <div className="profile-progress-box">
                <div className="profile-progress-head">
                  <span>Progres Petualangan</span>
                  <span>{Math.round(progressPercent)}%</span>
                </div>
                <div className="profile-progress-bar">
                  <div
                    className="profile-progress-fill"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              <div className="profile-stats">
                <div className="stat-box">
                  <strong>{totalCompleted}/{TOTAL_GAME_LEVELS}</strong>
                  <span>Level Selesai</span>
                </div>
                <div className="stat-box">
                  <strong>🪙 {coins}</strong>
                  <span>Total Koin</span>
                </div>
                <div className="stat-box">
                  <strong>💎 {diamonds}</strong>
                  <span>Total Diamond</span>
                </div>
                <div className="stat-box">
                  <strong>
                    {achievements.filter((a) => a.done).length}/
                    {achievements.length}
                  </strong>
                  <span>Pencapaian</span>
                </div>
              </div>
            </section>
          )}
        </>
      )}

      {!activeLevel ? (
      <nav className="home-dock" aria-label="Menu utama" inert={showNameDialog || showSettings}>
        <button onClick={openNameDialog} aria-label="Pilih karakter" title="Pilih karakter">🎨</button>
        <button className={activeTab === "achievements" ? "dock-active" : ""} onClick={() => showAppTab("achievements")} aria-label="Pencapaian" title="Pencapaian">ℹ</button>
        <button className="dock-play" onClick={startLatestLevel} aria-label="Mulai bermain" title="Mulai bermain">▶</button>
        <button className={isMapScreen && showWorlds ? "dock-active" : ""} onClick={openWorldMap} aria-label="Pilih dunia" title="Pilih dunia">☷</button>
        <button className={activeTab === "collection" ? "dock-active" : ""} onClick={() => showAppTab("collection")} aria-label="Koleksi bentuk" title="Koleksi bentuk">✿</button>
      </nav>
      ) : <footer className="bottom-nav">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={activeTab === tab.id && !selectedWorld ? "active" : ""}
            onClick={() => {
              setSelectedWorld(null);
              if (tab.id === "map") setShowWorlds(false);
              setActiveTab(tab.id);
            }}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </footer>}

      {showSettings && (
        <div className="modal-overlay" onClick={() => setShowSettings(false)}>
          <div
            className="settings-modal"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="settings-title"
          >
            <h2 id="settings-title">⚙️ Pengaturan</h2>
            <p>Pengaturan permainan Pulau Bentuk.</p>
            <div className="settings-row">
              <span>Efek Suara</span>
              <button
                className={`settings-toggle ${soundEnabled ? "" : "off"}`}
                onClick={() => {
                  const next = !soundEnabled;
                  setSoundEnabled(next);
                  localStorage.setItem("pulauBentukSound", String(next));
                }}
              >
                {soundEnabled ? "🔊 Aktif" : "🔇 Mati"}
              </button>
            </div>
            <div className="settings-row">
              <span>Musik Latar</span>
              <button
                className={`settings-toggle ${musicEnabled ? "" : "off"}`}
                onClick={toggleMusic}
                aria-pressed={musicEnabled}
              >
                {musicEnabled ? "♪ Aktif" : "Musik Mati"}
              </button>
            </div>
            <div className="settings-actions">
              <button className="danger-button" onClick={resetAllProgress}>
                Reset Progres
              </button>
              <button onClick={() => setShowSettings(false)}>Tutup</button>
            </div>
          </div>
        </div>
      )}

      {showNameDialog && (
        <div className="modal-overlay name-modal-overlay">
          <form
            className="name-modal"
            onSubmit={savePlayerName}
            role="dialog"
            aria-modal="true"
            aria-labelledby="player-name-title"
          >
            <img src={previewCharacter.src} alt="" />
            <span className="name-modal-eyebrow">PROFIL PETUALANG</span>
            <h2 id="player-name-title">Siapa nama kamu?</h2>
            <p>Atur nama dan pilih teman petualanganmu.</p>
            <span className="character-picker-label">Pilih karakter</span>
            <div className="character-picker" role="group" aria-label="Pilihan karakter">
              {characters.map((character) => (
                <button
                  className={`character-option ${characterDraft === character.id ? "selected" : ""}`}
                  key={character.id}
                  type="button"
                  aria-pressed={characterDraft === character.id}
                  onClick={() => setCharacterDraft(character.id)}
                >
                  <img src={character.src} alt="" />
                  <strong>{character.name}</strong>
                  <small>{character.role}</small>
                </button>
              ))}
            </div>
            <label htmlFor="player-name">Nama peserta</label>
            <input
              id="player-name"
              type="text"
              value={nameDraft}
              onChange={(event) => setNameDraft(event.target.value)}
              placeholder="Contoh: Rizki"
              maxLength={16}
              autoComplete="given-name"
              autoFocus
              required
            />
            <small>Maksimal 16 karakter.</small>
            <div className="name-modal-actions">
              <button className="name-save-button" type="submit">
                Simpan Nama
              </button>
            </div>
          </form>
        </div>
      )}

      {showOpeningScreen && (
        <div className="modal-overlay opening-screen" role="status" aria-label="Intro ZP Games Studio">
          <video
            ref={introVideoRef}
            key={isMobileIntro ? "mobile-intro" : "desktop-intro"}
            className="opening-video"
            autoPlay
            muted={!introSoundEnabled}
            playsInline
            preload="auto"
            onEnded={handleIntroComplete}
            onError={handleIntroComplete}
          >
            <source
              src={
                isMobileIntro
                  ? "/assets/intro/zp-games-studio-mobile-intro.mp4"
                  : "/assets/intro/zp-games-studio-intro.mp4"
              }
              type="video/mp4"
            />
          </video>
          {introSoundNeedsGesture && (
            <button
              type="button"
              className="intro-audio-button"
              onClick={toggleIntroSound}
              aria-label="Nyalakan musik intro"
              aria-pressed={introSoundEnabled}
            >
              ♪ Aktifkan musik intro
            </button>
          )}
          <button className="skip-intro-button" onClick={handleIntroComplete}>
            Lewati intro
          </button>
        </div>
      )}

      {showGameLoading && (
        <div className="modal-overlay game-loading-screen" role="status" aria-label="Memuat Pulau Bentuk">
          <div className="game-loading-content">
            <div className="loading-shapes" aria-hidden="true"><span>▲</span><span>●</span><span>■</span></div>
            <p className="loading-eyebrow">PETUALANGAN GEOMETRI</p>
            <h1>Pulau Bentuk</h1>
            <p className="loading-copy">Menyiapkan karakter dan dunia permainan...</p>
            <div className="game-loading-track" aria-hidden="true"><span /></div>
            <small>SEBENTAR LAGI</small>
          </div>
        </div>
      )}
    </main>
  );
}

export default App;
