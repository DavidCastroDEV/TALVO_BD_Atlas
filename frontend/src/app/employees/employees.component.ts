import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-employees',
  templateUrl: './employees.component.html',
  styleUrls: ['./employees.component.scss']
})
export class EmployeesComponent implements OnInit {
  employees = [
    {
      id: 1,
      name: 'John Doe',
      email: 'john@company.com',
      position: 'Software Developer',
      department: 'IT',
      status: 'active'
    },
    {
      id: 2,
      name: 'Jane Smith',
      email: 'jane@company.com',
      position: 'Project Manager',
      department: 'Management',
      status: 'active'
    }
  ];

  displayedColumns: string[] = ['id', 'name', 'email', 'position', 'department', 'status', 'actions'];

  constructor() { }

  ngOnInit(): void {
    // TODO: Load employees from API
  }

  addEmployee(): void {
    // TODO: Implement add employee functionality
  }

  editEmployee(employee: any): void {
    // TODO: Implement edit employee functionality
  }

  deleteEmployee(employee: any): void {
    // TODO: Implement delete employee functionality
  }
}
