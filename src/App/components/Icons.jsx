import * as io from "react-icons/io"; 
import * as fa from "react-icons/fa"; 
import * as bi from "react-icons/bi"; 
import * as ri from "react-icons/ri"; 
import * as si from "react-icons/si"; 
import * as md from "react-icons/md"; 
import * as bs from "react-icons/bs"; 
import * as ai from "react-icons/ai"; 
import * as gi from "react-icons/gi"; 
import * as wi from "react-icons/wi"; 
import * as tb from "react-icons/tb"; 
import * as fc from "react-icons/fc"; 

function Icons({ name, size, color }) {
  const iconLibraries = [io, fa, bi, ri, si, md, bs, ai, gi, wi, tb, fc]; 
  let IconComponent = null;

  for (const library of iconLibraries) {
    if (name in library) {
      IconComponent = library[name];
      break;
    }
  }

  return IconComponent ? (
    <IconComponent size={size} color={color} />
  ) : (
    <fa.FaQuestion size={size} color={color} />
  );
}

export default Icons;

