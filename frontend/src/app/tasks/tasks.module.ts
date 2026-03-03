import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from '../core/material.module';

import { TasksComponent } from './tasks.component';

@NgModule({
  declarations: [
    TasksComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild([
      { path: '', component: TasksComponent }
    ]),
    FormsModule,
    ReactiveFormsModule,
    MaterialModule
  ]
})
export class TasksModule { }
