import { useEffect } from "react";
import { Provider, useDispatch } from "react-redux";
import store from "./store";
import { logout } from "./store/slices/auth.slice";
import CartInitializer from "./components/cart/CartInitializer";
import ChatwootWidget from "./components/shared/ChatwootWidget";
import AppRouter from "./router";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./App.css";

/**
 * Componente que escucha el evento custom 'auth:logout'
 * disparado por el interceptor de API cuando recibe un 401.
 * Limpia el estado de auth en Redux.
 */
const AuthInitializer = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    const handleLogout = () => {
      dispatch(logout());
    };

    window.addEventListener('auth:logout', handleLogout);
    return () => window.removeEventListener('auth:logout', handleLogout);
  }, [dispatch]);

  return null;
};

function App() {
  return (
    <Provider store={store}>
      <TooltipProvider>
        <AuthInitializer />
        <CartInitializer />
        <ChatwootWidget />
        <AppRouter />
      </TooltipProvider>
    </Provider>
  );
}

export default App;
