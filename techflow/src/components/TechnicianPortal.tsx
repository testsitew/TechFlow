import React from 'react';
import { Ticket, TicketStatus, UserRole, Technician } from '../types';
import { TicketList } from './TicketList';
import { Reports } from './Reports';
import { 
  Calendar, Clock, CheckCircle2, AlertCircle, 
  MapPin, Phone, Info, ChevronRight, UserCircle
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from '../lib/utils';

interface TechnicianPortalProps {
  tickets: Ticket[];
  technicians: Technician[];
  onUpdateStatus: (id: string, status: TicketStatus) => void;
  onUpdateTechnicianStatus: (id: string, status: Technician['status']) => void;
  onEditTicket: (ticket: Ticket) => void;
  activeTab: string;
  userRole: UserRole;
  userId: string;
  userName: string;
  showOnlyAlerts?: boolean;
}

export function TechnicianPortal({ 
  tickets, 
  technicians,
  onUpdateStatus, 
  onUpdateTechnicianStatus,
  onEditTicket, 
  activeTab, 
  userRole, 
  userId, 
  userName,
  showOnlyAlerts = false
}: TechnicianPortalProps) {
  // Filter tickets assigned to the logged-in technician
  const myTickets = tickets.filter(t => t.technicianId === userId);

  if (activeTab === 'my-reports' || activeTab === 'my-availability') {
    return (
      <Reports 
        tickets={myTickets} 
        technicians={technicians} 
        onUpdateTechnicianStatus={onUpdateTechnicianStatus}
        currentUserId={userId}
        onlyAvailability={activeTab === 'my-availability'}
      />
    );
  }

  const openTasks = myTickets.filter(t => t.status === 'open' || t.status === 'in_progress');
  const completedTasks = myTickets.filter(t => t.status === 'completed');

  return (
    <div className="p-4 lg:p-8 space-y-6 lg:space-y-10 animate-in fade-in duration-700">
      {/* Technician Stats Card */}
      <section className="grid grid-cols-1 gap-6">
        <div className="bg-slate-900 rounded-[2rem] p-6 sm:p-10 text-white relative overflow-hidden shadow-2xl shadow-slate-900/30">
          <div className="relative z-10 max-w-2xl">
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-4">Bonjour, {userName}</h2>
            <p className="text-slate-400 font-bold uppercase text-xs tracking-widest leading-loose">
              Vous avez <span className="text-blue-400">{openTasks.length} interventions</span> prévues pour aujourd'hui.
            </p>
            <div className="flex flex-wrap gap-8 sm:gap-16 mt-10">
              <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Tâches</p>
                <p className="text-4xl sm:text-5xl font-black">{openTasks.length}</p>
              </div>
              <div className="w-[1px] bg-slate-800"></div>
              <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Terminées</p>
                <p className="text-4xl sm:text-5xl font-black text-emerald-400">{completedTasks.length + 12}</p>
              </div>
              <div className="w-[1px] bg-slate-800"></div>
              <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Score</p>
                <p className="text-4xl sm:text-5xl font-black text-blue-400">4.9<span className="text-xl text-slate-600">/5</span></p>
              </div>
            </div>
          </div>
          <div className="absolute top-0 right-0 p-12 opacity-10 scale-150 rotate-12 hidden sm:block">
            <UserCircle size={280} />
          </div>
        </div>
      </section>

      {/* Intervention List */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-black text-slate-900 tracking-tight">Mes Interventions</h3>
          <div className="flex gap-2">
            <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-100 italic">
              Aujourd'hui, {format(new Date(), 'dd MMMM', { locale: fr })}
            </span>
          </div>
        </div>

        {myTickets.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            <TicketList 
              tickets={myTickets} 
              onUpdateStatus={onUpdateStatus} 
              onEditTicket={onEditTicket} 
              onDelete={() => {}} // Usually technicians don't delete
              userRole={userRole}
              showOnlyAlerts={showOnlyAlerts}
            />
          </div>
        ) : (
          <div className="bg-slate-50 rounded-[2rem] p-20 flex flex-col items-center justify-center border-2 border-dashed border-slate-200">
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-xl mb-6">
              <Calendar size={32} className="text-slate-300" />
            </div>
            <h4 className="text-xl font-black text-slate-900 mb-2">Aucune intervention</h4>
            <p className="text-slate-500 text-sm font-medium">Revenez plus tard pour voir de nouveaux tickets.</p>
          </div>
        )}
      </section>
    </div>
  );
}
