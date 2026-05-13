import React, { useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import { Upload, FileSpreadsheet, Check, AlertCircle, X, Loader2 } from 'lucide-react';
import { Ticket, TicketPriority, TicketStatus } from '../types';
import { toast } from 'react-toastify';

interface ExcelImportProps {
  onImport: (tickets: Partial<Ticket>[]) => Promise<void>;
  technicianId?: string;
}

export function ExcelImport({ onImport, technicianId }: ExcelImportProps) {
  const [isImporting, setIsImporting] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [importedData, setImportedData] = useState<any[]>([]);
  const [fileName, setFileName] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        
        // Convert to array of arrays to handle the transposed format (labels in col A, data in cols B, C...)
        const rawData = XLSX.utils.sheet_to_json(ws, { header: 1 }) as any[][];
        
        if (rawData.length < 2) {
          toast.error("Le fichier semble vide ou mal formé");
          return;
        }

        const clients: any[] = [];
        
        // RawData structure from screenshot:
        // rawData[0] -> ["", "Client 1", "Client 2", ...]
        // rawData[1] -> ["Nom Client", "Slim Hichri", "Eya Hdhiri", ...]
        // rawData[2] -> ["Adresse", "...", "...", ...]
        
        const numCols = rawData[0].length;
        
        // Start from column index 1 (B) to skip the labels column
        for (let colIdx = 1; colIdx < numCols; colIdx++) {
          const clientObj: any = {};
          const clientHeader = rawData[0][colIdx];
          
          // Skip empty columns
          if (!clientHeader) continue;

          // Iterate through rows to find matching labels
          rawData.forEach((row) => {
            const label = String(row[0] || '').trim();
            const value = row[colIdx];
            
            if (label.includes('Nom Client')) clientObj.clientName = value;
            else if (label.includes('Adresse')) clientObj.address = value;
            else if (label.includes('telephone')) clientObj.clientPhone = value;
            else if (label.includes('compte')) clientObj.accountNumber = value;
            else if (label.includes("d'offre")) clientObj.category = value;
            else if (label.includes('Latitude')) clientObj.latitude = value;
            else if (label.includes('Longitude')) clientObj.longitude = value;
          });

          if (clientObj.clientName) {
            clients.push(clientObj);
          }
        }

        setImportedData(clients);
        setShowModal(true);
      } catch (error) {
        console.error('Excel parse error:', error);
        toast.error('Erreur lors de la lecture du fichier Excel');
      }
    };
    reader.readAsBinaryString(file);
  };

  const processImport = async () => {
    if (importedData.length === 0) return;
    
    setIsImporting(true);
    const toastId = toast.loading(`Importation de ${importedData.length} tickets...`);

    try {
      const ticketsToCreate: Partial<Ticket>[] = importedData.map(data => {
        return {
          title: `Intervention - ${data.clientName}`,
          description: `Offre: ${data.category || 'N/A'}`,
          status: 'open' as TicketStatus,
          priority: 'medium' as TicketPriority,
          category: data.category || 'Installation',
          clientName: String(data.clientName || 'Client Inconnu'),
          clientPhone: String(data.clientPhone || ''),
          address: String(data.address || ''),
          accountNumber: String(data.accountNumber || ''),
          latitude: typeof data.latitude === 'number' ? data.latitude : parseFloat(String(data.latitude || '0').replace(',', '.')),
          longitude: typeof data.longitude === 'number' ? data.longitude : parseFloat(String(data.longitude || '0').replace(',', '.')),
          technicianId: technicianId || '',
          createdAt: new Date().toISOString(),
          assignmentDate: new Date().toISOString().split('T')[0],
          dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
        };
      });

      await onImport(ticketsToCreate);
      
      toast.update(toastId, {
        render: `${ticketsToCreate.length} tickets importés avec succès`,
        type: 'success',
        isLoading: false,
        autoClose: 3000
      });
      
      setShowModal(false);
      setImportedData([]);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (error) {
      console.error('Import error:', error);
      toast.update(toastId, {
        render: "Erreur lors de l'importation massive",
        type: 'error',
        isLoading: false,
        autoClose: 5000
      });
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <>
      <div className="relative">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileUpload}
          accept=".xlsx, .xls, .csv"
          className="hidden"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-lg shadow-emerald-500/20"
        >
          <FileSpreadsheet size={16} />
          Importer Excel
        </button>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => !isImporting && setShowModal(false)}></div>
          <div className="relative bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Aperçu de l'import</h3>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">{fileName} • {importedData.length} lignes détectées</p>
              </div>
              <button 
                onClick={() => setShowModal(false)} 
                disabled={isImporting}
                className="p-2 hover:bg-slate-100 rounded-xl transition-colors disabled:opacity-50"
              >
                <X size={20} className="text-slate-400" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[60vh]">
              <table className="w-full text-left border-separate border-spacing-y-2">
                <thead>
                  <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    <th className="px-4 py-2">Client</th>
                    <th className="px-4 py-2">Offre</th>
                    <th className="px-4 py-2">Compte</th>
                    <th className="px-4 py-2">GPS (Y, X)</th>
                  </tr>
                </thead>
                <tbody>
                  {importedData.slice(0, 5).map((row, i) => (
                    <tr key={i} className="bg-slate-50 rounded-xl overflow-hidden hover:bg-slate-100 transition-colors">
                      <td className="px-4 py-3 rounded-l-xl text-xs font-bold text-slate-700">
                        {row.clientName}
                      </td>
                      <td className="px-4 py-3 text-[10px] font-medium text-slate-500">
                        {row.category || '-'}
                      </td>
                      <td className="px-4 py-3 text-[10px] font-medium text-slate-500">
                        {row.accountNumber || '-'}
                      </td>
                      <td className="px-4 py-3 rounded-r-xl text-[10px] font-mono text-blue-600 bg-blue-50/50">
                        {row.latitude?.toString().slice(0, 8)}, {row.longitude?.toString().slice(0, 8)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {importedData.length > 5 && (
                <p className="text-center text-[10px] font-black text-slate-400 uppercase tracking-widest mt-4">
                  + {importedData.length - 5} autres lignes...
                </p>
              )}
              
              <div className="mt-8 p-4 bg-amber-50 rounded-2xl border-2 border-amber-100 flex items-start gap-4">
                <AlertCircle className="text-amber-500 shrink-0" size={20} />
                <p className="text-xs text-amber-800 font-medium leading-relaxed">
                  Assurez-vous que vos colonnes correspondent aux noms attendus (Nom, Prénom, Adresse, Num téléphone, Num de compte, Latitude, Longitude).
                </p>
              </div>
            </div>

            <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex items-center justify-end gap-4">
              <button
                onClick={() => setShowModal(false)}
                disabled={isImporting}
                className="px-6 py-3 rounded-xl text-xs font-black text-slate-500 hover:bg-slate-100 transition-all uppercase tracking-widest"
              >
                Annuler
              </button>
              <button
                onClick={processImport}
                disabled={isImporting}
                className="px-8 py-3 bg-slate-900 text-white rounded-xl text-xs font-black shadow-xl shadow-slate-900/20 hover:bg-slate-800 transition-all flex items-center justify-center gap-2 uppercase tracking-widest disabled:opacity-50"
              >
                {isImporting ? <Loader2 className="animate-spin" size={18} /> : <Check size={18} />}
                Confirmer l'importation
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
