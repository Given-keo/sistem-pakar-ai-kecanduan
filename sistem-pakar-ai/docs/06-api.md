# 6. Spesifikasi API Opsional

API diperlukan jika ingin sinkronisasi riwayat atau admin knowledge base.

## 6.1 Endpoint

### GET `/api/symptoms`
Response:
```json
{
  "data": [
    {
      "code": "G01",
      "text": "Apakah Anda sering menggunakan AI lebih lama dari yang direncanakan?",
      "category": "P01",
      "cfPakar": 0.9
    }
  ]
}
```

### POST `/api/diagnose`
Request:
```json
{
  "answers": {
    "G01": 1.0,
    "G02": 0.75,
    "G03": 0.5
  },
  "cfWeight": 0.6,
  "nbWeight": 0.4
}
```

Response:
```json
{
  "dominantCategory": "P06",
  "dominantCategoryName": "Continued Use Despite Harm",
  "level": "Sedang",
  "scores": [
    {
      "category": "P06",
      "cfTotal": 0.72,
      "nbPosterior": 0.31,
      "hybridScore": 0.56
    }
  ],
  "recommendation": "Kurangi durasi penggunaan AI dan buat jadwal penggunaan yang terukur."
}
```

### GET `/api/history/:userId`
Response:
```json
{
  "data": [
    {
      "assessmentId": 1,
      "date": "2026-12-02",
      "dominantCategory": "P06",
      "level": "Sedang"
    }
  ]
}
```

## 6.2 Aturan API
- Gunakan HTTPS.
- Validasi input.
- Rate limit.
- Jangan kembalikan data pengguna lain.
- Sertakan disclaimer pada response.