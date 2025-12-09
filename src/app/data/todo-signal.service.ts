import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Todo } from '../models/todo.model';

const API_URL = 'https://jsonplaceholder.typicode.com/todos';

@Injectable({
  providedIn: 'root'
})
export class TodoSignalService {
  // Dependencies via inject()
  private readonly http = inject(HttpClient);

  // Private state signals
  readonly #loading = signal(false);
  readonly #saving = signal(false);
  readonly #error = signal<string | null>(null);
  readonly #items = signal<Todo[]>([]);
  readonly #saveSuccess = signal<string | null>(null);

  // Snapshot for restore/reset
  private originalTodos: Todo[] = [];

  // Public readonly signals
  readonly loading = this.#loading.asReadonly();
  readonly saving = this.#saving.asReadonly();
  readonly error = this.#error.asReadonly();
  readonly items = this.#items.asReadonly();
  readonly saveSuccess = this.#saveSuccess.asReadonly();

  // Derived state
  readonly completedCount = computed(
    () => this.#items().filter(todo => todo.completed).length
  );

  loadTodos(): void {
    this.#loading.set(true);
    this.#error.set(null);
    this.#saveSuccess.set(null);

    this.http.get<Todo[]>(`${API_URL}?_limit=10`).subscribe({
      next: response => {
        this.storeOriginal(response);
        this.#items.set(response);
        this.#loading.set(false);
      },
      error: () => {
        this.#error.set('Impossibile caricare i todo');
        this.#loading.set(false);
      }
    });
  }

  createTodo(todo: Omit<Todo, 'id'>): void {
    this.#saving.set(true);
    this.#error.set(null);
    this.#saveSuccess.set(null);

    this.http.post<Todo>(API_URL, todo).subscribe({
      next: created => {
        this.#items.update(list => [...list, created]);
        this.#saveSuccess.set('Todo creato');
        this.#saving.set(false);
      },
      error: () => {
        this.#error.set('Creazione fallita');
        this.#saving.set(false);
      }
    });
  }

  changeTodoCompletion(todoId: number): void {
    const current = this.#items().find(t => t.id === todoId);
    if (!current) {
      return;
    }

    this.#saving.set(true);
    this.#error.set(null);
    this.#saveSuccess.set(null);

    this.http
      .put<Todo>(`${API_URL}/${todoId}`, { ...current, completed: !current.completed })
      .subscribe({
        next: updated => {
          this.#items.update(list =>
            list.map(t => (t.id === todoId ? { ...t, completed: updated.completed } : t))
          );
          this.#saveSuccess.set('Todo aggiornato');
          this.#saving.set(false);
        },
        error: () => {
          this.#error.set('Aggiornamento fallito');
          this.#saving.set(false);
        }
      });
  }

  removeTodo(todoId: number): void {
    this.#saving.set(true);
    this.#error.set(null);
    this.#saveSuccess.set(null);

    this.http.delete<void>(`${API_URL}/${todoId}`).subscribe({
      next: () => {
        this.#items.update(list => list.filter(t => t.id !== todoId));
        this.#saveSuccess.set('Todo eliminato');
        this.#saving.set(false);
      },
      error: () => {
        this.#error.set('Eliminazione fallita');
        this.#saving.set(false);
      }
    });
  }

  completeAll(completed = true): void {
    const todos = this.#items();
    if (!todos.length) {
      return;
    }

    this.#saving.set(true);
    this.#error.set(null);
    this.#saveSuccess.set(null);

    // Run PUT sequentially to mimic transactional update
    let processed = 0;
    todos.forEach(todo => {
      this.http
        .put<Todo>(`${API_URL}/${todo.id}`, { ...todo, completed })
        .subscribe({
          next: updated => {
            this.#items.update(list =>
              list.map(t => (t.id === todo.id ? { ...t, completed: updated.completed } : t))
            );
            processed += 1;
            if (processed === todos.length) {
              this.#saveSuccess.set('Tutti i todo aggiornati');
              this.#saving.set(false);
            }
          },
          error: () => {
            this.#error.set('Aggiornamento massivo fallito');
            this.#saving.set(false);
          }
        });
    });
  }

  restore(): void {
    this.#items.set(this.originalTodos);
    this.#error.set(null);
    this.#saveSuccess.set(null);
  }

  clearError(): void {
    this.#error.set(null);
  }

  clearSaveSuccess(): void {
    this.#saveSuccess.set(null);
  }

  private storeOriginal(response: Todo[]): void {
    this.originalTodos = Array.isArray(response) ? structuredClone(response) : [];
  }
}
