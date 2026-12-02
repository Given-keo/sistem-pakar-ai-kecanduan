# 3. Metode Certainty Factor dan Naive Bayes

## 3.1 Certainty Factor

### 3.1.1 CF Evidence
Untuk setiap gejala `i`:

```text
CF_evidence(i) = CF_pakar(i) × CF_user(i)
```

Keterangan:
- `CF_pakar(i)` = keyakinan pakar terhadap gejala i.
- `CF_user(i)` = keyakinan pengguna terhadap gejala i.

### 3.1.2 Kombinasi CF
Untuk menggabungkan beberapa gejala dalam satu kategori:

```text
CF_combine(CF1, CF2) = CF1 + CF2 × (1 - CF1)
```

Jika terdapat nilai negatif, gunakan aturan standar:

```text
Jika CF1 >= 0 dan CF2 >= 0:
  CF = CF1 + CF2 × (1 - CF1)

Jika CF1 < 0 dan CF2 < 0:
  CF = CF1 + CF2 × (1 + CF1)

Jika berbeda tanda:
  CF = (CF1 + CF2) / (1 - min(|CF1|, |CF2|))
```

Dalam proyek ini, karena CF pakar dan CF user bernilai 0–1, gunakan rumus positif secara iteratif.

### 3.1.3 Pseudocode

```ts
export function cfCombine(cf1: number, cf2: number): number {
  if (cf1 >= 0 && cf2 >= 0) return cf1 + cf2 * (1 - cf1);
  if (cf1 < 0 && cf2 < 0) return cf1 + cf2 * (1 + cf1);
  return (cf1 + cf2) / (1 - Math.min(Math.abs(cf1), Math.abs(cf2)));
}

export function calculateCFPerCategory(
  answers: Record<string, number>,
  symptoms: Symptom[]
): Record<string, number> {
  const result: Record<string, number> = {};

  for (const symptom of symptoms) {
    const cfUser = answers[symptom.code] ?? 0;
    const cfEvidence = symptom.cfPakar * cfUser;

    if (cfEvidence === 0) continue;

    if (result[symptom.category] === undefined) {
      result[symptom.category] = cfEvidence;
    } else {
      result[symptom.category] = cfCombine(
        result[symptom.category],
        cfEvidence
      );
    }
  }

  return result;
}
```

## 3.2 Naive Bayes

Naive Bayes digunakan sebagai lapisan probabilitas untuk memeringkat kategori berdasarkan pola jawaban.

### 3.2.1 Model
Untuk kategori `k` dan vektor gejala `X`:

```text
P(k | X) ∝ P(k) × ∏ P(x_i | k)
```

Gunakan log-space:

```text
log P(k | X) = log P(k) + Σ log P(x_i | k)
```

Kemudian normalisasi dengan softmax:

```text
P(k | X) = exp(logScore_k) / Σ exp(logScore_j)
```

### 3.2.2 Pseudo-likelihood dari CF Pakar
Karena data training terbatas, gunakan bobot pakar sebagai pseudo-probability:

```text
p_ik = clamp(CF_pakar(i, k), 0.05, 0.95)
```

Jika gejala `i` tidak dipetakan ke kategori `k`, gunakan baseline:

```text
p_ik = 0.1
```

Untuk jawaban biner:
- `x_i = 1` jika CF_user >= 0.5
- `x_i = 0` jika CF_user < 0.5

Maka:

```text
P(x_i = 1 | k) = p_ik
P(x_i = 0 | k) = 1 - p_ik
```

Gunakan Laplace smoothing:

```text
P(x_i = 1 | k) = (count_ik + α) / (count_k + 2α)
```

Untuk mode pseudo-expert, `count_ik` diganti dengan `p_ik`.

### 3.2.3 Pseudocode

```ts
export function calculateNaiveBayes(
  answers: Record<string, number>,
  symptoms: Symptom[],
  categories: Category[],
  alpha = 1
): Record<string, number> {
  const logs: Record<string, number> = {};

  for (const category of categories) {
    let logScore = Math.log(1 / categories.length); // prior uniform

    for (const symptom of symptoms) {
      const cfUser = answers[symptom.code] ?? 0;
      const x = cfUser >= 0.5 ? 1 : 0;

      const p =
        symptom.category === category.code
          ? Math.min(0.95, Math.max(0.05, symptom.cfPakar))
          : 0.1;

      logScore += x === 1 ? Math.log(p) : Math.log(1 - p);
    }

    logs[category.code] = logScore;
  }

  const maxLog = Math.max(...Object.values(logs));
  const exps = Object.fromEntries(
    Object.entries(logs).map(([k, v]) => [k, Math.exp(v - maxLog)])
  );
  const sum = Object.values(exps).reduce((a, b) => a + b, 0);

  return Object.fromEntries(
    Object.entries(exps).map(([k, v]) => [k, v / sum])
  );
}
```

## 3.3 Hybrid Score

Gabungkan CF dan Naive Bayes:

```text
Hybrid_k = λ × CF_total_k + (1 - λ) × NB_posterior_k
```

Nilai awal `λ = 0.6` karena CF menjadi metode utama, Naive Bayes sebagai penyeimbang.

Alternatif:
```text
Hybrid_k = sqrt(CF_total_k × NB_posterior_k)
```

Kategori dominan:
```text
Kategori = argmax_k Hybrid_k
```

## 3.4 Interpretasi Hasil

| Hybrid Score | Tingkat |
|---|---|
| < 0.40 | Rendah |
| 0.40–0.70 | Sedang |
| > 0.70 | Tinggi |

Jika semua kategori < 0.40, tampilkan: “Belum terindikasi kecenderungan adiksi AI yang signifikan, tetap jaga pola penggunaan sehat.”

## 3.5 Catatan Metodologis
- CF bersifat rule-based dan merepresentasikan keyakinan pakar.
- Naive Bayes menambahkan probabilitas posterior.
- Penggabungan harus dilaporkan transparan agar tidak dianggap diagnosis medis.
- Validasi dengan pakar tetap diperlukan.