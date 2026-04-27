import { Component, Input } from '@angular/core';
import { ReportStatus } from '../../../core/models/report.model';

@Component({
  selector: 'app-status-badge',
  template: `<span class="status-badge {{status}}">{{label}}</span>`
})
export class StatusBadgeComponent {
  @Input() status: ReportStatus = 'SUBMITTED';

  get label(): string {
    const map: Record<ReportStatus, string> = {
      SUBMITTED: 'Submitted', ACKNOWLEDGED: 'Acknowledged',
      IN_PROGRESS: 'In Progress', RESOLVED: 'Resolved',
      REJECTED: 'Rejected', CLOSED: 'Closed'
    };
    return map[this.status] ?? this.status;
  }
}
