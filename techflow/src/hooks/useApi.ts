import { useState, useEffect, useCallback } from 'react';
import { Ticket, Technician, DashboardStats, User } from '../types';
import { firestoreService } from '../services/firestoreService';

export function useApi() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [techData, userData] = await Promise.all([
        firestoreService.getTechnicians(),
        firestoreService.getUsers()
      ]);
      
      if (techData) setTechnicians(techData);
      if (userData) setUsers(userData);
      
    } catch (err: any) {
      console.error('Failed to fetch data', err);
      setError(err?.message || 'Erreur lors du chargement des données. Veuillez vérifier votre configuration Firebase.');
    } finally {
      // We keep loading true if we are still waiting for stats, 
      // but let's give manually a timeout
      setTimeout(() => setLoading(false), 3000);
    }
  }, []);

  useEffect(() => {
    // Subscribe to tickets for real-time sync
    const unsubTickets = firestoreService.subscribeToTickets((updatedTickets) => {
      setTickets(updatedTickets);
      
      // Update stats based on tickets
      const newStats: DashboardStats = {
        totalTickets: updatedTickets.length,
        openTickets: updatedTickets.filter(t => t.status === 'open').length,
        inProgressTickets: updatedTickets.filter(t => t.status === 'in_progress').length,
        completedTickets: updatedTickets.filter(t => t.status === 'completed').length,
        ticketsByPriority: {
          high: updatedTickets.filter(t => t.priority === 'high').length,
          medium: updatedTickets.filter(t => t.priority === 'medium').length,
          low: updatedTickets.filter(t => t.priority === 'low').length,
        }
      };
      setStats(newStats);
      setLoading(false);
    });

    const unsubUsers = firestoreService.subscribeToUsers((updatedUsers) => {
      setUsers(updatedUsers);
    });

    const unsubTechs = firestoreService.subscribeToTechnicians((updatedTechs) => {
      setTechnicians(updatedTechs);
    });

    return () => {
      unsubTickets();
      unsubUsers();
      unsubTechs();
    };
  }, []);

  const updateTicketStatus = async (id: string, status: Ticket['status']) => {
    await firestoreService.updateTicket(id, { status });
  };

  const updateTechnicianStatus = async (id: string, status: Technician['status']) => {
    // Ensure the technician document exists before updating, or use setDoc with merge
    await firestoreService.updateTechnician(id, { status });
  };

  const createTicket = async (ticket: Partial<Ticket>) => {
    await firestoreService.createTicket(ticket);
  };

  const updateTicket = async (id: string, ticket: Partial<Ticket>) => {
    await firestoreService.updateTicket(id, ticket);
  };

  const deleteTicket = async (id: string) => {
    await firestoreService.deleteTicket(id);
  };

  return { 
    tickets, 
    technicians, 
    stats, 
    loading, 
    error,
    refresh: fetchData, 
    updateTicketStatus, 
    updateTechnicianStatus,
    createTicket, 
    updateTicket, 
    deleteTicket,
    createMultipleTickets: firestoreService.createMultipleTickets,
    createTechnician: firestoreService.createTechnician,
    updateTechnician: firestoreService.updateTechnician,
    deleteTechnician: firestoreService.deleteTechnician,
    users,
    createUser: firestoreService.createUser,
    updateUser: firestoreService.updateUser,
    deleteUser: firestoreService.deleteUser
  };
}
