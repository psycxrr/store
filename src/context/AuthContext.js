import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { auth, db } from "../firebase/config";
import SignInModal from "../components/SignInModal";

const AuthContext = createContext(null);
const OWNER_EMAIL = "patrickchimtedza@gmail.com";

export function AuthProvider({ children }) {
  const [user, setUser]                   = useState(undefined);
  const [isAdmin, setIsAdmin]             = useState(false);
  const [isDeliveryStaff, setIsDeliveryStaff] = useState(false);
  const [signInOpen, setSignInOpen]       = useState(false);
  const afterSignInRef                    = useRef(null);

  useEffect(() => auth.onAuthStateChanged((u) => setUser(u || null)), []);

  useEffect(() => {
    if (!user) { setIsAdmin(false); setIsDeliveryStaff(false); return; }
    if (user.email === OWNER_EMAIL) { setIsAdmin(true); return; }
    db.collection("admins").where("email", "==", user.email).get()
      .then((snap) => setIsAdmin(!snap.empty))
      .catch(() => setIsAdmin(false));
    db.collection("delivery_staff").where("userId", "==", user.uid).get()
      .then((snap) => setIsDeliveryStaff(!snap.empty))
      .catch(() => setIsDeliveryStaff(false));
  }, [user]);

  const openSignIn = (callback) => {
    afterSignInRef.current = callback || null;
    setSignInOpen(true);
  };

  const handleSuccess = () => {
    setSignInOpen(false);
    if (afterSignInRef.current) {
      afterSignInRef.current();
      afterSignInRef.current = null;
    }
  };

  const signOut = () => auth.signOut();

  return (
    <AuthContext.Provider value={{ user, loading: user === undefined, isAdmin, isDeliveryStaff, openSignIn, signOut }}>
      {children}
      {signInOpen && (
        <SignInModal onClose={() => setSignInOpen(false)} onSuccess={handleSuccess} />
      )}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
