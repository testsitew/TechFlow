import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot,
  query,
  where,
  Timestamp,
  increment,
  writeBatch
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { Ticket, Technician, User, DashboardStats } from '../types';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const firestoreService = {
  // Tickets
  getTickets: async () => {
    try {
      const q = query(collection(db, 'tickets'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })) as Ticket[];
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'tickets');
    }
  },

  createTicket: async (ticket: Partial<Ticket>) => {
    try {
      const id = doc(collection(db, 'tickets')).id;
      const ticketData = { 
        ...ticket, 
        id,
        createdAt: new Date().toISOString(),
        status: ticket.status || 'open'
      };
      await setDoc(doc(db, 'tickets', id), ticketData);
      return id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'tickets');
    }
  },

  updateTicket: async (id: string, ticket: Partial<Ticket>) => {
    try {
      const docRef = doc(db, 'tickets', id);
      await updateDoc(docRef, { ...ticket });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `tickets/${id}`);
    }
  },

  deleteTicket: async (id: string) => {
    try {
      console.log(`FirestoreService: Attempting to delete ticket ${id}`);
      await deleteDoc(doc(db, 'tickets', id));
      console.log(`FirestoreService: Successfully deleted ticket ${id}`);
    } catch (error) {
      console.error(`FirestoreService: Failed to delete ticket ${id}`, error);
      handleFirestoreError(error, OperationType.DELETE, `tickets/${id}`);
    }
  },

  createMultipleTickets: async (tickets: Partial<Ticket>[]) => {
    try {
      const batch = writeBatch(db);
      tickets.forEach(ticket => {
        const id = doc(collection(db, 'tickets')).id;
        const ticketData = { 
          ...ticket, 
          id,
          createdAt: new Date().toISOString(),
          status: ticket.status || 'open'
        };
        batch.set(doc(db, 'tickets', id), ticketData);
      });
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'tickets/batch');
    }
  },

  // Technicians
  getTechnicians: async () => {
    try {
      const snapshot = await getDocs(collection(db, 'technicians'));
      return snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })) as Technician[];
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'technicians');
    }
  },

  createTechnician: async (tech: Partial<Technician> & { username?: string; password?: string }) => {
    try {
      const id = doc(collection(db, 'technicians')).id;
      const techData = { 
        id,
        name: tech.name || '',
        email: tech.email || '',
        specialty: tech.specialty || '',
        status: tech.status || 'active'
      };
      await setDoc(doc(db, 'technicians', id), techData);
      
      // Also create a user record so they can login
      await setDoc(doc(db, 'users', id), {
        id: id,
        username: tech.username || tech.email?.split('@')[0] || `tech_${id.slice(-4)}`,
        password: tech.password || 'password123', // Default password
        name: tech.name || 'Nouveau Technicien',
        email: tech.email || '',
        role: 'technician'
      });
      
      return id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'technicians');
    }
  },

  updateTechnician: async (id: string, tech: Partial<Technician>) => {
    try {
      const docRef = doc(db, 'technicians', id);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        await updateDoc(docRef, { ...tech });
      } else {
        await setDoc(docRef, { ...tech, id }, { merge: true });
      }
      
      // Sync to users collection if name, email, username or password changed
      if (tech.name || tech.email || (tech as any).username || (tech as any).password) {
        try {
          const userRef = doc(db, 'users', id);
          const userSnap = await getDoc(userRef);
          
          if (userSnap.exists()) {
            // Update existing user
            await updateDoc(userRef, {
              ...(tech.name && { name: tech.name }),
              ...(tech.email && { email: tech.email }),
              ...((tech as any).username && { username: (tech as any).username }),
              ...((tech as any).password && { password: (tech as any).password })
            });
          } else {
            // Create missing user record if we have name/email
            const existingTech = docSnap.exists() ? docSnap.data() as Technician : null;
            await setDoc(userRef, {
              id: id,
              username: (tech as any).username || tech.email?.split('@')[0] || existingTech?.email?.split('@')[0] || `tech_${id.slice(-4)}`,
              password: (tech as any).password || 'password123',
              name: tech.name || existingTech?.name || 'Technicien',
              email: tech.email || existingTech?.email || '',
              role: 'technician'
            });
          }
        } catch (e) {
          console.warn('Failed to sync technician to user record', e);
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `technicians/${id}`);
    }
  },

  deleteTechnician: async (id: string) => {
    try {
      console.log(`FirestoreService: Attempting to delete technician ${id}`);
      await deleteDoc(doc(db, 'technicians', id));
      // Also try to delete user record because a technician IS a user
      try {
        await deleteDoc(doc(db, 'users', id));
      } catch (e) {
        // Ignore if user record doesn't exist
      }
      console.log(`FirestoreService: Successfully deleted technician ${id}`);
    } catch (error) {
      console.error(`FirestoreService: Failed to delete technician ${id}`, error);
      handleFirestoreError(error, OperationType.DELETE, `technicians/${id}`);
    }
  },

  // Users
  getUsers: async () => {
    try {
      const snapshot = await getDocs(collection(db, 'users'));
      return snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })) as User[];
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'users');
    }
  },

  createUser: async (user: Partial<User>) => {
    try {
      const id = user.id || doc(collection(db, 'users')).id;
      const userData = { ...user, id };
      await setDoc(doc(db, 'users', id), userData);

      // If user is a technician, also create technician record
      if (user.role === 'technician') {
        await setDoc(doc(db, 'technicians', id), {
          id: id,
          name: user.name || '',
          email: user.email || '',
          specialty: 'Maintenance', // Default
          status: 'active'
        });
      }
      return id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'users');
    }
  },

  updateUser: async (id: string, user: Partial<User>) => {
    try {
      // Don't update password if it's empty
      const dataToUpdate = { ...user };
      if (dataToUpdate.password === '') {
        delete dataToUpdate.password;
      }
      
      await updateDoc(doc(db, 'users', id), dataToUpdate);
      
      // If user is/was a technician, update technician record too
      if (user.role === 'technician' || user.name || user.email) {
        try {
          const techRef = doc(db, 'technicians', id);
          const techDoc = await getDoc(techRef);
          if (techDoc.exists()) {
            await updateDoc(techRef, {
              ...(user.name && { name: user.name }),
              ...(user.email && { email: user.email }),
            });
          } else if (user.role === 'technician') {
            // If they became a technician but didn't have a record yet
            await setDoc(techRef, {
              id: id,
              name: user.name || '',
              email: user.email || '',
              specialty: 'Maintenance',
              status: 'active'
            });
          }
        } catch (e) {
          console.warn('Failed to sync technician record', e);
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${id}`);
    }
  },

  deleteUser: async (id: string) => {
    try {
      console.log(`FirestoreService: Attempting to delete user ${id}`);
      await deleteDoc(doc(db, 'users', id));
      // Also try to delete technician record if it exists
      try {
        await deleteDoc(doc(db, 'technicians', id));
      } catch (e) {
        // Ignore if technician record doesn't exist
      }
      console.log(`FirestoreService: Successfully deleted user ${id}`);
    } catch (error) {
      console.error(`FirestoreService: Failed to delete user ${id}`, error);
      handleFirestoreError(error, OperationType.DELETE, `users/${id}`);
    }
  },

  // Real-time synchronization
  subscribeToTickets: (callback: (tickets: Ticket[]) => void) => {
    return onSnapshot(collection(db, 'tickets'), (snapshot) => {
      callback(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })) as Ticket[]);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'tickets');
    });
  },

  subscribeToUsers: (callback: (users: User[]) => void) => {
    return onSnapshot(collection(db, 'users'), (snapshot) => {
      callback(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })) as User[]);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'users');
    });
  },

  subscribeToTechnicians: (callback: (techs: Technician[]) => void) => {
    return onSnapshot(collection(db, 'technicians'), (snapshot) => {
      callback(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })) as Technician[]);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'technicians');
    });
  }
};
