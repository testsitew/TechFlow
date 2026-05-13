export type UserRole = 'admin' | 'technician' | 'coordinator';

export type TicketStatus = 'open' | 'in_progress' | 'completed' | 'cancelled';
export type TicketPriority = 'low' | 'medium' | 'high' | 'critical';

export interface Ticket {
  id: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  technicianId: string;
  createdAt: string;
  completedAt?: string;
  location: string;
  category: string;
  clientName: string;
  clientPhone: string;
  address: string;
  accountNumber?: string;
  latitude?: number;
  longitude?: number;
  clientRequest: string;
  assignmentDate: string;
  planningDate?: string;
  dueDate: string;
  attachments?: { name: string; url: string; type: 'image' | 'video' | 'pdf' }[];
}

export interface Technician {
  id: string;
  name: string;
  specialty: string;
  status: 'active' | 'on_break' | 'busy' | 'on_leave' | 'inactive';
  email: string;
}


export interface User {
  id: string;
  username: string;
  password?: string;
  email?: string;
  role: UserRole;
  name: string;
}

export interface DashboardStats {
  totalTickets: number;
  openTickets: number;
  inProgressTickets: number;
  completedTickets: number;
  ticketsByPriority: {
    high: number;
    medium: number;
    low: number;
  };
}
