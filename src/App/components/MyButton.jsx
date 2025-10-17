import React from 'react'

const MyButton = ({isActive, children, clases }) => {
    const hoverClass = isActive
      ? "hover:text-green-500"
      : "hover:text-white font-bold";
  return (
    <button
      className={`
        text-gray-400 flex gap-1.5 px-4 py-1 rounded-full text-sm 
        font-semibold ${hoverClass} transition ${clases}
      `}
    >
      {children}
    </button>
  );
}

export default MyButton