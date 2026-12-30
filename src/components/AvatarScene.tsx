import { useEffect, useRef } from 'react';
export default function AvatarScene(){
  const host=useRef<HTMLDivElement>(null);
  useEffect(()=>{let disposed=false;let cleanup:undefined|(()=>void);import('./scene.js').then(({mountScene})=>{if(!disposed&&host.current)cleanup=mountScene(host.current,'chat')}).catch(()=>{if(host.current)host.current.dataset.renderer='fallback'});return()=>{disposed=true;cleanup?.()}},[]);
  return <div className="scene-wrap"><div className="scene-grid" aria-hidden="true"/><div ref={host} className="avatar-canvas" role="img" aria-label="Stylized 3D portrait of the site author, based on his reference photo. The head turns toward your pointer."/><div className="scene-fallback" aria-hidden="true"><span>◉ · ◉</span></div><div className="scene-caption"><span className="live-dot"/> INTERACTIVE 3D <span className="scene-hint">Move your pointer</span></div></div>;
}
