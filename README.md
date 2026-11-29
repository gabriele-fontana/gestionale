# Gestionale Appartamento

Web app pensata per coinquilini: gestisce spese condivise con saldi automatici, lista della spesa e una bacheca di avvisi. È progettata mobile-first, quindi si usa comodamente dal telefono, e supporta più appartamenti, ciascuno con i propri utenti (amministratori e utenti normali).

## Funzionalità

- **Account e ruoli**: utente e amministratore. Chi registra un appartamento ne diventa amministratore e aggiunge gli altri coinquilini.
- **Gestione coinquilini** (admin): aggiunta, cambio ruolo, disattivazione e riattivazione (per non perdere lo storico), eliminazione. L'appartamento ha sempre almeno un admin attivo.
- **Spese condivise**: una spesa ha un pagatore e viene divisa tra i partecipanti scelti. I saldi ("chi deve quanto a chi") si calcolano in automatico e i rimborsi si registrano con un tocco.
- **Lista della spesa** condivisa: aggiunta, spunta, eliminazione, svuotamento degli articoli già comprati.
- **Bacheca**: avvisi per i coinquilini (es. "stasera abbiamo ospiti").
- **Homepage** con saldo personale, articoli da comprare, ultime spese e bacheca.
- **Profilo**: cambio password.

## Stack

| Parte | Tecnologie |
|---|---|
| Frontend | React, Vite, React Router, Axios |
| Backend | Node.js, Express 5, JWT, bcrypt, express-rate-limit |
| Database | MySQL (mysql2) |
| Hosting | Render (app) + TiDB Cloud Starter (database, compatibile MySQL) |

## Struttura del progetto

```
gestionale/
├── package.json                  # script build/start per il deploy
├── client/                       # Frontend React (Vite)
│   ├── .env.production           # VITE_API_URL=/api
│   └── src/
│       ├── components/
│       │   ├── dashboard/        # Blocchi della homepage (Bacheca, Saldo, Lista, Ultime spese)
│       │   ├── BalanceSummary.jsx
│       │   ├── ExpenseForm.jsx
│       │   ├── Layout.jsx        # Navigazione a tab in basso
│       │   └── ProtectedRoute.jsx
│       ├── context/
│       │   └── AuthContext.jsx   # Utente loggato, login, logout
│       ├── pages/                # Login, Register, Dashboard, Expenses, Shopping, Users, Profile
│       ├── services/
│       │   └── api.js            # Istanza Axios con token e gestione sessione scaduta
│       ├── utils/
│       │   └── format.js         # Formattazione di importi e date
│       ├── App.jsx
│       └── main.jsx
│
└── server/                       # Backend Express
    ├── schema.sql                # Schema completo del database
    ├── scripts/
    │   └── setup-db.js           # Esegue schema.sql sul database configurato
    └── src/
        ├── config/db.js          # Connessione al database
        ├── controllers/          # Logica: auth, user, expense, shopping, note
        ├── middleware/auth.js    # Verifica del token e dei ruoli
        ├── routes/               # Definizione degli endpoint
        └── app.js
```

## Avvio in locale

### Requisiti

- Node.js (versione recente, richiesta da Vite)
- MySQL in esecuzione sul tuo computer

### 1. Database

Crea un database vuoto:

```sql
CREATE DATABASE gestionale CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Backend

Crea `server/.env`:

```
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=la_tua_password
DB_NAME=gestionale
JWT_SECRET=una_stringa_lunga_e_casuale
```

Poi, dalla cartella `server/`:

```bash
npm install
node scripts/setup-db.js   # crea le tabelle (una sola volta)
npm run dev                # avvio con riavvio automatico
```

Controlla che risponda su `http://localhost:5000/api/health`.

### 3. Frontend

Crea `client/.env`:

```
VITE_API_URL=http://localhost:5000/api
```

Poi, dalla cartella `client/`:

```bash
npm install
npm run dev
```

Apri `http://localhost:5173` e registra il primo account: crea l'appartamento e ti rende amministratore.

## Variabili d'ambiente del server

| Variabile | Descrizione |
|---|---|
| `PORT` | Porta del server (in produzione la fornisce l'hosting) |
| `NODE_ENV` | `production` per servire anche il frontend compilato |
| `JWT_SECRET` | Segreto per firmare i token. Deve essere lungo, casuale e diverso tra sviluppo e produzione |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Connessione al database |
| `DB_SSL` | `true` se il database richiede una connessione cifrata (es. TiDB Cloud) |
| `DATABASE_URL` | Alternativa alle variabili `DB_*`: un unico indirizzo `mysql://utente:password@host:porta/nome` |
| `ALLOW_REGISTRATION` | `false` per chiudere le registrazioni pubbliche dopo aver creato il primo account |

Il file `.env` non va mai committato.

## Deploy

In produzione Express serve sia le API sia il frontend compilato: un solo servizio, un solo indirizzo, nessun CORS da gestire.

- `npm run build` (dalla radice) installa le dipendenze e compila il client in `client/dist`
- `npm start` avvia il server

**Database**: crea un'istanza su TiDB Cloud Starter, poi esegui `node scripts/setup-db.js` dalla cartella `server/` con le variabili `DB_*` puntate all'istanza (con `DB_SSL=true` e porta 4000).

**Applicazione**: crea un Web Service su Render collegato a questo repository, con build command `npm run build`, start command `npm start` e le variabili d'ambiente della tabella sopra. Dopo aver registrato il primo account, imposta `ALLOW_REGISTRATION=false`.

## API

Tutti gli endpoint, tranne `health`, `register` e `login`, richiedono l'header `Authorization: Bearer <token>` e lavorano sempre sull'appartamento dell'utente autenticato.

| Metodo | Endpoint | Accesso | Descrizione |
|---|---|---|---|
| GET | `/api/health` | pubblico | Stato del server e del database |
| POST | `/api/auth/register` | pubblico | Crea appartamento e account admin |
| POST | `/api/auth/login` | pubblico | Login, restituisce il token |
| GET | `/api/auth/me` | utente | Dati dell'utente corrente |
| GET | `/api/users` | utente | Coinquilini dell'appartamento |
| POST | `/api/users` | admin | Aggiunge un coinquilino |
| PATCH | `/api/users/:id` | admin | Modifica nome, ruolo, stato attivo |
| DELETE | `/api/users/:id` | admin | Elimina un utente (se non ha spese) |
| PATCH | `/api/users/me/password` | utente | Cambia la propria password |
| GET | `/api/expenses` | utente | Elenco spese (`?limit=N`, max 100) |
| POST | `/api/expenses` | utente | Crea una spesa (divisione equa o quote personalizzate) |
| DELETE | `/api/expenses/:id` | pagatore o admin | Elimina una spesa |
| GET | `/api/expenses/balances` | utente | Saldi e "chi paga chi" |
| POST | `/api/expenses/settlements` | utente | Registra un rimborso a un coinquilino |
| GET | `/api/shopping` | utente | Lista della spesa |
| POST | `/api/shopping` | utente | Aggiunge un articolo |
| PATCH | `/api/shopping/:id` | utente | Segna come comprato o da comprare |
| DELETE | `/api/shopping/:id` | utente | Elimina un articolo |
| DELETE | `/api/shopping/purchased` | utente | Svuota gli articoli già comprati |
| GET | `/api/notes` | utente | Note della bacheca |
| POST | `/api/notes` | utente | Pubblica una nota |
| DELETE | `/api/notes/:id` | autore o admin | Elimina una nota |

## Scelte di progetto

- **Isolamento tra appartamenti**: l'appartamento si legge sempre dal token, mai dal corpo della richiesta, e ogni query filtra per `apartment_id`.
- **Importi in centesimi interi**: evita gli errori di arrotondamento dei decimali in virgola mobile. Nelle divisioni il centesimo di resto va ai primi partecipanti, e la somma delle quote è sempre esatta.
- **Saldi calcolati, non salvati**: il saldo di ciascuno è `pagato − dovuto`, ricavato dalle spese a ogni richiesta.
- **Rimborsi come spese**: un rimborso è una spesa di categoria `rimborso`, pagata da chi restituisce e divisa interamente su chi riceve, così i saldi si azzerano senza tabelle aggiuntive.
- **Un solo pagatore per spesa**: se un conto è pagato da più persone, si inseriscono più spese separate.
- **Il token non basta**: a ogni richiesta il server rilegge dal database ruolo e stato dell'utente, quindi disattivazioni e cambi di ruolo hanno effetto immediato.
- **Disattivazione al posto della cancellazione**: chi lascia l'appartamento resta nello storico delle spese.
- **Orari delle note**: il server restituisce l'istante assoluto (timestamp UNIX) e il browser lo mostra nell'ora locale di chi legge.

## Sicurezza

- Password salvate con hash bcrypt, mai in chiaro
- Query parametrizzate contro la SQL injection
- Limite di tentativi sugli endpoint di login e registrazione
- Registrazioni pubbliche chiudibili con `ALLOW_REGISTRATION=false`
- Messaggio di errore identico per email o password sbagliata

## Limiti noti

- Sul piano gratuito di Render il servizio si addormenta dopo 15 minuti di inattività: il primo accesso dopo una pausa può richiedere fino a un minuto.
- Le date di default dei rimborsi usano l'ora UTC del database: tra mezzanotte e l'una (ora italiana) possono avere la data del giorno prima.
- Le note della bacheca restano visibili finché non vengono eliminate.

## Roadmap

Le tabelle `chores` e `calendar_events` sono già nello schema, ma non ancora usate dall'applicazione.

- [x] Account, ruoli e gestione coinquilini
- [x] Spese condivise, saldi e rimborsi
- [x] Lista della spesa
- [x] Homepage con bacheca
- [x] Deploy online
- [ ] Faccende (assegnazione, stato, ricorrenza)
- [ ] Calendario (scadenze, turni, eventi)
- [ ] Scansione degli scontrini e gestione della dispensa
- [ ] Backup periodico dei dati