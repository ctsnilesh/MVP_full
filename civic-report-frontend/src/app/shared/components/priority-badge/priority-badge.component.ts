import { Component, Input } from '@angular/core';
import { ReportPriority } from '../../../core/models/report.model';

@Component({
  selector: 'app-priority-badge',
  template: `<span class="priority-badge {{priority}}">{{priority}}</span>`
})
export class PriorityBadgeComponent {
  @Input() priority: ReportPriority = 'MEDIUM';
}
