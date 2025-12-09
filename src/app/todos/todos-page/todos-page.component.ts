import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, Signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Todo } from '../../models/todo.model';
import { TodoSignalService } from '../../data/todo-signal.service';
import { TodoListComponent } from '../todos-list/todo-list.component';

@Component({
    selector: 'app-todos-page',
    standalone: true,
    imports: [AsyncPipe, FormsModule, TodoListComponent],
    templateUrl: './todos-page.component.html',
    styleUrl: './todos-page.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class TodosPageComponent {
  readonly todos = this.todoService.items;
  readonly loading = this.todoService.loading;
  readonly saving = this.todoService.saving;
  readonly error = this.todoService.error;
  readonly saveSuccess = this.todoService.saveSuccess;
  readonly completedCount = this.todoService.completedCount;

  newTitle = '';

  constructor(private readonly todoService: TodoSignalService) {}

  ngOnInit(): void {
    this.todoService.loadTodos();
  }

  addTodo(): void {
    const title = this.newTitle.trim();
    if (!title) {
      return;
    }
    this.todoService.createTodo({ title, completed: false });
    this.newTitle = '';
  }

  changeTodoCompletion(id: number): void {
    this.todoService.changeTodoCompletion(id);
  }

  removeTodo(id: number): void {
    this.todoService.removeTodo(id);
  }

  reload(): void {
    this.todoService.loadTodos();
  }

  completeAll(): void {
    this.todoService.completeAll(true);
  }
}
