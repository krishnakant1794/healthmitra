import React from 'react';

const Button = ({ children, onClick, type = 'button', variant = 'primary', className = '', ...props }) => {
  const baseStyle = 'px-4 py-2 font-semibold rounded-lg transition duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-opacity-75 disabled:opacity-50';
  
  let variantStyle;
  switch (variant) {
    case 'secondary':
      variantStyle = 'bg-white-custom text-brand-cyan border border-brand-cyan hover:bg-brand-cyan/20 focus:ring-brand-cyan';
      break;
    case 'danger':
      variantStyle = 'bg-red-500 text-white-custom hover:bg-red-600 focus:ring-red-500';
      break;
    case 'primary':
    default:
      variantStyle = 'bg-brand-cyan text-gray-800 hover:bg-opacity-90 focus:ring-brand-cyan shadow-md';
      break;
  }

  return (
    <button
      type={type}
      onClick={onClick}
      className={`${baseStyle} ${variantStyle} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;