# SUPLEMENTOR

Publiczny, evidence-first atlas substancji i produktów. Użytkownik może wejść bez
konta, filtrować 21 kategorii, czytać rekordy ze źródłami, porównywać 2–4 pozycje
tego samego typu i oglądać jawne relacje. Aplikacja nie diagnozuje, nie układa
spersonalizowanych stosów i nie przyznaje jednego „wyniku najlepszego produktu”.

## Uruchomienie

Wymagany jest Node.js 20.9+.

```powershell
npm ci
npm run data:import
npm run dev
```

Otwórz `http://localhost:3000`. PostgreSQL i Hyperspace nie są potrzebne do
publicznego odczytu — aplikacja użyje deterministycznego, zatwierdzonego snapshotu
`src/data/generated/catalog.json`.

## Dane

Importer czyta sześć plików JSON z `F:\code\datasets\neurology` (lub katalogu
podanego jako argument), zachowuje sumy SHA-256 i metadane cytowań, a twierdzenia
marketingowe zachowuje jako `unverified`. Zwykłe wywołanie importera tworzy
`draft`; repozytoryjny skrypt `data:import` jawnie używa `--reviewed-seed`
dla zatwierdzonego, użytecznego bez usług snapshotu.

```powershell
npm run data:import -- F:\code\datasets\neurology
```

Model rozdziela: substancję → formę substancji → formułę → produkt. Klasyfikacja
jest wielokrotna i obejmuje 21 kategorii z `config/categories.json`.

## Usługi opcjonalne

Skopiuj `.env.local.example` do `.env.local`, jeśli chcesz włączyć:

- PostgreSQL — wersjonowane, publikowane snapshoty i transactional outbox;
- chronione operacje administratora — Bearer token, brak tokenu zawsze odmawia;
- Hyperspace — fail-soft projekcja przez kompletny URL adaptera. Adapter musi
  potwierdzić liczbę rekordów odpowiedzią JSON `{"accepted": number}`. To indeks
  odkrywania, a nie źródło prawdy.

Schemat migracji wygenerujesz poleceniem `npm run db:generate`, a zastosujesz
do bazy z ustawionym `DATABASE_URL` przez `npm run db:migrate`.

## Weryfikacja

```powershell
npm run data:import
npm run tsc
npm test -- --run
npm run coverage
npm run knip
npm run lint
npm run build
```

Dokumentacja decyzji i stan pracy znajdują się w `docs/architecture/` oraz
`docs/session/`.
