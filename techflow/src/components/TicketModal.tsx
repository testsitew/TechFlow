import React, { useState, useEffect } from 'react';
import { X, Save, Upload, FileText, Image as ImageIcon, Video, Download, Trash2, UserPlus, MapPin } from 'lucide-react';
import { Ticket, TicketPriority, TicketStatus, UserRole } from '../types';
import { cn } from '../lib/utils';

interface TicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (ticket: Partial<Ticket>) => void;
  onDelete?: (id: string) => void;
  ticket?: Ticket;
  technicians: { id: string, name: string }[];
  userRole?: UserRole;
}

export function TicketModal({ isOpen, onClose, onSave, onDelete, ticket, technicians, userRole }: TicketModalProps) {
  const [formData, setFormData] = useState<Partial<Ticket>>({
    title: '',
    description: '',
    category: 'Installation',
    priority: 'medium',
    status: 'open',
    technicianId: '',
    location: '',
    clientName: '',
    clientPhone: '',
    address: '',
    accountNumber: '',
    latitude: 0,
    longitude: 0,
    clientRequest: '',
    assignmentDate: new Date().toISOString().split('T')[0],
    planningDate: '',
    dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
    attachments: [],
  });

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  useEffect(() => {
    if (ticket) {
      setFormData({
        title: ticket.title || '',
        description: ticket.description || '',
        category: ticket.category || 'Installation',
        priority: ticket.priority || 'medium',
        status: ticket.status || 'open',
        technicianId: ticket.technicianId || '',
        location: ticket.location || '',
        clientName: ticket.clientName || '',
        clientPhone: ticket.clientPhone || '',
        address: ticket.address || '',
        accountNumber: ticket.accountNumber || '',
        latitude: ticket.latitude || 0,
        longitude: ticket.longitude || 0,
        clientRequest: ticket.clientRequest || '',
        assignmentDate: ticket.assignmentDate ? new Date(ticket.assignmentDate).toISOString().split('T')[0] : '',
        planningDate: ticket.planningDate ? new Date(ticket.planningDate).toISOString().slice(0, 16) : '',
        dueDate: ticket.dueDate ? new Date(ticket.dueDate).toISOString().split('T')[0] : '',
        attachments: ticket.attachments || [],
        id: ticket.id,
      });
    } else {
      setFormData({
        title: '',
        description: '',
        category: 'Installation',
        priority: 'medium',
        status: 'open',
        technicianId: technicians[0]?.id || '',
        location: '',
        clientName: '',
        clientPhone: '',
    address: '',
    accountNumber: '',
    latitude: 0,
    longitude: 0,
    clientRequest: '',
        assignmentDate: new Date().toISOString().split('T')[0],
        planningDate: '',
        dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
        attachments: [],
      });
    }
    setShowConfirmDelete(false);
  }, [ticket, technicians, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    // Auto-calculate due date to 72h (3 days) after assignment
    if (name === 'assignmentDate' && value) {
      const date = new Date(value);
      date.setDate(date.getDate() + 3);
      const dueDate = date.toISOString().split('T')[0];
      setFormData(prev => ({ ...prev, assignmentDate: value, dueDate }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 800000) { // ~800KB limit for Firestore docs (1MB limit total)
        alert("Le fichier est trop volumineux (max 800Ko). Pour des fichiers plus gros, une configuration de stockage cloud (comme Firebase Storage) est nécessaire.");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const type = file.type.includes('image') ? 'image' : file.type.includes('video') ? 'video' : 'pdf';
        const newAttachment = {
          name: file.name,
          url: reader.result as string,
          type: type as 'image' | 'video' | 'pdf'
        };
        setFormData(prev => ({
          ...prev,
          attachments: [...(prev.attachments || []), newAttachment]
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center sm:p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative bg-white w-full h-full sm:h-auto sm:max-w-4xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col sm:max-h-[90vh] animate-in zoom-in-95 duration-200">
        <div className="p-4 sm:p-6 border-b-2 border-slate-50 flex items-center justify-between bg-white sticky top-0 z-10">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              {ticket ? 'Modifier l’Intervention' : 'Nouvelle Intervention'}
            </h2>
            <p className="text-[10px] sm:text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">
              {formData.id ? `Ticket #${formData.id}` : 'Remplissez les détails ci-dessous'}
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
            <X size={24} className="text-slate-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-8 overflow-y-auto space-y-6 sm:space-y-8">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            className="hidden" 
            accept="image/*,video/*,.pdf"
          />
          {/* Section: Informations de base */}
          <section className="space-y-4">
            <h3 className="text-xs font-black text-blue-600 uppercase tracking-[0.2em]">Informations du Ticket</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700">Titre de l'intervention</label>
                <input
                  required
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  disabled={userRole === 'technician'}
                  placeholder="Ex: Installation Fibre Optique"
                  className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-blue-500 focus:bg-white outline-none transition-all font-medium disabled:opacity-60 disabled:cursor-not-allowed"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700">Catégorie</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  disabled={userRole === 'technician'}
                  className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-blue-500 focus:bg-white outline-none transition-all font-bold appearance-none disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <option value="Installation">Installation</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="Désinstallation">Désinstallation</option>
                  <option value="Internet">Internet</option>
                  <option value="Autre">Autre</option>
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700">Description</label>
              <textarea
                required
                name="description"
                value={formData.description}
                onChange={handleChange}
                disabled={userRole === 'technician'}
                rows={3}
                placeholder="Détails de l'intervention..."
                className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-blue-500 focus:bg-white outline-none transition-all font-medium disabled:opacity-60 disabled:cursor-not-allowed"
              />
            </div>
          </section>

          {/* Section: Client */}
          <section className="space-y-4 bg-slate-50/50 p-6 rounded-2xl border-2 border-dashed border-slate-200">
            <h3 className="text-xs font-black text-rose-600 uppercase tracking-[0.2em]">Informations Client</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700">Nom du Client</label>
                <input
                  required
                  name="clientName"
                  value={formData.clientName}
                  onChange={handleChange}
                  disabled={userRole === 'technician'}
                  placeholder="Nom Complet"
                  className="w-full px-4 py-3 bg-white border-2 border-slate-100 rounded-xl focus:border-rose-500 outline-none transition-all font-medium disabled:opacity-60 disabled:cursor-not-allowed"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700">Téléphone</label>
                <input
                  required
                  name="clientPhone"
                  value={formData.clientPhone}
                  onChange={handleChange}
                  disabled={userRole === 'technician'}
                  placeholder="06 -- -- -- --"
                  className="w-full px-4 py-3 bg-white border-2 border-slate-100 rounded-xl focus:border-rose-500 outline-none transition-all font-medium disabled:opacity-60 disabled:cursor-not-allowed"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700">Adresse</label>
                <input
                  required
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  disabled={userRole === 'technician'}
                  placeholder="Adresse complète du client"
                  className="w-full px-4 py-3 bg-white border-2 border-slate-100 rounded-xl focus:border-rose-500 outline-none transition-all font-medium disabled:opacity-60 disabled:cursor-not-allowed"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700">Numéro de Compte</label>
                <input
                  name="accountNumber"
                  value={formData.accountNumber}
                  onChange={handleChange}
                  disabled={userRole === 'technician'}
                  placeholder="Ex: ACC-12345"
                  className="w-full px-4 py-3 bg-white border-2 border-slate-100 rounded-xl focus:border-rose-500 outline-none transition-all font-medium disabled:opacity-60 disabled:cursor-not-allowed"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">Position GPS (Latitude Y)</label>
                  {formData.latitude && formData.longitude && (
                    <a 
                      href={`https://www.google.com/maps/search/?api=1&query=${formData.latitude},${formData.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline flex items-center gap-1"
                    >
                      <MapPin size={12} />
                      Voir sur Maps
                    </a>
                  )}
                </div>
                <input
                  type="number"
                  step="any"
                  name="latitude"
                  value={formData.latitude}
                  onChange={handleChange}
                  disabled={userRole === 'technician'}
                  placeholder="Ex: 36.8065"
                  className="w-full px-4 py-3 bg-white border-2 border-slate-100 rounded-xl focus:border-rose-500 outline-none transition-all font-medium disabled:opacity-60 disabled:cursor-not-allowed"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700">Position GPS (Longitude X)</label>
                <input
                  type="number"
                  step="any"
                  name="longitude"
                  value={formData.longitude}
                  onChange={handleChange}
                  disabled={userRole === 'technician'}
                  placeholder="Ex: 10.1815"
                  className="w-full px-4 py-3 bg-white border-2 border-slate-100 rounded-xl focus:border-rose-500 outline-none transition-all font-medium disabled:opacity-60 disabled:cursor-not-allowed"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700">Demande du Client</label>
              <textarea
                name="clientRequest"
                value={formData.clientRequest}
                onChange={handleChange}
                disabled={userRole === 'technician'}
                rows={2}
                placeholder="Ce que le client a spécifié..."
                className="w-full px-4 py-3 bg-white border-2 border-slate-100 rounded-xl focus:border-rose-500 outline-none transition-all font-medium disabled:opacity-60 disabled:cursor-not-allowed"
              />
            </div>
          </section>

          {/* Section: Affectation & Dates */}
          <section className="space-y-4 p-6 bg-amber-50/50 rounded-2xl border-2 border-amber-100">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-amber-500 rounded-lg text-white">
                <UserPlus size={18} />
              </div>
              <h3 className="text-xs font-black text-amber-600 uppercase tracking-[0.2em]">Affectation & Planification</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700">Technicien</label>
                <select
                  name="technicianId"
                  value={formData.technicianId}
                  onChange={handleChange}
                  disabled={userRole === 'technician'}
                  className="w-full px-4 py-3 bg-white border-2 border-slate-200 rounded-xl font-bold appearance-none disabled:opacity-60 text-slate-700 focus:border-amber-500 outline-none"
                >
                  <option value="">Sélectionner un technicien</option>
                  {technicians.map(tech => (
                    <option key={tech.id} value={tech.id}>{tech.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700">Priorité d'intervention</label>
                <select
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                  disabled={userRole === 'technician'}
                  className="w-full px-4 py-3 bg-white border-2 border-slate-200 rounded-xl font-bold appearance-none disabled:opacity-60 text-slate-700 focus:border-amber-500 outline-none"
                >
                  <option value="low">Basse</option>
                  <option value="medium">Moyenne</option>
                  <option value="high">Haute</option>
                  <option value="critical">Critique</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700">Statut actuel</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-white border-2 border-slate-200 rounded-xl font-bold appearance-none focus:border-blue-500 outline-none transition-all text-slate-700"
                >
                  <option value="open">Ouvert / À traiter</option>
                  <option value="in_progress">En cours d'intervention</option>
                  <option value="completed">Terminé / Clôturé</option>
                  <option value="cancelled">Annulé</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700">Date d'affectation</label>
                <input
                  type="date"
                  name="assignmentDate"
                  value={formData.assignmentDate}
                  onChange={handleChange}
                  disabled={userRole === 'technician'}
                  className="w-full px-4 py-3 bg-white border-2 border-slate-200 rounded-xl outline-none font-bold disabled:opacity-60 text-slate-700"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700">Date et Heure de planification</label>
                <input
                  type="datetime-local"
                  name="planningDate"
                  value={formData.planningDate}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-white border-2 border-slate-200 rounded-xl outline-none font-bold text-slate-700 focus:border-amber-500"
                  min={formData.assignmentDate ? `${formData.assignmentDate}T00:00` : undefined}
                  max={formData.dueDate ? `${formData.dueDate}T23:59` : undefined}
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700">Date prévue de clôture (72h par défaut)</label>
                <input
                  type="date"
                  name="dueDate"
                  value={formData.dueDate}
                  onChange={handleChange}
                  disabled={userRole === 'technician'}
                  className="w-full px-4 py-3 bg-white border-2 border-slate-200 rounded-xl outline-none font-bold disabled:opacity-60 text-slate-700"
                />
              </div>
            </div>
          </section>

          {/* Section: Pièces Jointes */}
          <section className="space-y-4">
            <h3 className="text-xs font-black text-emerald-600 uppercase tracking-[0.2em]">Documents & Multimédia</h3>
            <div className="grid grid-cols-3 gap-4">
              <div onClick={() => fileInputRef.current?.click()} className="p-4 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center gap-2 hover:border-blue-400 hover:bg-blue-50 transition-all cursor-pointer group">
                <ImageIcon className="text-slate-300 group-hover:text-blue-500 transition-colors" size={24} />
                <span className="text-[10px] font-black uppercase text-slate-400 group-hover:text-blue-600">Ajouter Image</span>
              </div>
              <div onClick={() => fileInputRef.current?.click()} className="p-4 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center gap-2 hover:border-rose-400 hover:bg-rose-50 transition-all cursor-pointer group">
                <Video className="text-slate-300 group-hover:text-rose-500 transition-colors" size={24} />
                <span className="text-[10px] font-black uppercase text-slate-400 group-hover:text-rose-600">Ajouter Vidéo</span>
              </div>
              <div onClick={() => fileInputRef.current?.click()} className="p-4 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center gap-2 hover:border-emerald-400 hover:bg-emerald-50 transition-all cursor-pointer group">
                <FileText className="text-slate-300 group-hover:text-emerald-500 transition-colors" size={24} />
                <span className="text-[10px] font-black uppercase text-slate-400 group-hover:text-emerald-600">Ajouter PDF</span>
              </div>
            </div>

            {formData.attachments && formData.attachments.length > 0 && (
              <div className="flex flex-wrap gap-4 mt-6">
                {formData.attachments.map((att, i) => (
                  <div key={i} className="group relative flex flex-col items-center gap-2 p-3 bg-slate-50 border-2 border-slate-100 rounded-2xl transition-all hover:bg-white hover:border-blue-200">
                    <button 
                      type="button" 
                      onClick={() => setFormData(prev => ({ ...prev, attachments: prev.attachments?.filter((_, idx) => idx !== i) }))} 
                      className="absolute -top-2 -right-2 p-1.5 bg-rose-500 text-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity z-10"
                    >
                      <X size={12} />
                    </button>
                    {att.type === 'image' ? (
                      <div className="w-20 h-20 rounded-xl overflow-hidden shadow-inner bg-slate-200">
                        <img src={att.url} alt={att.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      </div>
                    ) : att.type === 'video' ? (
                      <div className="w-20 h-20 rounded-xl bg-rose-100 flex items-center justify-center text-rose-500">
                        <Video size={32} />
                      </div>
                    ) : (
                      <div className="w-20 h-20 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-500">
                        <FileText size={32} />
                      </div>
                    )}
                    <span className="text-[10px] font-bold text-slate-500 truncate w-20 text-center">{att.name}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </form>

          <div className="p-4 sm:p-6 border-t-2 border-slate-50 bg-white flex flex-wrap items-center justify-end gap-3 sm:gap-4 sticky bottom-0 z-10 shadow-[0_-10px_20px_rgba(241,245,249,0.5)]">
          {ticket && onDelete && (
            <div className="flex items-center gap-2">
              {showConfirmDelete ? (
                <>
                  <span className="text-[10px] font-black text-rose-500 uppercase tracking-tighter animate-pulse">Confirmer ?</span>
                  <button
                    onClick={async () => {
                      console.log('[DEBUG] TicketModal: Deletion confirmed for ticket', ticket.id);
                      const success = await (onDelete as any)(ticket.id);
                      if (success !== false) {
                        onClose();
                      }
                    }}
                    type="button"
                    className="px-4 py-3 bg-rose-500 text-white rounded-xl text-xs sm:text-sm font-black transition-all uppercase tracking-widest"
                  >
                    Oui
                  </button>
                  <button
                    onClick={() => setShowConfirmDelete(false)}
                    type="button"
                    className="px-4 py-3 bg-slate-100 text-slate-500 rounded-xl text-xs sm:text-sm font-black transition-all uppercase tracking-widest"
                  >
                    Non
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setShowConfirmDelete(true)}
                  type="button"
                  className="px-4 sm:px-6 py-3 rounded-xl text-xs sm:text-sm font-black text-rose-500 hover:bg-rose-50 transition-all uppercase tracking-widest flex items-center gap-2"
                >
                  <Trash2 size={18} />
                  Supprimer
                </button>
              )}
            </div>
          )}
          <div className="flex-1"></div>
          <button
            onClick={onClose}
            type="button"
            className="px-4 sm:px-6 py-3 rounded-xl text-xs sm:text-sm font-black text-slate-500 hover:bg-slate-50 transition-all uppercase tracking-widest"
          >
            Annuler
          </button>
          <button
            onClick={handleSubmit}
            className="px-6 sm:px-8 py-3 bg-slate-900 text-white rounded-xl text-xs sm:text-sm font-black shadow-xl shadow-slate-900/20 hover:bg-slate-800 transition-all flex items-center justify-center gap-2 uppercase tracking-widest"
          >
            <Save size={18} />
            {ticket ? 'Sauvegarder' : 'Créer'}
          </button>
        </div>
      </div>
    </div>
  );
}
