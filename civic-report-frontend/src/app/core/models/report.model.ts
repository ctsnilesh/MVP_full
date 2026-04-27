export type ReportStatus = 'SUBMITTED' | 'ACKNOWLEDGED' | 'IN_PROGRESS' | 'RESOLVED' | 'REJECTED' | 'CLOSED';
export type ReportPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type MediaFileType = 'IMAGE' | 'AUDIO' | 'VIDEO';
export type NotificationType = 'REPORT_SUBMITTED' | 'REPORT_ACKNOWLEDGED' | 'REPORT_IN_PROGRESS' | 'REPORT_RESOLVED' | 'REPORT_REJECTED' | 'NEW_COMMENT' | 'ASSIGNMENT';

export interface ReportSummary {
  id: number;
  referenceNo: string;
  title: string;
  status: ReportStatus;
  priority: ReportPriority;
  latitude: number;
  longitude: number;
  address?: string;
  upvoteCount: number;
  categoryName: string;
  categoryColor: string;
  citizenName: string;
  assignedDepartmentName?: string;
  createdAt: string;
}

export interface Report extends ReportSummary {
  description?: string;
  citizenId: number;
  citizenEmail: string;
  categoryId: number;
  assignedDepartmentId?: number;
  assignedStaffId?: number;
  assignedStaffName?: string;
  resolvedAt?: string;
  rejectedReason?: string;
  updatedAt: string;
  mediaFiles: MediaFile[];
  comments: Comment[];
  statusHistory: StatusHistory[];
}

export interface MediaFile {
  id: number;
  fileUrl: string;
  fileType: MediaFileType;
  fileName?: string;
  fileSize?: number;
}

export interface Comment {
  id: number;
  userId: number;
  userFullName: string;
  userRole: string;
  body: string;
  internal: boolean;
  createdAt: string;
}

export interface StatusHistory {
  id: number;
  oldStatus?: ReportStatus;
  newStatus: ReportStatus;
  note?: string;
  changedBy: string;
  changedAt: string;
}

export interface Department {
  id: number;
  name: string;
  description?: string;
  email?: string;
  phone?: string;
  headName?: string;
  active: boolean;
  createdAt: string;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  iconUrl?: string;
  colorHex: string;
  active: boolean;
}

export interface Notification {
  id: number;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  reportId?: number;
  referenceNo?: string;
  sentAt: string;
  readAt?: string;
}

export interface AnalyticsData {
  totalReports: number;
  openReports: number;
  resolvedReports: number;
  rejectedReports: number;
  todayReports: number;
  thisWeekReports: number;
  avgResolutionTimeHours?: number;
  reportsByStatus: Record<string, number>;
  reportsByCategory: Record<string, number>;
  reportsByDepartment: Record<string, number>;
  reportsByPriority: Record<string, number>;
  dailyTrend: { date: string; count: number }[];
}
