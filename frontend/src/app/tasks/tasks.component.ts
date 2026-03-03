import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-tasks',
  templateUrl: './tasks.component.html',
  styleUrls: ['./tasks.component.scss']
})
export class TasksComponent implements OnInit {
  tasks = [
    {
      id: 1,
      title: 'Complete project documentation',
      description: 'Write comprehensive documentation for the new feature',
      assignedTo: 'John Doe',
      status: 'in-progress',
      priority: 'high',
      dueDate: '2024-02-28'
    },
    {
      id: 2,
      title: 'Fix login bug',
      description: 'Users report login issues on mobile devices',
      assignedTo: 'Jane Smith',
      status: 'pending',
      priority: 'medium',
      dueDate: '2024-02-25'
    }
  ];

  displayedColumns: string[] = ['id', 'title', 'assignedTo', 'status', 'priority', 'dueDate', 'actions'];

  constructor() { }

  ngOnInit(): void {
    // TODO: Load tasks from API
  }

  addTask(): void {
    // TODO: Implement add task functionality
  }

  editTask(task: any): void {
    // TODO: Implement edit task functionality
  }

  deleteTask(task: any): void {
    // TODO: Implement delete task functionality
  }

  updateTaskStatus(task: any, status: string): void {
    // TODO: Implement update task status functionality
  }
}
