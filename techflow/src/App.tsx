/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sidebar, Header } from './components/Navigation';
import { Dashboard } from './components/Dashboard';
import { TicketList } from './components/TicketList';
import { TechnicianView } from './components/TechnicianView';
import { UserManagement } from './components/UserManagement';
import { TicketModal } from './components/TicketModal';
import { TechnicianPortal } from './components/TechnicianPortal';
import { Reports } from './components/Reports';
import { Login } from './components/Login';
import { useApi } from './hooks/useApi';
import { Ticket, UserRole } from './types';
import { Shield } from 'lucide-react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { getTotalAlertsCount } from './lib/alerts';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState<UserRole>('technician');
  const [userName, setUserName] = useState('');
  const [userId, setUserId] = useState('');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTicket, setEditingTicket] = useState<Ticket | undefined>();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showOnlyAlerts, setShowOnlyAlerts] = useState(false);
  const prevTicketsRef = React.useRef<Ticket[]>([]);
  
  const { 
    tickets, technicians, stats, loading, error,
    updateTicketStatus, updateTechnicianStatus,
    createTicket, updateTicket, deleteTicket, 
    createMultipleTickets,
    createTechnician, updateTechnician, deleteTechnician,
    users, createUser, updateUser, deleteUser 
  } = useApi();

  // Notification logic for technicians
  React.useEffect(() => {
    if (isAuthenticated && (userRole === 'technician' || userRole === 'coordinator') && userId) {
      // Find tickets that are now assigned to me but weren't before or are new
      const myCurrentTickets = tickets.filter(t => t.technicianId === userId);
      const myPrevTickets = prevTicketsRef.current.filter(t => t.technicianId === userId);

      myCurrentTickets.forEach(ticket => {
        const wasPreviouslyMyTicket = myPrevTickets.some(pt => pt.id === ticket.id);
        if (!wasPreviouslyMyTicket) {
          toast.info(`Nouvelle intervention assignée : ${ticket.title}`, {
            position: "top-right",
            autoClose: 5000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
          });
        }
      });
    }
    prevTicketsRef.current = tickets;
  }, [tickets, isAuthenticated, userRole, userId]);

  const handleLogin = (role: UserRole, name: string, id: string) => {
    setUserRole(role);
    setUserName(name);
    setUserId(id);
    setIsAuthenticated(true);
    setActiveTab(role === 'admin' ? 'dashboard' : 'my-tasks');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUserRole('technician');
    setUserName('');
    setUserId('');
  };

  const handleOpenNewTicket = () => {
    setEditingTicket(undefined);
    setIsModalOpen(true);
  };

  const handleEditTicket = (ticket: Ticket) => {
    setEditingTicket(ticket);
    setIsModalOpen(true);
  };

  const handleDeleteTicket = async (id: string) => {
    console.log('[DEBUG] App: handleDeleteTicket initiated for ID:', id);
    if (!id) {
      console.error('[ERROR] App: Attempted to delete ticket with empty ID');
      toast.error('ID de ticket manquant');
      return false;
    }
    
    console.log('[DEBUG] App: Proceeding with deletion for ticket', id);
    const toastId = toast.loading('Suppression du ticket en cours...');
    try {
      console.log('[DEBUG] App: Calling deleteTicket service...');
      await deleteTicket(id);
      console.log('[DEBUG] App: deleteTicket service returned successfully');
      toast.update(toastId, { 
        render: `Ticket #${id.slice(-4)} a été supprimé avec succès`, 
        type: 'success', 
        isLoading: false,
        autoClose: 3000
      });
      return true;
    } catch (e: any) {
      console.error('[ERROR] App: Deletion failed:', e);
      const errorMsg = e.message || 'Erreur inconnue';
      toast.update(toastId, { 
        render: `Échec de la suppression: ${errorMsg}`, 
        type: 'error', 
        isLoading: false,
        autoClose: 5000
      });
      return false;
    }
  };

  const handleDeleteTechnician = async (id: string) => {
    if (!id) return false;
    const toastId = toast.loading('Suppression en cours...');
    try {
      await deleteTechnician(id);
      toast.update(toastId, { 
        render: 'Technicien supprimé avec succès', 
        type: 'success', 
        isLoading: false,
        autoClose: 3000
      });
      return true;
    } catch (e: any) {
      toast.update(toastId, { 
        render: `Erreur lors de la suppression: ${e.message || 'Inconnue'}`, 
        type: 'error', 
        isLoading: false,
        autoClose: 5000
      });
      return false;
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (!id) return false;
    const toastId = toast.loading('Suppression en cours...');
    try {
      await deleteUser(id);
      toast.update(toastId, { 
        render: 'Utilisateur supprimé avec succès', 
        type: 'success', 
        isLoading: false,
        autoClose: 3000
      });
      return true;
    } catch (e: any) {
      toast.update(toastId, { 
        render: `Erreur lors de la suppression: ${e.message || 'Inconnue'}`, 
        type: 'error', 
        isLoading: false,
        autoClose: 5000
      });
      return false;
    }
  };

  const handleSaveTicket = async (ticketData: Partial<Ticket>) => {
    if (editingTicket) {
      await updateTicket(editingTicket.id, ticketData);
    } else {
      await createTicket(ticketData);
    }
    setIsModalOpen(false);
  };

  const handleImportTickets = async (importedTickets: Partial<Ticket>[]) => {
    await createMultipleTickets(importedTickets);
  };

  const getTitle = () => {
    if (userRole === 'technician') {
      switch (activeTab) {
        case 'my-tasks': return 'Mes Interventions';
        case 'my-reports': return 'Mes Rapports';
        case 'my-availability': return 'Ma Disponibilité';
        default: return 'Portail Technicien';
      }
    }

    if (userRole === 'coordinator') {
      switch (activeTab) {
        case 'dashboard': return 'Suivi Global';
        case 'tickets': return 'Gestion des Affectations';
        case 'technicians': return 'Disponibilité Équipe';
        default: return 'Portail Coordinateur';
      }
    }

    switch (activeTab) {
      case 'dashboard': return 'Dashboard';
      case 'tickets': return 'Gestion des Tickets';
      case 'technicians': return 'Équipe Technique';
      case 'users': return 'Gestion Utilisateurs';
      case 'reports': return 'Rapports d\'activité';
      default: return 'TechFlow';
    }
  };

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-[2rem] border-2 border-rose-100 shadow-xl max-w-md w-full text-center">
          <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <Shield size={32} />
          </div>
          <h2 className="text-xl font-black text-slate-900 mb-2">Erreur de Connexion</h2>
          <p className="text-slate-500 text-sm mb-6">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="w-full py-4 bg-slate-900 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-all"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans selection:bg-blue-100 selection:text-blue-900">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        userRole={userRole}
        userName={userName}
        onLogout={handleLogout}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      
      <main className="flex-1 lg:ml-64 min-h-screen">
        <Header 
          title={getTitle()} 
          onAddClick={handleOpenNewTicket} 
          onMenuClick={() => setIsSidebarOpen(true)}
          userRole={userRole}
          alertCount={getTotalAlertsCount(userRole === 'technician' ? tickets.filter(t => t.technicianId === userId) : tickets)}
          onAlertClick={() => {
            setShowOnlyAlerts(!showOnlyAlerts);
            if (!showOnlyAlerts) {
              setActiveTab(userRole === 'technician' ? 'my-tasks' : 'tickets');
            }
          }}
        />
        
        {loading ? (
          <div className="flex items-center justify-center h-[calc(100vh-80px)]">
            <div className="flex flex-col items-center gap-4">
              <div className="w-12 h-12 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin"></div>
              <p className="text-slate-500 font-medium font-sans animate-pulse">Initialisation du système...</p>
            </div>
          </div>
        ) : (
          <>
            {(userRole === 'admin' || userRole === 'coordinator') ? (
              <>
                {activeTab === 'dashboard' && <Dashboard stats={stats} tickets={tickets} technicians={technicians} />}
                {activeTab === 'tickets' && (
                  <TicketList 
                    tickets={tickets} 
                    onUpdateStatus={updateTicketStatus} 
                    onEditTicket={handleEditTicket} 
                    onDelete={handleDeleteTicket}
                    onImportTickets={handleImportTickets}
                    userRole={userRole}
                    showOnlyAlerts={showOnlyAlerts}
                  />
                )}
                {activeTab === 'technicians' && (
                  <TechnicianView 
                    technicians={technicians} 
                    users={users}
                    onDelete={handleDeleteTechnician}
                    onUpdate={async (id, data) => {
                      await updateTechnician(id, data);
                      toast.success('Technicien mis à jour');
                    }}
                    onCreate={async (data) => {
                      await createTechnician(data);
                      toast.success('Technicien créé');
                    }}
                  />
                )}
                {activeTab === 'users' && userRole === 'admin' && (
                  <UserManagement 
                    users={users}
                    onCreateUser={createUser}
                    onUpdateUser={updateUser}
                    onDeleteUser={handleDeleteUser}
                  />
                )}
                {activeTab === 'reports' && userRole === 'admin' && <Reports tickets={tickets} technicians={technicians} />}
              </>
            ) : (
              <TechnicianPortal 
                tickets={tickets} 
                technicians={technicians}
                onUpdateStatus={updateTicketStatus} 
                onUpdateTechnicianStatus={updateTechnicianStatus}
                onEditTicket={handleEditTicket} 
                activeTab={activeTab}
                userRole={userRole}
                userId={userId}
                userName={userName}
                showOnlyAlerts={showOnlyAlerts}
              />
            )}
          </>
        )}
      </main>

      <TicketModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleSaveTicket}
        onDelete={handleDeleteTicket}
        ticket={editingTicket}
        technicians={[
          ...technicians,
          ...users.filter(u => u.role === 'technician' && !technicians.some(t => t.id === u.id))
        ]}
        userRole={userRole}
      />
      <ToastContainer aria-label="Notifications" />
    </div>
  );
}

