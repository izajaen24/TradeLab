# Modelo de datos común (PWA IndexedDB ↔ Flutter SQLite) — schemaVersion 1

## Reglas (obligatorias en ambas versiones)
- `id`: UUID v4 en texto (PK). Excepciones con id legible: `instruments.id` (p. ej. "XAUUSD"), `appSettings.id`/`riskSettings.id` = "main".
- Dinero: **entero en unidades menores** (centavos) → SQLite `INTEGER`. Nunca float. Las divisas van en campos `currency` (ISO 4217); no se mezclan sin tipo de cambio registrado.
- Fechas: texto ISO 8601 (`2026-11-27T14:30` local para operaciones; `YYYY-MM-DD` para fechas de día; `...Z` para auditoría).
- Booleanos: true/false (SQLite 0/1). Cada tabla = un object store con el mismo nombre = una tabla SQLite (nombres en camelCase, columnas con el mismo nombre que los campos).
- Adjuntos: en la PWA el archivo es un `Blob`; en el respaldo JSON es `dataUrl` (base64). En Flutter: BLOB o archivo + ruta.
- Cambios de estructura: subir `SCHEMA` en `db.js`, migrar en `onupgradeneeded`; el JSON lleva `schemaVersion`.

## Formato de respaldo
`{ "app":"TradeLab","schemaVersion":1,"exportedAt":"...","stores":{ "<tabla>":[registros] } }`
La importación en Flutter debe leer cada tabla de `stores` e insertarla tal cual.

## Tablas y campos implementados hoy
- **accounts**: id, name, type (demo|real), broker, currency, initialBalance
- **trades**: id, accountId→accounts, openedAt, side (Compra|Venta), instrumentId→instruments, gross, fees, riskAmount, followedPlan, notes, strategyId→strategies (nulo), createdAt
- **instruments**: id, name, market, tickSize, tickValue (por lote), minLot
- **capitalMovements**: id, accountId→accounts, date, amount (+depósito/−retiro), kind, currency
- **attachments**: id, tradeId→trades, name, mime, blob
- **appSettings** (main): currency, theme, weekStart, locale
- **riskSettings** (main): capital, riskPct, dailyLoss, maxTrades
- **auditLogs**: id, at, action, detail

## Tablas creadas y vacías (campos se definirán al implementarlas, siempre con las reglas de arriba)
strategies, strategyVersions, emotionalJournal, studySessions, books, courses, backtests, forwardTests, tradingBots, botVersions, goals, tradingPlans, checklists.
Relaciones previstas: strategyVersions→strategies; trades.strategyId→strategies; botVersions→tradingBots; backtests/forwardTests→strategyVersions.
