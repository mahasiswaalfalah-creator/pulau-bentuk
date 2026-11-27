import { useEffect, useState } from "react";
import { worlds, levels } from "./data/gameData";
import { utsQuestions } from "./data/utsQuestions";
import { levelQuestions } from "./data/levelQuestions";
import { completeLevel, INITIAL_PROGRESS, isLevelUnlocked, loadProgress, saveProgress } from "./data/progress";
import Platformer from "./game/Platformer";
import "./App.css";

function App() {
  const [selectedLevel, setSelectedLevel] = useState(null);
  const [activeTab, setActiveTab] = useState("map");
  const [platformerDone, setPlatformerDone] = useState(false);
  const [quizFinished, setQuizFinished] = useState(false);
  const [resultData, setResultData] = useState(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongAttempt, setWrongAttempt] = useState(false);
  const [levelUsedHint, setLevelUsedHint] = useState(false);
  const [gameReward, setGameReward] = useState({ collected: 0, coins: 0 });
  const [questionIndex, setQuestionIndex] = useState(0);
  const [chosenAnswer, setChosenAnswer] = useState("");
  const [answerStatus, setAnswerStatus] = useState("");
  const [hintUsed, setHintUsed] = useState(false);
  const [hiddenOptions, setHiddenOptions] = useState([]);
  const [notice, setNotice] = useState("");
  const [progress, setProgress] = useState(loadProgress);

  const questions = selectedLevel
    ? (selectedLevel.id <= 3 ? utsQuestions[selectedLevel.id] : levelQuestions[selectedLevel.id]) || []
    : [];
  const currentQuestion = questions[questionIndex];

  useEffect(() => { saveProgress(progress); }, [progress]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 2800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function openLevel(level) {
    if (!isLevelUnlocked(level.id, progress)) {
      setNotice(`Level ${level.id} masih terkunci. Selesaikan level ${level.id - 1} terlebih dahulu.`);
      return;
    }
    setNotice("");
    setSelectedLevel(level);
    setPlatformerDone(false);
    setQuizFinished(false);
    setResultData(null);
    setCorrectCount(0);
    setWrongAttempt(false);
    setLevelUsedHint(false);
    setGameReward({ collected: 0, coins: 0 });
    setQuestionIndex(0);
    setChosenAnswer("");
    setAnswerStatus("");
    setHintUsed(false);
    setHiddenOptions([]);
  }

  function backToMap() {
    setActiveTab("map");
    setSelectedLevel(null);
    setPlatformerDone(false);
    setQuizFinished(false);
    setResultData(null);
    setChosenAnswer("");
    setAnswerStatus("");
    setHintUsed(false);
    setHiddenOptions([]);
  }

  function checkAnswer(option) {
    if (answerStatus === "correct") return;
    setChosenAnswer(option);
    if (option === currentQuestion.answer) {
      if (!wrongAttempt) setCorrectCount((count) => count + 1);
      setAnswerStatus("correct");
    } else {
      setWrongAttempt(true);
      setAnswerStatus("wrong");
    }
  }

  function useHint() {
    if (hintUsed || answerStatus === "correct" || !currentQuestion) return;
    const removable = currentQuestion.options.find((option) => option !== currentQuestion.answer && !hiddenOptions.includes(option));
    if (removable) setHiddenOptions((items) => [...items, removable]);
    setHintUsed(true);
    setLevelUsedHint(true);
  }

  function nextQuestion() {
    if (answerStatus !== "correct") return;
    if (questionIndex < questions.length - 1) {
      setQuestionIndex((index) => index + 1);
      setChosenAnswer("");
      setAnswerStatus("");
      setHintUsed(false);
      setHiddenOptions([]);
      setWrongAttempt(false);
      return;
    }
    const alreadyCompleted = progress.completedLevels.includes(selectedLevel.id);
    const stars = correctCount === 5 ? 3 : correctCount >= 3 ? 2 : 1;
    const score = correctCount * 100 + gameReward.collected * 10 + (levelUsedHint ? 0 : 50);
    const xp = [0, 40, 70, 100][stars];
    const diamonds = stars === 3 ? 5 : 0;
    const coins = 20 + gameReward.coins;
    const updated = completeLevel(progress, selectedLevel.id, {
      coins: alreadyCompleted ? 0 : coins,
      diamonds: alreadyCompleted ? 0 : diamonds,
      score: alreadyCompleted ? 0 : score,
      stars: alreadyCompleted ? 0 : stars,
      xp: alreadyCompleted ? 0 : xp,
      collection: alreadyCompleted ? [] : gameReward.collection || [],
    });
    setProgress(updated);
    setResultData({
      stars, score, xp,
      coins: alreadyCompleted ? 0 : coins,
      diamonds: alreadyCompleted ? 0 : diamonds,
      correctCount, usedHint: levelUsedHint, alreadyCompleted,
    });
    setQuizFinished(true);
  }

  const completedCount = progress.completedLevels.length;
  const totalLevels = levels.length;

  return (
    <main className="phone-app">
      {!selectedLevel ? (
        <section className="level-map-screen">
          <header className="game-header">
            <div>
              <span className="game-kicker">PETUALANGAN EDUKASI</span>
              <h1>Pulau Bentuk</h1>
              <p>Penjelajah: {progress.playerName || "Pemain"} · Jelajahi dan temukan bentuk!</p>
            </div>
            <div className="player-resources">
              <span>🪙 {progress.coins}</span>
              <span>💎 {progress.diamonds}</span>
              <span>⭐ {progress.stars}</span>
              <span>LV {progress.playerLevel}</span>
              <span>⚡ {progress.xp}/100</span>
            </div>
          </header>

          {activeTab === "map" ? (
            <>
              <section className="map-progress">
                <div className="map-progress-label">
                  <strong>Perjalananmu</strong>
                  <span>{completedCount}/{totalLevels} level selesai</span>
                </div>
                <div className="map-progress-track"><span style={{ width: `${(completedCount / totalLevels) * 100}%` }} /></div>
              </section>

              <div className="world-list">
                {worlds.map((world) => (
                  <section className="world-card" key={world.id}>
                    <div className={`world-banner world-${world.id}`}>
                      <div className="world-number">DUNIA {world.id}</div>
                      <h2>{world.name}</h2>
                      <p>{world.theme}</p>
                    </div>
                    <div className="world-levels">
                      {world.levels.map((level) => {
                        const done = progress.completedLevels.includes(level.id);
                        const unlocked = isLevelUnlocked(level.id, progress);
                        return (
                          <button
                            type="button"
                            key={level.id}
                            className={`level-node ${done ? "is-done" : ""} ${unlocked ? "is-unlocked" : "is-locked"}`}
                            onClick={() => openLevel(levels.find((item) => item.id === level.id))}
                            aria-label={`Level ${level.id}: ${level.name}. ${done ? "Selesai" : unlocked ? "Terbuka" : "Terkunci"}`}
                          >
                            <span className="level-node-icon">{done ? "✓" : unlocked ? level.id : "🔒"}</span>
                            <span className="level-node-name">Level {level.id}</span>
                            <span className="level-node-title">{level.name}</span>
                            <span className="level-node-status">{done ? "Selesai" : unlocked ? "Mainkan" : "Terkunci"}</span>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                ))}
              </div>
            </>
          ) : activeTab === "collection" ? (
            <section className="tab-page">
              <div className="tab-page-heading"><span>🧩</span><div><h2>Koleksi Bentuk</h2><p>Bentuk yang berhasil kamu temukan selama petualangan.</p></div></div>
              <div className="collection-grid">
                {["Segitiga", "Persegi", "Lingkaran"].map((shape) => {
                  const count = progress.collection.includes(shape) ? 1 : 0;
                  const symbol = shape === "Segitiga" ? "🔺" : shape === "Persegi" ? "🟦" : "🔴";
                  return <article className={`collection-item ${count ? "collected" : ""}`} key={shape}><span>{symbol}</span><strong>{shape}</strong><small>{count ? "Sudah ditemukan" : "Belum ditemukan"}</small></article>;
                })}
              </div>
              <p className="tab-summary">Total bentuk terkumpul: <strong>{progress.collection.length}</strong></p>
            </section>
          ) : activeTab === "achievements" ? (
            <section className="tab-page">
              <div className="tab-page-heading"><span>🏆</span><div><h2>Prestasi</h2><p>Terus selesaikan level untuk membuka pencapaian.</p></div></div>
              <div className="achievement-list">
                {[
                  { title: "Langkah Pertama", detail: "Selesaikan 1 level", goal: 1, icon: "🥾" },
                  { title: "Penjelajah Aktif", detail: "Selesaikan 3 level", goal: 3, icon: "🧭" },
                  { title: "Penakluk Dunia", detail: "Selesaikan 6 level", goal: 6, icon: "🌎" },
                  { title: "Ahli Geometri", detail: "Selesaikan 15 level", goal: 15, icon: "📐" },
                  { title: "Legenda Pulau Bentuk", detail: "Selesaikan seluruh 30 level", goal: 30, icon: "👑" },
                ].map((item) => {
                  const earned = completedCount >= item.goal;
                  return <article className={`achievement-item ${earned ? "earned" : ""}`} key={item.title}><span>{item.icon}</span><div><strong>{item.title}</strong><small>{item.detail}</small></div><b>{earned ? "✓" : `${Math.min(completedCount, item.goal)}/${item.goal}`}</b></article>;
                })}
              </div>
            </section>
          ) : (
            <section className="tab-page">
              <div className="tab-page-heading"><span>⚙️</span><div><h2>Pengaturan</h2><p>Atur profil penjelajah dan data permainan.</p></div></div>
              <label className="setting-field">Nama penjelajah<input value={progress.playerName} maxLength={24} onChange={(event) => setProgress((old) => ({ ...old, playerName: event.target.value }))} /></label>
              <div className="setting-stats"><span>Total skor</span><strong>{progress.score}</strong><span>Level selesai</span><strong>{completedCount}/30</strong></div>
              <button className="reset-progress" onClick={() => { if (window.confirm("Yakin ingin menghapus seluruh progres permainan?")) setProgress({ ...INITIAL_PROGRESS }); }}>Reset seluruh progres</button>
              <p className="setting-note">Progres permainan tersimpan di browser perangkat ini.</p>
            </section>
          )}
          <nav className="game-bottom-nav" aria-label="Navigasi utama">
            <button className={activeTab === "map" ? "active" : ""} onClick={() => setActiveTab("map")}>🗺️<span>Peta</span></button>
            <button className={activeTab === "collection" ? "active" : ""} onClick={() => setActiveTab("collection")}>🧩<span>Koleksi</span></button>
            <button className={activeTab === "achievements" ? "active" : ""} onClick={() => setActiveTab("achievements")}>🏆<span>Prestasi</span></button>
            <button className={activeTab === "settings" ? "active" : ""} onClick={() => setActiveTab("settings")}>⚙️<span>Pengaturan</span></button>
          </nav>
          {notice && <div className="notice-message" role="status"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Tutup">×</button></div>}
        </section>
      ) : quizFinished ? (
        <section className="result-page">
          <div className="result-card">
            <div className="result-confetti">🎉</div>
            <div className="result-kicker">LEVEL {selectedLevel.id} SELESAI</div>
            <h1>{resultData.stars === 3 ? "Luar Biasa!" : resultData.stars === 2 ? "Kerja Bagus!" : "Petualangan Selesai!"}</h1>
            <p className="result-level-name">{selectedLevel.name}</p>
            <div className="result-stars">{[1, 2, 3].map((star) => <span key={star} className={star <= resultData.stars ? "earned" : ""}>★</span>)}</div>
            <div className="result-score"><small>SKOR LEVEL</small><strong>{resultData.score}</strong><span>{resultData.correctCount}/5 soal benar pada percobaan pertama</span></div>
            <div className="result-rewards"><div><span>🪙</span><strong>{resultData.coins}</strong><small>Koin</small></div><div><span>💎</span><strong>{resultData.diamonds}</strong><small>Diamond</small></div><div><span>⚡</span><strong>{resultData.xp}</strong><small>XP</small></div></div>
            {resultData.alreadyCompleted && <p className="result-repeat-note">Level ini sudah pernah diselesaikan. Hadiah tidak ditambahkan lagi.</p>}
            <button className="result-primary" onClick={() => openLevel(levels.find((item) => item.id === selectedLevel.id + 1))} disabled={selectedLevel.id === 30}>{selectedLevel.id === 30 ? "Semua Level Selesai" : "Lanjut ke Level Berikutnya →"}</button>
            <button className="result-secondary" onClick={backToMap}>Kembali ke Peta</button>
          </div>
        </section>
      ) : !platformerDone ? (
        <Platformer
          levelId={selectedLevel.id}
          onBack={backToMap}
          onComplete={(reward) => { setGameReward(reward); setPlatformerDone(true); }}
        />
      ) : (
        <section className="quiz-page">
          <button className="mission-back" onClick={backToMap}>← Kembali ke Peta</button>
          <div className="quiz-content">
            <div className="mission-level">DUNIA {selectedLevel.worldId} · LEVEL {selectedLevel.id}</div>
            <h1>{selectedLevel.name}</h1>
            <p className="quiz-topic">{selectedLevel.topic}</p>
            <div className="quiz-progress-row">
              <span>Soal {questionIndex + 1} dari {questions.length}</span>
              <span>{Math.round(((questionIndex + 1) / questions.length) * 100)}%</span>
            </div>
            <div className="quiz-progress-track"><div style={{ width: `${((questionIndex + 1) / questions.length) * 100}%` }} /></div>
            <article className="question-card">
              <div className="question-number">PERTANYAAN {questionIndex + 1}</div>
              <h2>{currentQuestion.question}</h2>
              <button className="quiz-hint" onClick={useHint} disabled={hintUsed || answerStatus === "correct"}>💡 {hintUsed ? "Petunjuk digunakan" : "Gunakan petunjuk"}</button>
              {hintUsed && <p className="hint-note">Satu pilihan yang tidak tepat telah disembunyikan.</p>}
              <div className="answer-list">
                {currentQuestion.options.filter((option) => !hiddenOptions.includes(option)).map((option, index) => {
                  const isChosen = chosenAnswer === option;
                  const isCorrectOption = answerStatus === "wrong" && option === currentQuestion.answer;
                  return (
                    <button key={option} className={`answer-option ${isChosen ? answerStatus : ""} ${isCorrectOption ? "correct-hint" : ""}`} onClick={() => checkAnswer(option)} disabled={answerStatus === "correct"}>
                      <span>{String.fromCharCode(65 + index)}</span>{option}
                    </button>
                  );
                })}
              </div>
              {answerStatus === "correct" && <div className="answer-feedback correct-feedback"><strong>Benar! Hebat!</strong><p>{currentQuestion.explanation}</p></div>}
              {answerStatus === "wrong" && <div className="answer-feedback wrong-feedback"><strong>Belum tepat, coba lagi.</strong><p>{currentQuestion.explanation} Ayo coba lagi!</p></div>}
              <button className="quiz-next" onClick={nextQuestion} disabled={answerStatus !== "correct"}>{questionIndex === questions.length - 1 ? "Selesaikan Level" : "Soal Berikutnya"}</button>
            </article>
            <p className="quiz-note">Petualangan selesai: {gameReward.collected}/5 bentuk terkumpul dan {gameReward.coins} koin ditemukan.</p>
          </div>
        </section>
      )}
    </main>
  );
}

export default App;
