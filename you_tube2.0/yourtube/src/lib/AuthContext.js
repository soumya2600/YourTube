import { onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { useState, useEffect, useContext, createContext } from "react";
import { provider, auth } from "./firebase";
import axiosInstance from "./axiosinstance";
import { toast } from "sonner";

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const login = (userdata) => {
    setUser(userdata);
    localStorage.setItem("user", JSON.stringify(userdata));
  };

  const logout = async () => {
    setUser(null);
    localStorage.removeItem("user");
    try {
      await signOut(auth);
      toast.info("Signed out successfully");
    } catch (error) {
      console.error("Error during sign out:", error);
    }
  };

  // Re-fetches user data from the backend and updates context
  const refreshUser = async () => {
    if (!user) return;
    try {
      const payload = {
        email: user.email,
        name: user.name,
        image: user.image,
      };
      const response = await axiosInstance.post("/user/login", payload);
      login(response.data.result);
      return response.data.result;
    } catch (error) {
      console.error("Error refreshing user:", error);
    }
  };

  const handlegooglesignin = async () => {
    try {
      const result = await signInWithPopup(auth, provider);
      const firebaseuser = result.user;
      const payload = {
        email: firebaseuser.email,
        name: firebaseuser.displayName,
        image: firebaseuser.photoURL || "https://github.com/shadcn.png",
      };

      try {
        const response = await axiosInstance.post("/user/login", payload);
        login(response.data.result);
        toast.success(`Signed in as ${firebaseuser.displayName || firebaseuser.email}`);
      } catch (backendError) {
        console.warn("Backend unavailable, falling back to Firebase user profile:", backendError);
        const fallbackUser = {
          _id: firebaseuser.uid,
          email: firebaseuser.email,
          name: firebaseuser.displayName || "User",
          image: firebaseuser.photoURL || "https://github.com/shadcn.png",
          plan: "free",
        };
        login(fallbackUser);
        toast.success(`Signed in as ${firebaseuser.displayName || firebaseuser.email}`);
      }
    } catch (error) {
      console.error("Google sign in error:", error);
      toast.error(error?.message || "Failed to sign in with Google.");
    }
  };

  useEffect(() => {
    const unsubcribe = onAuthStateChanged(auth, async (firebaseuser) => {
      if (firebaseuser) {
        const payload = {
          email: firebaseuser.email,
          name: firebaseuser.displayName,
          image: firebaseuser.photoURL || "https://github.com/shadcn.png",
        };
        try {
          const response = await axiosInstance.post("/user/login", payload);
          login(response.data.result);
        } catch (error) {
          console.warn("Backend user login unavailable, using fallback Firebase user:", error);
          const fallbackUser = {
            _id: firebaseuser.uid,
            email: firebaseuser.email,
            name: firebaseuser.displayName || "User",
            image: firebaseuser.photoURL || "https://github.com/shadcn.png",
            plan: "free",
          };
          login(fallbackUser);
        }
      }
    });
    return () => unsubcribe();
  }, []);

  return (
    <UserContext.Provider value={{ user, login, logout, handlegooglesignin, refreshUser }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);

