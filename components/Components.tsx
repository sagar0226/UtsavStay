
import React, { ReactNode } from 'react';

// --- Button ---
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, variant = 'primary', size = 'md', isLoading, className = '', ...props 
}) => {
  const base = "font-bold rounded-xl transition-all active:scale-95 flex items-center justify-center gap-2";
  
  const variants = {
    primary: "bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg shadow-emerald-200",
    secondary: "bg-orange-500 text-white hover:bg-orange-600 shadow-lg shadow-orange-200",
    danger: "bg-red-500 text-white hover:bg-red-600",
    outline: "border-2 border-emerald-600 text-emerald-600 hover:bg-emerald-50"
  };

  const sizes = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-5 py-3 text-base",
    lg: "px-8 py-4 text-lg w-full"
  };

  return (
    <button 
      className={`${base} ${variants[variant]} ${sizes[size]} ${className} ${isLoading ? 'opacity-75 cursor-not-allowed' : ''}`}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading ? (
        <span className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full mr-2"></span>
      ) : null}
      {children}
    </button>
  );
};

// --- Card ---
export const Card: React.FC<{ children: ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden ${className}`}>
    {children}
  </div>
);

// --- Input ---
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export const Input: React.FC<InputProps> = ({ label, className = '', ...props }) => (
  <div className="flex flex-col gap-1.5 mb-4">
    <label className="text-gray-700 font-semibold text-sm uppercase tracking-wide ml-1">{label}</label>
    <input 
      className={`border-2 border-gray-200 rounded-xl px-4 py-3 text-lg focus:border-emerald-500 focus:outline-none transition-colors ${className}`}
      {...props}
    />
  </div>
);

// --- Select Card ---
export const SelectCard: React.FC<{ 
  selected: boolean; 
  onClick: () => void; 
  title: string; 
  icon: ReactNode 
}> = ({ selected, onClick, title, icon }) => (
  <div 
    onClick={onClick}
    className={`cursor-pointer border-2 rounded-xl p-4 flex flex-col items-center gap-2 transition-all ${
      selected ? 'border-emerald-600 bg-emerald-50 text-emerald-800' : 'border-gray-200 text-gray-500 hover:border-emerald-300'
    }`}
  >
    <div className={selected ? 'text-emerald-600' : 'text-gray-400'}>{icon}</div>
    <span className="font-bold">{title}</span>
  </div>
);

// --- Badge ---
export const Badge: React.FC<{ children: ReactNode; color?: 'green' | 'blue' | 'gray' | 'orange' | 'verified' }> = ({ children, color = 'gray' }) => {
    const colors = {
        green: "bg-green-100 text-green-700",
        blue: "bg-blue-100 text-blue-700",
        gray: "bg-gray-100 text-gray-700",
        orange: "bg-orange-100 text-orange-700",
        verified: "bg-blue-600 text-white shadow-lg shadow-blue-200"
    };
    return (
        <span className={`px-2 py-1 rounded-md text-xs font-bold uppercase tracking-wider ${colors[color]}`}>
            {children}
        </span>
    );
};
