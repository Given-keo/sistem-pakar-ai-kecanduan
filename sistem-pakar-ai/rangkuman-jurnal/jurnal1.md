Rangkuman Jurnal 1 
 
Judul = Implementasi Sistem Pakar Diagnosa Artificial Intelligance Addcition Berbasis 
Web Menggunakan Metode Certainty Factor Studi Kasus HIMAGIRI UNS 

Tujuan penelitian = Penelitian ini bertujuan merancang dan 
membangun sistem pakar berbasis web menggunakan metode Certainty Factor (CF) untuk 
mengidentifikasi gejala awal AI Addiction serta menghitung jenis kemungkinan kecanduan berdasarkan 
input pengguna. 

Berdasarkan hasil wawancara, 
diperoleh 21 gejala yang dianggap paling 
relevan untuk mewakili perilaku adiksi AI. 

Saat pengguna memberikan jawaban melalui kuesioner 
sistem, nilai keyakinan pengguna (CF user / CFᵤ) 
dikalikan dengan nilai CF pakar menggunakan 
Rumus CF :

C𝐹𝑒𝑣𝑖𝑑𝑒𝑛𝑐𝑒(𝑖) = 𝐶𝐹𝑝𝑎𝑘𝑎𝑟(𝑖) × 𝐶𝐹𝑢𝑠𝑒𝑟(𝑖) 

Kemudian dilakukan proses penggabungan nilai 
dari beberapa gejala yang mendukung satu hipotesis 
(kategori adiksi) menggunakan rumus: 


C𝐹𝑐𝑜𝑚𝑏𝑖𝑛𝑒=𝐶𝐹1+𝐶𝐹2(1−𝐶𝐹1) 

Dalam penelitian ini, terdapat tujuh kategori utama 
yang diadaptasi dari instrumen AI Addiction Scale 
(AIAS-21), yaitu: 
1. Compulsive Use / Loss of Control 
2. Craving 
3. Tolerance 
4. Withdrawal 
5. Preoccupation / Salience 
6. Continued Use Despite Harm 
7. Functional Impairment

Data Gejala :

G01 
Apakah Anda sering 
menggunakan AI lebih 
lama dari yang 
direncanakan? 

G02 
Apakah Anda pernah 
mencoba mengurangi 
penggunaan AI tetapi 
gagal? 

G03 
Apakah Anda merasa 
kesulitan mengatur 
waktu penggunaan AI 

G04 
Apakah Anda merasa 
dorongan kuat untuk 
menggunakan AI 
ketika berhenti 
sebentar? 

G05 
Apakah Anda sering 
memikirkan AI 
meskipun sedang ada 
hal lain yang harus 
dilakukan? 
 
G06 
Apakah Anda 
menunggu-nunggu 
waktu berikutnya 
untuk bisa 
menggunakan AI? 
 
G07 
Apakah Anda perlu 
menggunakan AI lebih 
sering atau lebih lama 
untuk merasa puas? 
 
G08 
Apakah Anda mencari 
cara baru atau lebih 
kompleks dalam 
menggunakan AI 
karena tidak puas 
seperti dulu? 
 
G09 
Apakah Anda semakin 
sering menggunakan AI 
dalam banyak aspek 
hidup Anda? 

G10 
Apakah Anda merasa 
cemas atau gelisah 
ketika tidak bisa 
menggunakan AI? 
 
G11 
Apakah Anda merasa 
jengkel jika terganggu 
saat menggunakan AI?  
 
G12 
Apakah Anda merasa 
emosi tidak enak saat 
mencoba berhenti atau 
mengurangi AI? 

G13 
Apakah Anda sering 
memikirkan AI ketika 
sedang tidak 
menggunakannya? 

G14 
Apakah minat Anda 
terhadap AI mulai 
mengalahkan hobi atau 
minat lain? 

G15 
Apakah Anda sering 
merencanakan hari 
berdasarkan kapan bisa 
menggunakan AI? 

G16 
Apakah Anda tetap 
menggunakan AI 
meskipun sadar ada 
dampak negatif? 

G17 
Apakah Anda pernah 
melewatkan tugas atau 
tanggung jawab karena 
sibuk dengan AI? 

G18 
Apakah Anda tetap 
menggunakan AI 
meskipun tahu 
menimbulkan masalah? 

G19 
Apakah penggunaan AI 
Anda mengganggu 
pekerjaan, sekolah, atau 
kehidupan sosial? 

G20 
Apakah orang terdekat 
Anda khawatir dengan 
frekuensi penggunaan 
AI Anda? 

G21 
Apakah produktivitas 
atau kinerja Anda 
menurun karena 
penggunaan AI 
berlebihan? 

Data Kategori Adiksi
P01 Compulsive Use / Loss of 
Control 
P02 Craving 
P03 Tolerance 
P04 Withdrawal 
P05 Preoccupation / Salience 
P06 Continued Use Despite 
Harm 
P07 Functional Impairment 

Data Aturan dan Nilai CF Pakar
Tabel 3.3 Data Aturan dan Nilai CF Pakar
No | Kode Gejala | CF Pakar | Kode Adiksi
1 | G01 | 0.9 | P01
2 | G02 | 0.6 | P01
3 | G03 | 0.9 | P01
4 | G04 | 0.6 | P02
5 | G05 | 0.9 | P02
6 | G06 | 0.2 | P02
7 | G07 | 0.9 | P03
8 | G08 | 0.6 | P03
9 | G09 | 0.6 | P03
10 | G10 | 0.9 | P04
11 | G11 | 0.9 | P04
12 | G12 | 0.9 | P04
13 | G13 | 0.9 | P05
14 | G14 | 0.9 | P05
15 | G15 | 0.6 | P05
16 | G16 | 0.9 | P06
17 | G17 | 0.9 | P06
18 | G18 | 0.9 | P06
19 | G19 | 0.9 | P07
20 | G20 | 0.6 | P07
21 | G21 | 0.6 | P07