import { Outlet } from 'react-router-dom';

export const PublicLayout = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-slate-200 py-4 px-6">
        <div className="container mx-auto">
          <h1 className="text-2xl font-bold text-brand-600">Mobile Models Workspace</h1>
        </div>
      </header>
      <main className="flex-1 container mx-auto px-6 py-8">
        <Outlet />
      </main>
      <footer className="bg-white border-t border-slate-200 py-4 px-6">
        <div className="container mx-auto text-center text-slate-600 text-sm">
          © 2024 Mobile Models Workspace
        </div>
      </footer>
    </div>
  );
};
