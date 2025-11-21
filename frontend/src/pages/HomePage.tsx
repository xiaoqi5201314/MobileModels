import { Link } from 'react-router-dom';
import { ArrowRightIcon } from '@heroicons/react/24/outline';

export const HomePage = () => {
  return (
    <div className="max-w-2xl mx-auto text-center">
      <h1 className="text-4xl font-bold text-slate-900 mb-4">
        Welcome to Mobile Models Workspace
      </h1>
      <p className="text-lg text-slate-600 mb-8">
        A platform for managing and exploring mobile device information
      </p>
      <div className="flex gap-4 justify-center">
        <Link
          to="/login"
          className="inline-flex items-center px-6 py-3 bg-brand-600 text-white rounded-md hover:bg-brand-700 transition"
        >
          Get Started
          <ArrowRightIcon className="ml-2 h-5 w-5" />
        </Link>
      </div>
    </div>
  );
};
