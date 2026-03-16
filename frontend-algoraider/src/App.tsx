import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import type { User } from "firebase/auth";
import { auth } from "./firebase/firebase";
import FrontPage from "./main/FrontPage";
import ChatPage from "./main/ChatPage";

export default function App() {
  const [started, setStarted] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
    });

    return () => unsubscribe();
  }, []);

  return started ? (
    <ChatPage userName={user?.displayName || "Guest User"} />
  ) : (
    <FrontPage onStart={() => setStarted(true)} />
  );
}