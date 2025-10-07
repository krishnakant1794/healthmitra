import React from 'react';

const Card = ({ children, className = '', ...props }) => {
  return (
    <div 
      className={`bg-white-custom p-6 rounded-xl shadow-lg border border-gray-100 transition duration-300 hover:shadow-xl ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;