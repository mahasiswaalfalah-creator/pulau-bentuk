import { useEffect, useState } from "react";
import { worlds, levels } from "./data/gameData";
import { utsQuestions } from "./data/utsQuestions";
import { completeLevel, isLevelUnlocked, loadProgress, saveProgress } from "./data/progress";
import Platformer from "./game/Platformer";
import "./App.css";

function App() {
  const [selectedLevel, setSelectedLevel] = useState(null);
  const [platformerDone, setPlatformerDone] = useState(false);
  const [gameReward, setGameReward] = useState({ collected: 0, coins: 0 });
  const [questionIndex, setQuestionIndex] = useState(0);
  const [chosenAnswer, setChosenAnswer] = useState("");
  const [answerStatus, setAnswerStatus] = useState("");
  const [notice, setNotice] = useState("");
  const [progress, setProgress] = useState(loadProgress);

  const questions = selectedLevel ? (utsQuestions[selectedLevel.id] || []) : [];
  const currentQuestion = questions[questionIndex];
  const playableForUts = selectedLevel && selectedLevel.id <= 3;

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
    if (level.id > 3) {
      setNotice(`Level ${level.id} sudah tercatat di peta. Konten gameplay dan kuis level lanjutan akan diisi pada tahap pengembangan berikutnya.`);
      return;
    }
    setNotice("");
    setSelectedLevel(level);
    setPlatformerDone(false);
    setGameReward({ collected: 0, coins: 0 });
    setQuestionIndex(0);
    setChosenAnswer("");
    setAnswerStatus("");
  }

  function backToMap() {
    setSelectedLevel(null);
    setPlatformerDone(false);
    setChosenAnswer("");
    setAnswerStatus("");
  }

  function checkAnswer(option) {
    if (answerStatus === "correct") return;
    setChosenAnswer(option);
    setAnswerStatus(option === currentQuestion.answer ? "correct" : "wrong");
  }

  function nextQuestion() {
    if (answerStatus !== "correct") return;
    if (questionIndex < questions.length - 1) {
      setQuestionIndex((index) => index + 1);
      setChosenAnswer("");
      setAnswerStatus("");
      return;
    }
    const updated = completeLevel(progress, selectedLevel.id, {
      coins: 20 + gameReward.coins,
      diamonds: 1,
      score: 100 + gameReward.collected * 10,
    });
    setProgress(updated);
    const finishedId = selectedLevel.id;
    backToMap();
    setNotice(`Level ${finishedId} selesai! Hadiah ${20 + gameReward.coins} koin dan 1 diamond.`);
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
              <p>Jelajahi dunia dan temukan semua bentuk!</p>
            </div>
            <div className="player-resources">
              <span>🪙 {progress.coins}</span>
              <span>💎 {progress.diamonds}</span>
            </div>
          </header>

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

          <nav className="game-bottom-nav" aria-label="Navigasi utama">
            <button className="active" onClick={() => setNotice("Kamu berada di peta petualangan.")}>🗺️<span>Peta</span></button>
            <button onClick={() => setNotice("Koleksi bentuk akan diaktifkan pada tahap berikutnya.")}>🧩<span>Koleksi</span></button>
            <button onClick={() => setNotice("Prestasi akan menampilkan bintang dan pencapaianmu.")}>🏆<span>Prestasi</span></button>
            <button onClick={() => setNotice("Pengaturan permainan akan tersedia pada tahap berikutnya.")}>⚙️<span>Pengaturan</span></button>
          </nav>
          {notice && <div className="notice-message" role="status"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Tutup">×</button></div>}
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
              <div className="answer-list">
                {currentQuestion.options.map((option, index) => {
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
              {answerStatus === "wrong" && <div className="answer-feedback wrong-feedback"><strong>Belum tepat, coba lagi.</strong><p>Perhatikan kembali pertanyaannya, lalu pilih jawaban lain.</p></div>}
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
