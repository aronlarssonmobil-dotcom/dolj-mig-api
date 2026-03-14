# Dölj Mig — Backend API

Scannar svenska upplysningssajter via Google Custom Search och returnerar direktlänkar till en persons profil.

## Setup

### 1. Google API-nyckel + Custom Search Engine

1. Gå till [console.cloud.google.com](https://console.cloud.google.com)
2. Skapa ett projekt → aktivera **Custom Search API**
3. Skapa en API-nyckel under "Credentials" → kopiera den
4. Gå till [programmablesearchengine.google.com](https://programmablesearchengine.google.com)
5. Skapa en ny sökmotor → välj "Sök hela webben"
6. Kopiera **Search engine ID (cx)**

### 2. Miljövariabler

```bash
cp .env.example .env
# Fyll i GOOGLE_API_KEY och GOOGLE_CSE_ID
```

### 3. Kör lokalt

```bash
npm install
npm run dev   # eller: npm start
```

### 4. Deploya på Railway

1. Pusha till GitHub
2. Gå till [railway.app](https://railway.app) → "New Project" → "Deploy from GitHub"
3. Välj repot
4. Lägg till env-variabler under Settings → Variables:
   - `GOOGLE_API_KEY`
   - `GOOGLE_CSE_ID`

## API

### GET /health
```
{ "ok": true }
```

### GET /api/scan
```
?name=Aron+Larsson&address=Testgatan+1&city=Stockholm&pnr=9001011234
```

### POST /api/scan
```json
{ "name": "Aron Larsson", "address": "Testgatan 1", "city": "Stockholm", "pnr": "9001011234" }
```

### Svar
```json
{
  "success": true,
  "query": "\"Aron Larsson\" Testgatan 1 Stockholm (site:ratsit.se OR ...)",
  "totalResults": 7,
  "results": [
    { "site": "ratsit.se", "found": true, "url": "https://www.ratsit.se/9001011234", "title": "..." },
    { "site": "mrkoll.se", "found": false, "url": null }
  ]
}
```

## Kostnader

- Google Custom Search API: **gratis 100 frågor/dag**
- Mer: $5 per 1 000 frågor
- Railway: gratis hobby-plan räcker för tidig trafik

## Gränser

- Max 100 frågor/dag på gratis-plan (inbyggt skydd i koden)
- Google returnerar max 10 resultat per sökning
