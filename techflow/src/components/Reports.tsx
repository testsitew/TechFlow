import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, AreaChart, Area
} from 'recharts';
import { Download, FileText, TrendingUp, Users, Clock, CheckCircle, Activity, Coffee, Briefcase, Moon } from 'lucide-react';
import { cn } from '../lib/utils';
import { Ticket, Technician } from '../types';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'react-toastify';

interface ReportsProps {
  tickets: Ticket[];
  technicians: Technician[];
  onUpdateTechnicianStatus?: (id: string, status: Technician['status']) => void;
  currentUserId?: string;
  onlyAvailability?: boolean;
}

export function Reports({ tickets, technicians, onUpdateTechnicianStatus, currentUserId, onlyAvailability }: ReportsProps) {
  const completedTickets = tickets.filter(t => t.status === 'completed');
  const completionRate = tickets.length > 0 ? Math.round((completedTickets.length / tickets.length) * 100) : 0;
  
  const currentTech = technicians.find(t => t.id === currentUserId);
  
  const handleExportPDF = () => {
    try {
      const doc = new jsPDF();
      
      // Header
      doc.setFontSize(20);
      doc.text('Rapport Global des Interventions', 14, 22);
      doc.setFontSize(10);
      doc.text(`Généré le : ${format(new Date(), 'dd MMMM yyyy HH:mm', { locale: fr })}`, 14, 30);
      
      // Stats Summary
      doc.setFontSize(14);
      doc.text('Résumé des Performances', 14, 45);
      doc.setFontSize(10);
      doc.text(`Taux de Complétion : ${completionRate}%`, 14, 55);
      doc.text(`Nombre Total d'Interventions : ${tickets.length}`, 14, 60);
      doc.text(`Interventions Terminées : ${completedTickets.length}`, 14, 65);
      
      // Table Data
      const tableData = tickets.map(t => {
        let dateStr = 'N/A';
        try {
          if (t.createdAt) {
            dateStr = format(new Date(t.createdAt), 'dd/MM/yyyy');
          }
        } catch (e) {
          console.warn('Date parsing failed', e);
        }

        return [
          (t.id || '').slice(-6),
          t.clientName || 'N/A',
          t.category || 'N/A',
          t.technicianId ? (technicians.find(te => te.id === t.technicianId)?.name || t.technicianId) : 'Non assigné',
          t.status === 'completed' ? 'Terminé' : t.status === 'in_progress' ? 'En cours' : 'Ouvert',
          dateStr
        ];
      });

      // Use autoTable. It expects the doc as first argument.
      (autoTable as any)(doc, {
        startY: 75,
        head: [['ID', 'Client', 'Catégorie', 'Technicien', 'Statut', 'Date']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [15, 23, 42] },
        styles: { fontSize: 8 }
      });
      
      doc.save(`rapport-interventions-${format(new Date(), 'yyyy-MM-dd')}.pdf`);
      toast.success('Rapport exporté avec succès');
    } catch (error) {
      console.error('Export failed', error);
      toast.error('Erreur lors de l\'exportation du PDF');
    }
  };

  // Stats by technician
  const techStats = (technicians || []).map(tech => {
    const techTickets = tickets.filter(t => t.technicianId === tech.id);
    return {
      name: (tech.name || 'Inconnu').split(' ')[0],
      total: techTickets.length,
      completed: techTickets.filter(t => t.status === 'completed').length,
    };
  });

  const categoryData = [
    { name: 'Installation', count: tickets.filter(t => t.category === 'Installation').length },
    { name: 'Maintenance', count: tickets.filter(t => t.category === 'Maintenance').length },
    { name: 'Désinstallation', count: tickets.filter(t => t.category === 'Désinstallation').length },
    { name: 'Internet', count: tickets.filter(t => t.category === 'Internet').length },
  ];

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-700">
      {/* Availability Section for Technicians */}
      {currentTech && onUpdateTechnicianStatus && (
        <div className="bg-white rounded-[2rem] border-2 border-slate-100 p-8 shadow-xl shadow-slate-200/50">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="md:w-1/3">
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-2">Ma Disponibilité</h3>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest leading-loose">
                Mise à jour en temps réel pour la coordination
              </p>
              {currentTech?.status === 'active' && (
                <div className="mt-4 p-4 bg-emerald-50 border-2 border-emerald-100 rounded-2xl">
                  <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Status Actuel</p>
                  <p className="text-xs font-bold text-emerald-700 leading-tight">Vous êtes disponible pour de nouvelles interventions.</p>
                </div>
              )}
            </div>
            
            <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { id: 'active', label: 'Actif', icon: Activity, color: 'text-emerald-500' },
                { id: 'busy', label: 'Occupé', icon: Briefcase, color: 'text-rose-500' },
                { id: 'on_break', label: 'Pause', icon: Coffee, color: 'text-amber-500' },
                { id: 'on_leave', label: 'Congé', icon: Moon, color: 'text-slate-400' }
              ].map((status) => (
                <button
                  key={status.id}
                  onClick={() => onUpdateTechnicianStatus(currentUserId!, status.id as any)}
                  className={cn(
                    "flex flex-col items-center justify-center p-6 rounded-2xl border-2 transition-all gap-2",
                    currentTech?.status === status.id 
                      ? "border-blue-500 bg-blue-50 shadow-lg shadow-blue-100" 
                      : "border-slate-50 bg-slate-50 hover:border-slate-200"
                  )}
                >
                  <status.icon className={cn("w-6 h-6", currentTech?.status === status.id ? "text-blue-600" : status.color)} />
                  <span className={cn("text-[10px] font-black uppercase tracking-widest", currentTech?.status === status.id ? "text-blue-600" : "text-slate-400")}>
                    {status.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {!onlyAvailability && (
        <>
          <div className="flex items-center justify-between pb-6 border-b-2 border-slate-100">
        <div>
          <h2 className="text-xl font-black text-slate-800 tracking-tight">Rapports d'Activité</h2>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Analyse des performances et statistiques</p>
        </div>
        <button 
          onClick={handleExportPDF}
          className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 rounded-2xl transition-all shadow-lg shadow-slate-900/10 text-xs font-black uppercase tracking-widest"
        >
          <Download size={16} />
          Exporter Rapport Global (PDF)
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border-2 border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
            <CheckCircle size={24} />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Taux de Complétion</p>
            <p className="text-2xl font-black text-slate-900">{completionRate}%</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border-2 border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center">
            <Clock size={24} />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Délai Moyen</p>
            <p className="text-2xl font-black text-slate-900">1.8 Jours</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border-2 border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Satisfaction Client</p>
            <p className="text-2xl font-black text-slate-900">4.8/5</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-[2.5rem] border-2 border-slate-100">
          <h3 className="text-lg font-black text-slate-800 mb-8 tracking-tight">Performance par Technicien</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={techStats}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10, fontWeight: 800 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10 }} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="total" name="Total Tickets" fill="#0ea5e9" radius={[4, 4, 0, 0]} barSize={24} />
                <Bar dataKey="completed" name="Terminés" fill="#10b981" radius={[4, 4, 0, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] border-2 border-slate-100">
          <h3 className="text-lg font-black text-slate-800 mb-8 tracking-tight">Volume par Catégorie</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={categoryData}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10, fontWeight: 800 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10 }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Area type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={4} fillOpacity={1} fill="url(#colorCount)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border-2 border-slate-100 overflow-hidden">
        <div className="p-8 border-b-2 border-slate-50 flex items-center justify-between">
          <h3 className="text-lg font-black text-slate-800 tracking-tight">Historique des Interventions</h3>
          <div className="flex gap-2">
             <button 
               onClick={handleExportPDF}
               className="p-2 hover:bg-slate-50 rounded-xl transition-colors border-2 border-transparent hover:border-slate-100"
               title="Exporter en PDF"
             >
               <Download size={18} className="text-slate-400" />
             </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">ID</th>
                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Client</th>
                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Technicien</th>
                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Date</th>
                <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-slate-50">
              {completedTickets.slice(0, 5).map(ticket => (
                <tr key={ticket.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-8 py-4 font-black text-xs text-blue-600">#{ticket.id}</td>
                  <td className="px-8 py-4 font-bold text-xs text-slate-800">{ticket.clientName}</td>
                  <td className="px-8 py-4 text-xs font-bold text-slate-600">{ticket.technicianId}</td>
                  <td className="px-8 py-4 text-xs font-bold text-slate-500">22 Mars 2024</td>
                  <td className="px-8 py-4">
                    <span className="px-2 py-1 bg-emerald-50 text-emerald-600 text-[9px] font-black uppercase rounded-lg border-2 border-emerald-100">Terminé</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
        </>
      )}
    </div>
  );
}
