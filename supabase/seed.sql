-- DEMO seed data. Every item, label, and weight below is synthetic.
-- This is NOT the official AIAS-21 instrument and NOT expert judgement.
-- Safe to re-run: rows are matched by stable codes.

insert into public.dimensions (code, name, description, sort_order) values
  ('compulsive_use', 'Penggunaan Kompulsif', 'Kesulitan mengendalikan atau berhenti menggunakan AI.', 1),
  ('craving', 'Keinginan Berulang', 'Dorongan kuat untuk menggunakan AI.', 2),
  ('tolerance', 'Toleransi', 'Kebutuhan meningkatkan intensitas penggunaan AI.', 3),
  ('withdrawal', 'Gejala Putus', 'Ketidaknyamanan saat akses ke AI dibatasi.', 4),
  ('preoccupation', 'Preokupasi', 'Pikiran tentang AI yang sulit dialihkan.', 5),
  ('continued_use_despite_harm', 'Tetap Menggunakan meski Ada Dampak', 'Penggunaan AI berlanjut meskipun menimbulkan dampak negatif.', 6),
  ('functional_impairment', 'Gangguan Fungsi', 'Dampak penggunaan AI pada tugas, kewajiban, atau aktivitas lain.', 7)
on conflict (code) do update set
  name = excluded.name,
  description = excluded.description,
  sort_order = excluded.sort_order;

insert into public.answer_options
  (code, label, cf_user, likert_score, sort_order, is_demo, source_reference)
values
  ('NEVER', 'Tidak pernah', 0, 1, 1, true, 'DEMO — skala frekuensi sintetis, bukan AIAS-21 resmi'),
  ('RARELY', 'Jarang', 0.25, 2, 2, true, 'DEMO — skala frekuensi sintetis, bukan AIAS-21 resmi'),
  ('SOMETIMES', 'Kadang-kadang', 0.5, 3, 3, true, 'DEMO — skala frekuensi sintetis, bukan AIAS-21 resmi'),
  ('OFTEN', 'Sering', 0.75, 4, 4, true, 'DEMO — skala frekuensi sintetis, bukan AIAS-21 resmi'),
  ('ALMOST_ALWAYS', 'Hampir selalu', 1, 5, 5, true, 'DEMO — skala frekuensi sintetis, bukan AIAS-21 resmi')
on conflict (code) do update set
  label = excluded.label,
  cf_user = excluded.cf_user,
  likert_score = excluded.likert_score,
  sort_order = excluded.sort_order,
  is_demo = true,
  source_reference = excluded.source_reference;

insert into public.hypotheses (code, name, description, prior, is_demo)
values (
  'AI_USE_RISK_DEMO',
  'Kecenderungan penggunaan AI yang bermasalah (DEMO)',
  'Hipotesis tunggal untuk data demo. Definisi hipotesis resmi dan agregasi antar-dimensi harus ditetapkan oleh peneliti/pakar.',
  null,
  true
)
on conflict (code) do update set
  name = excluded.name,
  description = excluded.description,
  is_demo = true;

insert into public.symptoms
  (code, question_text, dimension_id, sort_order, source_reference, is_active, is_demo)
select
  v.code,
  v.question_text,
  d.id,
  v.sort_order,
  'DEMO — butir sintetis, bukan AIAS-21 resmi',
  true,
  true
from (values
  ('DEMO-CU-01', 'Saya merasa sulit berhenti menggunakan AI meskipun sudah berniat untuk berhenti.', 'compulsive_use', 1),
  ('DEMO-CU-02', 'Saya menggunakan AI lebih lama dari yang saya rencanakan.', 'compulsive_use', 2),
  ('DEMO-CU-03', 'Saya tetap membuka AI meskipun sedang melakukan hal lain yang penting.', 'compulsive_use', 3),
  ('DEMO-CR-01', 'Saya merasa ingin segera membuka AI saat sedang tidak menggunakannya.', 'craving', 4),
  ('DEMO-CR-02', 'Saya merasa gelisah jika tidak dapat mengakses AI dalam waktu lama.', 'craving', 5),
  ('DEMO-CR-03', 'Pikiran tentang AI muncul berulang sebelum saya menggunakannya.', 'craving', 6),
  ('DEMO-TO-01', 'Saya membutuhkan waktu penggunaan AI yang lebih lama untuk merasa puas.', 'tolerance', 7),
  ('DEMO-TO-02', 'Penggunaan AI yang dulu cukup menyenangkan kini terasa kurang memuaskan.', 'tolerance', 8),
  ('DEMO-TO-03', 'Saya cenderung meningkatkan intensitas penggunaan AI dari waktu ke waktu.', 'tolerance', 9),
  ('DEMO-WD-01', 'Saya merasa tidak nyaman atau mudah tersinggung saat tidak bisa menggunakan AI.', 'withdrawal', 10),
  ('DEMO-WD-02', 'Saya sulit berkonsentrasi ketika akses ke AI dibatasi.', 'withdrawal', 11),
  ('DEMO-WD-03', 'Saya mencari cara lain untuk tetap bisa menggunakan AI saat akses normal terganggu.', 'withdrawal', 12),
  ('DEMO-PR-01', 'Saya sering memikirkan penggunaan AI bahkan saat tidak menggunakannya.', 'preoccupation', 13),
  ('DEMO-PR-02', 'Saya sulit mengalihkan perhatian dari AI ke kegiatan lain.', 'preoccupation', 14),
  ('DEMO-PR-03', 'AI menjadi salah satu hal pertama yang saya pikirkan saat bangun.', 'preoccupation', 15),
  ('DEMO-CH-01', 'Saya tetap menggunakan AI meskipun menyadari dampak buruknya bagi aktivitas saya.', 'continued_use_despite_harm', 16),
  ('DEMO-CH-02', 'Saya tetap menggunakan AI meskipun hal itu mengurangi waktu tidur saya.', 'continued_use_despite_harm', 17),
  ('DEMO-CH-03', 'Saya tetap menggunakan AI meskipun hal itu memengaruhi hubungan atau pekerjaan saya.', 'continued_use_despite_harm', 18),
  ('DEMO-FI-01', 'Penggunaan AI mengganggu penyelesaian tugas atau pekerjaan penting.', 'functional_impairment', 19),
  ('DEMO-FI-02', 'Penggunaan AI mengurangi waktu untuk kegiatan produktif lainnya.', 'functional_impairment', 20),
  ('DEMO-FI-03', 'Penggunaan AI membuat saya melewatkan kewajiban atau janji.', 'functional_impairment', 21)
) as v(code, question_text, dimension_code, sort_order)
join public.dimensions d on d.code = v.dimension_code
on conflict (code) do update set
  question_text = excluded.question_text,
  dimension_id = excluded.dimension_id,
  sort_order = excluded.sort_order,
  source_reference = excluded.source_reference,
  is_active = true,
  is_demo = true;

insert into public.rules
  (symptom_id, hypothesis_code, cf_expert, source_reference, is_demo)
select
  s.id,
  'AI_USE_RISK_DEMO',
  v.cf_expert,
  'DEMO — bobot sintetis, bukan CF pakar',
  true
from (values
  ('DEMO-CU-01', 0.7),
  ('DEMO-CU-02', 0.65),
  ('DEMO-CU-03', 0.6),
  ('DEMO-CR-01', 0.65),
  ('DEMO-CR-02', 0.7),
  ('DEMO-CR-03', 0.6),
  ('DEMO-TO-01', 0.6),
  ('DEMO-TO-02', 0.55),
  ('DEMO-TO-03', 0.65),
  ('DEMO-WD-01', 0.7),
  ('DEMO-WD-02', 0.65),
  ('DEMO-WD-03', 0.6),
  ('DEMO-PR-01', 0.6),
  ('DEMO-PR-02', 0.55),
  ('DEMO-PR-03', 0.65),
  ('DEMO-CH-01', 0.75),
  ('DEMO-CH-02', 0.7),
  ('DEMO-CH-03', 0.7),
  ('DEMO-FI-01', 0.75),
  ('DEMO-FI-02', 0.7),
  ('DEMO-FI-03', 0.75)
) as v(code, cf_expert)
join public.symptoms s on s.code = v.code
on conflict (symptom_id, hypothesis_code) do update set
  cf_expert = excluded.cf_expert,
  source_reference = excluded.source_reference,
  is_demo = true;

insert into public.instrument_metadata (version, instrument_name, category_source, published_at)
values (
  'DEMO-1.1.0',
  'AIAS-21 adaptasi DEMO (21 butir sintetis)',
  'Ambang AIDep-22 yang disesuaikan pada butir DEMO; bukan skor resmi',
  null
)
on conflict (version) do update set
  instrument_name = excluded.instrument_name,
  category_source = excluded.category_source;
