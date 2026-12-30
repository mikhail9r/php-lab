import { useEffect, useRef, type ReactNode } from 'react';
import { Icon } from './Icons.tsx';
export function Modal({title,onClose,children}:{title:string;onClose:()=>void;children:ReactNode}){
 const ref=useRef<HTMLDialogElement>(null);
 useEffect(()=>{const d=ref.current;d?.showModal();return()=>d?.close();},[]);
 return <dialog aria-label={title} ref={ref} className="modal" onCancel={e=>{e.preventDefault();onClose();}} onClick={e=>{if(e.target===ref.current)onClose();}}>
 <div className="modal-header"><h2>{title}</h2><button className="icon-btn" onClick={onClose} aria-label="Закрыть"><Icon name="close"/></button></div><div className="modal-body">{children}</div></dialog>;
}
