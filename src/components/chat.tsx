import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import AvatarScene from './AvatarScene';

interface Message { id: string; roomId: string; text: string; senderId: string; name: string }
type Status = 'idle'|'connecting'|'connected'|'disconnected'|'error';
const ENDPOINT = import.meta.env.VITE_WS_URL || 'wss://real-time-chat-application-backend-34h9.onrender.com';
const validRoom = (value:string) => /^[a-zA-Z0-9_-]{1,40}$/.test(value);
function roomCode(){return Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n%32]).join('')}
function initialRoom(){const value=new URLSearchParams(location.search).get('room')||'';return validRoom(value)?value:'';}
function Mark(){return <span className="mark" aria-hidden="true"><i/><i/><i/></span>}
export default function Chat(){
  const [status,setStatus]=useState<Status>('idle');
  const [roomId,setRoomId]=useState(initialRoom);
  const [name,setName]=useState('');
  const [message,setMessage]=useState('');
  const [messages,setMessages]=useState<Message[]>([]);
  const [members,setMembers]=useState(0);
  const [myId,setMyId]=useState('');
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const [inRoom,setInRoom]=useState(false);
  const socket=useRef<WebSocket|null>(null);
  const timeout=useRef<number|undefined>(undefined);
  const end=useRef<HTMLDivElement>(null);
  const copiedTimer=useRef<number|undefined>(undefined);
  const phase=useRef<Status>('idle');
  const nameField=useRef<HTMLInputElement>(null);
  const setPhase=(next:Status)=>{phase.current=next;setStatus(next)};
  useEffect(()=>()=>{clearTimeout(timeout.current);clearTimeout(copiedTimer.current);const ws=socket.current;socket.current=null;ws?.close();},[]);
  useEffect(()=>{end.current?.scrollIntoView({block:'nearest',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})},[messages]);
  function stop(){clearTimeout(timeout.current);const ws=socket.current;socket.current=null;ws?.close();}
  function connect(code:string){
    const nick=name.trim();
    if(!nick){setError('Enter your display name first.');nameField.current?.focus();return}
    if(!validRoom(code)){setError('Use 1–40 letters, numbers, hyphens or underscores for the room code.');return}
    stop(); setRoomId(code);setError('');setNotice('');setMessages([]);setMembers(0);setMyId('');setInRoom(true);setPhase('connecting');
    const url=new URL(location.href);url.searchParams.set('room',code);history.replaceState(null,'',url);
    let ws:WebSocket;
    try{ws=new WebSocket(ENDPOINT);socket.current=ws}catch{setPhase('error');setError('Could not open the connection.');return}
    timeout.current=window.setTimeout(()=>{if(socket.current===ws&&phase.current==='connecting'){stop();setPhase('error');setError('The server is taking longer than expected to wake up. Try reconnecting.')}},65000);
    ws.onopen=()=>{if(socket.current===ws)ws.send(JSON.stringify({type:'join',payload:{roomId:code,name:nick}}))};
    ws.onmessage=(event)=>{
      if(socket.current!==ws)return;
      try{
        const msg=JSON.parse(event.data),p=msg.payload;
        if(!p||typeof msg.type!=='string')return;
        if(msg.type==='joined'&&typeof p.senderId==='string')setMyId(p.senderId);
        if(msg.type==='history'&&Array.isArray(p.messages)){setMessages(p.messages.filter((m:Message)=>m.roomId===code&&typeof m.text==='string'));clearTimeout(timeout.current);setPhase('connected')}
        if(msg.type==='room-info'&&Number.isFinite(p.noofClients)){setMembers(p.noofClients);clearTimeout(timeout.current);setPhase('connected')}
        if(msg.type==='message'&&p.roomId===code&&typeof p.text==='string'&&typeof p.id==='string')setMessages(prev=>prev.some(m=>m.id===p.id)?prev:[...prev,p]);
      }catch{/* Ignore malformed server events. */}
    };
    ws.onerror=()=>{if(socket.current===ws){clearTimeout(timeout.current);setPhase('error');setError('Connection failed. The server may be sleeping. Reconnect to try again.')}};
    ws.onclose=()=>{if(socket.current===ws){socket.current=null;clearTimeout(timeout.current);if(phase.current!=='error'){setPhase('disconnected');setError('Connection closed. You can reconnect to this room.')}}};
  }
  function leave(){stop();setInRoom(false);setPhase('idle');setMessages([]);setMembers(0);setMyId('');setMessage('');setError('');setNotice('');const url=new URL(location.href);url.searchParams.delete('room');history.replaceState(null,'',url)}
  function send(e:FormEvent){e.preventDefault();const ws=socket.current,text=message.trim();if(!text||status!=='connected'||ws?.readyState!==WebSocket.OPEN)return;try{ws.send(JSON.stringify({type:'message',payload:{id:crypto.randomUUID(),roomId,text}}));setMessage('')}catch{setError('Message could not be sent. Try reconnecting.')}}
  async function copyInvite(){try{const url=new URL(location.href);url.searchParams.set('room',roomId);await navigator.clipboard.writeText(url.toString());setNotice('Invite link copied');clearTimeout(copiedTimer.current);copiedTimer.current=window.setTimeout(()=>setNotice(''),3000)}catch{setNotice('Copy the room code: '+roomId)}}
  function join(e:FormEvent){e.preventDefault();connect(roomId.trim())}
  return <div className="relay">
    <header className="nav"><a className="brand" href="/" onClick={e=>{if(inRoom){e.preventDefault();leave()}}}><Mark/> <span>relay<span className="brand-dot">.</span></span></a><span className="nav-label">REAL-TIME CHAT</span><a href="https://github.com/kazo-ai/-Real-Time-Chat-App-frontend" className="source-link" target="_blank" rel="noreferrer">Source ↗</a></header>
    {!inRoom?<main className="lobby">
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="live-dot"/> WEB SOCKET CHAT</div>
          <h1>Good chats<br/>begin <em>here.</em></h1>
          <p className="hero-description">A room code, a name, a conversation. Start a temporary live chat and invite anyone to join.</p>
          <form className="join-card" onSubmit={join}>
            <label htmlFor="chat-name">Your display name</label><input id="chat-name" ref={nameField} value={name} onChange={e=>setName(e.target.value)} maxLength={36} placeholder="e.g. Kazo" required autoComplete="nickname"/>
            <label htmlFor="room-code">Room code</label><div className="join-control"><input id="room-code" value={roomId} onChange={e=>setRoomId(e.target.value)} maxLength={40} placeholder="Enter a room code" autoComplete="off"/><button className="primary" type="submit">Join room <span>↗</span></button></div>
            <button type="button" className="create" onClick={()=>connect(roomCode())}>＋ Create a new room</button>
            {error&&<p role="alert" className="error">{error}</p>}
          </form>
        </div>
        <AvatarScene/>
      </section>
      <section className="how"><div><span>01</span><h2>Create</h2><p>Generate a unique room code or use your own.</p></div><div><span>02</span><h2>Invite</h2><p>Share the link so friends can enter with their names.</p></div><div><span>03</span><h2>Talk</h2><p>Messages and participant counts update live while connected.</p></div></section>
      <footer>Built by Kazo <span>Temporary rooms expire when everyone leaves. Avoid sensitive information.</span></footer>
    </main>:<main className="room-layout">
      <aside className="room-rail"><div className="room-mini"><Mark/><span>YOUR ROOM</span><strong>{roomId}</strong></div><div className="rail-info"><span className={'status-dot '+status}/>{status==='connected'?'Live connection':status==='connecting'?'Connecting':'Offline'}</div><div className="rail-info"><span>●</span>{members} {members===1?'participant':'participants'}</div><button className="secondary" onClick={copyInvite}>Copy invite link ↗</button>{notice&&<p role="status" className="notice">{notice}</p>}<button className="leave" onClick={leave}>← Leave room</button><p className="room-tip">Temporary room. Chat history stays only while participants remain connected to the server.</p></aside>
      <section className="conversation">
        <header className="conversation-header"><div><p>ROOM / {roomId}</p><h1>Conversation</h1></div><span className={'status-pill '+status}><span className={'status-dot '+status}/>{status==='connected'?'Connected':status==='connecting'?'Connecting…':'Not connected'}</span></header>
        <div className="messages" role="log" aria-label="Messages" aria-live="polite">
          {status==='connecting'&&<div className="room-empty"><span className="spinner"/><h2>Making the connection.</h2><p>The Render server may need a moment to wake up. You can leave or retry if it times out.</p></div>}
          {error&&<div className="connection-error" role="alert"><p>{error}</p><button className="secondary" onClick={()=>connect(roomId)}>Reconnect</button></div>}
          {status==='connected'&&messages.length===0&&<div className="room-empty"><Mark/><h2>You're in.</h2><p>Send the first message or share your invite to bring someone in.</p></div>}
          {messages.map(m=><article key={m.id} className={'bubble-row '+(m.senderId===myId?'mine':'theirs')}><span className="message-avatar">{(m.name||'Guest').slice(0,1).toUpperCase()}</span><div><div className="sender">{m.senderId===myId?'You':m.name||'Guest'}</div><div className="message-bubble">{m.text}</div></div></article>)}
          <div ref={end}/>
        </div>
        <form className="composer" onSubmit={send}><textarea aria-label="Write a message" rows={2} placeholder={status==='connected'?'Write a message…':'Waiting for connection…'} value={message} onChange={e=>setMessage(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();e.currentTarget.form?.requestSubmit()}}} maxLength={2000} disabled={status!=='connected'}/><button type="submit" className="primary" disabled={!message.trim()||status!=='connected'}>Send ↗</button></form>
        <div className="composer-foot">Enter to send · Shift + Enter for a new line</div>
      </section>
    </main>}
  </div>
}
