import { BrandProvider } from './context/BrandContext';
import { AuthProvider } from './context/AuthContext';
import AppRoutes from './routes/AppRoutes';
import SplashScreen from './components/ui/SplashScreen';

function App() {
  return (
    <BrandProvider>
      <AuthProvider>
        <SplashScreen />
        <AppRoutes />
      </AuthProvider>
    </BrandProvider>
  );
}

export default App;
