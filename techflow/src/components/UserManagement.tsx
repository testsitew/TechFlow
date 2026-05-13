import React, { useState } from 'react';
import { User, Shield, UserCircle2, Key, Trash2, Edit2, Plus, X, Save } from 'lucide-react';
import { User as UserType, UserRole } from '../types';
import { cn } from '../lib/utils';

interface UserManagementProps {
  users: UserType[];
  onCreateUser: (user: Partial<UserType>) => void;
  onUpdateUser: (id: string, user: Partial<UserType>) => void;
  onDeleteUser: (id: string) => void;
}

export function UserManagement({ users, onCreateUser, onUpdateUser, onDeleteUser }: UserManagementProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserType | null>(null);
  const [formData, setFormData] = useState<Partial<UserType>>({
    username: '',
    password: '',
    email: '',
    name: '',
    role: 'technician'
  });
  const [emailError, setEmailError] = useState<string | null>(null);

  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  const handleOpenModal = (user?: UserType) => {
    setEmailError(null);
    if (user) {
      setEditingUser(user);
      setFormData({
        username: user.username || '',
        password: user.password || '',
        email: user.email || '',
        name: user.name || '',
        role: user.role || 'technician'
      });
    } else {
      setEditingUser(null);
      setFormData({ username: '', password: '', email: '', name: '', role: 'technician' });
    }
    setShowConfirmDelete(false);
    setIsModalOpen(true);
  };

  const validateEmail = (email: string) => {
    if (!email) return false;
    return String(email)
      .toLowerCase()
      .match(
        /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
      );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.email && !validateEmail(formData.email)) {
      setEmailError('Veuillez entrer une adresse email valide.');
      return;
    }
    setEmailError(null);

    try {
      if (editingUser) {
        await onUpdateUser(editingUser.id, formData);
      } else {
        await onCreateUser(formData);
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error('Submit user error:', error);
    }
  };

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case 'admin': return <Shield size={16} className="text-rose-500" />;
      case 'coordinator': return <Key size={16} className="text-blue-500" />;
      default: return <User size={16} className="text-slate-400" />;
    }
  };

  return (
    <div className="p-4 lg:p-8 space-y-8 animate-in fade-in duration-700">
      <div className="flex justify-between items-center bg-white p-6 rounded-3xl border-2 border-slate-100 shadow-sm">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Gestion Utilisateurs</h2>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Configurez les accès et rôles</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="bg-slate-900 text-white px-6 py-3 rounded-2xl font-black text-sm uppercase tracking-widest flex items-center gap-2 hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20"
        >
          <Plus size={18} />
          Ajouter
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {users.map((user) => (
          <div key={user.id} className="bg-white rounded-3xl border-2 border-slate-100 p-6 space-y-6 hover:border-blue-200 transition-all group overflow-hidden relative">
            <div className="flex justify-between items-start">
              <div className="flex gap-2 translate-x-12 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300 ml-auto">
                <button 
                  onClick={() => handleOpenModal(user)}
                  className="p-2.5 bg-white hover:bg-slate-50 border-2 border-slate-50 rounded-xl text-slate-400 hover:text-slate-900 transition-colors"
                >
                  <Edit2 size={16} />
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-black text-slate-900">{user.name}</h3>
              <p className="text-sm font-bold text-slate-400">@{user.username}</p>
              <div className="flex items-center gap-2 mt-1">
                <Key size={10} className="text-amber-400" />
                <code className="text-[10px] font-mono text-slate-500 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">
                  {user.password || '••••••'}
                </code>
              </div>
              {user.email && <p className="text-xs text-slate-400 pt-1">{user.email}</p>}
            </div>

            <div className="pt-4 border-t-2 border-slate-50 flex items-center justify-between">
              <span className={cn(
                "px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-2 border",
                user.role === 'admin' ? "bg-rose-50 text-rose-600 border-rose-100" :
                user.role === 'coordinator' ? "bg-blue-50 text-blue-600 border-blue-100" :
                "bg-slate-50 text-slate-600 border-slate-100"
              )}>
                {getRoleIcon(user.role)}
                {user.role}
              </span>
              <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Actif</span>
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
                {editingUser ? 'Modifier Utilisateur' : 'Nouvel Utilisateur'}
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
                    className={cn(
                      "w-full px-4 py-3 bg-slate-50 border-2 rounded-xl focus:border-blue-500 outline-none transition-all font-bold",
                      emailError ? "border-rose-500" : "border-slate-100"
                    )}
                    value={formData.email}
                    onChange={e => {
                      setFormData({...formData, email: e.target.value});
                      if (emailError) setEmailError(null);
                    }}
                  />
                  {emailError && <p className="text-[10px] font-bold text-rose-500 uppercase tracking-tight">{emailError}</p>}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Identifiant</label>
                    <input 
                      required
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
                      className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-blue-500 outline-none transition-all font-bold"
                      value={formData.password}
                      onChange={e => setFormData({...formData, password: e.target.value})}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Rôle</label>
                  <select 
                    className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-blue-500 outline-none transition-all font-bold appearance-none"
                    value={formData.role}
                    onChange={e => setFormData({...formData, role: e.target.value as UserRole})}
                  >
                    <option value="admin">Administrateur</option>
                    <option value="coordinator">Coordinateur</option>
                    <option value="technician">Technicien</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                {editingUser && onDeleteUser && (
                  <div className="flex items-center gap-2">
                   {showConfirmDelete ? (
                     <>
                        <span className="text-[10px] font-black text-rose-500 uppercase tracking-tighter animate-pulse">Sûr ?</span>
                        <button
                          type="button"
                          onClick={async () => {
                            const success = await (onDeleteUser as any)(editingUser.id);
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
                  {editingUser ? 'Enregistrer' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
