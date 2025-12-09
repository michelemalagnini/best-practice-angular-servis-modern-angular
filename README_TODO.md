# Todo Service + Signals (JSONPlaceholder)

## Cosa fa il service
`src/app/data/todo-signal.service.ts` è lo strato di repository: incapsula HTTP/CRUD verso JSONPlaceholder e gestisce lo stato con Signals. Non restituisce Observables; espone Signals read-only per essere consumati dalla UI.

### Stato gestito
- `loading`, `saving`: flag reattivi per fetch e mutazioni
- `error`: stringa d'errore o `null`
- `items`: lista di `Todo`
- `saveSuccess`: messaggio di successo
- derivato `completedCount`

### API esposta
- `loadTodos()`: GET con limite 10; popola stato e snapshot per restore.
- `createTodo(todo)`: POST; aggiunge alla lista e imposta `saveSuccess`.
- `changeTodoCompletion(id)`: PUT per invertire `completed` e aggiorna la lista.
- `removeTodo(id)`: DELETE; rimuove dalla lista.
- `completeAll(completed=true)`: PUT sequenziali per marcare tutti; aggiorna la lista quando completati.
- `restore()`: ripristina lo snapshot iniziale.
- `clearError()`, `clearSaveSuccess()`: azzera messaggi.

### Note architetturali
- **Signal-first**: il servizio possiede lo stato; i componenti leggono Signals (unidirectional data flow).
- **Encapsulamento HTTP**: endpoint e metodi HTTP sono nascosti dietro metodi di dominio.
- **Immutable updates**: `#items.update(...)` produce nuove copie per mantenere prevedibilità.

## Uso nel componente container
`src/app/todos/todos-page/todos-page.component.ts` inietta il service e:
- legge Signals (`todos`, `loading`, `saving`, `error`, `saveSuccess`, `completedCount`).
- invoca i metodi del service per azioni utente (`loadTodos` on init, `createTodo`, `changeTodoCompletion`, `removeTodo`, `completeAll`).
- non gestisce HTTP direttamente; la UI è “stupida”.

Template (`todos-page.component.html`):
- bindings diretti ai Signals (`todos()`, `loading()`, ecc.).
- disabilita controlli durante `loading`/`saving`.
- mostra banner per `error` e `saveSuccess`.
- delega la lista a `app-todo-list` che emette eventi `toggle`/`remove`.

## Presentational component
`src/app/todos/todos-list/todo-list.component.*` riceve `todos` e `disabled` via `@Input` e emette `toggle`/`remove` via `@Output`. Nessuna logica HTTP o stato interno.

## Flusso tipico
1. Container chiama `loadTodos()` → service fa GET, aggiorna `items`, `loading=false`.
2. Utente crea/toggle/elimina → container chiama metodo service → service setta `saving=true`, effettua HTTP, aggiorna `items`, setta `saveSuccess` e `saving=false`.
3. UI reagisce automaticamente ai Signals (change detection OnPush + binding a `todos()`, `loading()`, ecc.).

## Avvio
```bash
cd best-practice-app
source ~/.nvm/nvm.sh && nvm use 20
npm start
```
