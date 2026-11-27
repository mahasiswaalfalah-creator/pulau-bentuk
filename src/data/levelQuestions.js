const question = (question, options, answer, explanation) => ({
  question, options, answer, explanation,
});

const worldQuestionPools = {
  1: [
    question("Bangun datar yang seluruh batasnya berupa garis lengkung adalah ...", ["Segitiga", "Lingkaran", "Persegi", "Persegi panjang"], "Lingkaran", "Lingkaran dibatasi satu garis lengkung tertutup dan tidak memiliki titik sudut."),
    question("Bentuk permukaan jam dinding bundar adalah ...", ["Lingkaran", "Segitiga", "Persegi", "Trapesium"], "Lingkaran", "Jam bundar memiliki permukaan berbentuk lingkaran."),
    question("Bangun datar yang mempunyai empat sisi sama panjang dan empat sudut siku-siku adalah ...", ["Segitiga", "Lingkaran", "Persegi", "Persegi panjang"], "Persegi", "Persegi mempunyai empat sisi sama panjang dan empat sudut siku-siku."),
    question("Bentuk samping buku tulis pada umumnya adalah ...", ["Lingkaran", "Persegi panjang", "Segitiga", "Persegi"], "Persegi panjang", "Buku tulis umumnya memiliki dua pasang sisi berhadapan sama panjang."),
    question("Bangun datar dengan tiga sisi lurus disebut ...", ["Persegi", "Lingkaran", "Segitiga", "Persegi panjang"], "Segitiga", "Segitiga mempunyai tiga sisi lurus dan tiga titik sudut."),
    question("Benda yang paling tepat mewakili bentuk lingkaran adalah ...", ["Piring bundar", "Pintu", "Buku", "Penggaris segitiga"], "Piring bundar", "Permukaan piring bundar menyerupai lingkaran."),
    question("Manakah pasangan benda dan bentuk yang tepat?", ["Roda—segitiga", "Ubin persegi—persegi", "Buku—lingkaran", "Bendera segitiga—persegi"], "Ubin persegi—persegi", "Ubin persegi memiliki bentuk persegi."),
    question("Bangun datar yang memiliki tiga titik sudut adalah ...", ["Lingkaran", "Persegi", "Segitiga", "Persegi panjang"], "Segitiga", "Tiga sisi segitiga bertemu pada tiga titik sudut."),
    question("Bentuk papan catur pada satu petaknya biasanya adalah ...", ["Persegi", "Lingkaran", "Segitiga", "Oval"], "Persegi", "Petak papan catur berbentuk persegi."),
    question("Bentuk permukaan koin yang bundar adalah ...", ["Segitiga", "Lingkaran", "Persegi panjang", "Persegi"], "Lingkaran", "Koin bundar memiliki bentuk lingkaran."),
    question("Bangun datar yang tidak mempunyai titik sudut adalah ...", ["Segitiga", "Persegi", "Lingkaran", "Persegi panjang"], "Lingkaran", "Lingkaran tidak memiliki titik sudut."),
    question("Jika sebuah bentuk mempunyai empat sisi sama panjang, bentuk yang mungkin adalah ...", ["Persegi", "Segitiga", "Lingkaran", "Setengah lingkaran"], "Persegi", "Persegi memiliki empat sisi yang sama panjang."),
  ],
  2: [
    question("Bangun segi empat mempunyai berapa sisi?", ["Tiga", "Empat", "Lima", "Enam"], "Empat", "Segi empat memiliki empat sisi."),
    question("Jumlah titik sudut pada persegi adalah ...", ["Dua", "Tiga", "Empat", "Lima"], "Empat", "Persegi memiliki empat titik sudut."),
    question("Ciri khusus persegi adalah ...", ["Hanya dua sisi", "Empat sisi sama panjang", "Tidak memiliki sudut", "Tiga sisi sama panjang"], "Empat sisi sama panjang", "Keempat sisi persegi memiliki panjang yang sama."),
    question("Persegi panjang memiliki ...", ["Dua pasang sisi berhadapan sama panjang", "Tiga sisi", "Satu titik sudut", "Semua sisi selalu berbeda"], "Dua pasang sisi berhadapan sama panjang", "Sisi yang berhadapan pada persegi panjang sama panjang dan sejajar."),
    question("Berapa jumlah sudut siku-siku pada persegi?", ["Satu", "Dua", "Tiga", "Empat"], "Empat", "Keempat sudut persegi adalah sudut siku-siku."),
    question("Bangun yang memiliki empat sisi tetapi tidak semua sisinya harus sama panjang adalah ...", ["Segi empat", "Segitiga", "Lingkaran", "Bentuk terbuka"], "Segi empat", "Segi empat adalah kelompok bangun datar dengan empat sisi."),
    question("Persegi dan persegi panjang sama-sama memiliki ...", ["Tiga sisi", "Empat sisi", "Satu sudut", "Garis lengkung"], "Empat sisi", "Keduanya merupakan bangun datar segi empat."),
    question("Pada persegi panjang, sisi yang berhadapan memiliki panjang ...", ["Selalu berbeda", "Sama", "Tidak dapat dibandingkan", "Nol"], "Sama", "Dua pasang sisi yang berhadapan sama panjang."),
    question("Benda yang permukaannya sering berbentuk persegi panjang adalah ...", ["Papan tulis", "Kelereng", "Roda", "Rambu segitiga"], "Papan tulis", "Papan tulis umumnya memiliki permukaan persegi panjang."),
    question("Bangun datar yang memiliki empat sisi sama panjang dan empat sudut siku-siku adalah ...", ["Persegi", "Segitiga", "Lingkaran", "Jajar genjang sembarang"], "Persegi", "Ciri tersebut merupakan sifat persegi."),
    question("Jika panjang dan lebar persegi panjang sama, bentuknya menjadi ...", ["Segitiga", "Persegi", "Lingkaran", "Trapesium"], "Persegi", "Persegi adalah persegi panjang khusus dengan semua sisi sama panjang."),
    question("Manakah yang bukan ciri persegi panjang?", ["Empat sisi", "Empat sudut siku-siku", "Sisi berhadapan sama panjang", "Hanya memiliki tiga titik sudut"], "Hanya memiliki tiga titik sudut", "Persegi panjang mempunyai empat titik sudut."),
  ],
  3: [
    question("Segitiga mempunyai berapa sisi?", ["Dua", "Tiga", "Empat", "Lima"], "Tiga", "Setiap segitiga mempunyai tiga sisi."),
    question("Segitiga sama sisi mempunyai ...", ["Tiga sisi sama panjang", "Dua sisi saja", "Empat sudut", "Tidak memiliki sisi"], "Tiga sisi sama panjang", "Ketiga sisi segitiga sama sisi memiliki panjang yang sama."),
    question("Segitiga sama kaki memiliki ...", ["Tiga sisi berbeda", "Dua sisi sama panjang", "Empat sisi", "Dua lingkaran"], "Dua sisi sama panjang", "Segitiga sama kaki memiliki sepasang sisi yang sama panjang."),
    question("Segitiga siku-siku mempunyai satu sudut sebesar ...", ["45 derajat", "60 derajat", "90 derajat", "180 derajat"], "90 derajat", "Sudut siku-siku besarnya 90 derajat."),
    question("Jumlah sudut dalam sebuah segitiga adalah ...", ["90 derajat", "180 derajat", "270 derajat", "360 derajat"], "180 derajat", "Jumlah ketiga sudut dalam segitiga adalah 180 derajat."),
    question("Segitiga yang ketiga sisinya berbeda panjang disebut ...", ["Sama sisi", "Sama kaki", "Sembarang", "Siku-siku"], "Sembarang", "Segitiga sembarang memiliki tiga sisi dengan panjang berbeda."),
    question("Jika ketiga sisi segitiga sama panjang, jenisnya adalah ...", ["Sama kaki", "Sama sisi", "Sembarang", "Tumpul"], "Sama sisi", "Segitiga sama sisi memiliki tiga sisi sama panjang."),
    question("Bentuk rambu lalu lintas peringatan tertentu menyerupai ...", ["Segitiga", "Lingkaran", "Persegi panjang", "Oval"], "Segitiga", "Sebagian rambu peringatan menggunakan bentuk segitiga."),
    question("Segitiga yang memiliki satu sudut lebih dari 90 derajat disebut ...", ["Lancip", "Siku-siku", "Tumpul", "Sama sisi"], "Tumpul", "Segitiga tumpul memiliki satu sudut lebih dari 90 derajat."),
    question("Segitiga lancip memiliki ...", ["Tiga sudut lancip", "Satu sudut siku-siku", "Satu sudut tumpul", "Empat sudut"], "Tiga sudut lancip", "Ketiga sudut segitiga lancip kurang dari 90 derajat."),
    question("Garis yang membagi segitiga sama kaki menjadi dua bagian simetris disebut ...", ["Diameter", "Sumbu simetri", "Jari-jari", "Keliling"], "Sumbu simetri", "Sumbu simetri membagi bentuk menjadi dua bagian yang saling mencerminkan."),
    question("Segitiga memiliki berapa titik sudut?", ["Dua", "Tiga", "Empat", "Enam"], "Tiga", "Segitiga memiliki tiga titik sudut."),
  ],
  4: [
    question("Titik yang berada tepat di tengah lingkaran disebut ...", ["Diameter", "Titik pusat", "Busur", "Keliling"], "Titik pusat", "Titik pusat berada di tengah lingkaran."),
    question("Garis dari titik pusat menuju tepi lingkaran disebut ...", ["Jari-jari", "Diameter", "Busur", "Tali busur"], "Jari-jari", "Jari-jari menghubungkan titik pusat dengan satu titik pada lingkaran."),
    question("Garis yang melalui titik pusat dan menghubungkan dua titik pada lingkaran disebut ...", ["Jari-jari", "Diameter", "Busur", "Apotema"], "Diameter", "Diameter melewati titik pusat dan menghubungkan dua titik pada lingkaran."),
    question("Diameter lingkaran sama dengan ...", ["Setengah jari-jari", "Dua kali jari-jari", "Tiga kali jari-jari", "Jari-jari ditambah satu"], "Dua kali jari-jari", "Panjang diameter adalah dua kali panjang jari-jari."),
    question("Jika jari-jari lingkaran 5 cm, diameternya adalah ...", ["5 cm", "10 cm", "15 cm", "20 cm"], "10 cm", "Diameter = 2 × jari-jari = 2 × 5 cm = 10 cm."),
    question("Garis lengkung pada bagian tepi lingkaran disebut ...", ["Busur", "Diameter", "Jari-jari", "Titik pusat"], "Busur", "Busur merupakan bagian lengkung dari keliling lingkaran."),
    question("Semua jari-jari pada satu lingkaran memiliki panjang ...", ["Berbeda", "Sama", "Selalu nol", "Tidak tentu"], "Sama", "Setiap jari-jari menghubungkan pusat ke tepi lingkaran sehingga panjangnya sama."),
    question("Jika diameter lingkaran 14 cm, jari-jarinya adalah ...", ["7 cm", "14 cm", "21 cm", "28 cm"], "7 cm", "Jari-jari adalah setengah diameter, yaitu 14 ÷ 2 = 7 cm."),
    question("Benda yang dapat digunakan sebagai contoh lingkaran adalah ...", ["Koin", "Buku tulis", "Pintu persegi panjang", "Penggaris segitiga"], "Koin", "Permukaan koin berbentuk lingkaran."),
    question("Diameter selalu melewati ...", ["Tepi saja", "Titik pusat", "Luar lingkaran", "Dua titik pusat"], "Titik pusat", "Ciri diameter adalah garisnya melalui titik pusat."),
    question("Bagian lengkung yang membatasi lingkaran secara keseluruhan disebut ...", ["Keliling lingkaran", "Jari-jari", "Titik pusat", "Diagonal"], "Keliling lingkaran", "Keliling adalah panjang garis lengkung yang mengitari lingkaran."),
    question("Jika jari-jari bertambah, diameter akan ...", ["Berkurang", "Tetap", "Bertambah", "Menjadi nol"], "Bertambah", "Diameter selalu dua kali jari-jari."),
  ],
  5: [
    question("Bentuk permukaan bola sepak jika dilihat sebagai gambar datar adalah ...", ["Lingkaran", "Segitiga", "Persegi", "Trapesium"], "Lingkaran", "Gambar tampak depan bola berbentuk lingkaran."),
    question("Sebuah taman berbentuk persegi memiliki sisi 6 meter. Kelilingnya adalah ...", ["12 meter", "18 meter", "24 meter", "36 meter"], "24 meter", "Keliling persegi = 4 × sisi = 4 × 6 = 24 meter."),
    question("Persegi panjang memiliki panjang 8 cm dan lebar 3 cm. Kelilingnya adalah ...", ["11 cm", "16 cm", "22 cm", "24 cm"], "22 cm", "Keliling = 2 × (panjang + lebar) = 2 × 11 = 22 cm."),
    question("Bangun yang memiliki tiga sisi dan tiga sudut adalah ...", ["Lingkaran", "Segitiga", "Persegi", "Persegi panjang"], "Segitiga", "Segitiga memiliki tiga sisi dan tiga sudut."),
    question("Jika jari-jari lingkaran 4 cm, diameternya adalah ...", ["4 cm", "8 cm", "12 cm", "16 cm"], "8 cm", "Diameter = 2 × jari-jari = 8 cm."),
    question("Sebuah ubin memiliki empat sisi sama panjang dan empat sudut siku-siku. Ubin itu berbentuk ...", ["Persegi", "Segitiga", "Lingkaran", "Persegi panjang"], "Persegi", "Ubin tersebut memiliki sifat-sifat persegi."),
    question("Bangun datar yang memiliki dua pasang sisi berhadapan sama panjang adalah ...", ["Persegi panjang", "Lingkaran", "Segitiga", "Bentuk terbuka"], "Persegi panjang", "Pada persegi panjang, sisi-sisi yang berhadapan sama panjang."),
    question("Jika sebuah segitiga memiliki sisi 3 cm, 4 cm, dan 5 cm, jumlah panjang sisinya adalah ...", ["7 cm", "9 cm", "12 cm", "15 cm"], "12 cm", "Keliling segitiga adalah jumlah ketiga sisinya: 3 + 4 + 5 = 12 cm."),
    question("Benda yang paling sesuai dengan bentuk persegi panjang adalah ...", ["Layar televisi", "Koin", "Rambu segitiga", "Piring"], "Layar televisi", "Layar televisi umumnya berbentuk persegi panjang."),
    question("Bangun datar yang memiliki satu garis lengkung tertutup dan tidak memiliki titik sudut adalah ...", ["Persegi", "Segitiga", "Lingkaran", "Persegi panjang"], "Lingkaran", "Lingkaran tidak memiliki titik sudut."),
    question("Jika keliling persegi 20 cm, panjang satu sisinya adalah ...", ["4 cm", "5 cm", "10 cm", "20 cm"], "5 cm", "Sisi persegi = keliling ÷ 4 = 20 ÷ 4 = 5 cm."),
    question("Sebuah lingkaran memiliki diameter 18 cm. Jari-jarinya adalah ...", ["6 cm", "8 cm", "9 cm", "18 cm"], "9 cm", "Jari-jari adalah setengah dari diameter."),
  ],
};

export const levelQuestions = {
  1: [],
  2: [],
  3: [],
};

for (let levelId = 4; levelId <= 30; levelId += 1) {
  const worldId = Math.ceil(levelId / 6);
  const pool = worldQuestionPools[worldId];
  const firstLevelInWorld = (worldId - 1) * 6 + 1;
  const start = ((levelId - firstLevelInWorld) * 2) % pool.length;
  levelQuestions[levelId] = Array.from(
    { length: 5 },
    (_, index) => pool[(start + index) % pool.length],
  );
}
