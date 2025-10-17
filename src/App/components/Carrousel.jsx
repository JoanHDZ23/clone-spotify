import React from 'react'

const Carrousel = ({ children }) => {
  return (
    <>
      <div className="w-full overflow-x-auto">
        <div className="flex gap-4 snap-x snap-mandatory overflow-x-scroll scrollbar-hide">
          {children}
        </div>
      </div>
    </>
  );
}

export default Carrousel