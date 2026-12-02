import { useEffect, useMemo, useRef, useState } from "react";
import "./LevelOne.css";

const WIDTH = 900;
const HEIGHT = 500;

let sharedAudioCtx = null;
let sharedAudioCompressor = null;

function playSoundEffect(type, enabled) {
  if (!enabled) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
      sharedAudioCompressor = sharedAudioCtx.createDynamicsCompressor();
      sharedAudioCompressor.threshold.value = -15;
      sharedAudioCompressor.knee.value = 12;
      sharedAudioCompressor.ratio.value = 5;
      sharedAudioCompressor.attack.value = 0.004;
      sharedAudioCompressor.release.value = 0.22;
      sharedAudioCompressor.connect(sharedAudioCtx.destination);
    }
    if (sharedAudioCtx.state === "suspended") {
      sharedAudioCtx.resume().catch(() => {});
    }
    const now = sharedAudioCtx.currentTime;
    const playTone = (freq, start, duration, wave = "sine", gainVal = 0.11) => {
      const osc = sharedAudioCtx.createOscillator();
      const gain = sharedAudioCtx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(gainVal, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      osc.connect(gain);
      gain.connect(sharedAudioCompressor);
      osc.start(start);
      osc.stop(start + duration);
    };
    const playSweep = (from, to, start, duration, gainVal) => {
      const osc = sharedAudioCtx.createOscillator();
      const gain = sharedAudioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(from, start);
      osc.frequency.exponentialRampToValueAtTime(to, start + duration);
      gain.gain.setValueAtTime(gainVal, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      osc.connect(gain);
      gain.connect(sharedAudioCompressor);
      osc.start(start);
      osc.stop(start + duration + 0.01);
    };

    if (type === "jump") {
      playSweep(170, 72, now, 0.15, 0.11);
      playTone(320, now, 0.11, "sine", 0.12);
      playTone(480, now + 0.04, 0.1, "sine", 0.1);
    } else if (type === "attack") {
      playSweep(720, 190, now, 0.12, 0.12);
      playTone(520, now + 0.025, 0.08, "triangle", 0.09);
    } else if (type === "collect") {
      playTone(587, now, 0.09, "triangle", 0.14);
      playTone(880, now + 0.07, 0.14, "triangle", 0.14);
      playTone(1174.66, now + 0.12, 0.11, "sine", 0.08);
    } else if (type === "correct") {
      playTone(523, now, 0.1, "sine", 0.12);
      playTone(659, now + 0.08, 0.14, "sine", 0.12);
    } else if (type === "wrong") {
      playTone(220, now, 0.18, "sawtooth", 0.075);
    } else if (type === "win") {
      playTone(523, now, 0.12, "triangle", 0.13);
      playTone(659, now + 0.1, 0.12, "triangle", 0.14);
      playTone(784, now + 0.2, 0.14, "triangle", 0.15);
      playTone(1046, now + 0.32, 0.25, "triangle", 0.16);
    }
  } catch {
    // Abaikan jika browser memblokir Web Audio API.
  }
}

function starsForScore(score, total) {
  if (score <= 0 || total <= 0) return 0;
  if (score >= total) return 3;
  if (score >= Math.ceil(total * 0.6)) return 2;
  return 1;
}

const finalBossQuizQuestions = [
  { question: "Berapa jumlah sisi pada segi enam?", options: ["5", "6", "7", "8"], answer: 1 },
  { question: "Bangun datar yang memiliki empat sisi sama panjang adalah?", options: ["Persegi", "Segitiga", "Lingkaran", "Trapesium"], answer: 0 },
  { question: "Berapa besar jumlah sudut dalam sebuah segitiga?", options: ["90°", "180°", "270°", "360°"], answer: 1 },
  { question: "Bangun ruang yang memiliki enam sisi berbentuk persegi adalah?", options: ["Bola", "Tabung", "Kubus", "Kerucut"], answer: 2 },
  { question: "Keliling persegi dengan panjang sisi 4 cm adalah?", options: ["8 cm", "12 cm", "16 cm", "20 cm"], answer: 2 },
];

const WORLD_LEVELS = {
  1: [
    {
      id: 1,
      title: "Gerbang Pulau Bentuk",
      subtitle: "Dunia 1 · Level 1",
      instruction:
        "Gunakan tombol panah atau A dan D untuk bergerak. Tekan SPASI untuk melompat. Kumpulkan semua bentuk dan capai pintu!",
      completeMessage:
        "Hebat! Kamu berhasil mengumpulkan semua bentuk geometri.",
      skyTop: "#8edcff",
      skyBottom: "#e5f9ff",
      hillColor: "#8bd58a",
      spawn: { x: 50, y: 370 },
      goal: { x: 820, y: 350 },
      platforms: [
        { x: 0, y: 440, w: 900, h: 60 },
        { x: 160, y: 360, w: 150, h: 18 },
        { x: 390, y: 295, w: 150, h: 18 },
        { x: 630, y: 360, w: 130, h: 18 },
      ],
      items: [
        { x: 220, y: 325, type: "triangle" },
        { x: 455, y: 260, type: "square" },
        { x: 680, y: 325, type: "circle" },
      ],
      quizQuestions: [
        {
          question: "Berapa jumlah sisi pada segitiga?",
          options: ["2 sisi", "3 sisi", "4 sisi", "5 sisi"],
          answer: 1,
        },
        {
          question: "Bangun datar apa yang memiliki empat sisi sama panjang?",
          options: ["Persegi", "Segitiga", "Lingkaran", "Persegi panjang"],
          answer: 0,
        },
        {
          question: "Bangun datar yang tidak memiliki sudut adalah?",
          options: ["Persegi", "Segitiga", "Lingkaran", "Trapesium"],
          answer: 2,
        },
        {
          question: "Berapa jumlah sudut pada persegi?",
          options: ["2", "3", "4", "5"],
          answer: 2,
        },
        {
          question: "Persegi panjang memiliki berapa pasang sisi berhadapan?",
          options: ["1 pasang", "2 pasang", "3 pasang", "4 pasang"],
          answer: 1,
        },
      ],
    },
    {
      id: 2,
      title: "Jembatan Segitiga",
      subtitle: "Dunia 1 · Level 2",
      instruction:
        "Hati-hati dengan celah di jalan! Lompati jurang, kumpulkan 3 bentuk, dan masuk ke pintu FINISH.",
      completeMessage:
        "Keren! Kamu berhasil melewati jembatan dan menguasai segitiga.",
      skyTop: "#7dd3fc",
      skyBottom: "#e0f2fe",
      hillColor: "#6ee7b7",
      spawn: { x: 40, y: 370 },
      goal: { x: 820, y: 350 },
      platforms: [
        { x: 0, y: 440, w: 280, h: 60 },
        { x: 360, y: 440, w: 220, h: 60 },
        { x: 660, y: 440, w: 240, h: 60 },
        { x: 180, y: 355, w: 130, h: 18 },
        { x: 410, y: 290, w: 130, h: 18 },
        { x: 650, y: 355, w: 130, h: 18 },
      ],
      items: [
        { x: 245, y: 320, type: "triangle" },
        { x: 475, y: 255, type: "triangle" },
        { x: 715, y: 320, type: "square" },
      ],
      quizQuestions: [
        {
          question: "Berapa jumlah sudut pada sebuah segitiga?",
          options: ["2 sudut", "3 sudut", "4 sudut", "6 sudut"],
          answer: 1,
        },
        {
          question: "Segitiga yang ketiga sisinya sama panjang disebut?",
          options: [
            "Segitiga siku-siku",
            "Segitiga sama sisi",
            "Segitiga sembarang",
            "Persegi",
          ],
          answer: 1,
        },
        {
          question: "Contoh benda berbentuk segitiga di sekitar kita adalah?",
          options: [
            "Roda sepeda",
            "Potongan pizza",
            "Papan tulis",
            "Buku tulis",
          ],
          answer: 1,
        },
        {
          question: "Segitiga yang memiliki dua sisi sama panjang disebut?",
          options: [
            "Segitiga sama kaki",
            "Segitiga sama sisi",
            "Lingkaran",
            "Belah ketupat",
          ],
          answer: 0,
        },
        {
          question: "Jumlah besar seluruh sudut dalam segitiga adalah?",
          options: ["90°", "180°", "270°", "360°"],
          answer: 1,
        },
      ],
    },
    {
      id: 3,
      title: "Menara Persegi",
      subtitle: "Dunia 1 · Level 3",
      instruction:
        "Panjat platform bertingkat menuju menara! Kumpulkan bentuk lalu lompat ke pintu di atas.",
      completeMessage: "Mantap! Kamu berhasil menaklukkan Menara Persegi.",
      skyTop: "#93c5fd",
      skyBottom: "#eff6ff",
      hillColor: "#86efac",
      spawn: { x: 40, y: 370 },
      goal: { x: 820, y: 220 },
      platforms: [
        { x: 0, y: 440, w: 220, h: 60 },
        { x: 240, y: 370, w: 140, h: 18 },
        { x: 420, y: 300, w: 140, h: 18 },
        { x: 240, y: 230, w: 140, h: 18 },
        { x: 470, y: 210, w: 150, h: 18 },
        { x: 670, y: 310, w: 230, h: 18 },
      ],
      items: [
        { x: 310, y: 335, type: "square" },
        { x: 310, y: 195, type: "rectangle" },
        { x: 545, y: 175, type: "square" },
      ],
      quizQuestions: [
        {
          question: "Berapa besar setiap sudut pada bangun persegi?",
          options: ["45°", "60°", "90°", "180°"],
          answer: 2,
        },
        {
          question:
            "Jika panjang sisi persegi adalah 5 cm, berapa kelilingnya?",
          options: ["10 cm", "15 cm", "20 cm", "25 cm"],
          answer: 2,
        },
        {
          question: "Perbedaan utama persegi dan persegi panjang adalah?",
          options: [
            "Jumlah sudutnya",
            "Panjang keempat sisinya",
            "Jumlah sisinya",
            "Bentuk sudutnya",
          ],
          answer: 1,
        },
        {
          question: "Benda berikut yang berbentuk persegi panjang adalah?",
          options: ["Uang koin", "Pintu kelas", "Topi ulang tahun", "Bola"],
          answer: 1,
        },
        {
          question: "Rumus luas persegi dengan sisi s adalah?",
          options: ["4 × s", "s × s", "2 × s", "s + s"],
          answer: 1,
        },
      ],
    },
    {
      id: 4,
      title: "Lembah Lingkaran",
      subtitle: "Dunia 1 · Level 4",
      instruction:
        "Lompati batu pijakan di atas lembah! Ambil semua bentuk dan capai pintu di seberang.",
      completeMessage:
        "Hebat sekali! Kamu sudah memahami sifat-sifat lingkaran.",
      skyTop: "#a5b4fc",
      skyBottom: "#eef2ff",
      hillColor: "#6ee7b7",
      spawn: { x: 35, y: 370 },
      goal: { x: 825, y: 350 },
      platforms: [
        { x: 0, y: 440, w: 160, h: 60 },
        { x: 210, y: 380, w: 110, h: 18 },
        { x: 370, y: 320, w: 110, h: 18 },
        { x: 530, y: 380, w: 110, h: 18 },
        { x: 690, y: 320, w: 110, h: 18 },
        { x: 750, y: 440, w: 150, h: 60 },
      ],
      items: [
        { x: 265, y: 345, type: "circle" },
        { x: 425, y: 285, type: "circle" },
        { x: 745, y: 285, type: "diamond" },
      ],
      quizQuestions: [
        {
          question: "Berapa jumlah titik sudut pada lingkaran?",
          options: ["0", "1", "2", "4"],
          answer: 0,
        },
        {
          question:
            "Garis yang menghubungkan titik pusat ke tepi lingkaran disebut?",
          options: ["Diameter", "Jari-jari", "Sisi", "Sudut"],
          answer: 1,
        },
        {
          question: "Panjang diameter lingkaran sama dengan?",
          options: [
            "Setengah jari-jari",
            "2 × jari-jari",
            "3 × jari-jari",
            "4 × jari-jari",
          ],
          answer: 1,
        },
        {
          question: "Benda yang berbentuk lingkaran adalah?",
          options: ["Roda sepeda", "Penggaris", "Kertas HVS", "Dadu"],
          answer: 0,
        },
        {
          question: "Lingkaran dibatasi oleh berapa sisi lengkung?",
          options: ["1 sisi lengkung", "2 sisi", "3 sisi", "4 sisi"],
          answer: 0,
        },
      ],
    },
    {
      id: 5,
      title: "Tebing Persegi Panjang",
      subtitle: "Dunia 1 · Level 5",
      instruction:
        "Naiki tebing dan temukan bentuk yang tersembunyi di puncak sebelum menuju FINISH!",
      completeMessage: "Luar biasa! Kamu semakin mahir mengenali bangun datar.",
      skyTop: "#fdba74",
      skyBottom: "#fff7ed",
      hillColor: "#86efac",
      spawn: { x: 40, y: 370 },
      goal: { x: 825, y: 270 },
      platforms: [
        { x: 0, y: 440, w: 200, h: 60 },
        { x: 250, y: 390, w: 120, h: 18 },
        { x: 420, y: 330, w: 120, h: 18 },
        { x: 590, y: 270, w: 120, h: 18 },
        { x: 400, y: 200, w: 130, h: 18 },
        { x: 730, y: 360, w: 170, h: 18 },
      ],
      items: [
        { x: 310, y: 355, type: "rectangle" },
        { x: 465, y: 165, type: "triangle" },
        { x: 650, y: 235, type: "rectangle" },
      ],
      quizQuestions: [
        {
          question: "Rumus luas persegi panjang adalah?",
          options: [
            "panjang + lebar",
            "panjang × lebar",
            "2 × (panjang + lebar)",
            "sisi × sisi",
          ],
          answer: 1,
        },
        {
          question:
            "Sebuah persegi panjang berukuran panjang 8 cm dan lebar 3 cm. Berapa luasnya?",
          options: ["11 cm²", "22 cm²", "24 cm²", "32 cm²"],
          answer: 2,
        },
        {
          question:
            "Bangun datar yang memiliki 4 sisi sama panjang dan 4 sudut siku-siku adalah?",
          options: ["Persegi panjang", "Persegi", "Trapesium", "Jajar genjang"],
          answer: 1,
        },
        {
          question: "Berapa banyak sumbu simetri pada persegi panjang?",
          options: ["1", "2", "4", "Tak terhingga"],
          answer: 1,
        },
        {
          question:
            "Keliling persegi panjang dengan panjang 6 cm dan lebar 4 cm adalah?",
          options: ["10 cm", "20 cm", "24 cm", "12 cm"],
          answer: 1,
        },
      ],
    },
    {
      id: 6,
      title: "Puncak Pulau Bentuk",
      subtitle: "Dunia 1 · Level 6",
      instruction:
        "Tantangan terakhir di Pulau Bentuk! Kumpulkan 4 bentuk geometri dan capai pintu puncak.",
      completeMessage:
        "Selamat! Kamu menaklukkan Pulau Bentuk dan membuka Dunia 2: Hutan Geometri!",
      skyTop: "#f9a8d4",
      skyBottom: "#fdf2f8",
      hillColor: "#6ee7b7",
      spawn: { x: 35, y: 370 },
      goal: { x: 830, y: 150 },
      platforms: [
        { x: 0, y: 440, w: 150, h: 60 },
        { x: 195, y: 375, w: 110, h: 18 },
        { x: 350, y: 310, w: 110, h: 18 },
        { x: 505, y: 245, w: 110, h: 18 },
        { x: 660, y: 310, w: 110, h: 18 },
        { x: 770, y: 240, w: 130, h: 18 },
      ],
      items: [
        { x: 250, y: 340, type: "triangle" },
        { x: 405, y: 275, type: "square" },
        { x: 560, y: 210, type: "circle" },
        { x: 715, y: 275, type: "diamond" },
      ],
      quizQuestions: [
        {
          question: "Bangun datar manakah yang memiliki 3 sisi dan 3 sudut?",
          options: ["Persegi", "Segitiga", "Lingkaran", "Persegi panjang"],
          answer: 1,
        },
        {
          question:
            "Jika keliling persegi adalah 24 cm, berapa panjang satu sisinya?",
          options: ["4 cm", "6 cm", "8 cm", "12 cm"],
          answer: 1,
        },
        {
          question:
            "Bangun datar yang tidak memiliki sudut sama sekali adalah?",
          options: ["Belah ketupat", "Lingkaran", "Segitiga", "Persegi"],
          answer: 1,
        },
        {
          question:
            "Sebuah belah ketupat memiliki berapa sisi yang sama panjang?",
          options: ["2 sisi", "3 sisi", "4 sisi", "5 sisi"],
          answer: 2,
        },
        {
          question:
            "Jika jari-jari lingkaran 7 cm, berapa panjang diameternya?",
          options: ["7 cm", "14 cm", "21 cm", "28 cm"],
          answer: 1,
        },
      ],
    },
  ],
  2: [
    {
      id: 1,
      title: "Gerbang Hutan Geometri",
      subtitle: "Dunia 2 · Level 1",
      instruction:
        "Selamat datang di Hutan Geometri! Lompati dahan dan kumpulkan semua bentuk.",
      completeMessage: "Bagus! Kamu memulai petualangan Hutan Geometri.",
      skyTop: "#67e8f9",
      skyBottom: "#ecfeff",
      hillColor: "#34d399",
      spawn: { x: 40, y: 370 },
      goal: { x: 820, y: 350 },
      platforms: [
        { x: 0, y: 440, w: 230, h: 60 },
        { x: 290, y: 380, w: 140, h: 18 },
        { x: 490, y: 330, w: 140, h: 18 },
        { x: 680, y: 440, w: 220, h: 60 },
      ],
      items: [
        { x: 360, y: 345, type: "square" },
        { x: 560, y: 295, type: "rectangle" },
        { x: 730, y: 405, type: "triangle" },
      ],
      quizQuestions: [
        {
          question: "Keliling bangun datar adalah?",
          options: [
            "Jumlah panjang seluruh sisinya",
            "Isi bagian dalamnya",
            "Jumlah sudutnya",
            "Tinggi bangunnya",
          ],
          answer: 0,
        },
        {
          question: "Keliling segitiga sama sisi dengan sisi 6 cm adalah?",
          options: ["12 cm", "18 cm", "24 cm", "36 cm"],
          answer: 1,
        },
        {
          question: "Luas persegi dengan sisi 9 cm adalah?",
          options: ["18 cm²", "36 cm²", "81 cm²", "27 cm²"],
          answer: 2,
        },
        {
          question: "Satuan yang biasa digunakan untuk luas adalah?",
          options: ["cm", "cm²", "kg", "liter"],
          answer: 1,
        },
        {
          question:
            "Persegi panjang dengan panjang 10 cm dan lebar 5 cm memiliki keliling?",
          options: ["15 cm", "25 cm", "30 cm", "50 cm"],
          answer: 2,
        },
      ],
    },
    {
      id: 2,
      title: "Jembatan Akar",
      subtitle: "Dunia 2 · Level 2",
      instruction:
        "Lintasi jembatan akar di atas sungai hutan dan kumpulkan 3 bentuk!",
      completeMessage: "Hebat! Kamu berhasil menyeberangi Jembatan Akar.",
      skyTop: "#38bdf8",
      skyBottom: "#e0f2fe",
      hillColor: "#10b981",
      spawn: { x: 35, y: 370 },
      goal: { x: 825, y: 260 },
      platforms: [
        { x: 0, y: 440, w: 170, h: 60 },
        { x: 220, y: 370, w: 120, h: 18 },
        { x: 400, y: 300, w: 120, h: 18 },
        { x: 580, y: 360, w: 120, h: 18 },
        { x: 740, y: 350, w: 160, h: 18 },
      ],
      items: [
        { x: 280, y: 335, type: "triangle" },
        { x: 460, y: 265, type: "diamond" },
        { x: 640, y: 325, type: "square" },
      ],
      quizQuestions: [
        {
          question: "Rumus luas segitiga dengan alas a dan tinggi t adalah?",
          options: ["a × t", "½ × a × t", "2 × a × t", "a + t"],
          answer: 1,
        },
        {
          question: "Segitiga dengan alas 8 cm dan tinggi 5 cm memiliki luas?",
          options: ["13 cm²", "20 cm²", "40 cm²", "16 cm²"],
          answer: 1,
        },
        {
          question:
            "Sebuah persegi memiliki luas 49 cm². Berapa panjang sisinya?",
          options: ["6 cm", "7 cm", "8 cm", "9 cm"],
          answer: 1,
        },
        {
          question:
            "Keliling segitiga dengan sisi 4 cm, 5 cm, dan 6 cm adalah?",
          options: ["14 cm", "15 cm", "16 cm", "20 cm"],
          answer: 1,
        },
        {
          question:
            "Jika luas persegi panjang 36 cm² dan panjangnya 9 cm, lebarnya?",
          options: ["3 cm", "4 cm", "5 cm", "6 cm"],
          answer: 1,
        },
      ],
    },
    {
      id: 3,
      title: "Kanopi Rimba",
      subtitle: "Dunia 2 · Level 3",
      instruction:
        "Naik ke atas kanopi pohon! Kumpulkan semua bentuk sebelum menuju FINISH.",
      completeMessage: "Mantap! Pemandangan dari kanopi hutan sangat indah!",
      skyTop: "#60a5fa",
      skyBottom: "#dbeafe",
      hillColor: "#22c55e",
      spawn: { x: 40, y: 370 },
      goal: { x: 825, y: 170 },
      platforms: [
        { x: 0, y: 440, w: 180, h: 60 },
        { x: 220, y: 375, w: 130, h: 18 },
        { x: 400, y: 310, w: 130, h: 18 },
        { x: 220, y: 240, w: 130, h: 18 },
        { x: 430, y: 190, w: 140, h: 18 },
        { x: 640, y: 260, w: 260, h: 18 },
      ],
      items: [
        { x: 285, y: 340, type: "rectangle" },
        { x: 285, y: 205, type: "circle" },
        { x: 500, y: 155, type: "diamond" },
      ],
      quizQuestions: [
        {
          question:
            "Jajar genjang dengan alas 10 cm dan tinggi 4 cm memiliki luas?",
          options: ["14 cm²", "20 cm²", "28 cm²", "40 cm²"],
          answer: 3,
        },
        {
          question: "Berapa pasang sisi sejajar pada trapesium?",
          options: ["0 pasang", "1 pasang", "2 pasang", "3 pasang"],
          answer: 1,
        },
        {
          question: "Berapa pasang sisi sejajar pada jajar genjang?",
          options: ["1 pasang", "2 pasang", "3 pasang", "4 pasang"],
          answer: 1,
        },
        {
          question: "Keliling persegi dengan panjang sisi 12 cm adalah?",
          options: ["24 cm", "36 cm", "48 cm", "144 cm"],
          answer: 2,
        },
        {
          question:
            "Sebuah taman berbentuk persegi panjang 12 m × 5 m. Luasnya adalah?",
          options: ["17 m²", "34 m²", "60 m²", "120 m²"],
          answer: 2,
        },
      ],
    },
    {
      id: 4,
      title: "Air Terjun Belah Ketupat",
      subtitle: "Dunia 2 · Level 4",
      instruction:
        "Lompat di antara batu air terjun dan kumpulkan seluruh bentuk geometri!",
      completeMessage:
        "Keren! Kamu berhasil melewati Air Terjun Belah Ketupat.",
      skyTop: "#22d3ee",
      skyBottom: "#cffafe",
      hillColor: "#34d399",
      spawn: { x: 35, y: 370 },
      goal: { x: 825, y: 350 },
      platforms: [
        { x: 0, y: 440, w: 150, h: 60 },
        { x: 200, y: 365, w: 110, h: 18 },
        { x: 360, y: 295, w: 110, h: 18 },
        { x: 520, y: 230, w: 110, h: 18 },
        { x: 675, y: 330, w: 100, h: 18 },
        { x: 760, y: 440, w: 140, h: 60 },
      ],
      items: [
        { x: 255, y: 330, type: "diamond" },
        { x: 575, y: 195, type: "diamond" },
        { x: 725, y: 295, type: "triangle" },
      ],
      quizQuestions: [
        {
          question:
            "Rumus luas belah ketupat dengan diagonal d1 dan d2 adalah?",
          options: ["d1 × d2", "½ × d1 × d2", "d1 + d2", "4 × d1"],
          answer: 1,
        },
        {
          question:
            "Belah ketupat dengan diagonal 6 cm dan 8 cm memiliki luas?",
          options: ["14 cm²", "24 cm²", "48 cm²", "28 cm²"],
          answer: 1,
        },
        {
          question: "Berapa jumlah simetri lipat pada belah ketupat?",
          options: ["1", "2", "3", "4"],
          answer: 1,
        },
        {
          question:
            "Layang-layang memiliki berapa pasang sisi yang sama panjang?",
          options: ["1 pasang", "2 pasang", "3 pasang", "4 pasang"],
          answer: 1,
        },
        {
          question: "Keliling belah ketupat dengan sisi 7 cm adalah?",
          options: ["14 cm", "21 cm", "28 cm", "49 cm"],
          answer: 2,
        },
      ],
    },
    {
      id: 5,
      title: "Tebing Trapesium",
      subtitle: "Dunia 2 · Level 5",
      instruction:
        "Daki tebing curam dan ambil 4 bentuk yang tersebar di jalur tebing!",
      completeMessage:
        "Luar biasa! Satu langkah lagi menuju puncak Hutan Geometri.",
      skyTop: "#38bdf8",
      skyBottom: "#f0f9ff",
      hillColor: "#4ade80",
      spawn: { x: 40, y: 370 },
      goal: { x: 825, y: 220 },
      platforms: [
        { x: 0, y: 440, w: 160, h: 60 },
        { x: 210, y: 375, w: 110, h: 18 },
        { x: 370, y: 310, w: 110, h: 18 },
        { x: 530, y: 250, w: 110, h: 18 },
        { x: 370, y: 180, w: 120, h: 18 },
        { x: 700, y: 310, w: 200, h: 18 },
      ],
      items: [
        { x: 265, y: 340, type: "rectangle" },
        { x: 430, y: 145, type: "triangle" },
        { x: 585, y: 215, type: "square" },
        { x: 755, y: 275, type: "circle" },
      ],
      quizQuestions: [
        {
          question:
            "Rumus luas trapesium dengan sisi sejajar a, b dan tinggi t adalah?",
          options: [
            "(a + b) × t",
            "½ × (a + b) × t",
            "a × b × t",
            "2 × (a + b)",
          ],
          answer: 1,
        },
        {
          question:
            "Trapesium dengan sisi sejajar 6 cm dan 10 cm serta tinggi 4 cm memiliki luas?",
          options: ["16 cm²", "32 cm²", "40 cm²", "64 cm²"],
          answer: 1,
        },
        {
          question: "Trapesium yang memiliki dua sudut siku-siku disebut?",
          options: [
            "Trapesium sama kaki",
            "Trapesium siku-siku",
            "Trapesium sembarang",
            "Persegi",
          ],
          answer: 1,
        },
        {
          question: "Jumlah sudut dalam bangun segi empat selalu?",
          options: ["180°", "270°", "360°", "540°"],
          answer: 2,
        },
        {
          question:
            "Jika keliling persegi panjang 26 cm dan panjangnya 8 cm, lebarnya?",
          options: ["4 cm", "5 cm", "6 cm", "9 cm"],
          answer: 1,
        },
      ],
    },
    {
      id: 6,
      title: "Jantung Hutan Geometri",
      subtitle: "Dunia 2 · Level 6",
      instruction:
        "Level terakhir di Hutan Geometri! Kumpulkan 4 bentuk dan buka Dunia 3.",
      completeMessage:
        "Selamat! Kamu menaklukkan Hutan Geometri dan membuka Dunia 3: Lembah Lingkaran!",
      skyTop: "#818cf8",
      skyBottom: "#e0e7ff",
      hillColor: "#34d399",
      spawn: { x: 35, y: 370 },
      goal: { x: 830, y: 150 },
      platforms: [
        { x: 0, y: 440, w: 140, h: 60 },
        { x: 185, y: 375, w: 105, h: 18 },
        { x: 340, y: 310, w: 105, h: 18 },
        { x: 495, y: 245, w: 105, h: 18 },
        { x: 650, y: 300, w: 105, h: 18 },
        { x: 770, y: 240, w: 130, h: 18 },
      ],
      items: [
        { x: 237, y: 340, type: "square" },
        { x: 392, y: 275, type: "rectangle" },
        { x: 547, y: 210, type: "diamond" },
        { x: 702, y: 265, type: "triangle" },
      ],
      quizQuestions: [
        {
          question:
            "Sebuah lantai berbentuk persegi 4 m × 4 m. Luasnya adalah?",
          options: ["8 m²", "12 m²", "16 m²", "32 m²"],
          answer: 2,
        },
        {
          question: "Luas layang-layang dengan diagonal 10 cm dan 6 cm adalah?",
          options: ["16 cm²", "30 cm²", "60 cm²", "20 cm²"],
          answer: 1,
        },
        {
          question:
            "Segitiga siku-siku dengan alas 6 cm dan tinggi 8 cm memiliki luas?",
          options: ["14 cm²", "24 cm²", "48 cm²", "28 cm²"],
          answer: 1,
        },
        {
          question: "Bangun yang kelilingnya 4 × sisi adalah?",
          options: ["Persegi panjang", "Segitiga", "Persegi", "Trapesium"],
          answer: 2,
        },
        {
          question: "Persegi panjang 15 cm × 4 cm memiliki luas?",
          options: ["19 cm²", "38 cm²", "60 cm²", "45 cm²"],
          answer: 2,
        },
      ],
    },
  ],
  3: [
    {
      id: 1,
      title: "Gerbang Lembah Lingkaran",
      subtitle: "Dunia 3 · Level 1",
      instruction:
        "Masuki Lembah Lingkaran! Kumpulkan semua bentuk bercahaya di atas pijakan.",
      completeMessage: "Bagus! Kamu siap mendalami lingkaran dan sudut.",
      skyTop: "#a78bfa",
      skyBottom: "#f5f3ff",
      hillColor: "#6ee7b7",
      spawn: { x: 40, y: 370 },
      goal: { x: 820, y: 350 },
      platforms: [
        { x: 0, y: 440, w: 200, h: 60 },
        { x: 250, y: 375, w: 130, h: 18 },
        { x: 440, y: 310, w: 130, h: 18 },
        { x: 630, y: 375, w: 120, h: 18 },
        { x: 750, y: 440, w: 150, h: 60 },
      ],
      items: [
        { x: 315, y: 340, type: "circle" },
        { x: 505, y: 275, type: "circle" },
        { x: 690, y: 340, type: "diamond" },
      ],
      quizQuestions: [
        {
          question: "Titik yang berada tepat di tengah lingkaran disebut?",
          options: ["Titik sudut", "Titik pusat", "Busur", "Tali busur"],
          answer: 1,
        },
        {
          question: "Nilai pendekatan π (pi) yang sering digunakan adalah?",
          options: ["2,14", "3,14", "4,14", "1,41"],
          answer: 1,
        },
        {
          question: "Jika diameter lingkaran 20 cm, berapakah jari-jarinya?",
          options: ["5 cm", "10 cm", "20 cm", "40 cm"],
          answer: 1,
        },
        {
          question:
            "Garis lurus yang melewati titik pusat dari tepi ke tepi disebut?",
          options: ["Jari-jari", "Diameter", "Apotema", "Juring"],
          answer: 1,
        },
        {
          question: "Berapa banyak sumbu simetri pada sebuah lingkaran?",
          options: ["2", "4", "8", "Tak terhingga"],
          answer: 3,
        },
      ],
    },
    {
      id: 2,
      title: "Telaga Sudut",
      subtitle: "Dunia 3 · Level 2",
      instruction: "Lompati batu-batu di Telaga Sudut tanpa terjatuh ke air!",
      completeMessage: "Hebat! Pengetahuanmu tentang sudut makin tajam.",
      skyTop: "#c084fc",
      skyBottom: "#faf5ff",
      hillColor: "#34d399",
      spawn: { x: 35, y: 370 },
      goal: { x: 825, y: 270 },
      platforms: [
        { x: 0, y: 440, w: 150, h: 60 },
        { x: 195, y: 370, w: 115, h: 18 },
        { x: 360, y: 305, w: 115, h: 18 },
        { x: 525, y: 370, w: 115, h: 18 },
        { x: 690, y: 360, w: 210, h: 18 },
      ],
      items: [
        { x: 252, y: 335, type: "triangle" },
        { x: 417, y: 270, type: "circle" },
        { x: 582, y: 335, type: "square" },
      ],
      quizQuestions: [
        {
          question: "Sudut yang besarnya tepat 90° disebut sudut?",
          options: ["Lancip", "Siku-siku", "Tumpul", "Lurus"],
          answer: 1,
        },
        {
          question: "Sudut yang besarnya kurang dari 90° disebut sudut?",
          options: ["Lancip", "Siku-siku", "Tumpul", "Refleks"],
          answer: 0,
        },
        {
          question: "Sudut yang besarnya antara 90° dan 180° disebut sudut?",
          options: ["Lancip", "Siku-siku", "Tumpul", "Penuh"],
          answer: 2,
        },
        {
          question: "Besar sudut satu putaran penuh lingkaran adalah?",
          options: ["90°", "180°", "270°", "360°"],
          answer: 3,
        },
        {
          question: "Alat untuk mengukur besar sudut adalah?",
          options: ["Penggaris", "Busur derajat", "Jangka", "Timbangan"],
          answer: 1,
        },
      ],
    },
    {
      id: 3,
      title: "Menara Busur",
      subtitle: "Dunia 3 · Level 3",
      instruction:
        "Panjat Menara Busur dan kumpulkan semua bentuk di setiap tingkat!",
      completeMessage: "Mantap! Menara Busur berhasil kamu taklukkan.",
      skyTop: "#8b5cf6",
      skyBottom: "#ede9fe",
      hillColor: "#6ee7b7",
      spawn: { x: 40, y: 370 },
      goal: { x: 825, y: 170 },
      platforms: [
        { x: 0, y: 440, w: 190, h: 60 },
        { x: 230, y: 370, w: 120, h: 18 },
        { x: 390, y: 295, w: 120, h: 18 },
        { x: 220, y: 220, w: 120, h: 18 },
        { x: 430, y: 185, w: 140, h: 18 },
        { x: 640, y: 260, w: 260, h: 18 },
      ],
      items: [
        { x: 290, y: 335, type: "circle" },
        { x: 280, y: 185, type: "rectangle" },
        { x: 500, y: 150, type: "circle" },
      ],
      quizQuestions: [
        {
          question: "Rumus keliling lingkaran dengan diameter d adalah?",
          options: ["π × d", "π × r", "2 × π × d", "π × d²"],
          answer: 0,
        },
        {
          question:
            "Lingkaran dengan diameter 14 cm (π = 22/7) memiliki keliling?",
          options: ["22 cm", "44 cm", "88 cm", "154 cm"],
          answer: 1,
        },
        {
          question: "Rumus luas lingkaran dengan jari-jari r adalah?",
          options: ["2 × π × r", "π × r²", "π × d", "½ × π × r"],
          answer: 1,
        },
        {
          question:
            "Bagian lingkaran yang berbentuk garis lengkung di tepi disebut?",
          options: ["Busur", "Jari-jari", "Diameter", "Titik pusat"],
          answer: 0,
        },
        {
          question: "Sudut lurus memiliki besar?",
          options: ["90°", "180°", "270°", "360°"],
          answer: 1,
        },
      ],
    },
    {
      id: 4,
      title: "Jembatan Simetri",
      subtitle: "Dunia 3 · Level 4",
      instruction:
        "Jaga keseimbangan di Jembatan Simetri dan kumpulkan 4 bentuk!",
      completeMessage: "Hebat! Kamu memahami konsep simetri dengan baik.",
      skyTop: "#a855f7",
      skyBottom: "#f3e8ff",
      hillColor: "#34d399",
      spawn: { x: 35, y: 370 },
      goal: { x: 825, y: 350 },
      platforms: [
        { x: 0, y: 440, w: 150, h: 60 },
        { x: 195, y: 375, w: 105, h: 18 },
        { x: 350, y: 315, w: 105, h: 18 },
        { x: 505, y: 255, w: 105, h: 18 },
        { x: 650, y: 340, w: 105, h: 18 },
        { x: 755, y: 440, w: 145, h: 60 },
      ],
      items: [
        { x: 247, y: 340, type: "square" },
        { x: 402, y: 280, type: "diamond" },
        { x: 557, y: 220, type: "circle" },
        { x: 702, y: 305, type: "triangle" },
      ],
      quizQuestions: [
        {
          question: "Berapa banyak simetri lipat pada persegi?",
          options: ["1", "2", "3", "4"],
          answer: 3,
        },
        {
          question: "Berapa banyak simetri lipat pada segitiga sama sisi?",
          options: ["1", "2", "3", "6"],
          answer: 2,
        },
        {
          question: "Berapa banyak simetri lipat pada segitiga sama kaki?",
          options: ["1", "2", "3", "0"],
          answer: 0,
        },
        {
          question: "Bangun yang tidak memiliki simetri lipat adalah?",
          options: [
            "Persegi",
            "Lingkaran",
            "Segitiga sembarang",
            "Persegi panjang",
          ],
          answer: 2,
        },
        {
          question:
            "Garis lipatan yang membagi bangun menjadi dua bagian sama persis disebut?",
          options: ["Diagonal", "Sumbu simetri", "Diameter", "Tinggi"],
          answer: 1,
        },
      ],
    },
    {
      id: 5,
      title: "Gua Juring",
      subtitle: "Dunia 3 · Level 5",
      instruction: "Jelajahi Gua Juring yang misterius dan kumpulkan 4 bentuk!",
      completeMessage:
        "Luar biasa! Tinggal satu level lagi di Lembah Lingkaran.",
      skyTop: "#7c3aed",
      skyBottom: "#ede9fe",
      hillColor: "#10b981",
      spawn: { x: 40, y: 370 },
      goal: { x: 825, y: 220 },
      platforms: [
        { x: 0, y: 440, w: 160, h: 60 },
        { x: 210, y: 370, w: 110, h: 18 },
        { x: 370, y: 300, w: 110, h: 18 },
        { x: 530, y: 230, w: 110, h: 18 },
        { x: 360, y: 165, w: 120, h: 18 },
        { x: 700, y: 310, w: 200, h: 18 },
      ],
      items: [
        { x: 265, y: 335, type: "circle" },
        { x: 420, y: 130, type: "diamond" },
        { x: 585, y: 195, type: "circle" },
        { x: 755, y: 275, type: "rectangle" },
      ],
      quizQuestions: [
        {
          question:
            "Potongan pizza berbentuk lingkaran menyerupai bagian lingkaran yang disebut?",
          options: ["Juring", "Tembereng", "Apotema", "Diameter"],
          answer: 0,
        },
        {
          question: "Luas lingkaran dengan jari-jari 7 cm (π = 22/7) adalah?",
          options: ["44 cm²", "88 cm²", "154 cm²", "308 cm²"],
          answer: 2,
        },
        {
          question: "Setengah lingkaran memiliki sudut pusat sebesar?",
          options: ["90°", "180°", "270°", "360°"],
          answer: 1,
        },
        {
          question: "Seperempat lingkaran memiliki sudut pusat sebesar?",
          options: ["45°", "60°", "90°", "120°"],
          answer: 2,
        },
        {
          question: "Jarum jam pada pukul 03.00 membentuk sudut?",
          options: ["Lancip", "Siku-siku", "Tumpul", "Lurus"],
          answer: 1,
        },
      ],
    },
    {
      id: 6,
      title: "Puncak Lembah Lingkaran",
      subtitle: "Dunia 3 · Level 6",
      instruction:
        "Ujian terakhir Lembah Lingkaran! Kumpulkan semua bentuk dan buka Dunia 4.",
      completeMessage:
        "Selamat! Kamu menaklukkan Lembah Lingkaran dan membuka Dunia 4: Pegunungan Pola!",
      skyTop: "#9333ea",
      skyBottom: "#faf5ff",
      hillColor: "#34d399",
      spawn: { x: 35, y: 370 },
      goal: { x: 830, y: 140 },
      platforms: [
        { x: 0, y: 440, w: 140, h: 60 },
        { x: 185, y: 370, w: 100, h: 18 },
        { x: 335, y: 300, w: 100, h: 18 },
        { x: 485, y: 230, w: 100, h: 18 },
        { x: 635, y: 295, w: 100, h: 18 },
        { x: 770, y: 230, w: 130, h: 18 },
      ],
      items: [
        { x: 235, y: 335, type: "circle" },
        { x: 385, y: 265, type: "triangle" },
        { x: 535, y: 195, type: "diamond" },
        { x: 685, y: 260, type: "circle" },
      ],
      quizQuestions: [
        {
          question:
            "Jika keliling lingkaran 62,8 cm (π = 3,14), diameternya adalah?",
          options: ["10 cm", "15 cm", "20 cm", "25 cm"],
          answer: 2,
        },
        {
          question: "Besar sudut pada segitiga sama sisi masing-masing adalah?",
          options: ["45°", "60°", "90°", "120°"],
          answer: 1,
        },
        {
          question: "Simetri putar pada persegi ada sebanyak?",
          options: ["1", "2", "3", "4"],
          answer: 3,
        },
        {
          question: "Jarum jam pada pukul 06.00 membentuk sudut?",
          options: ["90°", "120°", "180°", "360°"],
          answer: 2,
        },
        {
          question:
            "Luas setengah lingkaran dengan jari-jari 7 cm (π = 22/7) adalah?",
          options: ["22 cm²", "44 cm²", "77 cm²", "154 cm²"],
          answer: 2,
        },
      ],
    },
  ],
  4: [
    {
      id: 1,
      title: "Kaki Pegunungan Pola",
      subtitle: "Dunia 4 · Level 1",
      instruction:
        "Selamat datang di Pegunungan Pola! Perhatikan pola bentuk dan capai pintu FINISH.",
      completeMessage: "Hebat! Kamu memulai pendakian Pegunungan Pola.",
      skyTop: "#fb923c",
      skyBottom: "#fff7ed",
      hillColor: "#4ade80",
      spawn: { x: 40, y: 370 },
      goal: { x: 820, y: 350 },
      platforms: [
        { x: 0, y: 440, w: 200, h: 60 },
        { x: 260, y: 375, w: 120, h: 18 },
        { x: 440, y: 310, w: 120, h: 18 },
        { x: 620, y: 375, w: 120, h: 18 },
        { x: 750, y: 440, w: 150, h: 60 },
      ],
      items: [
        { x: 320, y: 340, type: "triangle" },
        { x: 500, y: 275, type: "square" },
        { x: 680, y: 340, type: "triangle" },
      ],
      quizQuestions: [
        {
          question: "Lanjutkan pola berikut: ▲, ■, ▲, ■, ▲, ...",
          options: ["▲", "■", "●", "◆"],
          answer: 1,
        },
        {
          question: "Lanjutkan pola berikut: ●, ●, ▲, ●, ●, ▲, ●, ●, ...",
          options: ["●", "▲", "■", "◆"],
          answer: 1,
        },
        {
          question: "Bangun datar yang memiliki 5 sisi disebut?",
          options: ["Segitiga", "Segi empat", "Segi lima", "Segi enam"],
          answer: 2,
        },
        {
          question: "Bangun datar yang memiliki 6 sisi disebut?",
          options: ["Segi empat", "Segi lima", "Segi enam", "Segi delapan"],
          answer: 2,
        },
        {
          question: "Sarang lebah memiliki bentuk segi banyak yaitu?",
          options: ["Segitiga", "Persegi", "Segi lima", "Segi enam"],
          answer: 3,
        },
      ],
    },
    {
      id: 2,
      title: "Lembah Segi Banyak",
      subtitle: "Dunia 4 · Level 2",
      instruction:
        "Lompati tebing berbatu dan kumpulkan semua bentuk geometri!",
      completeMessage: "Bagus! Kamu makin paham tentang poligon (segi banyak).",
      skyTop: "#f97316",
      skyBottom: "#ffedd5",
      hillColor: "#22c55e",
      spawn: { x: 35, y: 370 },
      goal: { x: 825, y: 260 },
      platforms: [
        { x: 0, y: 440, w: 160, h: 60 },
        { x: 210, y: 370, w: 110, h: 18 },
        { x: 370, y: 300, w: 110, h: 18 },
        { x: 530, y: 365, w: 110, h: 18 },
        { x: 690, y: 350, w: 210, h: 18 },
      ],
      items: [
        { x: 265, y: 335, type: "diamond" },
        { x: 425, y: 265, type: "rectangle" },
        { x: 585, y: 330, type: "square" },
      ],
      quizQuestions: [
        {
          question: "Bangun segi banyak beraturan memiliki?",
          options: [
            "Sisi sama panjang dan sudut sama besar",
            "Sisi berbeda-beda",
            "Sisi lengkung",
            "Hanya 2 sudut",
          ],
          answer: 0,
        },
        {
          question: "Contoh segi banyak beraturan adalah?",
          options: [
            "Persegi panjang",
            "Segitiga sama sisi",
            "Segitiga siku-siku",
            "Trapesium",
          ],
          answer: 1,
        },
        {
          question: "Berapa jumlah sisi pada segi delapan (oktagon)?",
          options: ["6", "7", "8", "10"],
          answer: 2,
        },
        {
          question: "Apakah lingkaran termasuk segi banyak?",
          options: [
            "Ya, karena tertutup",
            "Tidak, karena sisinya melengkung",
            "Ya, karena punya pusat",
            "Kadang-kadang",
          ],
          answer: 1,
        },
        {
          question: "Pola jumlah sisi: 3, 4, 5, 6, ... selanjutnya adalah?",
          options: ["7", "8", "9", "10"],
          answer: 0,
        },
      ],
    },
    {
      id: 3,
      title: "Jalur Pengubinan",
      subtitle: "Dunia 4 · Level 3",
      instruction: "Naiki jalur berpola menuju puncak jalur pengubinan!",
      completeMessage: "Mantap! Kamu menguasai pola pengubinan bangun datar.",
      skyTop: "#f59e0b",
      skyBottom: "#fef3c7",
      hillColor: "#34d399",
      spawn: { x: 40, y: 370 },
      goal: { x: 825, y: 170 },
      platforms: [
        { x: 0, y: 440, w: 180, h: 60 },
        { x: 225, y: 370, w: 115, h: 18 },
        { x: 390, y: 295, w: 115, h: 18 },
        { x: 220, y: 220, w: 115, h: 18 },
        { x: 430, y: 185, w: 140, h: 18 },
        { x: 640, y: 260, w: 260, h: 18 },
      ],
      items: [
        { x: 282, y: 335, type: "square" },
        { x: 277, y: 185, type: "triangle" },
        { x: 500, y: 150, type: "diamond" },
      ],
      quizQuestions: [
        {
          question:
            "Susunan bangun datar yang menutupi bidang tanpa celah disebut?",
          options: ["Simetri", "Pengubinan", "Keliling", "Diagonal"],
          answer: 1,
        },
        {
          question:
            "Bangun berikut yang dapat membentuk pengubinan sempurna adalah?",
          options: ["Lingkaran", "Persegi", "Bintang", "Oval"],
          answer: 1,
        },
        {
          question: "Ubin keramik lantai rumah umumnya berbentuk?",
          options: [
            "Lingkaran",
            "Persegi atau persegi panjang",
            "Segi tujuh",
            "Elips",
          ],
          answer: 1,
        },
        {
          question: "Lanjutkan pola: 2, 4, 6, 8, ...",
          options: ["9", "10", "12", "14"],
          answer: 1,
        },
        {
          question:
            "Bangun segitiga sama sisi dapat dipakai untuk pengubinan karena?",
          options: [
            "Sudutnya 60° (6 × 60° = 360°)",
            "Sisinya melengkung",
            "Tidak punya sudut",
            "Selalu berwarna kuning",
          ],
          answer: 0,
        },
      ],
    },
    {
      id: 4,
      title: "Ngarai Gabungan",
      subtitle: "Dunia 4 · Level 4",
      instruction:
        "Seberangi ngarai yang dalam dan kumpulkan 4 bentuk gabungan!",
      completeMessage: "Hebat! Kamu jago menghitung luas bangun gabungan.",
      skyTop: "#ea580c",
      skyBottom: "#ffedd5",
      hillColor: "#4ade80",
      spawn: { x: 35, y: 370 },
      goal: { x: 825, y: 350 },
      platforms: [
        { x: 0, y: 440, w: 145, h: 60 },
        { x: 190, y: 375, w: 105, h: 18 },
        { x: 345, y: 310, w: 105, h: 18 },
        { x: 500, y: 250, w: 105, h: 18 },
        { x: 650, y: 335, w: 105, h: 18 },
        { x: 755, y: 440, w: 145, h: 60 },
      ],
      items: [
        { x: 242, y: 340, type: "rectangle" },
        { x: 397, y: 275, type: "triangle" },
        { x: 552, y: 215, type: "square" },
        { x: 702, y: 300, type: "circle" },
      ],
      quizQuestions: [
        {
          question:
            "Sebuah persegi (luas 16 cm²) digabung dengan segitiga (luas 10 cm²). Luas totalnya?",
          options: ["6 cm²", "26 cm²", "32 cm²", "160 cm²"],
          answer: 1,
        },
        {
          question:
            "Bentuk rumah sederhana biasanya gabungan antara persegi dan?",
          options: ["Lingkaran", "Segitiga", "Belah ketupat", "Oval"],
          answer: 1,
        },
        {
          question:
            "Dua persegi dengan sisi 5 cm disusun berimpit membentuk persegi panjang. Luas gabungannya?",
          options: ["25 cm²", "50 cm²", "75 cm²", "100 cm²"],
          answer: 1,
        },
        {
          question:
            "Dari soal di atas, panjang persegi panjang yang terbentuk adalah?",
          options: ["5 cm", "10 cm", "15 cm", "20 cm"],
          answer: 1,
        },
        {
          question:
            "Keliling persegi panjang berukuran 10 cm × 5 cm tersebut adalah?",
          options: ["20 cm", "30 cm", "40 cm", "50 cm"],
          answer: 1,
        },
      ],
    },
    {
      id: 5,
      title: "Tebing Berpola",
      subtitle: "Dunia 4 · Level 5",
      instruction:
        "Daki tebing tinggi dan kumpulkan 4 bentuk sebelum melompat ke FINISH!",
      completeMessage: "Luar biasa! Tinggal puncak Pegunungan Pola!",
      skyTop: "#fb923c",
      skyBottom: "#fef3c7",
      hillColor: "#22c55e",
      spawn: { x: 40, y: 370 },
      goal: { x: 825, y: 220 },
      platforms: [
        { x: 0, y: 440, w: 155, h: 60 },
        { x: 205, y: 370, w: 105, h: 18 },
        { x: 360, y: 300, w: 105, h: 18 },
        { x: 515, y: 230, w: 105, h: 18 },
        { x: 350, y: 165, w: 115, h: 18 },
        { x: 700, y: 310, w: 200, h: 18 },
      ],
      items: [
        { x: 257, y: 335, type: "diamond" },
        { x: 407, y: 130, type: "triangle" },
        { x: 567, y: 195, type: "rectangle" },
        { x: 755, y: 275, type: "square" },
      ],
      quizQuestions: [
        {
          question: "Lanjutkan pola bilangan: 5, 10, 15, 20, ...",
          options: ["22", "24", "25", "30"],
          answer: 2,
        },
        {
          question: "Lanjutkan pola bentuk: ▲, ■, ●, ▲, ■, ●, ▲, ...",
          options: ["▲", "■", "●", "◆"],
          answer: 1,
        },
        {
          question:
            "Sebuah segi lima beraturan dengan sisi 4 cm memiliki keliling?",
          options: ["16 cm", "20 cm", "24 cm", "25 cm"],
          answer: 1,
        },
        {
          question:
            "Sebuah segi enam beraturan dengan sisi 5 cm memiliki keliling?",
          options: ["20 cm", "25 cm", "30 cm", "35 cm"],
          answer: 2,
        },
        {
          question: "Berapa banyak diagonal pada sebuah persegi?",
          options: ["1", "2", "3", "4"],
          answer: 1,
        },
      ],
    },
    {
      id: 6,
      title: "Puncak Pegunungan Pola",
      subtitle: "Dunia 4 · Level 6",
      instruction:
        "Tantangan puncak Pegunungan Pola! Kumpulkan 4 bentuk untuk membuka Kerajaan Bangun.",
      completeMessage:
        "Selamat! Kamu menaklukkan Pegunungan Pola dan membuka Dunia terakhir: Kerajaan Bangun!",
      skyTop: "#ea580c",
      skyBottom: "#fff7ed",
      hillColor: "#34d399",
      spawn: { x: 35, y: 370 },
      goal: { x: 830, y: 140 },
      platforms: [
        { x: 0, y: 440, w: 135, h: 60 },
        { x: 180, y: 370, w: 100, h: 18 },
        { x: 330, y: 300, w: 100, h: 18 },
        { x: 480, y: 230, w: 100, h: 18 },
        { x: 630, y: 290, w: 100, h: 18 },
        { x: 770, y: 230, w: 130, h: 18 },
      ],
      items: [
        { x: 230, y: 335, type: "triangle" },
        { x: 380, y: 265, type: "square" },
        { x: 530, y: 195, type: "circle" },
        { x: 680, y: 255, type: "diamond" },
      ],
      quizQuestions: [
        {
          question: "Keliling segi delapan beraturan dengan sisi 3 cm adalah?",
          options: ["18 cm", "21 cm", "24 cm", "27 cm"],
          answer: 2,
        },
        {
          question:
            "Lanjutkan pola: 1, 4, 9, 16, ... (luas persegi sisi 1,2,3,4...)",
          options: ["20", "24", "25", "36"],
          answer: 2,
        },
        {
          question: "Bangun segi banyak minimal memiliki berapa sisi?",
          options: ["2 sisi", "3 sisi", "4 sisi", "5 sisi"],
          answer: 1,
        },
        {
          question: "Bentuk rambu lalu lintas 'STOP' umumnya berupa?",
          options: ["Segitiga", "Persegi", "Segi delapan", "Lingkaran"],
          answer: 2,
        },
        {
          question: "Jika luas persegi 100 cm², kelilingnya adalah?",
          options: ["20 cm", "40 cm", "50 cm", "100 cm"],
          answer: 1,
        },
      ],
    },
  ],
  5: [
    {
      id: 1,
      title: "Gerbang Kerajaan Bangun",
      subtitle: "Dunia 5 · Level 1",
      instruction:
        "Selamat datang di Kerajaan Bangun! Di sini kita juga mengenal bangun ruang.",
      completeMessage: "Hebat! Kamu memasuki gerbang Kerajaan Bangun.",
      skyTop: "#f472b6",
      skyBottom: "#fdf2f8",
      hillColor: "#6ee7b7",
      spawn: { x: 40, y: 370 },
      goal: { x: 820, y: 350 },
      platforms: [
        { x: 0, y: 440, w: 190, h: 60 },
        { x: 245, y: 375, w: 120, h: 18 },
        { x: 425, y: 310, w: 120, h: 18 },
        { x: 605, y: 375, w: 120, h: 18 },
        { x: 750, y: 440, w: 150, h: 60 },
      ],
      items: [
        { x: 305, y: 340, type: "square" },
        { x: 485, y: 275, type: "rectangle" },
        { x: 665, y: 340, type: "diamond" },
      ],
      quizQuestions: [
        {
          question: "Bangun ruang yang semua sisinya berbentuk persegi adalah?",
          options: ["Balok", "Kubus", "Tabung", "Kerucut"],
          answer: 1,
        },
        {
          question: "Berapa jumlah sisi (bidang) pada sebuah kubus?",
          options: ["4", "6", "8", "12"],
          answer: 1,
        },
        {
          question: "Berapa jumlah rusuk pada kubus dan balok?",
          options: ["6", "8", "12", "16"],
          answer: 2,
        },
        {
          question: "Berapa jumlah titik sudut pada kubus?",
          options: ["4", "6", "8", "12"],
          answer: 2,
        },
        {
          question: "Contoh benda berbentuk kubus adalah?",
          options: ["Bola basket", "Dadu", "Kaleng susu", "Topi kerucut"],
          answer: 1,
        },
      ],
    },
    {
      id: 2,
      title: "Halaman Istana Balok",
      subtitle: "Dunia 5 · Level 2",
      instruction: "Lompati pilar-pilar istana dan kumpulkan 3 bentuk!",
      completeMessage: "Bagus! Kamu menguasai sifat-sifat balok.",
      skyTop: "#ec4899",
      skyBottom: "#fce7f3",
      hillColor: "#34d399",
      spawn: { x: 35, y: 370 },
      goal: { x: 825, y: 260 },
      platforms: [
        { x: 0, y: 440, w: 150, h: 60 },
        { x: 200, y: 370, w: 110, h: 18 },
        { x: 360, y: 300, w: 110, h: 18 },
        { x: 520, y: 365, w: 110, h: 18 },
        { x: 685, y: 350, w: 215, h: 18 },
      ],
      items: [
        { x: 255, y: 335, type: "rectangle" },
        { x: 415, y: 265, type: "square" },
        { x: 575, y: 330, type: "rectangle" },
      ],
      quizQuestions: [
        {
          question: "Rumus volume balok (panjang p, lebar l, tinggi t) adalah?",
          options: ["p + l + t", "p × l × t", "2 × (p + l + t)", "p × l"],
          answer: 1,
        },
        {
          question: "Rumus volume kubus dengan panjang rusuk s adalah?",
          options: ["6 × s", "s × s", "s × s × s", "12 × s"],
          answer: 2,
        },
        {
          question: "Volume kubus dengan panjang rusuk 4 cm adalah?",
          options: ["16 cm³", "24 cm³", "64 cm³", "48 cm³"],
          answer: 2,
        },
        {
          question: "Balok berukuran 5 cm × 3 cm × 2 cm memiliki volume?",
          options: ["10 cm³", "20 cm³", "30 cm³", "40 cm³"],
          answer: 2,
        },
        {
          question: "Contoh benda berbentuk balok adalah?",
          options: ["Kotak sepatu", "Kelereng", "Piramida", "Cincin"],
          answer: 0,
        },
      ],
    },
    {
      id: 3,
      title: "Menara Tabung",
      subtitle: "Dunia 5 · Level 3",
      instruction:
        "Panjat Menara Tabung dan kumpulkan semua bentuk di atas menara!",
      completeMessage: "Mantap! Kamu hebat dalam materi tabung dan kerucut.",
      skyTop: "#f43f5e",
      skyBottom: "#ffe4e6",
      hillColor: "#4ade80",
      spawn: { x: 40, y: 370 },
      goal: { x: 825, y: 170 },
      platforms: [
        { x: 0, y: 440, w: 180, h: 60 },
        { x: 225, y: 370, w: 115, h: 18 },
        { x: 390, y: 295, w: 115, h: 18 },
        { x: 220, y: 220, w: 115, h: 18 },
        { x: 430, y: 185, w: 140, h: 18 },
        { x: 640, y: 260, w: 260, h: 18 },
      ],
      items: [
        { x: 282, y: 335, type: "circle" },
        { x: 277, y: 185, type: "triangle" },
        { x: 500, y: 150, type: "circle" },
      ],
      quizQuestions: [
        {
          question: "Alas dan tutup bangun ruang tabung berbentuk?",
          options: ["Persegi", "Segitiga", "Lingkaran", "Persegi panjang"],
          answer: 2,
        },
        {
          question:
            "Bangun ruang yang alasnya lingkaran dan memiliki satu titik puncak adalah?",
          options: ["Tabung", "Kerucut", "Bola", "Kubus"],
          answer: 1,
        },
        {
          question: "Contoh benda berbentuk tabung adalah?",
          options: ["Kaleng minuman", "Dadu", "Topi ulang tahun", "Bola"],
          answer: 0,
        },
        {
          question: "Berapa jumlah titik sudut pada bangun ruang bola?",
          options: ["0", "1", "2", "Tak terhingga"],
          answer: 0,
        },
        {
          question:
            "Alas berbentuk segitiga dan puncak bertemu di satu titik disebut?",
          options: ["Limas segitiga", "Kubus", "Tabung", "Bola"],
          answer: 0,
        },
      ],
    },
    {
      id: 4,
      title: "Taman Prisma",
      subtitle: "Dunia 5 · Level 4",
      instruction: "Lompati pijakan di Taman Prisma dan kumpulkan 4 bentuk!",
      completeMessage: "Hebat! Kamu hampir mencapai ruang singgasana.",
      skyTop: "#db2777",
      skyBottom: "#fce7f3",
      hillColor: "#34d399",
      spawn: { x: 35, y: 370 },
      goal: { x: 825, y: 350 },
      platforms: [
        { x: 0, y: 440, w: 145, h: 60 },
        { x: 190, y: 375, w: 105, h: 18 },
        { x: 345, y: 310, w: 105, h: 18 },
        { x: 500, y: 250, w: 105, h: 18 },
        { x: 650, y: 335, w: 105, h: 18 },
        { x: 755, y: 440, w: 145, h: 60 },
      ],
      items: [
        { x: 242, y: 340, type: "triangle" },
        { x: 397, y: 275, type: "diamond" },
        { x: 552, y: 215, type: "square" },
        { x: 702, y: 300, type: "rectangle" },
      ],
      quizQuestions: [
        {
          question: "Tenda pramuka umumnya berbentuk bangun ruang?",
          options: ["Kubus", "Prisma segitiga", "Bola", "Kerucut"],
          answer: 1,
        },
        {
          question: "Jaring-jaring kubus terdiri dari berapa buah persegi?",
          options: ["4 buah", "5 buah", "6 buah", "8 buah"],
          answer: 2,
        },
        {
          question: "Piramida di Mesir berbentuk bangun ruang?",
          options: ["Prisma", "Limas segi empat", "Tabung", "Kubus"],
          answer: 1,
        },
        {
          question: "Satuan volume yang umum digunakan adalah?",
          options: ["cm", "cm²", "cm³", "gram"],
          answer: 2,
        },
        {
          question: "Prisma segitiga memiliki berapa sisi?",
          options: ["3", "4", "5", "6"],
          answer: 2,
        },
      ],
    },
    {
      id: 5,
      title: "Tangga Singgasana",
      subtitle: "Dunia 5 · Level 5",
      instruction:
        "Naiki tangga menuju singgasana Kerajaan Bangun dan ambil 4 bentuk!",
      completeMessage: "Luar biasa! Satu level terakhir menuju Tamat!",
      skyTop: "#be185d",
      skyBottom: "#fdf2f8",
      hillColor: "#4ade80",
      spawn: { x: 40, y: 370 },
      goal: { x: 825, y: 220 },
      platforms: [
        { x: 0, y: 440, w: 150, h: 60 },
        { x: 200, y: 370, w: 105, h: 18 },
        { x: 355, y: 300, w: 105, h: 18 },
        { x: 510, y: 230, w: 105, h: 18 },
        { x: 345, y: 165, w: 115, h: 18 },
        { x: 700, y: 310, w: 200, h: 18 },
      ],
      items: [
        { x: 252, y: 335, type: "square" },
        { x: 402, y: 130, type: "diamond" },
        { x: 562, y: 195, type: "circle" },
        { x: 755, y: 275, type: "triangle" },
      ],
      quizQuestions: [
        {
          question:
            "Luas permukaan kubus dengan rusuk 5 cm adalah? (6 × s × s)",
          options: ["25 cm²", "100 cm²", "125 cm²", "150 cm²"],
          answer: 3,
        },
        {
          question: "Volume kubus dengan rusuk 5 cm adalah?",
          options: ["25 cm³", "100 cm³", "125 cm³", "150 cm³"],
          answer: 2,
        },
        {
          question: "Berapa jumlah sisi lengkung pada tabung?",
          options: ["1", "2", "3", "0"],
          answer: 0,
        },
        {
          question:
            "Volume prisma dengan luas alas 12 cm² dan tinggi 5 cm adalah?",
          options: ["17 cm³", "30 cm³", "60 cm³", "120 cm³"],
          answer: 2,
        },
        {
          question: "Sisi tegak pada limas selalu berbentuk?",
          options: ["Persegi", "Lingkaran", "Segitiga", "Trapesium"],
          answer: 2,
        },
      ],
    },
    {
      id: 6,
      title: "Mahkota Kerajaan Bangun",
      subtitle: "Dunia 5 · Level 6 (PUNCAK)",
      instruction:
        "Level puncak Kerajaan Bangun! Kumpulkan 4 bentuk untuk membuka jalan menuju Final Boss!",
      completeMessage:
        "Hebat! Kamu telah menaklukkan Kerajaan Bangun. Raih tiga bintang di semua dunia untuk membuka Final Boss!",
      skyTop: "#f43f5e",
      skyBottom: "#fef08a",
      hillColor: "#34d399",
      spawn: { x: 35, y: 370 },
      goal: { x: 830, y: 140 },
      platforms: [
        { x: 0, y: 440, w: 135, h: 60 },
        { x: 180, y: 370, w: 98, h: 18 },
        { x: 328, y: 300, w: 98, h: 18 },
        { x: 476, y: 230, w: 98, h: 18 },
        { x: 624, y: 290, w: 98, h: 18 },
        { x: 770, y: 230, w: 130, h: 18 },
      ],
      items: [
        { x: 229, y: 335, type: "triangle" },
        { x: 377, y: 265, type: "square" },
        { x: 525, y: 195, type: "circle" },
        { x: 673, y: 255, type: "diamond" },
      ],
      quizQuestions: [
        {
          question:
            "Sebuah persegi panjang 10 cm × 6 cm memiliki luas dan keliling berturut-turut?",
          options: [
            "60 cm² dan 32 cm",
            "32 cm² dan 60 cm",
            "60 cm² dan 16 cm",
            "16 cm² dan 60 cm",
          ],
          answer: 0,
        },
        {
          question: "Diameter lingkaran 14 cm (π = 22/7). Berapa kelilingnya?",
          options: ["22 cm", "44 cm", "88 cm", "154 cm"],
          answer: 1,
        },
        {
          question: "Volume balok 6 cm × 4 cm × 3 cm adalah?",
          options: ["13 cm³", "24 cm³", "48 cm³", "72 cm³"],
          answer: 3,
        },
        {
          question: "Segitiga dengan sudut 90°, 45°, dan 45° adalah segitiga?",
          options: ["Sama sisi", "Siku-siku sama kaki", "Tumpul", "Sembarang"],
          answer: 1,
        },
        {
          question: "Berapa jumlah sisi pada bangun ruang kubus?",
          options: ["4 sisi", "6 sisi", "8 sisi", "12 sisi"],
          answer: 1,
        },
      ],
    },
  ],
  6: [
    {
      id: 1, title: "Gerbang Bayangan", subtitle: "Dunia 6 · Level 1",
      instruction: "Lewati gerbang tua, kumpulkan 5 bentuk, dan cari jalan aman ke pintu!",
      completeMessage: "Gerbang bayangan terbuka! Jalan menuju benteng kini terbuka.",
      skyTop: "#100d20", skyBottom: "#46213f", hillColor: "#24142e",
      spawn: { x: 35, y: 394 }, goal: { x: 824, y: 53 },
      platforms: [
        { x: 0, y: 452, w: 150, h: 48 }, { x: 160, y: 392, w: 112, h: 18 },
        { x: 310, y: 332, w: 112, h: 18 }, { x: 460, y: 272, w: 112, h: 18 },
        { x: 610, y: 212, w: 112, h: 18 }, { x: 750, y: 152, w: 140, h: 18 },
        { x: 25, y: 332, w: 104, h: 18 }, { x: 170, y: 272, w: 104, h: 18 },
        { x: 320, y: 212, w: 104, h: 18 }, { x: 470, y: 152, w: 104, h: 18 },
        { x: 620, y: 92, w: 104, h: 18 }, { x: 770, y: 72, w: 120, h: 18 },
      ],
      items: [
        { x: 78, y: 417, type: "triangle" }, { x: 210, y: 357, type: "square" },
        { x: 360, y: 297, type: "circle" }, { x: 510, y: 237, type: "diamond" },
        { x: 818, y: 117, type: "triangle" },
      ],
      quizQuestions: finalBossQuizQuestions,
    },
    {
      id: 2, title: "Jembatan Bara", subtitle: "Dunia 6 · Level 2",
      instruction: "Seberangi pijakan bara yang terputus dan kumpulkan 6 bentuk!",
      completeMessage: "Jembatan bara berhasil dilewati! Terus naik menuju benteng.",
      skyTop: "#20101d", skyBottom: "#693044", hillColor: "#35182a",
      spawn: { x: 30, y: 394 }, goal: { x: 824, y: 63 },
      platforms: [
        { x: 0, y: 452, w: 140, h: 48 }, { x: 150, y: 390, w: 94, h: 18 },
        { x: 278, y: 326, w: 104, h: 18 }, { x: 420, y: 262, w: 92, h: 18 },
        { x: 548, y: 198, w: 108, h: 18 }, { x: 695, y: 134, w: 96, h: 18 },
        { x: 800, y: 74, w: 100, h: 18 }, { x: 82, y: 318, w: 92, h: 18 },
        { x: 226, y: 254, w: 96, h: 18 }, { x: 374, y: 190, w: 100, h: 18 },
        { x: 520, y: 126, w: 96, h: 18 }, { x: 656, y: 76, w: 100, h: 18 },
      ],
      items: [
        { x: 58, y: 417, type: "square" }, { x: 196, y: 355, type: "circle" },
        { x: 324, y: 291, type: "triangle" }, { x: 466, y: 227, type: "diamond" },
        { x: 594, y: 163, type: "square" }, { x: 704, y: 99, type: "circle" },
      ],
      quizQuestions: finalBossQuizQuestions,
    },
    {
      id: 3, title: "Menara Tengkorak", subtitle: "Dunia 6 · Level 3",
      instruction: "Daki menara tinggi, hindari penjaga, dan temukan 6 bentuk tersembunyi!",
      completeMessage: "Kamu berhasil memanjat Menara Tengkorak!",
      skyTop: "#101322", skyBottom: "#382443", hillColor: "#1c1b30",
      spawn: { x: 34, y: 394 }, goal: { x: 824, y: 58 },
      platforms: [
        { x: 0, y: 452, w: 145, h: 48 }, { x: 170, y: 394, w: 108, h: 18 },
        { x: 335, y: 334, w: 106, h: 18 }, { x: 165, y: 290, w: 105, h: 18 },
        { x: 330, y: 230, w: 105, h: 18 }, { x: 500, y: 270, w: 105, h: 18 },
        { x: 665, y: 210, w: 105, h: 18 }, { x: 500, y: 150, w: 105, h: 18 },
        { x: 660, y: 96, w: 105, h: 18 }, { x: 800, y: 72, w: 100, h: 18 },
        { x: 35, y: 326, w: 100, h: 18 }, { x: 280, y: 165, w: 108, h: 18 },
      ],
      items: [
        { x: 70, y: 417, type: "triangle" }, { x: 222, y: 359, type: "circle" },
        { x: 387, y: 299, type: "square" }, { x: 218, y: 255, type: "diamond" },
        { x: 383, y: 195, type: "triangle" }, { x: 713, y: 175, type: "circle" },
      ],
      quizQuestions: finalBossQuizQuestions,
    },
    {
      id: 4, title: "Labirin Retak", subtitle: "Dunia 6 · Level 4",
      instruction: "Pilih jalur pijakan yang tepat, lewati jebakan, dan kumpulkan 7 bentuk!",
      completeMessage: "Labirin retak berhasil dilewati! Tinggal dua tantangan lagi.",
      skyTop: "#17101e", skyBottom: "#56243f", hillColor: "#28162f",
      spawn: { x: 28, y: 394 }, goal: { x: 824, y: 62 },
      platforms: [
        { x: 0, y: 452, w: 138, h: 48 }, { x: 144, y: 388, w: 92, h: 18 },
        { x: 272, y: 326, w: 92, h: 18 }, { x: 405, y: 265, w: 92, h: 18 },
        { x: 543, y: 324, w: 94, h: 18 }, { x: 680, y: 260, w: 94, h: 18 },
        { x: 540, y: 198, w: 94, h: 18 }, { x: 400, y: 158, w: 94, h: 18 },
        { x: 260, y: 205, w: 94, h: 18 }, { x: 126, y: 142, w: 94, h: 18 },
        { x: 278, y: 82, w: 100, h: 18 }, { x: 452, y: 92, w: 100, h: 18 },
        { x: 625, y: 82, w: 100, h: 18 }, { x: 790, y: 72, w: 110, h: 18 },
      ],
      items: [
        { x: 48, y: 417, type: "circle" }, { x: 190, y: 353, type: "triangle" },
        { x: 318, y: 291, type: "square" }, { x: 451, y: 230, type: "diamond" },
        { x: 589, y: 289, type: "circle" }, { x: 306, y: 170, type: "triangle" },
        { x: 675, y: 47, type: "square" },
      ],
      quizQuestions: finalBossQuizQuestions,
    },
    {
      id: 5, title: "Puncak Penjaga", subtitle: "Dunia 6 · Level 5",
      instruction: "Lawan penjaga puncak, daki jalur bercabang, dan kumpulkan 8 bentuk!",
      completeMessage: "Para penjaga puncak berhasil dilewati. Siap menghadapi Final Boss?",
      skyTop: "#171020", skyBottom: "#632540", hillColor: "#30162f",
      spawn: { x: 35, y: 394 }, goal: { x: 824, y: 55 },
      platforms: [
        { x: 0, y: 452, w: 145, h: 48 }, { x: 170, y: 394, w: 110, h: 18 },
        { x: 330, y: 335, w: 105, h: 18 }, { x: 485, y: 276, w: 100, h: 18 },
        { x: 640, y: 217, w: 100, h: 18 }, { x: 780, y: 158, w: 120, h: 18 },
        { x: 690, y: 102, w: 92, h: 18 }, { x: 535, y: 142, w: 92, h: 18 },
        { x: 380, y: 103, w: 92, h: 18 }, { x: 225, y: 145, w: 92, h: 18 },
        { x: 72, y: 215, w: 92, h: 18 }, { x: 205, y: 260, w: 92, h: 18 },
        { x: 365, y: 207, w: 92, h: 18 }, { x: 520, y: 82, w: 100, h: 18 },
      ],
      items: [
        { x: 80, y: 417, type: "triangle" }, { x: 225, y: 359, type: "square" },
        { x: 382, y: 300, type: "circle" }, { x: 535, y: 241, type: "diamond" },
        { x: 690, y: 182, type: "triangle" }, { x: 737, y: 67, type: "square" },
        { x: 270, y: 229, type: "circle" }, { x: 570, y: 51, type: "diamond" },
      ],
      quizQuestions: finalBossQuizQuestions,
    },
    {
      id: 6, title: "Arena Final Boss", subtitle: "Dunia 6 · Level 6 (FINAL)",
      instruction: "Hadapi semua penjaga, kumpulkan 10 bentuk di arena, dan kalahkan Final Boss!",
      completeMessage: "Final Boss berhasil dikalahkan! Kamu telah menaklukkan seluruh Pulau Bentuk!",
      skyTop: "#100d20", skyBottom: "#46213f", hillColor: "#24142e",
      spawn: { x: 35, y: 394 }, goal: { x: 824, y: 53 },
      platforms: [
        { x: 0, y: 452, w: 150, h: 48 }, { x: 160, y: 392, w: 112, h: 18 },
        { x: 310, y: 332, w: 112, h: 18 }, { x: 460, y: 272, w: 112, h: 18 },
        { x: 610, y: 212, w: 112, h: 18 }, { x: 750, y: 152, w: 140, h: 18 },
        { x: 25, y: 332, w: 104, h: 18 }, { x: 170, y: 272, w: 104, h: 18 },
        { x: 320, y: 212, w: 104, h: 18 }, { x: 470, y: 152, w: 104, h: 18 },
        { x: 620, y: 92, w: 104, h: 18 }, { x: 770, y: 72, w: 120, h: 18 },
      ],
      items: [
        { x: 78, y: 417, type: "triangle" }, { x: 210, y: 357, type: "square" },
        { x: 360, y: 297, type: "circle" }, { x: 510, y: 237, type: "diamond" },
        { x: 660, y: 177, type: "triangle" }, { x: 818, y: 117, type: "square" },
        { x: 78, y: 297, type: "circle" }, { x: 222, y: 237, type: "diamond" },
        { x: 372, y: 177, type: "triangle" }, { x: 672, y: 57, type: "circle" },
      ],
      quizQuestions: finalBossQuizQuestions,
    },
  ],
};

function buildChallengeSet(level, worldId) {
  const gameLevel = (worldId - 1) * 6 + level.id;
  const finalBossEnemyCounts = [2, 3, 4, 5, 6, 8];
  const finalBossHazardCounts = [1, 2, 2, 3, 4, 5];
  const enemyCount = worldId === 6
    ? finalBossEnemyCounts[level.id - 1] || 2
    : Math.min(3, 1 + Math.floor((gameLevel - 1) / 10));
  const hazardCount = worldId === 6
    ? finalBossHazardCounts[level.id - 1] || 1
    : Math.min(2, 1 + Math.floor((gameLevel - 1) / 15));
  const usablePlatforms = level.platforms.filter((platform) => {
    if (platform.safeBridge || platform.w < 80) return false;
    const overlapsStart =
      platform.x < level.spawn.x + 100 &&
      platform.x + platform.w > level.spawn.x - 35;
    const overlapsGoal =
      platform.x < level.goal.x + 100 &&
      platform.x + platform.w > level.goal.x - 45;
    return !overlapsStart && !overlapsGoal;
  });
  const surfaces = usablePlatforms.length
    ? usablePlatforms
    : level.platforms.filter((platform) => !platform.safeBridge && platform.w >= 80);

  if (!surfaces.length) {
    return { enemies: [], hazards: [] };
  }

  const selectSurfaces = (count, offset = 0) => {
    const amount = Math.min(count, surfaces.length);
    return Array.from({ length: amount }, (_, index) => {
      const selected = Math.floor(((index + 0.5) * surfaces.length) / amount);
      return surfaces[(selected + offset) % surfaces.length];
    });
  };
  const occupied = [
    level.spawn.x + 20,
    level.goal.x + 25,
    ...level.items.map((item) => item.x),
  ];
  const chooseX = (platform, width) => {
    const minX = platform.x + 7;
    const maxX = Math.max(minX, platform.x + platform.w - width - 7);
    const candidates = [minX, (minX + maxX) / 2, maxX];
    const x = candidates.reduce((best, candidate) => {
      const candidateScore = Math.min(
        ...occupied.map((point) => Math.abs(candidate + width / 2 - point)),
      );
      const bestScore = Math.min(
        ...occupied.map((point) => Math.abs(best + width / 2 - point)),
      );
      return candidateScore > bestScore ? candidate : best;
    }, candidates[0]);
    occupied.push(x + width / 2);
    return x;
  };

  const enemies = selectSurfaces(enemyCount).map((platform, index) => {
    const width = 42;
    return {
      x: chooseX(platform, width),
      y: platform.y - 34,
      width,
      height: 34,
      minX: platform.x + 5,
      maxX: Math.max(platform.x + 5, platform.x + platform.w - width - 5),
      direction: index % 2 === 0 ? 1 : -1,
      speed: 0.8 + Math.min(gameLevel * 0.015, 0.45),
      phase: index * 1.7,
    };
  });
  const hazards = selectSurfaces(
    hazardCount,
    Math.floor(surfaces.length / 2),
  ).map((platform) => {
    const width = 30;
    return { x: chooseX(platform, width), y: platform.y, width, height: 14 };
  });

  return { enemies, hazards };
}

function addAssistPlatforms(level) {
  const routePlatforms = level.platforms
    .filter((platform) => !platform.safeBridge && platform.w >= 80 && platform.w <= 320)
    .sort((a, b) => a.x + a.w / 2 - (b.x + b.w / 2));
  const bridges = [];

  for (let index = 0; index < routePlatforms.length - 1; index += 1) {
    const current = routePlatforms[index];
    const next = routePlatforms[index + 1];
    const gap = next.x - (current.x + current.w);
    const heightDifference = Math.abs(next.y - current.y);
    if (gap < 118 || gap > 250 || heightDifference > 100) continue;

    const width = Math.min(108, gap - 20);
    if (width < 60) continue;
    bridges.push({
      x: current.x + current.w + (gap - width) / 2,
      y: Math.max(current.y, next.y) - 34,
      w: width,
      h: 16,
      safeBridge: true,
    });
  }

  return [...level.platforms, ...bridges];
}

export default function LevelOne({
  worldId = 1,
  levelNumber = 1,
  worldName = "",
  characterId = "player",
  characterSrc = "/assets/characters/player.svg",
  musicEnabled = true,
  onToggleMusic = () => {},
  soundEnabled = true,
  onBack,
  onNextLevel,
  onLevelComplete = () => {},
  nextWorldUnlocked = false,
  coins = 0,
  diamonds = 0,
  onCollectItem = () => {},
  onSpendCoins = () => false,
}) {
  const characterSkills = {
    player: { name: "Tebasan Bentuk", shortName: "TEBAS", icon: "⚔", kind: "slash", range: 150, verticalRange: 86, color: "#ffb343" },
    sari: { name: "Bumerang Bintang", shortName: "BUMERANG", icon: "🪃", kind: "boomerang", range: 205, verticalRange: 108, color: "#48e0ad" },
    bimo: { name: "Denyut Alam", shortName: "DENYUT", icon: "🍃", kind: "nature", range: 128, verticalRange: 105, color: "#8bdb62" },
    piko: { name: "Sinar Geometri", shortName: "SINAR", icon: "⚡", kind: "beam", range: 270, verticalRange: 115, color: "#64ddff" },
  };
  const skill = characterSkills[characterId] || characterSkills.player;
  const worldLevels = WORLD_LEVELS[worldId] || WORLD_LEVELS[1];
  const sourceLevel =
    worldLevels.find((item) => item.id === levelNumber) || worldLevels[0];
  const level = useMemo(
    () => ({ ...sourceLevel, platforms: addAssistPlatforms(sourceLevel) }),
    [sourceLevel],
  );
  const hasNextLevelInWorld = worldLevels.some(
    (item) => item.id === level.id + 1,
  );
  const hasNextWorld = Boolean(WORLD_LEVELS[worldId + 1]);
  const canAdvanceToNextWorld = hasNextWorld && nextWorldUnlocked;
  const isFinalGameLevel = !hasNextLevelInWorld && !hasNextWorld;
  const celebrationWorldName = worldName || `Dunia ${worldId}`;
  const quizQuestions = level.quizQuestions;

  const canvasRef = useRef(null);
  const controlsRef = useRef({ left: false, right: false, jump: false });
  const attackActionRef = useRef(null);
  const onCollectItemRef = useRef(onCollectItem);
  const onSpendCoinsRef = useRef(onSpendCoins);
  const soundEnabledRef = useRef(soundEnabled);
  const quizTimerRef = useRef(null);

  useEffect(() => {
    onCollectItemRef.current = onCollectItem;
  }, [onCollectItem]);

  useEffect(() => {
    onSpendCoinsRef.current = onSpendCoins;
  }, [onSpendCoins]);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const [collected, setCollected] = useState(0);
  const [freeAttacks, setFreeAttacks] = useState(3);
  const freeAttacksRef = useRef(3);
  const [completed, setCompleted] = useState(false);
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const quizStars = starsForScore(quizScore, quizQuestions.length);
  const [quizSelected, setQuizSelected] = useState(null);
  const [quizFinished, setQuizFinished] = useState(false);
  const [worldJustCompleted, setWorldJustCompleted] = useState(false);

  useEffect(() => {
    return () => {
      if (quizTimerRef.current) {
        window.clearTimeout(quizTimerRef.current);
      }
    };
  }, []);

  function getLevelStoragePrefix(wId, lvlId) {
    return wId === 1
      ? `pulauBentukLevel${lvlId}`
      : `pulauBentukWorld${wId}Level${lvlId}`;
  }

  function handleQuizNext(selectedIndex) {
    if (quizSelected !== null || quizFinished) return;

    setQuizSelected(selectedIndex);
    const isCorrect = selectedIndex === quizQuestions[quizIndex].answer;
    playSoundEffect(isCorrect ? "correct" : "wrong", soundEnabledRef.current);
    const nextScore = quizScore + (isCorrect ? 1 : 0);

    quizTimerRef.current = window.setTimeout(() => {
      setQuizScore(nextScore);

      if (quizIndex === quizQuestions.length - 1) {
        const wasWorldAlreadyComplete = worldLevels.every((worldLevel) => {
          const prefix = getLevelStoragePrefix(worldId, worldLevel.id);
          return localStorage.getItem(`${prefix}Complete`) === "true";
        });
        setWorldJustCompleted(
          !hasNextLevelInWorld && !wasWorldAlreadyComplete,
        );
        setQuizFinished(true);
        const prefix = getLevelStoragePrefix(worldId, level.id);
        localStorage.setItem(`${prefix}Complete`, "true");
        const previousBest = Number(localStorage.getItem(`${prefix}Score`)) || 0;
        localStorage.setItem(`${prefix}Score`, String(Math.max(previousBest, nextScore)));
        onLevelComplete(worldId, level.id);
      } else {
        setQuizIndex((current) => current + 1);
        setQuizSelected(null);
      }
    }, 850);
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return undefined;

    const player = {
      x: level.spawn.x,
      y: level.spawn.y,
      w: 42,
      h: 58,
      vx: 0,
      vy: 0,
      speed: 4,
      jump: -12,
      grounded: false,
      facing: 1,
    };
    const keys = {};
    const items = level.items.map((item) => ({ ...item, collected: false }));
    const { enemies, hazards } = buildChallengeSet(level, worldId);
    const particles = [];
    const floatingTexts = [];
    const attackEffects = [];
    const gravity = 0.55;
    let animationId;
    let previousTime = 0;
    let running = true;
    let totalCollected = 0;
    let goalReached = false;
    let invulnerableUntil = 0;
    let checkpoint = { x: level.spawn.x, y: level.spawn.y };

    const loadAsset = (path) => {
      const image = new Image();
      image.src = path;
      return image;
    };
    const character = loadAsset(characterSrc);
    const slimeAsset = loadAsset("/assets/enemies/slime.svg");
    // unused legacy assets — kept as placeholders only
    const _unused = [
      loadAsset("/assets/backgrounds/island.svg"),
      loadAsset("/assets/platforms/grass-tile.svg"),
      loadAsset("/assets/effects/sparkle.svg"),
      loadAsset("/assets/collectibles/triangle.svg"),
      loadAsset("/assets/collectibles/square.svg"),
    ];
    void _unused; // suppress lint

    // Awan paralaks bergerak
    const clouds = Array.from({ length: worldId === 6 ? 0 : 5 }, (_, i) => ({
      x: i * 200 + 40,
      y: 45 + (i % 3) * 28,
      speed: 0.18 + (i % 3) * 0.12,
      size: 0.9 + (i % 2) * 0.4,
    }));

    // Dekorasi latar per dunia
    const worldThemes = {
      1: {
        birds: true,
        stars: false,
        moon: false,
        snowflakes: false,
        fireflies: false,
      },
      2: {
        birds: false,
        stars: false,
        moon: false,
        snowflakes: false,
        fireflies: true,
      },
      3: {
        birds: false,
        stars: true,
        moon: true,
        snowflakes: false,
        fireflies: false,
      },
      4: {
        birds: false,
        stars: true,
        moon: false,
        snowflakes: true,
        fireflies: false,
      },
      5: {
        birds: false,
        stars: true,
        moon: true,
        snowflakes: false,
        fireflies: true,
      },
      6: {
        birds: false,
        stars: true,
        moon: true,
        snowflakes: false,
        fireflies: false,
      },
    };
    const theme = worldThemes[worldId] || worldThemes[1];

    const birds = theme.birds
      ? Array.from({ length: 4 }, (_, i) => ({
          x: 60 + i * 220,
          y: 60 + (i % 2) * 40,
          speed: 0.4 + i * 0.1,
          wing: 0,
        }))
      : [];

    const stars = theme.stars
      ? Array.from({ length: 30 }, (_, i) => ({
          x: (i * 137.5) % WIDTH,
          y: (i * 61.8) % (HEIGHT * 0.55),
          r: 1 + (i % 3),
          twinkle: Math.random() * Math.PI * 2,
        }))
      : [];

    const fireflies = theme.fireflies
      ? Array.from({ length: 8 }, (_, i) => ({
          x: 80 + i * 110,
          y: 200 + (i % 4) * 55,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          phase: Math.random() * Math.PI * 2,
        }))
      : [];

    const snowflakes = theme.snowflakes
      ? Array.from({ length: 18 }, (_, i) => ({
          x: (i * 55) % WIDTH,
          y: (i * 33) % HEIGHT,
          speed: 0.3 + (i % 4) * 0.15,
          drift: 0.2 + (i % 3) * 0.1,
          size: 2 + (i % 3),
        }))
      : [];

    function keyDown(event) {
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "Space", "KeyX"].includes(event.code))
        event.preventDefault();
      keys[event.code] = true;
      if (event.code === "KeyX" && !event.repeat) attackActionRef.current?.();
      if (
        ["Space", "ArrowUp", "KeyW"].includes(event.code) &&
        player.grounded
      ) {
        player.vy = player.jump;
        player.grounded = false;
        playSoundEffect("jump", soundEnabledRef.current);
      }
    }
    function keyUp(event) {
      keys[event.code] = false;
    }

    attackActionRef.current = () => {
      if (!running || goalReached) return;
      const centerX = player.x + player.w / 2;
      const centerY = player.y + player.h / 2;
      const candidates = enemies
        .map((enemy, index) => {
          const dx = enemy.x + enemy.width / 2 - centerX;
          const dy = enemy.y + enemy.height / 2 - centerY;
          const inRange = skill.kind === "nature"
            ? Math.abs(dx) <= skill.range
            : dx * player.facing >= -16 && dx * player.facing <= skill.range;
          return { index, distance: Math.hypot(dx, dy), valid: inRange && Math.abs(dy) <= skill.verticalRange };
        })
        .filter((candidate) => candidate.valid)
        .sort((a, b) => a.distance - b.distance);
      const targets = skill.kind === "nature" ? candidates.slice(0, 2) : candidates.slice(0, 1);
      if (targets.length === 0) {
        floatingTexts.push({ x: centerX, y: player.y - 8, text: "Musuh terlalu jauh", life: 0.7, color: "#fff" });
        return;
      }
      if (freeAttacksRef.current <= 0 && !onSpendCoinsRef.current(5)) {
        floatingTexts.push({ x: centerX, y: player.y - 8, text: "Koin kurang!", life: 0.8, color: "#ffe174" });
        return;
      }
      if (freeAttacksRef.current > 0) {
        freeAttacksRef.current -= 1;
        setFreeAttacks(freeAttacksRef.current);
      }
      const defeated = targets.map(({ index }) => enemies[index]);
      targets.map(({ index }) => index).sort((a, b) => b - a).forEach((index) => enemies.splice(index, 1));
      const target = defeated[0];
      const targetX = target.x + target.width / 2;
      const targetY = target.y + target.height / 2;
      attackEffects.push({ x: centerX, y: centerY, endX: targetX, endY: targetY, direction: player.facing, kind: skill.kind, color: skill.color, life: 1 });
      defeated.forEach((enemy) => {
        const burstX = enemy.x + enemy.width / 2;
        const burstY = enemy.y + enemy.height / 2;
        for (let i = 0; i < 12; i++) {
          const angle = (Math.PI * 2 * i) / 12;
          const speed = 1.5 + Math.random() * 2.8;
          particles.push({ x: burstX, y: burstY, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 1, life: 1, size: 3 + Math.random() * 3, color: i % 2 ? skill.color : "#fff3a6", shape: skill.kind === "nature" ? 1 : i % 4 === 0 ? 1 : 0 });
        }
      });
      floatingTexts.push({ x: targetX, y: targetY - 12, text: defeated.length > 1 ? `${skill.name}! ×${defeated.length}` : `${skill.name}!`, life: 1, color: skill.color });
      playSoundEffect("attack", soundEnabledRef.current);
    };
    window.addEventListener("keydown", keyDown);
    window.addEventListener("keyup", keyUp);

    // ─── BACKGROUND ────────────────────────────────────────────────────────────
    function drawWorldScenery() {
      const polygon = (points, fill) => {
        ctx.fillStyle = fill;
        ctx.beginPath();
        points.forEach(([x, y], index) => {
          if (index === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.closePath();
        ctx.fill();
      };

      ctx.save();
      if (worldId === 1) {
        // Pulau: laut dan palem di cakrawala.
        ctx.globalAlpha = 0.3;
        ctx.fillStyle = "#39b9c5";
        ctx.beginPath();
        ctx.moveTo(0, 370);
        ctx.quadraticCurveTo(180, 345, 330, 374);
        ctx.quadraticCurveTo(570, 400, 900, 365);
        ctx.lineTo(900, HEIGHT);
        ctx.lineTo(0, HEIGHT);
        ctx.fill();
        [105, 785].forEach((x, index) => {
          const top = index === 0 ? 278 : 295;
          ctx.globalAlpha = 0.72;
          ctx.strokeStyle = "#397b55";
          ctx.lineWidth = 8;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(x, 390);
          ctx.quadraticCurveTo(x - 6, 338, x + 4, top);
          ctx.stroke();
          ctx.strokeStyle = "#267c5b";
          ctx.lineWidth = 5;
          for (let leaf = 0; leaf < 5; leaf += 1) {
            const angle = Math.PI + (leaf / 4) * Math.PI;
            ctx.beginPath();
            ctx.moveTo(x + 4, top);
            ctx.quadraticCurveTo(
              x + Math.cos(angle) * 27,
              top - 22,
              x + Math.cos(angle) * 48,
              top + Math.sin(angle) * 27,
            );
            ctx.stroke();
          }
        });
      } else if (worldId === 2) {
        // Hutan: barisan pohon berlapis.
        const trees = [
          [55, 235, 0.95],
          [175, 285, 0.72],
          [330, 248, 0.9],
          [600, 270, 0.78],
          [760, 230, 1],
          [875, 282, 0.72],
        ];
        trees.forEach(([x, top, scale], index) => {
          ctx.globalAlpha = 0.54;
          ctx.fillStyle = index % 2 ? "#347e58" : "#286b4b";
          ctx.fillRect(
            x - 5 * scale,
            top + 56 * scale,
            10 * scale,
            125 * scale,
          );
          ctx.beginPath();
          ctx.arc(x, top + 30 * scale, 38 * scale, 0, Math.PI * 2);
          ctx.arc(x - 25 * scale, top + 48 * scale, 28 * scale, 0, Math.PI * 2);
          ctx.arc(x + 26 * scale, top + 48 * scale, 30 * scale, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 0.5;
          ctx.fillStyle = "#9bd77a";
          ctx.beginPath();
          ctx.arc(x - 12 * scale, top + 24 * scale, 7 * scale, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (worldId === 3) {
        // Lembah: bukit ungu dan batu berbentuk cincin.
        ctx.globalAlpha = 0.34;
        ctx.fillStyle = "#9c8ad8";
        ctx.beginPath();
        ctx.moveTo(0, 385);
        ctx.quadraticCurveTo(190, 265, 370, 385);
        ctx.quadraticCurveTo(600, 260, 900, 382);
        ctx.lineTo(900, 470);
        ctx.lineTo(0, 470);
        ctx.fill();
        [
          [135, 352, 38],
          [295, 315, 25],
          [535, 365, 44],
          [735, 322, 31],
          [850, 374, 22],
        ].forEach(([x, y, radius], index) => {
          ctx.globalAlpha = 0.56;
          ctx.fillStyle = index % 2 ? "#e4dcff" : "#c7b7f0";
          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 0.64;
          ctx.fillStyle = "#8271be";
          ctx.beginPath();
          ctx.arc(x, y, radius * 0.54, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (worldId === 4) {
        // Pegunungan: puncak bersalju dan garis pola.
        const peaks = [
          [
            [-70, 440],
            [105, 260],
            [285, 440],
          ],
          [
            [160, 440],
            [365, 220],
            [590, 440],
          ],
          [
            [470, 440],
            [675, 275],
            [900, 440],
          ],
        ];
        peaks.forEach((points, index) => {
          ctx.globalAlpha = 0.56;
          polygon(points, index % 2 ? "#667db3" : "#7188bd");
          const [left, peak, right] = points;
          ctx.globalAlpha = 0.88;
          polygon(
            [
              peak,
              [peak[0] - (peak[0] - left[0]) * 0.25, peak[1] + 48],
              [peak[0], peak[1] + 34],
              [peak[0] + (right[0] - peak[0]) * 0.25, peak[1] + 48],
            ],
            "#f4fbff",
          );
          ctx.globalAlpha = 0.24;
          ctx.strokeStyle = "#d7e7ff";
          ctx.lineWidth = 3;
          for (let stripe = 1; stripe <= 3; stripe += 1) {
            const y = peak[1] + 70 + stripe * 18;
            ctx.beginPath();
            ctx.moveTo(peak[0] - stripe * 22, y);
            ctx.lineTo(peak[0] + stripe * 22, y + 12);
            ctx.stroke();
          }
        });
      } else if (worldId === 5) {
        // Kerajaan: kastel jauh dengan menara dan bendera.
        ctx.globalAlpha = 0.48;
        ctx.fillStyle = "#73509a";
        ctx.fillRect(635, 306, 205, 142);
        ctx.fillRect(655, 267, 48, 181);
        ctx.fillRect(772, 251, 50, 197);
        ctx.fillRect(716, 286, 48, 162);
        polygon(
          [
            [651, 267],
            [679, 237],
            [707, 267],
          ],
          "#5e3d85",
        );
        polygon(
          [
            [768, 251],
            [797, 221],
            [826, 251],
          ],
          "#5e3d85",
        );
        polygon(
          [
            [712, 286],
            [740, 258],
            [768, 286],
          ],
          "#5e3d85",
        );
        ctx.globalAlpha = 0.78;
        ctx.fillStyle = "#ffd477";
        [
          [671, 310],
          [789, 294],
          [735, 321],
          [680, 352],
          [797, 342],
        ].forEach(([x, y]) => {
          ctx.beginPath();
          ctx.roundRect(x, y, 12, 22, [7, 7, 2, 2]);
          ctx.fill();
        });
        ctx.globalAlpha = 0.86;
        ctx.strokeStyle = "#634186";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(800, 223);
        ctx.lineTo(800, 183);
        ctx.stroke();
        polygon(
          [
            [801, 184],
            [834, 194],
            [801, 205],
          ],
          "#ffcf58",
        );
      } else if (worldId === 6) {
        // Benteng Final Boss menjadi siluet gelap di balik arena.
        ctx.globalAlpha = 0.78;
        polygon([[-40, 420], [80, 285], [165, 385], [265, 245], [365, 395], [485, 220], [600, 385], [720, 275], [835, 365], [940, 250], [940, 500], [-40, 500]], "#1b1028");
        ctx.fillStyle = "#170d23";
        ctx.fillRect(92, 290, 86, 155);
        ctx.fillRect(108, 245, 22, 210);
        ctx.fillRect(145, 262, 20, 193);
        ctx.fillRect(695, 300, 105, 145);
        ctx.fillRect(713, 250, 24, 195);
        ctx.fillRect(760, 270, 22, 175);
        ctx.globalAlpha = 0.72;
        ctx.fillStyle = "#fb496a";
        [[115, 340], [151, 327], [721, 351], [767, 338]].forEach(([x, y]) => {
          ctx.beginPath();
          ctx.roundRect(x, y, 8, 16, 4);
          ctx.fill();
        });
      }
      ctx.restore();
    }

    function drawBackground(timestamp) {
      const worldHillColors = {
        1: level.hillColor,
        2: "#4d9561",
        3: "#8a78c7",
        4: "#7186b3",
        5: "#a76ca5",
      6: "#27152f",
      };
      const worldHillColor = worldHillColors[worldId] || level.hillColor;
      const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
      sky.addColorStop(0, level.skyTop);
      sky.addColorStop(1, level.skyBottom);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      // Bulan dunia malam dan bulan merah di arena Final Boss.
      if (theme.moon) {
        const mx = 760,
          my = 70;
        ctx.save();
        ctx.shadowColor = worldId === 6 ? "rgba(244,52,91,0.82)" : "rgba(255,255,180,0.6)";
        ctx.shadowBlur = worldId === 6 ? 38 : 28;
        ctx.fillStyle = worldId === 6 ? "#f43f5e" : "#fefce8";
        ctx.beginPath();
        ctx.arc(mx, my, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = worldId === 6 ? "#261329" : level.skyTop;
        ctx.beginPath();
        ctx.arc(mx + 10, my - 6, 28, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Matahari dengan sinar animasi
      if (!theme.moon) {
        const pulse = Math.sin(timestamp / 900) * 3;
        ctx.save();
        ctx.shadowColor = "rgba(255,220,80,0.5)";
        ctx.shadowBlur = 20 + pulse;
        ctx.fillStyle = "#ffda55";
        ctx.beginPath();
        ctx.arc(778, 72, 36 + pulse * 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(255,210,60,0.4)";
        ctx.lineWidth = 2;
        for (let r = 0; r < 8; r++) {
          const ang = (r / 8) * Math.PI * 2 + timestamp / 2000;
          const r1 = 42 + pulse,
            r2 = 56 + pulse;
          ctx.beginPath();
          ctx.moveTo(778 + Math.cos(ang) * r1, 72 + Math.sin(ang) * r1);
          ctx.lineTo(778 + Math.cos(ang) * r2, 72 + Math.sin(ang) * r2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Bintang berkelip
      if (theme.stars) {
        stars.forEach((s) => {
          s.twinkle += 0.04;
          const alpha = 0.4 + Math.sin(s.twinkle) * 0.5;
          ctx.save();
          ctx.globalAlpha = Math.max(0, alpha);
          ctx.fillStyle = "#fffde7";
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
      }

      // Kepingan salju
      if (theme.snowflakes) {
        snowflakes.forEach((sf) => {
          sf.y += sf.speed;
          sf.x += Math.sin(sf.y / 30) * sf.drift;
          if (sf.y > HEIGHT) {
            sf.y = 0;
            sf.x = Math.random() * WIDTH;
          }
          ctx.save();
          ctx.globalAlpha = 0.65;
          ctx.fillStyle = "#e0f2fe";
          ctx.beginPath();
          ctx.arc(sf.x, sf.y, sf.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
      }

      // Awan bergerak paralaks
      clouds.forEach((c) => {
        c.x -= c.speed;
        if (c.x < -180) c.x = WIDTH + 60;
        ctx.save();
        ctx.globalAlpha = 0.88;
        ctx.fillStyle = "white";
        ctx.shadowColor = "rgba(100,180,255,0.2)";
        ctx.shadowBlur = 8;
        const cx2 = c.x,
          cy2 = c.y,
          s2 = c.size;
        ctx.beginPath();
        ctx.arc(cx2, cy2, 22 * s2, 0, Math.PI * 2);
        ctx.arc(cx2 + 25 * s2, cy2 - 12 * s2, 28 * s2, 0, Math.PI * 2);
        ctx.arc(cx2 + 52 * s2, cy2, 22 * s2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Burung kecil
      if (theme.birds) {
        birds.forEach((b) => {
          b.x -= b.speed;
          b.wing += 0.12;
          if (b.x < -30) {
            b.x = WIDTH + 20;
            b.y = 50 + Math.random() * 60;
          }
          ctx.save();
          ctx.strokeStyle = "#4a4a4a";
          ctx.lineWidth = 1.5;
          const wy = Math.sin(b.wing) * 5;
          ctx.beginPath();
          ctx.moveTo(b.x, b.y);
          ctx.quadraticCurveTo(b.x - 5, b.y + wy, b.x - 10, b.y);
          ctx.moveTo(b.x, b.y);
          ctx.quadraticCurveTo(b.x + 5, b.y + wy, b.x + 10, b.y);
          ctx.stroke();
          ctx.restore();
        });
      }

      // Kunang-kunang
      if (theme.fireflies) {
        fireflies.forEach((f) => {
          f.x += f.vx;
          f.y += f.vy;
          f.phase += 0.07;
          if (f.x < 0 || f.x > WIDTH) f.vx *= -1;
          if (f.y < 50 || f.y > HEIGHT - 80) f.vy *= -1;
          const glow = 0.3 + Math.sin(f.phase) * 0.6;
          ctx.save();
          ctx.globalAlpha = Math.max(0.1, glow);
          ctx.shadowColor = "#a8ff78";
          ctx.shadowBlur = 10;
          ctx.fillStyle = "#d9ff78";
          ctx.beginPath();
          ctx.arc(f.x, f.y, 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
      }

      drawWorldScenery();

      // Perbukitan berlapis
      ctx.save();
      ctx.globalAlpha = 0.42;
      ctx.fillStyle = worldHillColor;
      ctx.beginPath();
      ctx.moveTo(0, HEIGHT);
      ctx.bezierCurveTo(80, 320, 200, 290, 320, 360);
      ctx.bezierCurveTo(430, 420, 540, 290, 660, 340);
      ctx.bezierCurveTo(760, 380, 860, 310, 900, 350);
      ctx.lineTo(900, HEIGHT);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.fillStyle = worldHillColor;
      ctx.beginPath();
      ctx.moveTo(0, HEIGHT);
      ctx.bezierCurveTo(100, 360, 220, 310, 350, 390);
      ctx.bezierCurveTo(460, 450, 560, 320, 700, 380);
      ctx.bezierCurveTo(800, 420, 860, 360, 900, 400);
      ctx.lineTo(900, HEIGHT);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // ─── PLATFORMS ─────────────────────────────────────────────────────────────
    function drawPlatforms(timestamp) {
      level.platforms.forEach((p) => {
        const isGround = p.h > 30;
        if (isGround) {
          const grd = ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
          grd.addColorStop(0, worldId === 6 ? "#a23257" : "#6dba58");
          grd.addColorStop(0.18, worldId === 6 ? "#682845" : "#5aaa48");
          grd.addColorStop(0.19, worldId === 6 ? "#38243e" : "#7a4e2d");
          grd.addColorStop(1, worldId === 6 ? "#1b1528" : "#5a3520");
          ctx.fillStyle = grd;
          ctx.fillRect(p.x, p.y, p.w, p.h);
          ctx.fillStyle = worldId === 6 ? "#f04b71" : "#7dcf63";
          for (let gx = p.x; gx < p.x + p.w - 8; gx += 10) {
            ctx.beginPath();
            ctx.moveTo(gx, p.y);
            ctx.lineTo(gx + 5, p.y - 5);
            ctx.lineTo(gx + 10, p.y);
            ctx.fill();
          }
          for (let sx = p.x + 20; sx < p.x + p.w - 20; sx += 55) {
            ctx.fillStyle = "rgba(80,50,25,0.3)";
            ctx.beginPath();
            ctx.ellipse(sx, p.y + p.h * 0.6, 10, 5, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          const grd2 = ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
          grd2.addColorStop(0, worldId === 6 ? "#e34668" : "#7dcf63");
          grd2.addColorStop(0.3, worldId === 6 ? "#85304d" : "#5aaa48");
          grd2.addColorStop(0.31, worldId === 6 ? "#482441" : "#a0652a");
          grd2.addColorStop(1, worldId === 6 ? "#271a31" : "#7a4e2d");
          ctx.fillStyle = grd2;
          ctx.beginPath();
          ctx.roundRect(p.x, p.y, p.w, p.h, [6, 6, 4, 4]);
          ctx.fill();
          // Bayangan bawah
          ctx.save();
          ctx.globalAlpha = 0.18;
          ctx.fillStyle = worldId === 6 ? "#0e0b18" : "#002000";
          ctx.beginPath();
          ctx.ellipse(
            p.x + p.w / 2,
            p.y + p.h + 8,
            p.w / 2 - 4,
            5,
            0,
            0,
            Math.PI * 2,
          );
          ctx.fill();
          ctx.restore();
          // Pola serat kayu
          ctx.save();
          ctx.globalAlpha = 0.15;
          ctx.strokeStyle = worldId === 6 ? "#201326" : "#5a3520";
          ctx.lineWidth = 1;
          for (let wx = p.x + 10; wx < p.x + p.w - 5; wx += 14) {
            ctx.beginPath();
            ctx.moveTo(wx, p.y + 6);
            ctx.lineTo(wx, p.y + p.h - 2);
            ctx.stroke();
          }
          ctx.restore();
          // Paku sudut
          [
            [p.x + 5, p.y + 5],
            [p.x + p.w - 8, p.y + 5],
          ].forEach(([bx, by]) => {
            ctx.fillStyle = worldId === 6 ? "#ff8292" : "#c8902a";
            ctx.beginPath();
            ctx.arc(bx, by, 3, 0, Math.PI * 2);
            ctx.fill();
          });
          // Kilap animasi bergerak
          const shimmer = ((timestamp / 30) % (p.w + 40)) - 20;
          ctx.save();
          ctx.globalAlpha = 0.22;
          ctx.fillStyle = "white";
          ctx.beginPath();
          ctx.ellipse(p.x + shimmer, p.y + 4, 10, 2.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      });
    }

    // ─── ITEMS ─────────────────────────────────────────────────────────────────
    function drawChallenges(timestamp) {
      hazards.forEach((hazard) => {
        ctx.save();
        ctx.fillStyle = worldId === 6 ? "#671c3d" : "#a73e35";
        ctx.beginPath();
        ctx.roundRect(hazard.x, hazard.y - 3, hazard.width, 6, 3);
        ctx.fill();
        const spikeWidth = hazard.width / 3;
        for (let index = 0; index < 3; index += 1) {
          const left = hazard.x + index * spikeWidth;
          ctx.beginPath();
          ctx.moveTo(left + 1, hazard.y - 2);
          ctx.lineTo(left + spikeWidth / 2, hazard.y - hazard.height);
          ctx.lineTo(left + spikeWidth - 1, hazard.y - 2);
          ctx.closePath();
          ctx.fillStyle = worldId === 6
            ? index % 2 === 0 ? "#ff3f69" : "#b82662"
            : index % 2 === 0 ? "#ff795f" : "#f6a04d";
          ctx.fill();
          ctx.strokeStyle = worldId === 6 ? "#3d102c" : "#a73e35";
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
        ctx.restore();
      });

      enemies.forEach((enemy) => {
        const bounce = Math.abs(Math.sin(timestamp / 130 + enemy.phase)) * 3;
        const facingLeft = enemy.direction < 0;
        if (worldId === 6) {
          ctx.save();
          ctx.globalAlpha = 0.45 + Math.sin(timestamp / 180 + enemy.phase) * 0.12;
          ctx.fillStyle = "#f43f5e";
          ctx.shadowColor = "#ff315b";
          ctx.shadowBlur = 16;
          ctx.beginPath();
          ctx.ellipse(enemy.x + enemy.width / 2, enemy.y + enemy.height - 1, enemy.width * 0.62, 8, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.save();
        if (facingLeft) {
          ctx.translate(enemy.x + enemy.width, 0);
          ctx.scale(-1, 1);
        }
        const drawX = facingLeft ? 0 : enemy.x;
        if (slimeAsset.complete && slimeAsset.naturalWidth > 0) {
          ctx.drawImage(
            slimeAsset,
            drawX,
            enemy.y - bounce,
            enemy.width,
            enemy.height + bounce,
          );
        } else {
          ctx.fillStyle = "#f07858";
          ctx.beginPath();
          ctx.ellipse(
            drawX + enemy.width / 2,
            enemy.y + enemy.height / 2,
            enemy.width / 2,
            enemy.height / 2,
            0,
            Math.PI,
            0,
          );
          ctx.fill();
        }
        ctx.restore();
      });

      ctx.save();
      ctx.font = "bold 13px Arial";
      const label = `MUSUH ${enemies.length}  •  RINTANGAN ${hazards.length}`;
      const labelWidth = ctx.measureText(label).width + 24;
      ctx.fillStyle = worldId === 6 ? "rgba(38,18,43,0.9)" : "rgba(255,255,255,0.86)";
      ctx.beginPath();
      ctx.roundRect(16, 14, labelWidth, 30, 12);
      ctx.fill();
      ctx.fillStyle = worldId === 6 ? "#ffe2ec" : "#174d3d";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(label, 28, 29);
      ctx.restore();
    }

    const ITEM_COLORS = {
      triangle: {
        fill: "#ffb52e",
        glow: "rgba(255,181,46,0.55)",
        stroke: "#e09000",
      },
      square: {
        fill: "#e95c75",
        glow: "rgba(233,92,117,0.55)",
        stroke: "#b03050",
      },
      rectangle: {
        fill: "#0ea5e9",
        glow: "rgba(14,165,233,0.55)",
        stroke: "#0070b0",
      },
      diamond: {
        fill: "#10b981",
        glow: "rgba(16,185,129,0.55)",
        stroke: "#059669",
      },
      circle: {
        fill: "#8b65df",
        glow: "rgba(139,101,223,0.55)",
        stroke: "#6040b0",
      },
    };

    function drawItems(timestamp) {
      items.forEach((item, idx) => {
        if (item.collected) return;
        const t = timestamp / 1000;
        const bob = Math.sin(t * 2.2 + idx * 1.1) * 5;
        const spin = (t * 1.5 + idx * 0.8) % (Math.PI * 2);
        const pulse = 1 + Math.sin(t * 3 + idx) * 0.07;
        const col = ITEM_COLORS[item.type] || ITEM_COLORS.circle;

        ctx.save();
        ctx.translate(item.x, item.y + bob);
        ctx.scale(pulse, pulse);

        // Bayangan bawah item
        ctx.save();
        ctx.globalAlpha = 0.18;
        ctx.fillStyle = "#000";
        ctx.beginPath();
        ctx.ellipse(0, 22, 14, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Lingkaran cahaya glow
        ctx.save();
        ctx.globalAlpha = 0.35 + Math.sin(t * 2 + idx) * 0.15;
        ctx.shadowColor = col.glow;
        ctx.shadowBlur = 18;
        ctx.fillStyle = col.glow;
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.rotate(spin);
        ctx.shadowColor = col.glow;
        ctx.shadowBlur = 12;
        ctx.fillStyle = col.fill;
        ctx.strokeStyle = col.stroke;
        ctx.lineWidth = 2;

        if (item.type === "triangle") {
          ctx.beginPath();
          ctx.moveTo(0, -18);
          ctx.lineTo(16, 14);
          ctx.lineTo(-16, 14);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.save();
          ctx.globalAlpha = 0.35;
          ctx.fillStyle = "white";
          ctx.beginPath();
          ctx.moveTo(0, -14);
          ctx.lineTo(6, -4);
          ctx.lineTo(-6, -4);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else if (item.type === "square") {
          ctx.beginPath();
          ctx.roundRect(-14, -14, 28, 28, 4);
          ctx.fill();
          ctx.stroke();
          ctx.save();
          ctx.globalAlpha = 0.3;
          ctx.fillStyle = "white";
          ctx.beginPath();
          ctx.roundRect(-10, -10, 10, 10, 2);
          ctx.fill();
          ctx.restore();
        } else if (item.type === "rectangle") {
          ctx.beginPath();
          ctx.roundRect(-18, -11, 36, 22, 4);
          ctx.fill();
          ctx.stroke();
          ctx.save();
          ctx.globalAlpha = 0.3;
          ctx.fillStyle = "white";
          ctx.beginPath();
          ctx.roundRect(-14, -7, 12, 8, 2);
          ctx.fill();
          ctx.restore();
        } else if (item.type === "diamond") {
          ctx.beginPath();
          ctx.moveTo(0, -20);
          ctx.lineTo(16, 0);
          ctx.lineTo(0, 20);
          ctx.lineTo(-16, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.save();
          ctx.globalAlpha = 0.35;
          ctx.fillStyle = "white";
          ctx.beginPath();
          ctx.moveTo(0, -16);
          ctx.lineTo(6, -6);
          ctx.lineTo(-6, -6);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.save();
          ctx.globalAlpha = 0.35;
          ctx.fillStyle = "white";
          ctx.beginPath();
          ctx.arc(-5, -5, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      });
    }

    // ─── PLAYER ────────────────────────────────────────────────────────────────
    function drawPlayer(timestamp) {
      const moving = Math.abs(player.vx) > 0;
      const bob = moving && player.grounded ? Math.sin(timestamp / 65) * 2 : 0;
      const tilt = !player.grounded
        ? Math.max(-0.15, Math.min(0.15, player.vy * 0.013))
        : 0;

      // Bayangan pemain
      ctx.save();
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = "#000";
      ctx.beginPath();
      ctx.ellipse(
        player.x + player.w / 2,
        player.y + player.h + 4,
        player.w / 2 - 2,
        5,
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(player.x + player.w / 2, player.y + player.h / 2 + bob);
      if (
        timestamp < invulnerableUntil &&
        Math.floor(timestamp / 90) % 2 === 0
      ) {
        ctx.globalAlpha = 0.35;
      }
      if (player.vx < 0) ctx.scale(-1, 1);
      ctx.rotate(tilt);
      if (character.complete && character.naturalWidth > 0) {
        ctx.drawImage(
          character,
          -player.w / 2,
          -player.h / 2,
          player.w,
          player.h,
        );
      } else {
        ctx.fillStyle = "#e68b35";
        ctx.fillRect(-player.w / 2, -player.h / 2, player.w, player.h);
      }
      ctx.restore();
    }

    // ─── GOAL / FINISH ─────────────────────────────────────────────────────────
    function drawGoal(timestamp) {
      const gx = level.goal.x;
      const gy = level.goal.y;
      const glow = 0.4 + Math.sin(timestamp / 400) * 0.35;

      // Halo bersinar
      ctx.save();
      ctx.globalAlpha = glow * 0.5;
      ctx.shadowColor = "#ffd45c";
      ctx.shadowBlur = 30;
      ctx.fillStyle = "#ffd45c";
      ctx.beginPath();
      ctx.ellipse(gx + 27, gy + 90, 32, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Kusen pintu
      ctx.fillStyle = "#7a4322";
      ctx.beginPath();
      ctx.roundRect(gx, gy, 54, 90, [8, 8, 2, 2]);
      ctx.fill();

      // Daun pintu gradient
      const doorGrd = ctx.createLinearGradient(gx + 10, gy, gx + 42, gy);
      doorGrd.addColorStop(0, "#fce68a");
      doorGrd.addColorStop(0.5, "#ffd45c");
      doorGrd.addColorStop(1, "#e6a800");
      ctx.fillStyle = doorGrd;
      ctx.beginPath();
      ctx.roundRect(gx + 10, gy + 14, 34, 76, [4, 4, 0, 0]);
      ctx.fill();

      // Cahaya memancar dari pintu
      ctx.save();
      ctx.globalAlpha = glow * 0.25;
      const beamGrd = ctx.createRadialGradient(
        gx + 27,
        gy + 50,
        5,
        gx + 27,
        gy + 50,
        70,
      );
      beamGrd.addColorStop(0, "#ffd45c");
      beamGrd.addColorStop(1, "transparent");
      ctx.fillStyle = beamGrd;
      ctx.fillRect(gx - 40, gy - 20, 130, 130);
      ctx.restore();

      // Pegangan pintu
      ctx.fillStyle = "#b06000";
      ctx.beginPath();
      ctx.arc(gx + 38, gy + 55, 4, 0, Math.PI * 2);
      ctx.fill();

      // Teks FINISH dengan glow
      ctx.save();
      ctx.font = "bold 14px Arial";
      ctx.textAlign = "center";
      ctx.fillStyle = "#fff700";
      ctx.shadowColor = "#ffd700";
      ctx.shadowBlur = 10 + glow * 8;
      ctx.fillText("⭐ FINISH ⭐", gx + 27, gy - 14);
      ctx.restore();
    }

    // ─── EFFECTS ───────────────────────────────────────────────────────────────
    function createCollectEffect(x, y, colorFill) {
      const colors = [
        colorFill || "#ffd447",
        "#fff",
        "#ff9ff3",
        "#54a0ff",
        "#ffd447",
      ];
      for (let i = 0; i < 18; i++) {
        const angle = (Math.PI * 2 * i) / 18 + Math.random() * 0.4;
        const speed = 1.8 + Math.random() * 3;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.5,
          life: 1,
          size: 3 + Math.random() * 5,
          color: colors[i % colors.length],
          shape: i % 3,
        });
      }
      floatingTexts.push({ x, y, text: "+10 🌟", life: 1 });
    }

    function drawStar5(cx, cy, r) {
      ctx.beginPath();
      for (let k = 0; k < 5; k++) {
        const angle = (k * 4 * Math.PI) / 5 - Math.PI / 2;
        if (k === 0)
          ctx.moveTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
        else ctx.lineTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
      }
      ctx.closePath();
    }

    function drawEffects(delta) {
      const step = Math.min(delta / 16.67, 2);
      particles.forEach((p) => {
        p.x += p.vx * step;
        p.y += p.vy * step;
        p.vy += 0.1 * step;
        p.life -= 0.022 * step;
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color || "#ffd447";
        ctx.shadowColor = p.color || "#ffd447";
        ctx.shadowBlur = 6;
        if (p.shape === 1) {
          drawStar5(p.x, p.y, p.size);
        } else if (p.shape === 2) {
          ctx.beginPath();
          ctx.rect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.shadowBlur = 0;
      });
      ctx.globalAlpha = 1;
      attackEffects.forEach((effect) => {
        effect.life -= 0.12 * step;
        const progress = 1 - effect.life;
        ctx.save();
        ctx.globalAlpha = Math.max(0, effect.life);
        ctx.strokeStyle = effect.color;
        ctx.lineCap = "round";
        ctx.shadowColor = effect.color;
        ctx.shadowBlur = 18;
        if (effect.kind === "beam") {
          ctx.lineWidth = 12 * effect.life;
          ctx.beginPath();
          ctx.moveTo(effect.x, effect.y);
          ctx.lineTo(effect.endX, effect.endY);
          ctx.stroke();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 3 * effect.life;
          ctx.stroke();
        } else if (effect.kind === "nature") {
          ctx.lineWidth = 7 * effect.life;
          ctx.beginPath();
          ctx.arc(effect.x, effect.y, 28 + progress * 105, 0, Math.PI * 2);
          ctx.stroke();
        } else if (effect.kind === "boomerang") {
          const travel = progress < 0.5 ? progress * 2 : (1 - progress) * 2;
          const distance = Math.abs(effect.endX - effect.x);
          ctx.translate(effect.x + effect.direction * (18 + travel * Math.max(0, distance - 18)), effect.y - 8 - Math.sin(progress * Math.PI) * 26);
          ctx.rotate(progress * Math.PI * 5);
          ctx.lineWidth = 6 * effect.life;
          ctx.beginPath();
          ctx.ellipse(0, 0, 16, 9, 0.5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(-13, 3);
          ctx.lineTo(13, -3);
          ctx.stroke();
        } else {
          ctx.translate(effect.x + effect.direction * (12 + progress * 26), effect.y - 2);
          ctx.scale(effect.direction, 1);
          ctx.strokeStyle = "#fff3a6";
          ctx.lineWidth = 7 * effect.life + 1;
          ctx.beginPath();
          ctx.arc(0, 0, 29 + progress * 8, -1.1, 1.1);
          ctx.stroke();
        }
        ctx.restore();
      });
      for (let i = attackEffects.length - 1; i >= 0; i--)
        if (attackEffects[i].life <= 0) attackEffects.splice(i, 1);
      ctx.globalAlpha = 1;
      floatingTexts.forEach((t) => {
        t.y -= 1.3 * step;
        t.life -= 0.016 * step;
        ctx.globalAlpha = Math.max(0, t.life);
        ctx.font = "bold 20px Arial";
        ctx.textAlign = "center";
        ctx.fillStyle = t.color || "#ffd700";
        ctx.shadowColor = "#a07000";
        ctx.shadowBlur = 6;
        ctx.fillText(t.text, t.x, t.y);
        ctx.shadowBlur = 0;
      });
      ctx.globalAlpha = 1;
      for (let i = particles.length - 1; i >= 0; i--)
        if (particles[i].life <= 0) particles.splice(i, 1);
      for (let i = floatingTexts.length - 1; i >= 0; i--)
        if (floatingTexts[i].life <= 0) floatingTexts.splice(i, 1);
    }

    function update(delta, timestamp) {
      const step = Math.min(delta / 16.67, 2);
      enemies.forEach((enemy) => {
        enemy.x += enemy.direction * enemy.speed * step;
        if (enemy.x <= enemy.minX || enemy.x >= enemy.maxX) {
          enemy.x = Math.max(enemy.minX, Math.min(enemy.maxX, enemy.x));
          enemy.direction *= -1;
        }
      });
      player.vx = 0;
      if (keys.ArrowLeft || keys.KeyA || controlsRef.current.left)
        player.vx = -player.speed;
      if (keys.ArrowRight || keys.KeyD || controlsRef.current.right)
        player.vx = player.speed;
      if (player.vx !== 0) player.facing = Math.sign(player.vx);
      if (controlsRef.current.jump && player.grounded) {
        player.vy = player.jump;
        player.grounded = false;
      }
      controlsRef.current.jump = false;

      player.x = Math.max(
        0,
        Math.min(WIDTH - player.w, player.x + player.vx * step),
      );
      const previousBottom = player.y + player.h;
      player.vy += gravity * step;
      player.y += player.vy * step;
      player.grounded = false;

      level.platforms.forEach((p) => {
        const currentBottom = player.y + player.h;
        const overlapsX = player.x + player.w > p.x && player.x < p.x + p.w;
        const crossed = previousBottom <= p.y && currentBottom >= p.y;
        if (overlapsX && crossed && player.vy >= 0) {
          player.y = p.y - player.h;
          player.vy = 0;
          player.grounded = true;
        }
      });

      const playerLeft = player.x + 8;
      const playerRight = player.x + player.w - 8;
      const playerTop = player.y + 7;
      const playerBottom = player.y + player.h - 2;
      const hitHazard = hazards.some(
        (hazard) =>
          playerRight > hazard.x + 3 &&
          playerLeft < hazard.x + hazard.width - 3 &&
          playerBottom > hazard.y - hazard.height &&
          playerTop < hazard.y,
      );
      const hitEnemy = enemies.some(
        (enemy) =>
          playerRight > enemy.x + 5 &&
          playerLeft < enemy.x + enemy.width - 5 &&
          playerBottom > enemy.y + 5 &&
          playerTop < enemy.y + enemy.height - 3,
      );
      if ((hitHazard || hitEnemy) && timestamp >= invulnerableUntil) {
        playSoundEffect("wrong", soundEnabledRef.current);
        player.x = level.spawn.x;
        player.y = level.spawn.y;
        player.vy = 0;
        player.grounded = false;
        invulnerableUntil = timestamp + 1000;
        floatingTexts.push({
          x: level.spawn.x + player.w / 2,
          y: level.spawn.y - 8,
          text: "Kembali ke awal!",
          life: 1,
          color: "#d14b3f",
        });
        return;
      }

      if (player.grounded) {
        checkpoint = { x: player.x, y: player.y };
      }

      if (player.y > HEIGHT) {
        player.x = checkpoint.x;
        player.y = checkpoint.y;
        player.vy = 0;
        player.grounded = true;
      }

      items.forEach((item) => {
        if (item.collected) return;
        const dx = player.x + player.w / 2 - item.x;
        const dy = player.y + player.h / 2 - item.y;
        if (Math.hypot(dx, dy) < 34) {
          item.collected = true;
          totalCollected += 1;
          setCollected(totalCollected);
          const col = ITEM_COLORS[item.type] || ITEM_COLORS.circle;
          createCollectEffect(item.x, item.y, col.fill);
          playSoundEffect("collect", soundEnabledRef.current);
          onCollectItemRef.current(10, 1);
        }
      });

      const nearGoal =
        player.x + player.w > level.goal.x &&
        player.x < level.goal.x + 55 &&
        player.y + player.h > level.goal.y &&
        player.y < level.goal.y + 90;
      if (nearGoal && totalCollected === items.length && !goalReached) {
        goalReached = true;
        running = false;
        playSoundEffect("win", soundEnabledRef.current);
        setCompleted(true);
      }
    }

    function render(timestamp) {
      if (!running) return;
      const delta = previousTime ? timestamp - previousTime : 16.67;
      previousTime = timestamp;
      update(delta, timestamp);
      drawBackground(timestamp);
      drawPlatforms(timestamp);
      drawChallenges(timestamp);
      drawItems(timestamp);
      drawGoal(timestamp);
      drawPlayer(timestamp);
      drawEffects(delta);
      if (running) animationId = requestAnimationFrame(render);
    }

    animationId = requestAnimationFrame(render);
    return () => {
      running = false;
      cancelAnimationFrame(animationId);
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("keyup", keyUp);
      attackActionRef.current = null;
    };
  }, [level, characterSrc, characterId]);

  return (
    <div className="level-one-page">
      <header className="level-one-header">
        <button onClick={onBack} className="back-game-button">
          ← Kembali
        </button>
        <div className="level-title">
          <h2>{level.title}</h2>
          <p>{level.subtitle}</p>
        </div>
        <div className="game-currency">
          <button
            type="button"
            className={`currency-item music-toggle ${musicEnabled ? "on" : "off"}`}
            onClick={onToggleMusic}
            aria-label={musicEnabled ? "Matikan musik" : "Nyalakan musik"}
            aria-pressed={musicEnabled}
            title={musicEnabled ? "Matikan musik" : "Nyalakan musik"}
          >
            ♪ {musicEnabled ? "On" : "Off"}
          </button>
          <div className="currency-item">🪙 {coins}</div>
          <div className="currency-item">💎 {diamonds}</div>
          <div className="currency-item">
            🔺 {collected}/{level.items.length}
          </div>
        </div>
      </header>

      <div className="game-instruction">{level.instruction}</div>

      <div className="game-canvas-wrapper">
        <canvas
          ref={canvasRef}
          width={WIDTH}
          height={HEIGHT}
          className="game-canvas"
        />
      </div>

      <div className="mobile-controls">
        <div className="movement-buttons">
          <button
            onPointerDown={(e) => {
              e.preventDefault();
              controlsRef.current.left = true;
            }}
            onPointerUp={() => {
              controlsRef.current.left = false;
            }}
            onPointerLeave={() => {
              controlsRef.current.left = false;
            }}
            onPointerCancel={() => {
              controlsRef.current.left = false;
            }}
          >
            ◀
          </button>
          <button
            onPointerDown={(e) => {
              e.preventDefault();
              controlsRef.current.right = true;
            }}
            onPointerUp={() => {
              controlsRef.current.right = false;
            }}
            onPointerLeave={() => {
              controlsRef.current.right = false;
            }}
            onPointerCancel={() => {
              controlsRef.current.right = false;
            }}
          >
            ▶
          </button>
        </div>
        <button
          className="jump-button"
          onPointerDown={(e) => {
            e.preventDefault();
            controlsRef.current.jump = true;
          }}
        >
          ⬆ LOMPAT
        </button>
        <button
          className="attack-button"
          title={`${skill.name}: ${freeAttacks > 0 ? `${freeAttacks} serangan gratis tersisa` : "biaya 5 koin per serangan"} (X di keyboard)`}
          aria-label={`${skill.name}, ${freeAttacks > 0 ? `${freeAttacks} serangan gratis tersisa` : "biaya 5 koin"}`}
          onPointerDown={(e) => {
            e.preventDefault();
            attackActionRef.current?.();
          }}
        >
          <span aria-hidden="true">{skill.icon}</span>
          <small>{skill.shortName}</small>
          <small className="attack-cost">{freeAttacks > 0 ? `${freeAttacks}× GRATIS` : "5🪙"}</small>
        </button>
      </div>

      {completed && !quizStarted && (
        <div className="level-complete-overlay">
          <div className="level-complete-card">
            <div className="complete-icon">🏆</div>
            <h2>
              Dunia {worldId} · Level {level.id} Selesai!
            </h2>
            <p>{level.completeMessage}</p>
            <p className="complete-score">
              💎 {level.items.length}/{level.items.length} Bentuk terkumpul
            </p>
            <button onClick={() => setQuizStarted(true)}>MULAI KUIS →</button>
          </div>
        </div>
      )}

      {quizStarted && !quizFinished && (
        <div className="level-complete-overlay">
          <div className="quiz-card">
            <div className="complete-icon">🧠</div>
            <span className="quiz-label">KUIS PULAU BENTUK</span>
            <h2>
              Pertanyaan {quizIndex + 1} dari {quizQuestions.length}
            </h2>
            <div className="quiz-progress">
              <div
                style={{
                  width: `${((quizIndex + 1) / quizQuestions.length) * 100}%`,
                }}
              />
            </div>
            <h3>{quizQuestions[quizIndex].question}</h3>
            <div className="quiz-options">
              {quizQuestions[quizIndex].options.map((option, index) => {
                const correctAnswer = quizQuestions[quizIndex].answer;
                const isSelected = quizSelected === index;
                const isCorrectAnswer = index === correctAnswer;
                let answerClass = "";
                if (quizSelected !== null) {
                  if (isCorrectAnswer) answerClass = "correct";
                  else if (isSelected) answerClass = "wrong";
                }
                return (
                  <button
                    key={index}
                    className={answerClass}
                    disabled={quizSelected !== null}
                    onClick={() => handleQuizNext(index)}
                  >
                    <span>{option}</span>
                    {quizSelected !== null && isCorrectAnswer && (
                      <span> ✓</span>
                    )}
                    {quizSelected !== null &&
                      isSelected &&
                      !isCorrectAnswer && <span> ✕</span>}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {quizFinished && (
        <div
          className={`level-complete-overlay ${worldJustCompleted ? "world-celebration-overlay" : ""}`}
          role="dialog"
          aria-modal="true"
        >
          {worldJustCompleted && (
            <div className="celebration-confetti" aria-hidden="true">
              {Array.from({ length: 26 }, (_, index) => (
                <span
                  key={index}
                  style={{
                    left: `${(index * 41) % 100}%`,
                    animationDelay: `${(index % 9) * 90}ms`,
                    animationDuration: `${2.5 + (index % 4) * 0.25}s`,
                    "--confetti-drift": `${(index % 2 ? 1 : -1) * (12 + (index % 5) * 5)}vw`,
                    "--confetti-turn": `${540 + index * 37}deg`,
                  }}
                />
              ))}
            </div>
          )}
          <div
            className={`quiz-card ${worldJustCompleted ? "world-celebration-card" : ""} ${isFinalGameLevel ? "game-finale-card" : ""}`}
          >
            <div className="complete-icon">
              {isFinalGameLevel ? "👑" : worldJustCompleted ? "🏝️" : "🏆"}
            </div>
            {worldJustCompleted && (
              <span className="world-celebration-label">
                {isFinalGameLevel ? "PETUALANGAN TAMAT" : "PETA BERHASIL DITAKLUKKAN"}
              </span>
            )}
            <h2>
              {isFinalGameLevel
                ? "SELAMAT, KAMU MENAMATKAN GAME!"
                : worldJustCompleted
                  ? `SELAMAT! PETA ${celebrationWorldName} SELESAI!`
                  : "Petualangan Berhasil!"}
            </h2>
            <p>
              {isFinalGameLevel
                ? "Kamu berhasil menyelesaikan seluruh 36 level, menaklukkan Final Boss, dan menjadi Penjelajah Geometri Terbaik!"
                : worldJustCompleted
                  ? `Kamu telah menyelesaikan semua ${worldLevels.length} level di peta ${celebrationWorldName}. Hebat, petualang!`
                  : `Kamu telah menyelesaikan Dunia ${worldId} Level ${level.id}: ${level.title}.`}
            </p>
            {isFinalGameLevel && worldJustCompleted && (
              <p className="finale-thanks">
                Terima kasih sudah bermain dan menjelajahi Pulau Bentuk. Sampai jumpa di petualangan berikutnya!
              </p>
            )}
            <div className="quiz-final-score">
              <div className="quiz-star-row" aria-label={`${quizStars} dari 3 bintang`}>
                {Array.from({ length: 3 }, (_, starIndex) => (
                  <span className={starIndex < quizStars ? "earned" : "empty"} key={starIndex}>
                    {starIndex < quizStars ? "★" : "☆"}
                  </span>
                ))}
              </div>
              <strong>{quizStars} BINTANG</strong>
              <span>{quizScore} dari {quizQuestions.length} jawaban benar</span>
            </div>
            <p>
              {quizStars === 3
                ? "Luar biasa! Kamu menguasai materi bangun datar!"
                : quizStars === 2
                  ? "Bagus! Kamu mendapat dua bintang. Terus tingkatkan pengetahuanmu!"
                  : quizStars === 1
                    ? "Kamu mendapat satu bintang. Terus berlatih dan coba lagi!"
                    : "Belum mendapat bintang kali ini. Tetap semangat dan coba lagi!"}
            </p>
            <div className="quiz-finish-actions">
              {(hasNextLevelInWorld || canAdvanceToNextWorld) && onNextLevel && (
                <button
                  className="quiz-next-button"
                  onClick={() =>
                    hasNextLevelInWorld
                      ? onNextLevel(worldId, level.id + 1)
                      : canAdvanceToNextWorld && onNextLevel(worldId + 1, 1)
                  }
                >
                  {hasNextLevelInWorld
                    ? `LEVEL ${level.id + 1} →`
                    : `LANJUT KE DUNIA ${worldId + 1} →`}
                </button>
              )}
              <button
                className={
                  (hasNextLevelInWorld || canAdvanceToNextWorld) && onNextLevel
                    ? "quiz-map-button"
                    : "quiz-next-button"
                }
                onClick={onBack}
              >
                LANJUTKAN KE PETA
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
