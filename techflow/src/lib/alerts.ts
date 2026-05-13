import { differenceInHours, isAfter } from 'date-fns';
import { Ticket } from '../types';

export interface Alert {
  id: number;
  message: string;
  color: 'rose' | 'orange';
}

export const getTicketAlerts = (ticket: Ticket): Alert[] => {
  const now = new Date();
  const alerts: Alert[] = [];

  // Alerte 1: Planification non faite après 24h
  if (!ticket.planningDate) {
    const assignmentDate = new Date(ticket.assignmentDate);
    if (differenceInHours(now, assignmentDate) >= 24) {
      alerts.push({ id: 1, message: "Alerte 1: Planification en retard (>24h)", color: "rose" });
    }
  }

  // Alerte 2: Clôture non faite dans les 72h (date prévue)
  if (ticket.status !== 'completed' && ticket.status !== 'cancelled') {
    const dueDate = new Date(ticket.dueDate);
    if (isAfter(now, dueDate)) {
      alerts.push({ id: 2, message: "Alerte 2: Échéance de clôture dépassée (72h)", color: "rose" });
    }
  }

  // Alerte 3: Rendez-vous dépassé sans mise à jour du statut
  if (ticket.planningDate && (ticket.status === 'open' || ticket.status === 'in_progress')) {
    const planningDate = new Date(ticket.planningDate);
    if (isAfter(now, planningDate)) {
      alerts.push({ id: 3, message: "Alerte 3: RDV dépassé - Statut non rattaché", color: "orange" });
    }
  }

  return alerts;
};

export const getTotalAlertsCount = (tickets: Ticket[]): number => {
  return tickets.reduce((count, ticket) => count + (getTicketAlerts(ticket).length > 0 ? 1 : 0), 0);
};
