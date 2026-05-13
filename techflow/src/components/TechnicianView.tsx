import React from 'react';
import { Mail, Shield, User as UserIcon, Plus, Trash2, Edit2, X, Save, Lock, Key } from 'lucide-react';
import { Technician, User } from '../types';
import { cn } from '../lib/utils';

interface TechnicianViewProps {
  technicians: Technician[];
  users: User[];
  onDelete?: (id: string) => void;
  onUpdate?: (id: string, tech: Partial<Technician>) => void;
  onCreate?: (tech: Partial<Technician>) => void;
}

export function TechnicianView({ technicians, users, onDelete, onUpdate, onCreate }: TechnicianViewProps) {
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingTech, setEditingTech] = React.useState<Technician | null>(null);
  const [formData, setFormData] = React.useState<any>({
    name: '',
    email: '',
    specialty: '',
    status: 'active',
    username: '',
    password: ''
  });

  const [showConfirmDelete, setShowConfirmDelete] = React.useState(false);

  const handleOpenModal = (tech?: Technician) => {
    if (tech) {
      setEditingTech(tech);
      const user = users.find(u => u.id === tech.id);
      setFormData({
        name: tech.name || '',
        email: tech.email || '',
        specialty: tech.specialty || '',
        status: tech.status || 'active',
        username: user?.username || '',
        password: user?.password || ''
      });
    } else {
      setEditingTech(null);
      setFormData({ name: '', email: '', specialty: '', status: 'active', username: '', password: '' });
    }
    setShowConfirmDelete(false);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingTech) {
        await onUpdate?.(editingTech.id, formData);
      } else {
        await onCreate?.(formData);
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error('Submit error:', error);
    }
  };

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-700">
      <div className="flex items-center justify-between pb-6 border-b-2 border-slate-100">
        <div>
          <h2 className="text-xl font-black text-slate-800 tracking-tight">Gestion de l'Équipe</h2>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">{technicians.length} Techniciens actifs</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 rounded-2xl transition-all shadow-lg shadow-slate-900/10 text-xs font-black uppercase tracking-widest"
        >
          <Plus size={16} />
          Nouveau Technicien
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {technicians.map((tech) => (
          <div key={tech.id} className="bg-white rounded-2xl border-2 border-slate-200 p-8 hover:shadow-2xl hover:border-blue-300 transition-all group relative overflow-hidden">
            <div className="flex items-start justify-between mb-8">
              <div className="flex items-center gap-2">
                <div>
                  <h4 className="text-xl font-black text-slate-900 tracking-tight leading-tight">{tech.name}</h4>
                  <p className="text-xs text-blue-500 font-black uppercase tracking-widest mt-1">{tech.specialty}</p>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className={cn(
                  "px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border-2",
                  tech.status === 'active' ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-amber-50 text-amber-700 border-amber-100"
                )}>
                  {tech.status === 'active' ? 'Disponible' : tech.status.replace('_', ' ')}
                </span>
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleOpenModal(tech)}
                    className="p-3 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-xl transition-all border-2 border-blue-100 shadow-sm flex items-center gap-2 group/btn"
                    title="Modifier"
                  >
                    <Edit2 size={16} className="group-hover/btn:rotate-12 transition-transform" />
                    <span className="text-[10px] font-black uppercase tracking-widest hidden sm:inline">Modifier</span>
                  </button>
                </div>
              </div>
            </div>
            {/* ... stats ... */}
            <div className="space-y-4 mb-8">
              <div className="flex items-center gap-3 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors">
                <div className="p-2 bg-slate-50 rounded-lg group-hover:bg-blue-50 transition-colors">
                  <Mail size={16} className="text-slate-400 group-hover:text-blue-500" />
                </div>
                {tech.email}
              </div>
              <div className="flex items-center gap-3 text-xs font-bold text-slate-500">
                <div className="p-2 bg-slate-50 rounded-lg">
                  <Shield size={16} className="text-slate-400" />
                </div>
                Matricule Technique: <span className="text-slate-900 font-mono">{tech.id.slice(-8)}</span>
              </div>
            </div>

            {/* Credentials Section */}
            <div className="mb-8 p-5 bg-blue-50/30 rounded-[2rem] border-2 border-blue-50 space-y-4">
              <div className="flex items-center justify-between">
                <div className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Accès Compte</div>
                <div className="p-1 px-2 bg-blue-500 text-white text-[8px] font-black uppercase rounded-lg">Actif</div>
              </div>
              {(() => {
                const user = users.find(u => u.id === tech.id);
                return (
                  <div className="grid grid-cols-1 gap-2">
                    <div className="flex items-center justify-between bg-white/60 p-2 px-3 rounded-xl border border-blue-100/50">
                      <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500">
                        <UserIcon size={12} className="text-blue-400" />
                        <span>Identifiant:</span>
                      </div>
                      <span className="text-xs font-black text-slate-900">{user?.username || 'Non défini'}</span>
                    </div>
                    <div className="flex items-center justify-between bg-white/60 p-2 px-3 rounded-xl border border-blue-100/50">
                      <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500">
                        <Key size={12} className="text-amber-400" />
                        <span>Mot de passe:</span>
                      </div>
                      <span className="text-xs font-black text-slate-900 font-mono select-all decoration-dotted underline decoration-amber-200">{user?.password || '••••••'}</span>
                    </div>
                  </div>
                );
              })()}
            </div>

            <div className="pt-8 border-t-2 border-slate-50 flex items-center justify-between">
              <div>
                <div className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mb-1">Total Interventions</div>
                <div className="text-3xl font-black text-slate-900 tracking-tighter">{Math.floor(Math.random() * 50) + 10}</div>
              </div>
              <button className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-900 hover:text-blue-600 px-5 py-3 rounded-2xl bg-slate-50 hover:bg-blue-50 transition-all border-2 border-transparent hover:border-blue-100">
                <UserIcon size={16} />
                Profil
              </button>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          <div className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b-2 border-slate-50 flex items-center justify-between">
              <h2 className="text-xl font-black text-slate-900 uppercase">
                {editingTech ? 'Modifier Technicien' : 'Nouveau Technicien'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-900">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nom complet</label>
                  <input 
                    required
                    className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-blue-500 outline-none transition-all font-bold"
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Email</label>
                  <input 
                    required
                    type="email"
                    className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-blue-500 outline-none transition-all font-bold"
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Spécialité</label>
                  <input 
                    required
                    className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-blue-500 outline-none transition-all font-bold"
                    value={formData.specialty}
                    onChange={e => setFormData({...formData, specialty: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4 border-t-2 border-slate-50 pt-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Matricule (Identifiant)</label>
                    <input 
                      required
                      placeholder="Ex: T001"
                      className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-blue-500 outline-none transition-all font-bold"
                      value={formData.username}
                      onChange={e => setFormData({...formData, username: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mot de passe</label>
                    <input 
                      required
                      type="text"
                      placeholder="Ex: pass123"
                      className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-blue-500 outline-none transition-all font-bold"
                      value={formData.password}
                      onChange={e => setFormData({...formData, password: e.target.value})}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Statut</label>
                  <select 
                    className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-blue-500 outline-none transition-all font-bold appearance-none"
                    value={formData.status}
                    onChange={e => setFormData({...formData, status: e.target.value as any})}
                  >
                    <option value="active">Disponible</option>
                    <option value="on_break">En pause</option>
                    <option value="busy">Occupé</option>
                    <option value="on_leave">En congé</option>
                    <option value="inactive">Inactif</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                {editingTech && onDelete && (
                  <div className="flex items-center gap-2">
                    {showConfirmDelete ? (
                      <>
                        <span className="text-[10px] font-black text-rose-500 uppercase tracking-tighter animate-pulse">Vraiment ?</span>
                        <button
                          type="button"
                          onClick={async () => {
                            const success = await (onDelete as any)(editingTech.id);
                            if (success !== false) setIsModalOpen(false);
                          }}
                          className="px-4 py-3 bg-rose-500 text-white rounded-xl text-xs font-black transition-all uppercase tracking-widest"
                        >
                          Oui
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowConfirmDelete(false)}
                          className="px-4 py-3 bg-slate-100 text-slate-500 rounded-xl text-xs font-black transition-all uppercase tracking-widest"
                        >
                          Non
                        </button>
                      </>
                    ) : (
                      <button 
                        type="button"
                        onClick={() => setShowConfirmDelete(true)}
                        className="py-4 px-6 rounded-2xl font-black text-xs uppercase tracking-widest text-rose-500 hover:bg-rose-50 transition-all border border-transparent hover:border-rose-100 flex items-center justify-center gap-2"
                      >
                        <Trash2 size={18} />
                        Supprimer
                      </button>
                    )}
                  </div>
                )}
                <div className="flex-1"></div>
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="py-4 px-6 rounded-2xl font-black text-xs uppercase tracking-widest text-slate-400 hover:bg-slate-50 transition-all"
                >
                  Annuler
                </button>
                <button 
                  type="submit"
                  className="py-4 px-6 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-slate-900/20 hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
                >
                  <Save size={18} />
                  {editingTech ? 'Enregistrer' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
