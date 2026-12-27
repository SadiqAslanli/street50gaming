# Street50

Street50 oyununun saytı (Next.js).

```
npm install
npm run dev
```

- `app/page.tsx` səhifə, `components/Drive.tsx` parallaks və sürətölçən, `components/Compare.tsx` oyunla fotoşəkil müqayisəsi, `components/Weather.tsx` hava seçimi.
- `data/release.json` oyunun son versiyası. Oyun hər açılanda versiyanı yoxlayır, yenisi varsa, menyuda «Güncəllə» düyməsi çıxır.
- `app/api/meet` onlayn görüş yeri: açıq serverlərin siyahısı. Oyunun özü iki kompüter arasında birbaşa gedir.

Ətraf mühit dəyişənləri:

| Ad | Nə üçün |
| --- | --- |
| `SETUP_BASE` | Quraşdırma faylı başqa yerdədirsə, onun ünvanı. Boşdursa, son GitHub Release işlənir |
| `RELEASE_DIR` | Öz kompüterində sınaq üçün faylın qovluğu |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Görüş yeri üçün Redis (Upstash). Yoxdursa yaddaşda saxlanır, bu yalnız bir nüsxə işləyəndə yetərlidir |

Real şəkillər Wikimedia Commons-dandır, müəllif və lisenziya hər şəklin altında yazılıb.

## Yayımlamaq

1. `Builds/Release` qovluğundakı iki faylı (`version.json` və `Street50-Setup-*.exe`) GitHub-da `street50gaming` reposunun yeni Release-inə yükləyin. Qurulmuş oyunlar yeni versiyanı oradan yoxlayır.
2. `data/release.json` faylını yeni versiya ilə push edin, Vercel saytı özü yeniləyir. Repo hamıya açıq (public) olmalıdır, yoxsa yükləmə işləmir.
