'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useUser, useClerk } from '@clerk/nextjs';
import { User, Donor, UserRole } from '@/lib/types';
import { db } from '@/lib/db';

export interface DemoPersona {
  id: string;
  name: string;
  role: UserRole;
  description: string;
  avatar: string;
  badge?: string;
}

export const DEMO_PERSONAS: DemoPersona[] = [];

interface AuthContextType {
  currentUser: User | null;
  currentDonor: Donor | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  loginAsPersona: (personaId: string) => void;
  loginAsGuest: () => void;
  login: (email: string, role?: UserRole) => boolean;
  register: (userData: Partial<User>, donorData?: Partial<Donor>) => User;
  logout: () => void;
  refreshUserData: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const PENDING_ROLE_KEY = 'lifelink_pending_role';
const PENDING_PROFILE_KEY = 'lifelink_pending_profile';
const HAS_CLERK_KEY = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

function ClerkSync({
  onSync,
  onRegisterSignOut,
}: {
  onSync: (user: User | null, donor: Donor | null, loading: boolean) => void;
  onRegisterSignOut: (fn: () => void) => void;
}) {
  const { user: clerkUser, isLoaded, isSignedIn } = useUser();
  const clerk = useClerk();

  useEffect(() => {
    onRegisterSignOut(() => {
      clerk.signOut({ redirectUrl: '/' }).catch(() => {});
    });
  }, [clerk, onRegisterSignOut]);

  useEffect(() => {
    if (!isLoaded) {
      onSync(null, null, true);
      return;
    }

    if (isSignedIn && clerkUser) {
      const storedRole =
        typeof window !== 'undefined'
          ? (localStorage.getItem(PENDING_ROLE_KEY) as UserRole | null)
          : null;

      let pendingProfile: Record<string, any> | null = null;
      if (typeof window !== 'undefined') {
        try {
          const raw = localStorage.getItem(PENDING_PROFILE_KEY);
          if (raw) pendingProfile = JSON.parse(raw);
        } catch {}
      }

      const metaRole =
        (clerkUser.publicMetadata?.role as UserRole | undefined) ||
        (clerkUser.unsafeMetadata?.role as UserRole | undefined);

      const resolvedRole: UserRole =
        metaRole || (pendingProfile?.role as UserRole | undefined) || storedRole || 'recipient';
      const email = clerkUser.primaryEmailAddress?.emailAddress || '';
      const phone =
        pendingProfile?.phone || clerkUser.primaryPhoneNumber?.phoneNumber || '';
      const fullName =
        pendingProfile?.full_name ||
        clerkUser.fullName ||
        [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ') ||
        email.split('@')[0] ||
        'LifeLink User';

      const userObj: User = {
        id: clerkUser.id,
        name: fullName,
        email,
        phone,
        role: resolvedRole,
        profile_image: clerkUser.imageUrl,
        verification_status: 'Verified',
        created_at: clerkUser.createdAt
          ? new Date(clerkUser.createdAt).toISOString()
          : new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const existingDonor =
        db.getDonorByUserId(clerkUser.id) ||
        (email ? db.getDonors().find((d) => d.email?.toLowerCase() === email.toLowerCase()) : undefined);

      let resolvedDonor: Donor | null = existingDonor || null;

      if (!resolvedDonor && resolvedRole === 'donor' && pendingProfile) {
        resolvedDonor = {
          id: `donor-${clerkUser.id}`,
          user_id: clerkUser.id,
          name: fullName,
          email,
          phone,
          blood_group: pendingProfile.blood_group || 'O+',
          city: pendingProfile.city || 'New Delhi',
          area: pendingProfile.area || '',
          pin_code: pendingProfile.pin_code || '',
          date_of_birth: pendingProfile.date_of_birth || '',
          gender: pendingProfile.gender || 'Prefer not to say',
          availability: pendingProfile.availability || 'Available',
          verification_status: 'Pending',
          total_donations: 0,
          rating: 5,
          review_count: 0,
          avg_response_time: '15 mins',
          response_rate_percent: 100,
          visibility: 'Public',
          emergency_ready: true,
          latitude: 28.6139,
          longitude: 77.209,
          updated_at: new Date().toISOString(),
        };
      }

      if (
        resolvedRole === 'recipient' &&
        pendingProfile?.patient_name &&
        pendingProfile?.hospital &&
        typeof window !== 'undefined'
      ) {
        const syncKey = `lifelink_req_synced_${clerkUser.id}_${pendingProfile.patient_name}_${pendingProfile.required_date || ''}`;
        if (!localStorage.getItem(syncKey)) {
          try {
            db.createBloodRequest({
              requester_id: clerkUser.id,
              requester_name: fullName,
              requester_phone: phone,
              requester_role: 'recipient',
              patient_name: pendingProfile.patient_name,
              blood_group: pendingProfile.blood_group || 'O+',
              quantity_units: pendingProfile.quantity_units || 1,
              required_by: pendingProfile.required_date
                ? new Date(pendingProfile.required_date).toISOString()
                : new Date(Date.now() + 86400000).toISOString(),
              hospital: pendingProfile.hospital,
              city: pendingProfile.city || 'New Delhi',
              area: pendingProfile.area || pendingProfile.state || '',
              pin_code: pendingProfile.pin_code || '',
              urgency: pendingProfile.urgency || 'Urgent',
              contact_number: phone,
              notes: pendingProfile.notes || '',
              prescription_file_name: pendingProfile.prescription_file_name || undefined,
              prescription_file_url: pendingProfile.prescription_file_url || undefined,
              is_emergency_sos: pendingProfile.urgency === 'Critical',
            });
            localStorage.setItem(syncKey, '1');
          } catch {}
        }
      }

      onSync(userObj, resolvedDonor, false);
    } else {
      onSync(null, null, false);
    }
  }, [isLoaded, isSignedIn, clerkUser, onSync]);

  return null;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentDonor, setCurrentDonor] = useState<Donor | null>(null);
  const [isLoading, setIsLoading] = useState(HAS_CLERK_KEY);
  const [signOutFn, setSignOutFn] = useState<(() => void) | null>(null);

  const handleSync = React.useCallback((user: User | null, donor: Donor | null, loading: boolean) => {
    setCurrentUser(user);
    setCurrentDonor(donor);
    setIsLoading(loading);
  }, []);

  const handleRegisterSignOut = React.useCallback((fn: () => void) => {
    setSignOutFn(() => fn);
  }, []);

  const loginAsPersona = () => {};

  const loginAsGuest = () => {
    setCurrentUser(null);
    setCurrentDonor(null);
  };

  const login = (email: string, role?: UserRole): boolean => {
    if (role && typeof window !== 'undefined') {
      localStorage.setItem(PENDING_ROLE_KEY, role);
    }
    const found = db.getUserByEmail(email);
    if (found) {
      setCurrentUser(found);
      const donor = db.getDonorByUserId(found.id);
      setCurrentDonor(donor || null);
      return true;
    }
    return false;
  };

  const register = (userData: Partial<User>, donorData?: Partial<Donor>): User => {
    const newUser: User = {
      id: userData.id || `user-${Date.now()}`,
      name: userData.name || 'LifeLink User',
      email: userData.email || '',
      phone: userData.phone || '',
      role: (userData.role as UserRole) || 'recipient',
      verification_status: 'Pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    if (newUser.role === 'donor' && donorData) {
      setCurrentDonor({
        id: `donor-${Date.now()}`,
        user_id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone || '',
        blood_group: donorData.blood_group || 'O+',
        city: donorData.city || 'New Delhi',
        area: donorData.area || '',
        pin_code: donorData.pin_code || '',
        date_of_birth: donorData.date_of_birth || '',
        gender: donorData.gender || 'Prefer not to say',
        availability: 'Available',
        verification_status: 'Pending',
        total_donations: 0,
        rating: 5,
        review_count: 0,
        avg_response_time: '15 mins',
        response_rate_percent: 100,
        visibility: 'Public',
        emergency_ready: true,
        latitude: donorData.latitude || 28.6139,
        longitude: donorData.longitude || 77.209,
        updated_at: new Date().toISOString(),
      });
    }
    setCurrentUser(newUser);
    return newUser;
  };

  const logout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(PENDING_ROLE_KEY);
    }
    setCurrentUser(null);
    setCurrentDonor(null);
    signOutFn?.();
  };

  const refreshUserData = () => {
    if (currentUser) {
      const donor = db.getDonorByUserId(currentUser.id);
      if (donor) setCurrentDonor(donor);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        currentDonor,
        isAuthenticated: Boolean(currentUser),
        isLoading,
        loginAsPersona,
        loginAsGuest,
        login,
        register,
        logout,
        refreshUserData,
      }}
    >
      {HAS_CLERK_KEY && (
        <ClerkSync onSync={handleSync} onRegisterSignOut={handleRegisterSignOut} />
      )}
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
