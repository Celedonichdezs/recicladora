'use client';
import { useEffect, useState } from 'react';
import '../styles/globals.css';
import { Inter } from 'next/font/google';
import { usePathname, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

const inter = Inter({ subsets: ['latin'] });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Verificar sesión al cargar
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
      setLoading(false);
    });

    // Escuchar cambios de sesión
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      if (event === 'SIGNED_OUT') {
        router.push('/login');
      }
    });

    return () => subscription.unsubscribe();
  }, [router]);

  // No mostrar navbar en login
  if (pathname === '/login') {
    return (
      <html lang="es" suppressHydrationWarning>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        </head>
        <body className={inter.className} style={{ margin: 0, backgroundColor: '#f8fafc' }}>
          {children}
        </body>
      </html>
    );
  }

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
      </head>
      <body className={inter.className} style={{ margin: 0, backgroundColor: '#f8fafc' }}>
        <nav className="bg-slate-900 text-white p-4 flex flex-col md:flex-row justify-between items-center border-b-4 border-blue-600 gap-4">
          <div className="flex items-center gap-2">
            <span className="bg-blue-600 px-3 py-1 rounded font-bold">ACME</span>
            <span className="text-sm text-slate-400 font-bold">SISTEMA DE RECICLAJE</span>
          </div>
          
          {user && (
            <div className="flex flex-col md:flex-row gap-6 items-center text-sm font-bold w-full md:w-auto">
              <div className="flex gap-6 justify-center w-full md:w-auto">
                <a href="/" className={`no-underline hover:text-blue-400 ${pathname === '/' ? 'text-blue-400' : 'text-white'}`}>➕ COMPRA</a>
                <a href="/clientes" className={`no-underline hover:text-blue-400 md:border-l border-slate-700 md:pl-6 ${pathname === '/clientes' ? 'text-blue-400' : 'text-white'}`}>👥 CLIENTES</a>
                <a href="/inventario" className={`no-underline hover:text-blue-400 md:border-l border-slate-700 md:pl-6 ${pathname === '/inventario' ? 'text-blue-400' : 'text-white'}`}>📊 STOCK</a>
              </div>
              <div className="flex items-center gap-4 md:border-l border-slate-700 md:pl-6 mt-4 md:mt-0">
                <span className="text-xs text-slate-400 font-normal truncate max-w-[150px]">{user.email}</span>
                <button 
                  onClick={handleLogout}
                  className="bg-red-900/50 hover:bg-red-800 text-red-200 px-3 py-1 rounded text-xs transition-colors"
                >
                  SALIR
                </button>
              </div>
            </div>
          )}
        </nav>
        <main className="max-w-[1200px] mx-auto p-4 md:p-8">
          {loading ? (
            <div className="flex justify-center items-center h-64 text-slate-400">Cargando...</div>
          ) : (
            children
          )}
        </main>
      </body>
    </html>
  );
}
