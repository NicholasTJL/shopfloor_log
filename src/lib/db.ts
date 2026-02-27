import { Dexie, type Table } from 'dexie';

export interface Project {
  id: string;
  name: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface LogEntry {
  id: string;
  projectId: string;
  loggedAt: Date;
  logDate: string; // YYYY-MM-DD
  progress: string;
  methodNotes?: string;
  problemsErrors?: string;
  isEndOfDaySummary: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface LogPhoto {
  id: string;
  logEntryId: string;
  imageData: Blob;
  caption?: string;
  sortOrder: number;
  createdAt: Date;
}

export class WaamDatabase extends Dexie {
  projects!: Table<Project>;
  logEntries!: Table<LogEntry>;
  logPhotos!: Table<LogPhoto>;

  constructor() {
    super('WaamPrintLogDB');
    this.version(2).stores({
      projects: 'id, name, createdAt, updatedAt',
      logEntries: 'id, projectId, logDate, loggedAt, isEndOfDaySummary',
      logPhotos: 'id, logEntryId, createdAt'
    });
  }
}

export const db = new WaamDatabase();
