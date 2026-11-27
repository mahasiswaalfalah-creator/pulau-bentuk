import { useEffect, useState } from "react";
import { levels } from "./data/gameData";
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

  const assignmentLevels = levels.filter((level) => level.id >= 1 && level.id <= 3);
  const questions = selectedLevel ? utsQuestions[selectedLevel.id] : [];
  const currentQuestion = questions[questionIndex];

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 2600);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function openLevel(levelId) {
    const level = assignmentLevels.find((item) => item.id === levelId);
    if (!level) return;

    if (!isLevelUnlocked(level.id, progress)) {
      setNotice("Selesaikan level sebelumnya untuk membuka level ini.");
      return;
    }

    setNotice("");
    setPlatformerDone(false);
    setGameReward({ collected: 0, coins: 0 });
    setQuestionIndex(0);
    setChosenAnswer("");
    setAnswerStatus("");
    setSelectedLevel(level);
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
    setSelectedLevel(null);
    setPlatformerDone(false);
    setNotice(`Level ${selectedLevel.id} selesai! Hadiah ${20 + gameReward.coins} koin dan 1 diamond.`);
  }

  function showMenu(name) {
    if (name === "Peta" || name === "Beranda") {
      setSelectedLevel(null);
      setNotice("");
      return;
    }
    setNotice(`Menu ${name} akan dikembangkan setelah fitur inti tugas UTS selesai.`);
  }

  return (
    <main className="phone-app">
      {!selectedLevel ? (
        <section className="reference-screen">
          <img
            className="reference-image"
            src="/assets/00_map_screen_reference.png"
            alt="Peta Petualangan Pulau Bentuk"
            draggable="false"
          />

          <button className="tap-area level-one" onClick={() => openLevel(1)} aria-label="Masuk level 1" />
          <button className="tap-area level-two" onClick={() => openLevel(2)} aria-label="Masuk level 2" />
          <button className="tap-area level-three" onClick={() => openLevel(3)} aria-label="Masuk level 3" />

          <button className="tap-area back-area" onClick={() => setNotice("Kamu sedang berada di halaman peta.")} aria-label="Kembali" />
          <button className="tap-area settings-area" onClick={() => setNotice("Pengaturan akan dikembangkan.")} aria-label="Pengaturan" />
          <button className="tap-area daily-area" onClick={() => setNotice("Misi harian akan dikembangkan.")} aria-label="Misi harian" />
          <button className="tap-area collection-area" onClick={() => setNotice("Koleksi bentuk akan dikembangkan.")} aria-label="Koleksi bentuk" />

          <button className="tap-area nav-home" onClick={() => showMenu("Beranda")} aria-label="Beranda" />
          <button className="tap-area nav-map" onClick={() => showMenu("Peta")} aria-label="Peta" />
          <button className="tap-area nav-achievement" onClick={() => showMenu("Prestasi")} aria-label="Prestasi" />
          <button className="tap-area nav-material" onClick={() => showMenu("Materi")} aria-label="Materi" />
          <button className="tap-area nav-profile" onClick={() => showMenu("Profil")} aria-label="Profil" />

          {notice && (
            <div className="notice-message" role="status">
              <span>{notice}</span>
              <button onClick={() => setNotice("")} aria-label="Tutup">×</button>
            </div>
          )}
        </section>
      ) : !platformerDone ? (
        <Platformer
          levelId={selectedLevel.id}
          onBack={() => { setSelectedLevel(null); setPlatformerDone(false); }}
          onComplete={(reward) => { setGameReward(reward); setPlatformerDone(true); }}
        />
      ) : (
        <section className="quiz-page">
          <button className="mission-back" onClick={() => setSelectedLevel(null)}>← Kembali ke Peta</button>
          <div className="quiz-content">
            <div className="mission-level">DUNIA 1 · LEVEL {selectedLevel.id}</div>
            <h1>{selectedLevel.name}</h1>
            <p className="quiz-topic">{selectedLevel.topic}</p>

            <div className="quiz-progress-row">
              <span>Soal {questionIndex + 1} dari {questions.length}</span>
              <span>{Math.round(((questionIndex + 1) / questions.length) * 100)}%</span>
            </div>
            <div className="quiz-progress-track">
              <div style={{ width: `${((questionIndex + 1) / questions.length) * 100}%` }} />
            </div>

            <article className="question-card">
              <div className="question-number">PERTANYAAN {questionIndex + 1}</div>
              <h2>{currentQuestion.question}</h2>
              <div className="answer-list">
                {currentQuestion.options.map((option, index) => {
                  const isChosen = chosenAnswer === option;
                  const isCorrectOption = answerStatus === "wrong" && option === currentQuestion.answer;
                  return (
                    <button
                      key={option}
                      className={`answer-option ${isChosen ? answerStatus : ""} ${isCorrectOption ? "correct-hint" : ""}`}
                      onClick={() => checkAnswer(option)}
                      disabled={answerStatus === "correct"}
                    >
                      <span>{String.fromCharCode(65 + index)}</span>
                      {option}
                    </button>
                  );
                })}
              </div>

              {answerStatus === "correct" && (
                <div className="answer-feedback correct-feedback">
                  <strong>Benar! Hebat!</strong>
                  <p>{currentQuestion.explanation}</p>
                </div>
              )}
              {answerStatus === "wrong" && (
                <div className="answer-feedback wrong-feedback">
                  <strong>Belum tepat, coba lagi.</strong>
                  <p>Perhatikan kembali pertanyaannya, lalu pilih jawaban lain.</p>
                </div>
              )}
              <button className="quiz-next" onClick={nextQuestion} disabled={answerStatus !== "correct"}>
                {questionIndex === questions.length - 1 ? "Selesaikan Level" : "Soal Berikutnya"}
              </button>
            </article>
            <p className="quiz-note">Tahap petualangan selesai: {gameReward.collected}/5 bentuk terkumpul dan {gameReward.coins} koin ditemukan. Jawab 5 soal dengan benar untuk menyelesaikan level ini.</p>
          </div>
        </section>
      )}
    </main>
  );
}

export default App;
