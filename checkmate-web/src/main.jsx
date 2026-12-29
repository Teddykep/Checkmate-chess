import React,{useEffect,useMemo,useRef,useState} from 'react';
import{createRoot}from'react-dom/client';
import{createClient}from'@supabase/supabase-js';
import{Chess}from'chess.js';
import{PawPrint,Palette,Swords,User,LogOut,RotateCcw,Clock,Copy,Check,LoaderCircle}from'lucide-react';
import'./style.css';
const url=import.meta.env.VITE_SUPABASE_URL,key=import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase=url&&key?createClient(url,key):null;
const sets={classic:{label:'Classic',white:'#f8f3e9',black:'#242a35',glyph:'♟'},royal:{label:'Royal',white:'#f4d58d',black:'#7042a0',glyph:'♟'},pixel:{label:'Pixel',white:'#e8f2ff',black:'#2463a6',glyph:'♟'},neon:{label:'Neon',white:'#80f7ff',black:'#b24bff',glyph:'♟'}};
const boards={wood:['#ead7b7','#a87952'],slate:['#cbd5e1','#64748b'],mint:['#d6f2df','#609b7b'],midnight:['#34445d','#182438']};
const botLevels=[{elo:400,label:'Beginner'},{elo:800,label:'Novice'},{elo:1200,label:'Intermediate'},{elo:1600,label:'Advanced'},{elo:2000,label:'Expert'}];
const blockedNameWords=['fuck','shit','bitch','ass','asshole','bastard','damn','hell','crap','dick','pussy','cunt','nigger','faggot','slut','whore'];
function cleanRoomName(value){
 const name=value.trim().replace(/[^a-zA-Z0-9 _.-]/g,'').replace(/\\s+/g,' ').slice(0,20);
 const normalized=name.toLowerCase().replace(/[0-9]/g,ch=>({'0':'o','1':'i','3':'e','4':'a','5':'s','7':'t','8':'b'}[ch]||ch));
 const words=normalized.split(/\\s+/).map(word=>word.replace(/[^a-z]/g,'')).filter(Boolean);
 return name.length>=2&&!words.some(word=>blockedNameWords.includes(word))?name:null;
}
function inferLastMove(previousFen,nextFen){
 if(!previousFen||!nextFen||previousFen===nextFen)return null;
 try{
  const before=new Chess(previousFen),target=nextFen.split(' ').slice(0,4).join(' ');
  for(const candidate of before.moves({verbose:true})){
   const test=new Chess(previousFen);test.move(candidate);
   if(test.fen().split(' ').slice(0,4).join(' ')===target)return candidate;
  }
 }catch{}
 return null;
}
function chooseBotMove(fen,rating,botColor='b'){
 const position=new Chess(fen),moves=position.moves({verbose:true});
 if(!moves.length)return null;
 const values={p:100,n:320,b:330,r:500,q:900,k:20000};
 const noise=rating<=400?1100:rating<=800?550:rating<=1200?240:rating<=1600?90:25;
 const scored=moves.map(move=>{
  const next=new Chess(fen);next.move(move);
  if(next.isCheckmate())return{move,score:100000+Math.random()*noise};
  let score=0;
  for(const row of next.board())for(const piece of row)if(piece)score+=(piece.color===botColor?1:-1)*values[piece.type];
  if(next.isDraw())score-=5;
  return{move,score:score+(Math.random()-.5)*noise};
 });
 scored.sort((a,b)=>b.score-a.score);
 return scored[0].move;
}
function BearPaw({size=34}) {
 return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#f2c66d" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-label="ChessDen bear paw" role="img">
  <path d="M12 13.5c-2.2 0-4.2 1.4-5.2 3.2-.9 1.7-.2 3.8 1.8 3.8 1.1 0 1.9-.6 3.4-.6s2.3.6 3.4.6c2 0 2.7-2.1 1.8-3.8-1-1.8-3-3.2-5.2-3.2Z"/>
  <path d="M5.5 11.5c1.3 0 2.1-1.4 1.8-3-.3-1.7-1.5-2.7-2.7-2.4-1.2.3-1.7 1.8-1.4 3.3.3 1.4 1.1 2.1 2.3 2.1Z"/>
  <path d="M10 8.5c1.3 0 2-1.5 1.8-3.2C11.6 3.5 10.7 2.5 9.5 2.7 8.3 3 7.8 4.5 8 6.2c.2 1.5.8 2.3 2 2.3Z"/>
  <path d="M14 8.5c1.2 0 1.8-.8 2-2.3.2-1.7-.3-3.2-1.5-3.5-1.2-.2-2.1.8-2.3 2.6-.2 1.7.5 3.2 1.8 3.2Z"/>
  <path d="M18.5 11.5c1.2 0 2-.7 2.3-2.1.3-1.5-.2-3-1.4-3.3-1.2-.3-2.4.7-2.7 2.4-.3 1.6.5 3 1.8 3Z"/>
 </svg>;
}
function Piece({color,type,skin}) {
 const fill=sets[skin]?.[color==='w'?'white':'black']||'#f8f3e9';
 const stroke=color==='w'?'#263244':'#f0e7d6';
 const detail=color==='w'?'#d6cbb8':'#111923';
 const shapes={
  p:<><circle cx="50" cy="23" r="10.5"/><path d="M41 36c-1 7-4 12-9 18-4 5-6 12-7 20h50c-1-8-3-15-7-20-5-6-8-11-9-18z"/><path d="M38 76h24"/></>,
  r:<><path d="M28 17h12v10h7V17h7v10h7V17h11v24H28z"/><path d="M35 41h30l-3 34H38z"/><path d="M39 47h22M38 69h24"/></>,
  n:<><path d="M27 77c2-10 6-18 14-25l8-7-7-8c-5-6-4-14 2-19l8-5 2 10 10 3 10 13-4 9-9 4-2 10 8 15z"/><path d="M43 20l8 8 10 2-6-10" /><path d="M55 39c5 1 9 0 13-3" fill="none" stroke={detail} strokeWidth="2.5"/><circle cx="63" cy="32" r="2.6" fill={detail} stroke="none"/><path d="M34 77h34"/></>,
  b:<><circle cx="50" cy="18" r="9"/><path d="M44 27c-2 4-1 6 3 9l-3 8c-4 7-7 16-9 27h30c-2-11-5-20-9-27l-3-8c4-3 5-5 3-9z"/><path d="M44 14l12 9" fill="none" stroke={detail} strokeWidth="2.5"/><path d="M42 43h16M39 68h22"/></>,
  q:<><path d="M25 20l10 9 15-17 15 17 10-9-5 25H30z"/><circle cx="24" cy="17" r="4"/><circle cx="50" cy="10" r="4"/><circle cx="76" cy="17" r="4"/><path d="M34 45h32l-4 30H38z"/><path d="M39 53h22"/></>,
  k:<><path d="M46 8h8v11h11v8H54v11h-8V27H35v-8h11z"/><path d="M39 42c0-7 5-11 11-11s11 4 11 11c0 7 5 12 9 18 3 5 4 10 4 16H26c0-6 1-11 4-16 4-6 9-11 9-18z"/><path d="M38 66h24"/></>
 };
 return <svg className="piece-svg" viewBox="0 0 100 100" aria-hidden="true">
  <g fill={fill} stroke={stroke} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
   {shapes[type]}
   <path d="M27 78h46l4 7H23zM22 86h56l3 7H19z"/>
  </g>
  <path d="M31 82h38M27 89h46" fill="none" stroke={detail} strokeOpacity=".45" strokeWidth="1.5" strokeLinecap="round"/>
 </svg>;
}
function App(){
 const[session,setSession]=useState(null),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[username,setUsername]=useState(''),[authMode,setAuthMode]=useState('in'),[notice,setNotice]=useState(''),[loading,setLoading]=useState(false),[confirmationPending,setConfirmationPending]=useState(false);
 const[skin,setSkin]=useState(localStorage.getItem('cm-skin')||'classic'),[board,setBoard]=useState(localStorage.getItem('cm-board')||'wood'),[theme,setTheme]=useState(localStorage.getItem('cm-interface-theme')||'classic'),[themeOpen,setThemeOpen]=useState(false);
 const[game,setGame]=useState(null),[fen,setFen]=useState(new Chess().fen()),[selected,setSelected]=useState(null),[legal,setLegal]=useState([]),[busy,setBusy]=useState(false),[tab,setTab]=useState('play'),[queue,setQueue]=useState(false),[myId,setMyId]=useState(null),[opponent,setOpponent]=useState('Opponent'),[copied,setCopied]=useState(false),[botGame,setBotGame]=useState(false),[botRating,setBotRating]=useState(800),[roomCodeInput,setRoomCodeInput]=useState(''),[roomName,setRoomName]=useState(localStorage.getItem('cm-room-name')||'Player'),[friendAction,setFriendAction]=useState('create'),[promotion,setPromotion]=useState(null),[lastMove,setLastMove]=useState(null),[isFullscreen,setIsFullscreen]=useState(false),[dragGhost,setDragGhost]=useState(null);

 const gameRef=useRef(game),fenRef=useRef(fen),dragFromRef=useRef(null),suppressClickRef=useRef(false),gameAreaRef=useRef(null);gameRef.current=game;fenRef.current=fen;
 const chess=useMemo(()=>{try{return new Chess(fen)}catch{return new Chess()}},[fen]);
 useEffect(()=>{if(!supabase)return;supabase.auth.getSession().then(({data})=>setSession(data.session));const{data:{subscription}}=supabase.auth.onAuthStateChange((_e,s)=>setSession(s));return()=>subscription.unsubscribe()},[]);
 useEffect(()=>{if(!session)return;loadProfile();},[session]);
 async function loadProfile(){const{data}=await supabase.from('profiles').select('username,piece_skin,board_theme').eq('id',session.user.id).maybeSingle();if(data){setUsername(data.username||'');if(data.piece_skin){setSkin(data.piece_skin);localStorage.setItem('cm-skin',data.piece_skin)}if(data.board_theme){setBoard(data.board_theme);localStorage.setItem('cm-board',data.board_theme)}}}
 async function auth(e){e.preventDefault();if(!supabase){setNotice('Account service is unavailable right now.');return}setLoading(true);setNotice('');try{if(authMode==='up'){const{data,error}=await supabase.auth.signUp({email,password,options:{data:{username},emailRedirectTo:window.location.origin}});if(error)throw error;if(data.session){setSession(data.session);setConfirmationPending(false);setNotice('Account created — you are signed in!')}else{setConfirmationPending(true);setNotice('Check your inbox and tap the ChessDen confirmation link. It should bring you straight back here.')}}else{const{error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;setConfirmationPending(false)}}catch(err){setNotice(err.message)}finally{setLoading(false)}}
 async function resendConfirmation(){if(!supabase||!email)return;setLoading(true);try{const{error}=await supabase.auth.resend({type:'signup',email,options:{emailRedirectTo:window.location.origin}});if(error)throw error;setNotice('A fresh confirmation link is on its way.')}catch(err){setNotice(err.message)}finally{setLoading(false)}}
 async function savePrefs(s=skin,b=board){setSkin(s);setBoard(b);localStorage.setItem('cm-skin',s);localStorage.setItem('cm-board',b);if(session){await supabase.from('profiles').upsert({id:session.user.id,username:username||session.user.email?.split('@')[0],piece_skin:s,board_theme:b})}}
 async function ensureGuestSession(){
  if(session)return session;
  const{data,error}=await supabase.auth.signInAnonymously();
  if(error)throw new Error(error.message.includes('anonymous')?'Guest play is not enabled yet. Please try again later.':error.message);
  if(data.session)setSession(data.session);
  return data.session;
 }
 async function createFriendRoom(){
  if(!supabase){setNotice('Room service is unavailable right now.');return}
  const safeName=cleanRoomName(roomName);if(!safeName){setNotice('Choose a room name without profanity (2–20 characters).');return}localStorage.setItem('cm-room-name',safeName);
  setBusy(true);setNotice('Creating your room…');
  try{
   const guest=await ensureGuestSession();
   if(!guest)throw new Error('Could not start a guest session. Try again.');
   const{data,error}=await supabase.rpc('create_friend_room',{p_display_name:safeName,p_time_control:'rapid'});
   if(error)throw error;
   setBotGame(false);setGame(data);setMyId(guest.user.id);setFen(data.fen);setQueue(true);setNotice('Room created! Share the code with your friend.');setTab('friend');
  }catch(e){setNotice(e.message)}finally{setBusy(false)}
 }
 async function joinFriendRoom(){
  if(!supabase){setNotice('Room service is unavailable right now.');return}
  const safeName=cleanRoomName(roomName);if(!safeName){setNotice('Choose a room name without profanity (2–20 characters).');return}localStorage.setItem('cm-room-name',safeName);
  if(!roomCodeInput.trim()){setNotice('Enter your friend’s room code.');return}
  setBusy(true);setNotice('Joining room…');
  try{
   const guest=await ensureGuestSession();
   if(!guest)throw new Error('Could not start a guest session. Try again.');
   const{data,error}=await supabase.rpc('join_friend_room',{p_room_code:roomCodeInput.trim().toUpperCase(),p_display_name:safeName});
   if(error)throw error;
   setBotGame(false);setGame(data);setMyId(guest.user.id);setFen(data.fen);setQueue(false);setNotice('Joined! You are '+(data.white_id===guest.user.id?'White':'Black')+'.');setTab('friend');
  }catch(e){setNotice(e.message)}finally{setBusy(false)}
 }
 async function findGame(){if(!supabase||!session){setNotice('Sign in to join online matchmaking.');return}setBotGame(false);setBusy(true);setNotice('Looking for an opponent…');try{const{data,error}=await supabase.rpc('find_or_create_match');if(error)throw error;setGame(data);setMyId(session.user.id);setFen(data.fen);setQueue(data.status==='waiting');setNotice(data.status==='waiting'?'Waiting for another player to join…':'Match found! You are '+(data.white_id===session.user.id?'White':'Black')+'.');}catch(e){setNotice(e.message)}finally{setBusy(false)}}

 useEffect(()=>{
  if(!game?.id||!supabase||botGame)return;
  let alive=true,checking=false;
  const syncGame=r=>{
   const current=gameRef.current;
   if(!alive||!r||!current||Number(r.ply)<Number(current.ply))return;
   if(Number(r.ply)>Number(current.ply)||r.fen!==fenRef.current){
    const moved=inferLastMove(fenRef.current,r.fen);
    if(moved)setLastMove(moved);
    setFen(r.fen);
   }
   setGame(r);setQueue(r.status==='waiting');
   if(r.status==='finished'){if(current.status!=='finished'&&String(r.result||'').toLowerCase().includes('checkmate'))haptic([70,35,120,35,180]);setNotice(r.result||'Game finished');}
  };
  const refresh=async()=>{
   if(checking)return;checking=true;
   try{const{data,error}=await supabase.from('games').select('*').eq('id',game.id).maybeSingle();if(!error&&data)syncGame(data);}
   finally{checking=false;}
  };
  const ch=supabase.channel('game-'+game.id)
   .on('postgres_changes',{event:'UPDATE',schema:'public',table:'games',filter:`id=eq.${game.id}`},({new:r})=>syncGame(r))
   .subscribe((status,error)=>{if(status==='CHANNEL_ERROR'||status==='TIMED_OUT')setNotice('Live connection interrupted — syncing game…');});
  refresh();
  const poll=window.setInterval(refresh,1000);
  return()=>{alive=false;window.clearInterval(poll);supabase.removeChannel(ch)};
 },[game?.id,botGame]);
 function startBot(rating){
  const start=new Chess(),playerId=session?.user.id||'local-bot-player',playerColor=Math.random()<0.5?'w':'b';
  const initialGame={id:'bot-'+Date.now(),white_id:playerColor==='w'?playerId:'computer',black_id:playerColor==='b'?playerId:'computer',status:'active',fen:start.fen(),ply:0,result:null};
  setBotGame(true);setBotRating(rating);setMyId(playerId);setGame(initialGame);setFen(start.fen());setLastMove(null);setSelected(null);setLegal([]);setQueue(false);
  setNotice('Playing the '+rating+' estimated-Elo bot ('+(botLevels.find(x=>x.elo===rating)?.label||'')+'). You are '+(playerColor==='w'?'White':'Black')+'.');setTab('bot');
  if(playerColor==='b'){
   setBusy(true);setNotice('You are Black — the bot is making the opening move…');
   window.setTimeout(()=>{
    const opening=new Chess(start.fen()),choice=chooseBotMove(opening.fen(),rating,'w');
    if(choice)opening.move(choice);
    const movePlayed=opening.history({verbose:true}).at(-1);
    setGame({...initialGame,fen:opening.fen(),ply:1});setFen(opening.fen());setLastMove(movePlayed);setNotice('Your turn');setBusy(false);
   },800);
  }
 }
 function haptic(pattern=[18]){try{if(typeof navigator!=='undefined'&&typeof navigator.vibrate==='function')navigator.vibrate(pattern)}catch{}}
  function beginDrag(event,sq){
  if(!isFullscreen)return;
  event.preventDefault();
  try{event.currentTarget.setPointerCapture(event.pointerId)}catch{}
  if(!game||game.status!=='active'||promotion||busy)return;
  const mine=(game.white_id===myId&&chess.turn()==='w')||(game.black_id===myId&&chess.turn()==='b');
  const piece=chess.get(sq);if(!mine||!piece||piece.color!==chess.turn())return;
  dragFromRef.current=sq;setDragGhost({square:sq,x:event.clientX,y:event.clientY});setSelected(sq);setLegal(chess.moves({square:sq,verbose:true}).map(m=>m.to));
 }
 function updateDrag(event){if(dragFromRef.current)setDragGhost({square:dragFromRef.current,x:event.clientX,y:event.clientY});}
 function finishDrag(event){
  event.preventDefault();
  const from=dragFromRef.current;if(!from)return;dragFromRef.current=null;setDragGhost(null);
  const el=document.elementFromPoint(event.clientX,event.clientY);
  const tile=el&&el.closest('[data-square]');const target=tile&&tile.getAttribute('data-square');
  if(!target||target===from)return;
  if(!chess.moves({square:from,verbose:true}).some(m=>m.to===target))return;
  suppressClickRef.current=true;window.setTimeout(()=>{suppressClickRef.current=false},300);
  const pawn=chess.get(from);
  if(pawn&&pawn.type==='p'&&((pawn.color==='w'&&target[1]==='8')||(pawn.color==='b'&&target[1]==='1'))){setPromotion({from:from,to:target,color:pawn.color});setSelected(null);setLegal([]);return;}
  move(target,'q',from);
 }
 function toggleFullscreen(){setIsFullscreen(value=>!value);setDragGhost(null);dragFromRef.current=null;}
 useEffect(()=>{if(!isFullscreen)return;const onKey=e=>{if(e.key==='Escape')setIsFullscreen(false)};window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey)},[isFullscreen]);
 async function move(to,promotionChoice='q',fromSquare=selected){
  if(!fromSquare||busy||!game)return;
  const g=new Chess(fen);let played;try{played=g.move({from:fromSquare,to,promotion:promotionChoice})}catch{return}
  haptic(g.isCheckmate()?[70,35,120,35,180]:g.isCheck()?[45,30,70]:played.captured?[55,25,55]:[18]);
  setLastMove(played);
  setBusy(true);setSelected(null);setLegal([]);
  if(botGame){
   const result=g.isGameOver()?(g.isCheckmate()?'You win by checkmate':'Draw'):null;
   const afterPlayer={...game,fen:g.fen(),ply:game.ply+1,status:result?'finished':'active',result};
   setGame(afterPlayer);setLastMove(g.history({verbose:true}).at(-1));setFen(g.fen());
   if(result){setNotice(result);setBusy(false);return}
   setNotice('Bot is thinking…');
   window.setTimeout(()=>{
    const reply=new Chess(g.fen()),choice=chooseBotMove(reply.fen(),botRating,game.white_id==='computer'?'w':'b');
    if(choice)reply.move(choice);
    const botResult=reply.isGameOver()?(reply.isCheckmate()?'Bot wins by checkmate':'Draw'):null;
    const afterBot={...afterPlayer,fen:reply.fen(),ply:afterPlayer.ply+1,status:botResult?'finished':'active',result:botResult};
    if(botResult&&botResult.toLowerCase().includes('checkmate'))haptic([70,35,120,35,180]);setGame(afterBot);setLastMove(reply.history({verbose:true}).at(-1));setFen(reply.fen());setNotice(botResult||'Your turn');setBusy(false);
   },800);
   return;
  }
  const{data,error}=await supabase.rpc('make_chess_move',{p_game_id:game.id,p_expected_ply:game.ply,p_fen:g.fen(),p_san:g.history().at(-1),p_result:g.isGameOver()?(g.isCheckmate()?(g.turn()==='w'?'Black wins by checkmate':'White wins by checkmate'):'Draw') : null});
  if(error)setNotice(error.message);else{setGame(data);setFen(data.fen);setNotice(data.result||'Move played')}
  setBusy(false);
 }
 function squareClick(sq){if(suppressClickRef.current){suppressClickRef.current=false;return}if(!game||game.status!=='active'||promotion)return;const mine=(game.white_id===myId&&chess.turn()==='w')||(game.black_id===myId&&chess.turn()==='b');if(!mine)return;if(selected&&legal.includes(sq)){const pawn=chess.get(selected);if(pawn?.type==='p'&&((pawn.color==='w'&&sq[1]==='8')||(pawn.color==='b'&&sq[1]==='1'))){setPromotion({from:selected,to:sq,color:pawn.color});setSelected(null);setLegal([]);return}move(sq);return}if(chess.get(sq)&&((chess.turn()==='w'&&chess.get(sq).color==='w')||(chess.turn()==='b'&&chess.get(sq).color==='b'))){setSelected(sq);setLegal(chess.moves({square:sq,verbose:true}).map(m=>m.to))}else{setSelected(null);setLegal([])}}
 
 const checkedKing=chess.isCheck()?(()=>{for(const rank of '12345678')for(const file of 'abcdefgh'){const sq=file+rank,p=chess.get(sq);if(p?.type==='k'&&p.color===chess.turn())return sq}return null})():null;
 const squares=Array.from({length:64},(_,i)=>{const f='abcdefgh'[i%8],r=8-Math.floor(i/8);return f+r});
 const movePath=(from,to,flipped=false,piece=null)=>{
  if(!from||!to)return '';
  const point=sq=>{const file='abcdefgh'.indexOf(sq[0]),rank=Number(sq[1])-1;return{x:(flipped?7-file:file)*100+50,y:(flipped?rank:7-rank)*100+50}};
  const a=point(from),b=point(to),dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1;
  const ux=dx/len,uy=dy/len,px=-uy,py=ux,baseX=b.x-ux*38,baseY=b.y-uy*38;
  const arrow=piece==='n'?'':`M ${b.x} ${b.y} L ${baseX+px*23} ${baseY+py*23} L ${baseX-px*23} ${baseY-py*23} Z`;
  const lineEndX=piece==='n'?b.x:baseX,lineEndY=piece==='n'?b.y:baseY;
  return {d:`M ${a.x} ${a.y} L ${lineEndX} ${lineEndY}`,x:a.x,y:a.y,endX:b.x,endY:b.y,arrow};
 };
 async function signOut(){await supabase.auth.signOut();setGame(null);setTab('play')}
 if(!supabase)return <main className="setup"><div className="brand"><PawPrint/> CHESSDEN</div><h1>Your chess club starts here.</h1><p className="muted">The mobile-ready app is built. Connect a Supabase project to turn on real accounts, persistent profiles, and live matchmaking.</p><div className="setupbox"><h2>Quick setup</h2><ol><li>Create a free project at <a href="https://supabase.com/dashboard" target="_blank">Supabase</a>.</li><li>Run the SQL in <code>supabase/schema.sql</code> in the SQL Editor.</li><li>Copy <code>.env.example</code> to <code>.env</code> and add your project URL and publishable/anon key.</li><li>Run <code>npm install</code>, then <code>npm run dev</code>.</li></ol><p>Full deployment steps are in <code>README.md</code>.</p></div></main>;
 return <div className="app" data-theme={theme}><header><div className="brand"><PawPrint size={24}/> CHESSDEN</div><div className="headright">{session?<><span className="userpill"><User size={15}/>{username||session.user.email}</span><button className="iconbtn" onClick={signOut}><LogOut size={17}/></button></>:<span className="online">♟ FRIEND MATCHES</span>}</div></header>
 <nav><button className={['play','bot','friend'].includes(tab)?'active':''} onClick={()=>setTab('play')}><Swords size={17}/> Play</button><button className={tab==='account'?'active':''} onClick={()=>setTab('account')}><User size={17}/> Account</button><div className="theme-menu-wrap"><button className={`theme-menu-trigger ${themeOpen?'active':''}`} aria-expanded={themeOpen} onClick={()=>setThemeOpen(v=>!v)}><Palette size={17}/> Themes</button>{themeOpen&&<div className="theme-dropdown" role="menu"><b>Interface theme</b>{[{id:'classic',name:'Classic',desc:'The original look, simple.',icon:'♟'},{id:'spring',name:'Spring',desc:'Mossy stones, fresh grass & flowers',icon:'🌿'},{id:'moonlit',name:'Moonlit',desc:'Twilight stone with a soft violet glow',icon:'☾'},{id:'coral',name:'Sea',desc:'Deep ocean blues, turquoise water & rolling waves',icon:'🌊'}].map(option=><button key={option.id} role="menuitem" className={`theme-option ${theme===option.id?'chosen':''}`} onClick={()=>{setTheme(option.id);localStorage.setItem('cm-interface-theme',option.id);setThemeOpen(false)}}><span className="theme-option-icon">{option.icon}</span><span><strong>{option.name}</strong><small>{option.desc}</small></span>{theme===option.id&&<Check size={16}/>}</button>)}</div>}</div></nav>
 <main>{tab==='play'?<section className="play"><p className="eyebrow">WELCOME TO CHESSDEN</p><h1>What would you like to play?</h1><div className="mode-grid"><button className="mode-card" onClick={()=>setTab('bot')}><span className="mode-icon">♟</span><b>Play a bot</b><small>Practice against the computer and choose a difficulty.</small><span className="mode-arrow">Open bot area →</span></button><button className="mode-card" onClick={()=>setTab('friend')}><span className="mode-icon">♞</span><b>Play a friend</b><small>Create a private room or join with a room code.</small><span className="mode-arrow">Open friend area →</span></button></div>{notice&&<p className="notice">{notice}</p>}</section>:tab==='bot'?<section className="play"><button className="back-link" onClick={()=>setTab('play')}>← Back to Play</button><p className="eyebrow">COMPUTER PRACTICE</p><h1>Play a bot.</h1><div className="bot-picker"><b>Bot difficulty</b><label>Bot difficulty<select aria-label="Bot difficulty" value={botRating} onChange={e=>setBotRating(Number(e.target.value))}>{botLevels.map(level=><option key={level.elo} value={level.elo}>{level.elo} Elo ({level.label})</option>)}</select></label><button className="primary" onClick={()=>startBot(botRating)}>Start bot game</button><p>Ratings are approximate difficulty levels.</p></div>{botGame&&game&&<><div ref={gameAreaRef} className={`gamepanel ${isFullscreen?'fullscreen-mode':''}`}><div className="fullscreen-controls"><button className="secondary" onClick={toggleFullscreen}>{isFullscreen?'Exit full screen':'Full screen'}</button></div><div className="player"><div className="avatar"><BearPaw size={34}/></div><div><b>{game.white_id===myId?(game.white_name||'You'):(game.white_name||'Opponent')}</b><small>White pieces</small></div></div><div className="board bot-board" onPointerUp={finishDrag} onPointerMove={updateDrag} onPointerCancel={()=>{dragFromRef.current=null;setDragGhost(null)}} style={{'--light':boards[board][0],'--dark':boards[board][1]}}>{(game.black_id===myId?[...squares].reverse():squares).map((sq,i)=>{const p=chess.get(sq),isLight=(Math.floor(i/8)+i%8)%2===0;return <button key={sq} data-square={sq} aria-label={sq} onPointerDown={e=>beginDrag(e,sq)} onClick={()=>squareClick(sq)} className={`square ${isLight?'light':'dark'} ${selected===sq?'selected':''} ${legal.includes(sq)?'target':''} ${legal.includes(sq)&&(chess.get(sq)?.color!==chess.turn()||chess.moves({square:selected,verbose:true}).some(m=>m.to===sq&&m.flags.includes('e')))?'capture-target':''} ${sq===checkedKing?'in-check':''} ${game.status==='finished'&&chess.isCheck()&&sq===checkedKing?'checkmate-king':''} ${game.status==='finished'&&chess.isCheck()&&sq===checkedKing?'checkmate-king':''}`} style={p?{'--fragment-color':sets[skin]?.[p.color==='w'?'white':'black']||'#f8f3e9'}:undefined}>{p&&<Piece color={p.color} type={p.type} skin={skin}/>}{(game.black_id===myId?sq[0]==='h':sq[0]==='a')&&<small className="coord rank">{sq[1]}</small>}{(game.black_id===myId?sq[1]==='8':sq[1]==='1')&&<small className="coord file">{sq[0]}</small>}</button>})}{lastMove&&<svg className="move-path" viewBox="0 0 800 800" aria-hidden="true"><path d={movePath(lastMove.from,lastMove.to,game.black_id===myId,lastMove.piece).d}/><circle cx={movePath(lastMove.from,lastMove.to,game.black_id===myId,lastMove.piece).x} cy={movePath(lastMove.from,lastMove.to,game.black_id===myId,lastMove.piece).y} r="15"/>{lastMove.piece==='n'?<circle className="move-path-end" cx={movePath(lastMove.from,lastMove.to,game.black_id===myId,lastMove.piece).endX} cy={movePath(lastMove.from,lastMove.to,game.black_id===myId,lastMove.piece).endY} r="15"/>:<path className="move-path-arrow" d={movePath(lastMove.from,lastMove.to,game.black_id===myId,lastMove.piece).arrow}/>}</svg>}</div>{dragGhost&&(()=>{const piece=chess.get(dragGhost.square);return piece?<div className="drag-ghost" style={{left:dragGhost.x,top:dragGhost.y}}><Piece color={piece.color} type={piece.type} skin={skin}/></div>:null})()}<div className="player bottom"><div className="avatar"><BearPaw size={34}/></div><div><b>{botGame?'Bot · '+botRating+' Elo ('+(botLevels.find(x=>x.elo===botRating)?.label||'')+')':(game.black_id===myId?(game.black_name||'You'):(game.black_name||'Opponent'))}</b><small>Black pieces</small></div></div></div><div className={`status fullscreen-checkmate-status ${game.status==='finished'?'checkmate-status':''}`}>{game.status==='waiting'?'Waiting for opponent…':game.status==='finished'?(game.result||'Game over'):(chess.turn()===(game.white_id===myId?'w':'b')?'Your turn':'Opponent’s turn')}</div></div><div className={`status ${game.status==='finished'?'checkmate-status':''}`}>{game.status==='waiting'?'Waiting for opponent…':game.status==='finished'?(game.result||'Game over'):(chess.turn()===(game.white_id===myId?'w':'b')?'Your turn':'Opponent’s turn')}</div><button className="secondary full-action" onClick={()=>{setGame(null);setBotGame(false);setFen(new Chess().fen());setQueue(false);setNotice('Ready for a new match.')}}><RotateCcw size={17}/> New game</button></>}{notice&&<p className="notice">{notice}</p>}</section>:tab==='friend'?<section className="play"><button className="back-link" onClick={()=>setTab('play')}>← Back to Play</button><p className="eyebrow">PRIVATE MATCHES</p><h1>Play a friend.</h1><div className="friend-rooms"><b>Friend room</b><label>Choose an action<select value={friendAction} onChange={e=>setFriendAction(e.target.value)}><option value="create">Create a room</option><option value="join">Join a room</option></select></label><label>Room display name<input aria-label="Room display name" value={roomName} onChange={e=>setRoomName(e.target.value.slice(0,20))} maxLength="20" placeholder="Your name in this match"/></label><small>2–20 characters. Profanity is blocked.</small>{friendAction==='create'?<button className="primary" onClick={createFriendRoom} disabled={busy}>{busy?'Creating…':'Create room'}</button>:<div className="join-room"><input aria-label="Friend room code" value={roomCodeInput} onChange={e=>setRoomCodeInput(e.target.value.toUpperCase().slice(0,6))} placeholder="Enter 6-character code" maxLength="6"/><button className="primary" onClick={joinFriendRoom} disabled={busy}>Join room</button></div>}{game?.room_code&&<div className="room-code"><strong>{game.room_code}</strong><button className="secondary" onClick={()=>{navigator.clipboard?.writeText(game.room_code);setCopied(true);window.setTimeout(()=>setCopied(false),1500)}}><Copy size={15}/>{copied?'Copied':'Copy code'}</button></div>}</div>{!botGame&&game&&<><div ref={gameAreaRef} className={`gamepanel ${isFullscreen?'fullscreen-mode':''}`}><div className="fullscreen-controls"><button className="secondary" onClick={toggleFullscreen}>{isFullscreen?'Exit full screen':'Full screen'}</button></div><div className="player"><div className="avatar"><BearPaw size={34}/></div><div><b>{game.white_id===myId?(game.black_name||'Opponent'):(game.white_name||'Opponent')}</b><small>{game.white_id===myId?'Black pieces':'White pieces'}</small></div></div><div className="board" onPointerUp={finishDrag} onPointerMove={updateDrag} onPointerCancel={()=>{dragFromRef.current=null;setDragGhost(null)}} style={{'--light':boards[board][0],'--dark':boards[board][1]}}>{(game.white_id===myId?squares:[...squares].reverse()).map((sq,i)=>{const p=chess.get(sq),isLight=(Math.floor("abcdefgh".indexOf(sq[0])+Number(sq[1]))%2===0);return <button key={sq} data-square={sq} aria-label={sq} onPointerDown={e=>beginDrag(e,sq)} onClick={()=>squareClick(sq)} className={`square ${isLight?'light':'dark'} ${selected===sq?'selected':''} ${legal.includes(sq)?'target':''} ${legal.includes(sq)&&(chess.get(sq)?.color!==chess.turn()||chess.moves({square:selected,verbose:true}).some(m=>m.to===sq&&m.flags.includes('e')))?'capture-target':''} ${sq===checkedKing?'in-check':''}`}>{p&&<Piece color={p.color} type={p.type} skin={skin}/>}{(game.white_id===myId?sq[0]==='a':sq[0]==='h')&&<small className="coord rank">{sq[1]}</small>}{(game.white_id===myId?sq[1]==='1':sq[1]==='8')&&<small className="coord file">{sq[0]}</small>}</button>})}{lastMove&&<svg className="move-path" viewBox="0 0 800 800" aria-hidden="true"><path d={movePath(lastMove.from,lastMove.to,game.white_id!==myId,lastMove.piece).d}/><circle cx={movePath(lastMove.from,lastMove.to,game.white_id!==myId,lastMove.piece).x} cy={movePath(lastMove.from,lastMove.to,game.white_id!==myId,lastMove.piece).y} r="15"/>{lastMove.piece==='n'?<circle className="move-path-end" cx={movePath(lastMove.from,lastMove.to,game.white_id!==myId,lastMove.piece).endX} cy={movePath(lastMove.from,lastMove.to,game.white_id!==myId,lastMove.piece).endY} r="15"/>:<path className="move-path-arrow" d={movePath(lastMove.from,lastMove.to,game.white_id!==myId,lastMove.piece).arrow}/>}</svg>}</div>{dragGhost&&(()=>{const piece=chess.get(dragGhost.square);return piece?<div className="drag-ghost" style={{left:dragGhost.x,top:dragGhost.y}}><Piece color={piece.color} type={piece.type} skin={skin}/></div>:null})()}<div className="player bottom"><div className="avatar"><BearPaw size={34}/></div><div><b>{game.white_id===myId?(game.white_name||'You'):(game.black_name||'You')}</b><small>{game.white_id===myId?'White pieces':'Black pieces'}</small></div></div></div><div className={`status fullscreen-checkmate-status ${game.status==='finished'?'checkmate-status':''}`}>{game.status==='waiting'?'Waiting for opponent…':game.status==='finished'?(game.result||'Game over'):(chess.turn()===(game.white_id===myId?'w':'b')?'Your turn':'Opponent’s turn')}</div></div><div className={`status ${game.status==='finished'?'checkmate-status':''}`}>{game.status==='waiting'?'Waiting for opponent…':game.status==='finished'?(game.result||'Game over'):(chess.turn()===(game.white_id===myId?'w':'b')?'Your turn':'Opponent’s turn')}</div><button className="secondary full-action" onClick={()=>{setGame(null);setBotGame(false);setFen(new Chess().fen());setQueue(false);setNotice('Ready for a new match.')}}><RotateCcw size={17}/> New game</button></>}{notice&&<p className="notice">{notice}</p>}</section>:<section><p className="eyebrow">YOUR PLAYER PROFILE</p><h1>{session?'Welcome back.':'Join the game.'}</h1>{session?<div className="setupbox"><p>Signed in as <b>{session.user.email}</b></p><label>Display name<input value={username} onChange={e=>setUsername(e.target.value)} placeholder="Choose a username"/></label><button className="primary" onClick={()=>savePrefs()}>Save profile</button><button className="secondary" onClick={signOut}>Sign out</button></div>:<form className="auth" onSubmit={auth}><div className="toggle"><button type="button" className={authMode==='in'?'on':''} onClick={()=>setAuthMode('in')}>Sign in</button><button type="button" className={authMode==='up'?'on':''} onClick={()=>setAuthMode('up')}>Create account</button></div>{authMode==='up'&&<label>Username<input value={username} onChange={e=>setUsername(e.target.value)} required minLength="3" maxLength="20" placeholder="Your chess name"/></label>}<label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="you@example.com"/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required minLength="6" placeholder="At least 6 characters"/></label><button className="primary" disabled={loading}>{loading?'Please wait…':authMode==='in'?'Sign in':'Create account'}</button>{notice&&<p className="notice">{notice}</p>}{confirmationPending&&<button type="button" className="secondary" onClick={resendConfirmation} disabled={loading}>Resend confirmation email</button>}</form>}</section>}</main>{promotion&&<div className="promotion-backdrop"><div className="promotion-dialog" role="dialog" aria-modal="true" aria-label="Choose promotion piece"><b>Promote your pawn</b><p>Choose a piece:</p><div className="promotion-options">{['q','r','b','n'].map(type=><button key={type} onClick={()=>{const choice=promotion;setPromotion(null);move(choice.to,type,choice.from)}}><span>{({w:{q:'♕',r:'♖',b:'♗',n:'♘'},b:{q:'♛',r:'♜',b:'♝',n:'♞'}})[promotion.color][type]}</span><small>{{q:'Queen',r:'Rook',b:'Bishop',n:'Knight'}[type]}</small></button>)}</div><button className="promotion-cancel" onClick={()=>setPromotion(null)}>Cancel</button></div></div>}<footer>CHESSDEN <span>PLAY SMART. PLAY FAIR.</span></footer></div>
}
createRoot(document.getElementById('root')).render(<App/>);