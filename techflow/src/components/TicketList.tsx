import React, { useState } from 'react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { 
  MoreHorizontal, MapPin, Calendar, Clock,
  Phone, UserCircle2, Info, Download, Trash2, Edit2, UserPlus, AlertTriangle
} from 'lucide-react';
import { differenceInHours, isAfter } from 'date-fns';
import { Ticket, TicketStatus, TicketPriority, UserRole } from '../types';
import { cn } from '../lib/utils';
import { ExcelImport } from './ExcelImport';
import { getTicketAlerts } from '../lib/alerts';

interface TicketListProps {
  tickets: Ticket[];
  onUpdateStatus: (id: string, status: TicketStatus) => void;
  onEditTicket: (ticket: Ticket) => void;
  onDelete: (id: string) => void;
  onImportTickets?: (tickets: Partial<Ticket>[]) => Promise<void>;
  userRole?: UserRole;
  showOnlyAlerts?: boolean;
}

export function TicketList({ tickets, onUpdateStatus, onEditTicket, onDelete, onImportTickets, userRole, showOnlyAlerts }: TicketListProps) {
  const [filter, setFilter] = useState('Tous');
  const [expandedAlerts, setExpandedAlerts] = useState<Record<string, boolean>>({});

  const toggleAlerts = (ticketId: string) => {
    setExpandedAlerts(prev => ({ ...prev, [ticketId]: !prev[ticketId] }));
  };

  const getPriorityStyles = (priority: TicketPriority) => {
    switch (priority) {
      case 'critical': return 'bg-rose-100 text-rose-700 border-rose-200 shadow-sm shadow-rose-100';
      case 'high': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'medium': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'low': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const filteredTickets = tickets.filter(t => {
    if (showOnlyAlerts && getTicketAlerts(t).length === 0) return false;
    if (filter === 'Tous') return true;
    return t.category === filter;
  });

  return (
    <div className="p-4 lg:p-8 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-2 pb-4 border-b-2 border-slate-100">
        <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0 w-full sm:w-auto -mx-4 px-4 sm:mx-0 sm:px-0 no-scrollbar items-center">
          {showOnlyAlerts && (
            <div className="flex items-center gap-2 bg-rose-500 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest mr-2 animate-in slide-in-from-left-4">
              <AlertTriangle size={12} />
              Filtre: Alertes
            </div>
          )}
          {['Tous', 'Installation', 'Maintenance', 'Internet', 'Désinstallation'].map((f) => (
            <button 
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-4 py-2 rounded-xl text-[10px] sm:text-xs font-black uppercase tracking-tighter transition-all whitespace-nowrap",
                filter === f ? "bg-slate-900 border-2 border-slate-900 shadow-lg shadow-slate-900/10 text-white" : "text-slate-500 hover:text-slate-800 hover:bg-white border-2 border-transparent"
              )}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3 self-end sm:self-auto">
          {userRole !== 'technician' && onImportTickets && (
            <ExcelImport onImport={onImportTickets} />
          )}
          <div className="text-[10px] uppercase font-black tracking-widest text-slate-400 bg-white px-4 py-2 rounded-xl border-2 border-slate-200">
            {filteredTickets.length} Résultat{filteredTickets.length > 1 ? 's' : ''}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:gap-6">
        {filteredTickets.map((ticket) => (
          <div 
            key={ticket.id} 
            className={cn(
              "group bg-white rounded-[2rem] border-2 border-slate-100 p-5 sm:p-6 flex flex-col md:flex-row items-center justify-between gap-6 hover:shadow-2xl transition-all cursor-default relative overflow-hidden",
              getTicketAlerts(ticket).length > 0 ? "border-rose-100 bg-rose-50/20" : "hover:border-amber-200"
            )}
          >
            <div className="flex-1">
              {/* Badges Row - Matches Capture exactly */}
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <div className={cn(
                  "px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border-2 transition-all shadow-sm",
                  ticket.priority === 'critical' ? "bg-rose-50 border-rose-100 text-rose-600" :
                  ticket.priority === 'high' ? "bg-orange-50 border-orange-100 text-orange-600" :
                  "bg-blue-50 border-blue-100 text-blue-600"
                )}>
                  {ticket.priority}
                </div>
                <div className="px-3 py-1 bg-slate-50 border-2 border-slate-100 rounded-lg text-[9px] font-black text-slate-400 font-mono">
                  #{ticket.id}
                </div>
                <div className="px-3 py-1 bg-blue-50 border-2 border-blue-100 rounded-lg text-[9px] font-black text-blue-600 uppercase tracking-widest">
                  FIX BOX
                </div>
              </div>
              
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-none uppercase">
                    N° {ticket.id.slice(-8).toUpperCase()}
                  </h4>
                  {ticket.planningDate && (
                    <span className="text-amber-500 font-black text-xl">
                      : PLANIFIÉ ({format(new Date(ticket.planningDate), "dd/MM 'À' HH:mm", { locale: fr })})
                    </span>
                  )}
                  {getTicketAlerts(ticket).length > 0 && (
                    <button 
                      onClick={() => toggleAlerts(ticket.id)}
                      className="flex items-center gap-1.5 px-3 py-1 bg-rose-500 text-white rounded-full text-[9px] font-black uppercase tracking-widest animate-bounce shadow-lg shadow-rose-200 hover:scale-105 transition-transform"
                    >
                      <AlertTriangle size={12} />
                      Alertes ({getTicketAlerts(ticket).length})
                    </button>
                  )}
                </div>
                
                {/* Expandable Alert Details */}
                {expandedAlerts[ticket.id] && (
                  <div className="mt-4 space-y-2">
                    {getTicketAlerts(ticket).map(alert => (
                      <div 
                        key={alert.id}
                        className={cn(
                          "flex items-center gap-3 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border-2 animate-in slide-in-from-top-2",
                          alert.color === 'rose' ? "bg-rose-50 text-rose-600 border-rose-100" : "bg-orange-50 text-orange-600 border-orange-100"
                        )}
                      >
                        <AlertTriangle size={14} />
                        {alert.message}
                      </div>
                    ))}
                  </div>
                )}

                {!ticket.planningDate && (
                  <div className="flex items-center gap-2 mt-2">
                    <div className="w-2 h-2 rounded-full bg-slate-200 animate-pulse" />
                    <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest italic">Attente planification</p>
                  </div>
                )}
              </div>
            </div>

            {/* Actions remain accessible but minimal */}
            <div className="flex items-center gap-2">
              <button 
                onClick={() => onEditTicket(ticket)}
                className="p-3 bg-slate-50 hover:bg-amber-50 text-slate-400 hover:text-amber-600 rounded-2xl border-2 border-slate-100 hover:border-amber-200 transition-all shadow-sm group/edit"
                title="Saisir la date de planification"
              >
                <Calendar size={18} className="group-hover/edit:scale-110 transition-transform" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
