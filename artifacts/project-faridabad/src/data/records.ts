export type Status = 'Pending review' | 'Approved' | 'Rejected' | 'Archived';
export type Member = {
  name: string;
  gender: string;
  age: number;
  relationship: string;
  occupation: string;
  employment: string;
  qualification: string;
  marriedStatus: string;
};
export type Family = {
  id: string;
  code: string;
  head: string;
  members: Member[];
  location: string;
  pincode: string;
  gotra: string;
  date: string;
  status: Status;
  notes: string;
};
export type Gotra = {
  name: string;
  description: string;
  rishi: string;
  dwaracharya: string;
  lineage: string;
  active: boolean;
};

export const families: Family[] = [];
export const gotras: Gotra[] = [];
export const tehsils: Array<{ name: string; abbr: string; district: string; state: string; count: number }> = [];
export const dynamicFields: Array<Record<string, unknown>> = [];
export const adminUsers: Array<{ name: string; email: string; role: string; status: string; login: string }> = [];
export const auditLogs: Array<{ user: string; action: string; entity: string; timestamp: string }> = [];