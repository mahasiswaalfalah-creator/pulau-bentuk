export const worlds = [
  {
    id: 1,
    name: "Pulau Bentuk",
    theme: "Mengenal bentuk dasar",
    description: "Jelajahi bentuk-bentuk dasar yang ada di sekitar kita.",
    levels: [
      { id: 1, name: "Gerbang Pulau Bentuk", topic: "Mengenal segitiga, persegi, dan lingkaran", targets: ["Segitiga", "Persegi", "Lingkaran"] },
      { id: 2, name: "Jembatan Sisi dan Sudut", topic: "Mengenal sisi dan titik sudut bangun datar", targets: ["Menghitung sisi", "Menghitung titik sudut", "Mengenali ciri bangun datar"] },
      { id: 3, name: "Bentuk di Sekitar Kita", topic: "Mengenali bentuk geometri pada benda sehari-hari", targets: ["Benda berbentuk segitiga", "Benda berbentuk persegi", "Benda berbentuk lingkaran"] },
      { id: 4, name: "Danau Lingkaran", topic: "Mengenali bentuk lingkaran", targets: ["Bentuk lingkaran", "Garis lengkung", "Tidak memiliki titik sudut"] },
      { id: 5, name: "Jembatan Bentuk", topic: "Membedakan bentuk dasar", targets: ["Mengelompokkan bentuk", "Mencocokkan bentuk", "Memilih bentuk"] },
      { id: 6, name: "Gerbang Penjelajah", topic: "Evaluasi bentuk dasar", targets: ["Kuis bentuk dasar", "Tantangan pengamatan", "Misi dunia pertama"] },
    ],
  },
  {
    id: 2,
    name: "Hutan Segi Empat",
    theme: "Mengenal bangun segi empat",
    description: "Temukan berbagai bangun segi empat di dalam hutan.",
    levels: [
      { id: 7, name: "Pintu Hutan", topic: "Mengenal bangun segi empat", targets: ["Empat sisi", "Empat titik sudut", "Contoh segi empat"] },
      { id: 8, name: "Pohon Persegi", topic: "Mengenali persegi", targets: ["Sisi persegi", "Sudut persegi", "Ciri persegi"] },
      { id: 9, name: "Rumah Persegi Panjang", topic: "Mengenali persegi panjang", targets: ["Sisi berhadapan", "Sudut siku-siku", "Ciri persegi panjang"] },
      { id: 10, name: "Jembatan Sisi", topic: "Membandingkan persegi dan persegi panjang", targets: ["Persamaan bentuk", "Perbedaan sisi", "Memilih bangun"] },
      { id: 11, name: "Taman Segi Empat", topic: "Mengidentifikasi segi empat", targets: ["Mengamati benda", "Mengelompokkan bangun", "Mencocokkan ciri"] },
      { id: 12, name: "Menara Hutan", topic: "Evaluasi bangun segi empat", targets: ["Kuis segi empat", "Tantangan ciri", "Misi dunia kedua"] },
    ],
  },
  {
    id: 3,
    name: "Pegunungan Segitiga",
    theme: "Mengenal jenis dan sifat segitiga",
    description: "Daki pegunungan dan pelajari sifat-sifat segitiga.",
    levels: [
      { id: 13, name: "Kaki Pegunungan", topic: "Mengenal unsur segitiga", targets: ["Tiga sisi", "Tiga sudut", "Tiga titik sudut"] },
      { id: 14, name: "Bukit Sama Sisi", topic: "Mengenal segitiga sama sisi", targets: ["Sisi sama panjang", "Sudut sama besar", "Contoh segitiga"] },
      { id: 15, name: "Lereng Sama Kaki", topic: "Mengenal segitiga sama kaki", targets: ["Dua sisi sama", "Sumbu simetri", "Ciri segitiga"] },
      { id: 16, name: "Jalur Siku-Siku", topic: "Mengenal segitiga siku-siku", targets: ["Sudut siku-siku", "Sisi segitiga", "Contoh benda"] },
      { id: 17, name: "Puncak Segitiga", topic: "Membedakan jenis segitiga", targets: ["Mengamati sudut", "Membandingkan sisi", "Mengelompokkan segitiga"] },
      { id: 18, name: "Puncak Pegunungan", topic: "Evaluasi segitiga", targets: ["Kuis segitiga", "Tantangan jenis", "Misi dunia ketiga"] },
    ],
  },
  {
    id: 4,
    name: "Danau Lingkaran",
    theme: "Mengenal unsur lingkaran",
    description: "Jelajahi danau untuk memahami bagian-bagian lingkaran.",
    levels: [
      { id: 19, name: "Tepi Danau", topic: "Mengenal bentuk lingkaran", targets: ["Bentuk lingkaran", "Garis lengkung", "Benda melingkar"] },
      { id: 20, name: "Pulau Titik Pusat", topic: "Mengenal titik pusat", targets: ["Titik pusat", "Posisi pusat", "Menentukan pusat"] },
      { id: 21, name: "Jalur Jari-Jari", topic: "Mengenal jari-jari", targets: ["Pengertian jari-jari", "Mengukur jari-jari", "Menentukan jari-jari"] },
      { id: 22, name: "Jembatan Diameter", topic: "Mengenal diameter", targets: ["Pengertian diameter", "Garis melalui pusat", "Hubungan diameter"] },
      { id: 23, name: "Gelombang Lingkaran", topic: "Membedakan jari-jari dan diameter", targets: ["Membandingkan garis", "Menentukan ukuran", "Mencocokkan istilah"] },
      { id: 24, name: "Mercusuar Danau", topic: "Evaluasi lingkaran", targets: ["Kuis lingkaran", "Tantangan unsur", "Misi dunia keempat"] },
    ],
  },
  {
    id: 5,
    name: "Kastil Geometri",
    theme: "Penerapan bangun datar",
    description: "Selesaikan tantangan gabungan untuk menjadi penjelajah geometri.",
    levels: [
      { id: 25, name: "Gerbang Kastil", topic: "Mengidentifikasi bangun di sekitar", targets: ["Benda berbentuk segitiga", "Benda berbentuk segi empat", "Benda berbentuk lingkaran"] },
      { id: 26, name: "Aula Bentuk", topic: "Mengelompokkan bangun datar", targets: ["Mengamati bentuk", "Mengelompokkan benda", "Menentukan nama bangun"] },
      { id: 27, name: "Ruang Sisi dan Sudut", topic: "Membandingkan sisi dan sudut", targets: ["Menghitung sisi", "Menghitung sudut", "Membandingkan bangun"] },
      { id: 28, name: "Galeri Geometri", topic: "Menerapkan konsep bangun datar", targets: ["Membaca gambar", "Memilih bentuk", "Memecahkan masalah"] },
      { id: 29, name: "Ruang Tantangan", topic: "Pemecahan masalah geometri", targets: ["Tantangan bentuk", "Tantangan sifat", "Tantangan penerapan"] },
      { id: 30, name: "Mahkota Geometri", topic: "Evaluasi akhir petualangan", targets: ["Kuis gabungan", "Misi akhir", "Gelar penjelajah geometri"] },
    ],
  },
];

export const levels = worlds.flatMap((world) =>
  world.levels.map((level) => ({
    ...level,
    worldId: world.id,
    worldName: world.name,
    worldTheme: world.theme,
    worldDescription: world.description,
  })),
);

export const getLevelById = (id) => levels.find((level) => level.id === id);
