import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { chapters, experiences, identity, personalWishes } from "./data";
import { finalLetter, letters, type HopeLetter } from "./letters";
import {
  backgroundMusic,
  galleryCollections,
  hopePhotos,
  hopeQuizQuestions,
  passwordConfig,
  reasonsToCelebrate,
} from "./hopeverseConfig";

type Scene = "sky" | "password" | "welcome" | "castle" | "garden" | "finale";
type RoomId = "library" | "music" | "games" | "treasure" | "observatory";

const Crown = () => <span className="glyph">♛</span>;
const Camera = () => <span className="glyph">◉</span>;
const Check = () => <span className="glyph">✓</span>;
const Gift = () => <span className="glyph">♧</span>;
const Heart = ({fill}:{fill?:string}) => <span className="glyph" style={{color:fill}}>♥</span>;
const Play = () => <span className="glyph">▶</span>;
const Sparkles = () => <span className="glyph">✦</span>;
const Star = () => <span className="glyph">★</span>;

function BackgroundMusic({enabled,onToggle}:{enabled:boolean;onToggle:()=>void}) {
  const videoId=backgroundMusic.youtubeVideoId;
  const embedUrl=`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&loop=1&playlist=${videoId}&controls=0&playsinline=1&rel=0`;
  return <aside className={`background-music-control ${enabled?"music-on":""}`}>
    {enabled&&<iframe title={backgroundMusic.title} src={embedUrl} allow="autoplay; encrypted-media" referrerPolicy="strict-origin-when-cross-origin" aria-hidden="true" tabIndex={-1}/>}
    <button onClick={onToggle} aria-label={enabled?"Pause background music":"Play background music"} aria-pressed={enabled}>{enabled?"♫ MUSIC ON · PAUSE":"♫ MUSIC OFF"}</button>
  </aside>;
}

function Stars() {
  return <div className="stars journey-stars" aria-hidden="true">{Array.from({length:72},(_,i)=><i key={i} style={{"--x":`${(i*37)%100}%`,"--y":`${(i*61)%100}%`,"--d":`${(i%7)*.3}s`} as React.CSSProperties}/>)}</div>;
}

function App() {
  const [scene,setScene]=useState<Scene>("sky");
  const [activeRoom,setActiveRoom]=useState<RoomId|null>(null);
  const [password,setPassword]=useState("");
  const [passwordVisible,setPasswordVisible]=useState(false);
  const [passwordError,setPasswordError]=useState(false);
  const [motionOn,setMotionOn]=useState(true);
  const [backgroundMusicOn,setBackgroundMusicOn]=useState(false);
  const [exploredRooms,setExploredRooms]=useState<RoomId[]>(()=>readStoredArray<RoomId>("hopeverse-rooms-explored"));
  const duration=motionOn ? .85 : .01;
  const openRoom=(id:RoomId)=>{
    setActiveRoom(id);
    setExploredRooms(current=>{
      if(current.includes(id))return current;
      const next=[...current,id];
      localStorage.setItem("hopeverse-rooms-explored",JSON.stringify(next));
      return next;
    });
  };
  useEffect(()=>{
    window.scrollTo(0,0);
    if(scene!=="welcome")return;
    const timer=window.setTimeout(()=>setScene("castle"),motionOn?2200:0);
    return ()=>window.clearTimeout(timer);
  },[scene,motionOn]);

  return (
    <main className={`journey-app ${motionOn?"journey-motion-on":"journey-motion-reduced"} min-h-screen`}>
      {(scene==="sky"||scene==="password"||scene==="welcome")&&<div className="journey-watermark" aria-label="Hopeverse">Hopeverse</div>}
      <BackgroundMusic enabled={backgroundMusicOn} onToggle={()=>setBackgroundMusicOn(enabled=>!enabled)}/>
      <Stars />
      <AnimatePresence mode="wait" initial={false}>
        {scene==="sky"&&<motion.div key="sky" className="journey-scene-wrap" initial={{opacity:0}} animate={{opacity:1}} exit={{y:"-100vh",scale:1.2,opacity:0,transition:{duration}}}>
          <SkyScene motionOn={motionOn} onBegin={()=>{setBackgroundMusicOn(true);setScene("password")}}/>
        </motion.div>}
        {scene==="password"&&<motion.div key="password" className="journey-scene-wrap" initial={{y:"100vh",opacity:0}} animate={{y:0,opacity:1,transition:{duration}}} exit={{y:"-28vh",scale:.9,opacity:0,transition:{duration:.55}}}>
          <PasswordGate value={password} visible={passwordVisible} error={passwordError} onChange={value=>{setPassword(value);setPasswordError(false)}} onToggleVisible={()=>setPasswordVisible(value=>!value)} onSubmit={()=>{if(password===passwordConfig.secret){setPasswordError(false);setScene("welcome")}else setPasswordError(true)}}/>
        </motion.div>}
        {scene==="welcome"&&<motion.div key="welcome" className="journey-scene-wrap" initial={{scale:.65,opacity:0,y:100}} animate={{scale:1,opacity:1,y:0,transition:{duration:.9}}} exit={{scale:1.5,opacity:0,transition:{duration:.65}}}>
          <WelcomeHome motionOn={motionOn} onEnter={()=>setScene("castle")}/>
        </motion.div>}
        {scene==="castle"&&activeRoom===null&&<motion.div key="castle" className="journey-scene-wrap" initial={{scale:1.35,opacity:0,y:150}} animate={{scale:1,opacity:1,y:0,transition:{duration}}} exit={{scale:.72,y:120,opacity:0,transition:{duration:.7}}}>
          <CastleScene motionOn={motionOn} exploredRooms={exploredRooms} onRoom={openRoom} onGarden={()=>setScene("garden")} onMotion={()=>setMotionOn(value=>!value)}/>
        </motion.div>}
        {scene==="castle"&&activeRoom!==null&&<motion.div key={`room-${activeRoom}`} className="journey-scene-wrap" initial={{x:"100vw",opacity:0}} animate={{x:0,opacity:1,transition:{duration:.65}}} exit={{x:"-100vw",opacity:0,transition:{duration:.5}}}>
          <CastleRoom room={activeRoom} onBack={()=>setActiveRoom(null)} onGarden={()=>{setActiveRoom(null);setScene("garden")}} backgroundMusicOn={backgroundMusicOn} onToggleBackgroundMusic={()=>setBackgroundMusicOn(enabled=>!enabled)}/>
        </motion.div>}
        {scene==="garden"&&<motion.div key="garden" className="journey-scene-wrap" initial={{x:"100vw",opacity:0}} animate={{x:0,opacity:1,transition:{duration}}} exit={{x:"-100vw",opacity:0,transition:{duration:.6}}}>
          <GardenScene onCastle={()=>setScene("castle")} onFinale={()=>setScene("finale")} motionOn={motionOn} onMotion={()=>setMotionOn(value=>!value)}/>
        </motion.div>}
        {scene==="finale"&&<motion.div key="finale" className="journey-scene-wrap" initial={{scale:1.25,opacity:0}} animate={{scale:1,opacity:1,transition:{duration}}} exit={{scale:.8,opacity:0,transition:{duration:.5}}}>
          <BirthdayFinale onGarden={()=>setScene("garden")} onRevisit={()=>{setActiveRoom(null);setScene("sky")}} backgroundMusicOn={backgroundMusicOn} onToggleBackgroundMusic={()=>setBackgroundMusicOn(enabled=>!enabled)}/>
        </motion.div>}
      </AnimatePresence>
    </main>
  );
}

function readStoredArray<T>(key:string):T[] {
  try {
    const value:unknown=JSON.parse(localStorage.getItem(key)||"[]");
    return Array.isArray(value)?value as T[]:[];
  } catch {
    return [];
  }
}

type GameProgress = {
  heartScore:number;
  caughtHearts:number[];
  memoryCards:string[];
  memoryMatched:string[];
  flowerCount:number;
  treasureUnlocked:boolean;
};

function readGameProgress():GameProgress {
  try {
    const stored:Partial<GameProgress>=JSON.parse(localStorage.getItem("hopeverse-game-progress")||"{}");
    return {
      heartScore:Number.isInteger(stored.heartScore)?Math.min(20,Math.max(0,stored.heartScore!)):0,
      caughtHearts:Array.isArray(stored.caughtHearts)?stored.caughtHearts.filter(Number.isInteger):[],
      memoryCards:Array.isArray(stored.memoryCards)?stored.memoryCards.filter((value):value is string=>typeof value==="string"):[],
      memoryMatched:Array.isArray(stored.memoryMatched)?stored.memoryMatched.filter((value):value is string=>typeof value==="string"):[],
      flowerCount:Number.isInteger(stored.flowerCount)?Math.min(27,Math.max(3,stored.flowerCount!)):3,
      treasureUnlocked:stored.treasureUnlocked===true,
    };
  } catch {
    return {heartScore:0,caughtHearts:[],memoryCards:[],memoryMatched:[],flowerCount:3,treasureUnlocked:false};
  }
}

function saveGameProgress(update:Partial<GameProgress>) {
  localStorage.setItem("hopeverse-game-progress",JSON.stringify({...readGameProgress(),...update}));
}

function SkyScene({motionOn,onBegin}:{motionOn:boolean;onBegin:()=>void}) {
  return <section className="journey-scene sky-scene">
    <div className="sky-moon" aria-hidden="true"/>
    <div className="sky-cloud cloud-one" aria-hidden="true"/>
    <div className="sky-cloud cloud-two" aria-hidden="true"/>
    <div className="sky-cloud cloud-three" aria-hidden="true"/>
    <span className="shooting-star" aria-hidden="true"/>
    <div className="sky-horizon" aria-hidden="true">
      <div className="distant-hills"/>
      <motion.div className="sky-castle" animate={motionOn?{y:[0,-8,0],scale:[1,1.025,1]}:{}} transition={{duration:6,repeat:Infinity,ease:"easeInOut"}}>
        <CastleSilhouette/>
      </motion.div>
    </div>
    <div className="sky-copy">
      <p className="journey-kicker">A FAIRYTALE FOR {identity.fullName.toUpperCase()}</p>
      <p className="sky-line sky-line-one">Somewhere between the stars and the clouds, there exists a little kingdom.</p>
      <p className="sky-line sky-line-two">Hidden inside that kingdom is a world belonging to someone very special.</p>
      <p className="sky-line sky-line-three">Tonight, the stars have aligned for one person.</p>
      <h1 className="sky-title">WELCOME TO<br/><span>THE HOPEVERSE</span></h1>
      <p className="sky-subtitle">An entire universe, created for Khushi.</p>
      <button className="journey-button" onClick={onBegin}>BEGIN THE JOURNEY <span>↓</span></button>
    </div>
    <p className="sky-scroll-hint">A world is waiting below <span>✦</span></p>
  </section>;
}

function CastleSilhouette() {
  return <svg className="castle-silhouette" viewBox="0 0 420 300" role="img" aria-label="A glowing castle in the distance">
    <path d="M56 265V137h55V92l43-62 43 62v45h83V79l45-63 45 63v58h31v128z" fill="#35264c" stroke="#d4a9cc" strokeWidth="3"/>
    <path d="m140 94 14-50 15 50m170-4 14-53 16 53" fill="#563858" stroke="#e9c2d4" strokeWidth="2"/>
    <path d="M170 264v-86a40 40 0 0 1 80 0v86z" fill="#1a1832" stroke="#f3c982" strokeWidth="3"/>
    <path d="M78 164h18v37H78zm62 0h18v37h-18zm119 0h18v37h-18zm70 0h18v37h-18z" fill="#ffd88b" className="castle-windows"/>
    <path d="M0 266h420" stroke="#e2bb8a" strokeWidth="4"/>
  </svg>;
}

function PasswordGate({value,visible,error,onChange,onToggleVisible,onSubmit}:{value:string;visible:boolean;error:boolean;onChange:(value:string)=>void;onToggleVisible:()=>void;onSubmit:()=>void}) {
  return <section className="journey-scene password-scene">
    <div className="gate-background"><CastleSilhouette/><div className="gate-glow"/></div>
    <motion.form className={`password-scroll ${error?"password-error":""}`} onSubmit={event=>{event.preventDefault();onSubmit()}} animate={error?{x:[0,-12,12,-9,9,0]}:{x:0}} transition={{duration:.38}}>
      <span className="scroll-flower flower-top">❧</span>
      <p className="scroll-kicker">A MESSAGE FROM THE CASTLE KEEP</p>
      <h1>HALT, DEAR<br/>TRAVELLER!</h1>
      <p>Not everyone can enter this kingdom. Only those who know the secret may pass.</p>
      <p className="scroll-secret">A little secret is required to enter the castle.</p>
      <label htmlFor="hope-password">THE SECRET WORD</label>
      <div className="password-field">
        <input id="hope-password" autoComplete="off" type={visible?"text":"password"} value={value} onChange={event=>onChange(event.target.value)} aria-invalid={error} aria-describedby={error?"password-error":undefined}/>
        <button type="button" className="password-reveal" onClick={onToggleVisible} aria-label={visible?"Hide password":"Show password"}>{visible?"HIDE":"REVEAL"}</button>
      </div>
      {error&&<p id="password-error" className="password-error-message" role="alert">That secret didn't open the gate. Try another, dear traveller.</p>}
      <button className="journey-button scroll-submit" type="submit">UNLOCK THE GATE <span>✦</span></button>
      <span className="scroll-flower flower-bottom">❧</span>
    </motion.form>
    <p className="gate-landscape-label">THE CASTLE IS JUST A LITTLE CLOSER NOW</p>
  </section>;
}

function WelcomeHome({onEnter,motionOn}:{onEnter:()=>void;motionOn:boolean}) {
  const [opening,setOpening]=useState(false);
  const enterCastle=()=>{
    if(opening)return;
    if(!motionOn){onEnter();return}
    setOpening(true);
    window.setTimeout(onEnter,900);
  };
  return <section className={`journey-scene welcome-scene ${opening?"gates-opening":""}`}>
    <div className="opening-gate" aria-hidden="true"><CastleSilhouette/></div>
    <div className="castle-gate-panels" aria-hidden="true"><span className="castle-gate-panel gate-panel-left"/><span className="castle-gate-panel gate-panel-right"/></div>
    <div className="welcome-copy">
      <p className="journey-kicker">THE GATES ARE OPEN</p>
      <h1>THE KINGDOM<br/>RECOGNISES YOU.</h1>
      <p>Welcome home, Hope.</p>
      <button className="journey-button" onClick={enterCastle} disabled={opening}>{opening?"THE KINGDOM AWAITS…":"OPEN THE CASTLE GATES"} <span>✦</span></button>
    </div>
  </section>;
}

const castleRooms:{id:RoomId;name:string;subtitle:string;icon:string}[]=[
  {id:"library",name:"Royal Library",subtitle:"Five letters, chosen for you",icon:"✉"},
  {id:"music",name:"Music Room",subtitle:"A song for Hope",icon:"♫"},
  {id:"games",name:"Game Room",subtitle:"Play a little, win a wish",icon:"✧"},
  {id:"treasure",name:"Treasure Room",subtitle:"27 reasons to celebrate you",icon:"✦"},
  {id:"observatory",name:"Observatory",subtitle:"Wishes for the future",icon:"☾"},
];

function JourneyHeader({motionOn,onMotion,onBack,label}:{motionOn?:boolean;onMotion?:()=>void;onBack?:()=>void;label:string}) {
  return <header className="journey-header">
    {onBack?<button className="journey-brand" onClick={onBack} aria-label={label}><span>✦</span> THE HOPEVERSE</button>:<span className="journey-brand"><span>✦</span> THE HOPEVERSE</span>}
    <span className="journey-header-label">{label}</span>
    {onMotion&&<button className="motion-toggle" onClick={onMotion} aria-pressed={motionOn} aria-label={motionOn?"Turn animations off":"Turn animations on"}>{motionOn?"Motion on":"Motion off"} <span>{motionOn?"✦":"Ⅱ"}</span></button>}
  </header>;
}

function CastleScene({motionOn,exploredRooms,onRoom,onGarden,onMotion}:{motionOn:boolean;exploredRooms:RoomId[];onRoom:(id:RoomId)=>void;onGarden:()=>void;onMotion:()=>void}) {
  return <section className={`journey-scene castle-scene ${motionOn?"":"journey-motion-reduced"}`}>
    <JourneyHeader motionOn={motionOn} onMotion={onMotion} label="THE CASTLE OF HOPE"/>
    <div className="castle-scene-heading">
      <p className="journey-kicker">THE CASTLE OF HOPE</p>
      <h1>Every room holds a little surprise.</h1>
      <p>Every corner has a story. Take your time and explore.</p>
    </div>
    <div className="castle-interior">
      <div className="castle-interior-art" aria-hidden="true"><CastleSilhouette/><span className="interior-lamp lamp-one"/><span className="interior-lamp lamp-two"/><span className="interior-rose rose-one">✿</span><span className="interior-rose rose-two">✿</span></div>
      <div className="room-door-map" aria-label="Explore the castle rooms">
        {castleRooms.map((room,index)=><motion.button key={room.id} className={`castle-door door-${room.id} ${exploredRooms.includes(room.id)?"door-visited":""}`} onClick={()=>onRoom(room.id)} initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:motionOn ? .12*index : 0,duration:motionOn ? .5 : .01}}>
          <span className="door-arch"><i>{room.icon}</i><b/></span>
          <strong>{room.name}</strong><small>{room.subtitle}</small>
          {exploredRooms.includes(room.id)&&<span className="door-discovered" aria-label="Explored">✦</span>}
        </motion.button>)}
      </div>
    </div>
    <div className="castle-exit-path"><span>THE GARDEN PATH</span><i aria-hidden="true">···················</i><button onClick={onGarden}>Step outside to the royal garden <b>→</b></button></div>
  </section>;
}

function CastleRoom({room,onBack,onGarden,backgroundMusicOn,onToggleBackgroundMusic}:{room:RoomId;onBack:()=>void;onGarden:()=>void;backgroundMusicOn:boolean;onToggleBackgroundMusic:()=>void}) {
  const details=castleRooms.find(item=>item.id===room)??castleRooms[0];
  return <section className={`journey-scene room-scene room-${room}`}>
    <header className="room-nav"><button onClick={onBack}>← Back to the castle</button><span>THE CASTLE OF HOPE</span><button onClick={onGarden}>Walk to the garden →</button></header>
    <div className="room-heading"><span>{details.icon}</span><p className="journey-kicker">A ROOM MADE FOR HOPE</p><h1>{details.name}</h1><p>{details.subtitle}</p></div>
    <div className="room-content">
      {room==="library"&&<LibraryRoom/>}
      {room==="music"&&<MusicRoom backgroundMusicOn={backgroundMusicOn} onToggleBackgroundMusic={onToggleBackgroundMusic}/>}
      {room==="games"&&<GameRoom/>}
      {room==="treasure"&&<ReasonsRoom/>}
      {room==="observatory"&&<ObservatoryRoom/>}
    </div>
    <footer className="room-footer"><button onClick={onBack}>← Return to the castle rooms</button><button onClick={onGarden}>Continue outside to the garden →</button></footer>
  </section>;
}

function LibraryRoom() {
  return <div className="library-room"><div className="library-shelves" aria-hidden="true"><span>✦</span><span>❦</span><span>✧</span><span>✦</span><span>❧</span></div><p className="room-intro">Five little letters. Open them in any order, and keep the ones you need close.</p><LetterGarden/></div>;
}

function MusicRoom({backgroundMusicOn,onToggleBackgroundMusic}:{backgroundMusicOn:boolean;onToggleBackgroundMusic:()=>void}) {
  return <div className="music-room-content">
    <div className="gramophone" aria-hidden="true"><div className="gramophone-horn"/><div className="record"><i/></div><div className="gramophone-base"/></div>
    <p className="room-quote">“Some songs are just songs. Some become memories.”</p>
    <SoundtrackCard context="MUSIC ROOM" backgroundMusicOn={backgroundMusicOn} onToggleBackgroundMusic={onToggleBackgroundMusic}/>
  </div>;
}

function SoundtrackCard({context,backgroundMusicOn,onToggleBackgroundMusic}:{context:"MUSIC ROOM"|"GRAND FINALE";backgroundMusicOn:boolean;onToggleBackgroundMusic:()=>void}) {
  return <div className="song-player">
    <div className="song-cover"><span>♫</span></div>
    <div className="song-details"><small>THE HOPEVERSE · {context}</small><h2>{backgroundMusic.title}</h2><p>Your chosen soundtrack</p></div>
    <button className="song-play" onClick={onToggleBackgroundMusic} aria-label={backgroundMusicOn?"Pause background music":"Play background music"} aria-pressed={backgroundMusicOn}>{backgroundMusicOn?"Ⅱ":"▶"}</button>
    <p className="song-empty">{backgroundMusicOn?"Background music is enabled across the Hopeverse.":"Turn on the Hopeverse soundtrack whenever you like."}</p>
  </div>;
}

const miniGames:{title:string;icon:string;index:number}[]=[
  {title:"Catch the falling hearts",icon:"♥",index:16},
  {title:"Memory matching",icon:"♧",index:17},
  {title:"How well do you know Hope?",icon:"?",index:14},
  {title:"Spin the birthday wheel",icon:"✥",index:18},
  {title:"Generate a compliment",icon:"♡",index:13},
  {title:"Grow a magical flower",icon:"✿",index:23},
  {title:"Open the riddle chest",icon:"♛",index:25},
];

function GameRoom() {
  const [selected,setSelected]=useState<number|null>(null);
  return <div className="game-room">
    <p className="room-intro">Pick a little challenge. Every game has a small reward waiting at the end.</p>
    <div className="game-orbit" aria-label="Choose a birthday game">
      {miniGames.map((game,index)=><button key={game.index} className={selected===game.index?"game-orbit-item selected":"game-orbit-item"} style={{"--orbit-index":index} as React.CSSProperties} onClick={()=>setSelected(selected===game.index?null:game.index)}><span>{game.icon}</span><small>{game.title}</small></button>)}
    </div>
    <div className="game-stage">{selected===null?<p className="game-stage-hint">Choose one of the glowing game tokens to begin.</p>:<ExperienceContent index={selected}/>}</div>
  </div>;
}

function ReasonsRoom() {
  const [found,setFound]=useState<number[]>(()=>readStoredArray<number>("hopeverse-reasons-found"));
  const [selected,setSelected]=useState<number|null>(null);
  const reveal=(id:number)=>{
    setSelected(id);
    setFound(current=>{
      if(current.includes(id))return current;
      const next=[...current,id];
      localStorage.setItem("hopeverse-reasons-found",JSON.stringify(next));
      return next;
    });
  };
  return <div className="reasons-room">
    <p className="room-intro">Twenty-seven little treasures. Tap one to discover a reason we celebrate you.</p>
    <p className="reasons-progress">{found.length} OF 27 TREASURES DISCOVERED</p>
    <div className="treasure-orbit">{reasonsToCelebrate.map((reason,index)=><button key={reason} className={`reason-star ${found.includes(index+1)?"found":""} ${selected===index+1?"chosen":""}`} onClick={()=>reveal(index+1)} aria-label={`Reveal reason ${index+1}`} aria-pressed={selected===index+1}><span>{found.includes(index+1)?"✦":String(index+1).padStart(2,"0")}</span></button>)}</div>
    <AnimatePresence mode="wait"><motion.p key={selected??"welcome"} className="reason-reveal" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}}>{selected===null?"A little light is waiting inside every treasure.":reasonsToCelebrate[selected-1]}</motion.p></AnimatePresence>
  </div>;
}

function ObservatoryRoom() {
  const [wish,setWish]=useState("");
  const [wishes,setWishes]=useState<string[]>(()=>readStoredArray<string>("hopeverse-wish-jar"));
  const [wishMade,setWishMade]=useState(false);
  const makeWish=()=>{
    if(!wish.trim())return;
    const next=[wish.trim(),...wishes];
    setWishes(next);
    localStorage.setItem("hopeverse-wish-jar",JSON.stringify(next));
    setWish("");
    setWishMade(true);
    window.setTimeout(()=>setWishMade(false),1500);
  };
  return <div className="observatory-room">
    <div className="observatory-sky" aria-hidden="true"><span>☾</span><i/><i/><i/><i/><i/></div>
    <div className="wish-jar">
      <p className="room-section-kicker">THE WISH JAR FOR YOUR 27TH YEAR</p>
      <h2>Make a wish. Let the stars keep it.</h2>
      <div className="wish-input-row"><input value={wish} onChange={event=>setWish(event.target.value)} onKeyDown={event=>{if(event.key==="Enter")makeWish()}} placeholder="A place, a hope, a little adventure..." aria-label="Write a wish"/><button onClick={makeWish} disabled={!wish.trim()}>MAKE A WISH ✦</button></div>
      <AnimatePresence>{wishMade&&<motion.p className="wish-made" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}}>Your wish is among the stars. ✨</motion.p>}</AnimatePresence>
      <p className="wish-count">{wishes.length} {wishes.length===1?"wish":"wishes"} held gently here</p>
    </div>
    <div className="observatory-tools"><section><p className="room-section-kicker">THE BUCKET LIST</p><Dreams/></section><section><p className="room-section-kicker">A LETTER TO YOUR FUTURE SELF</p><FutureLetter/></section></div>
  </div>;
}

function GardenScene({onCastle,onFinale,motionOn,onMotion}:{onCastle:()=>void;onFinale:()=>void;motionOn:boolean;onMotion:()=>void}) {
  return <section className={`journey-scene garden-scene ${motionOn?"":"journey-motion-reduced"}`}>
    <JourneyHeader motionOn={motionOn} onMotion={onMotion} onBack={onCastle} label="RETURN TO THE CASTLE"/>
    <section className="garden-hero">
      <div className="garden-world" aria-hidden="true"><div className="garden-moon"/><div className="garden-arch arch-left"/><div className="garden-arch arch-right"/><div className="garden-gazebo"><i/><b/><span/></div><div className="garden-rose-bed rose-bed-one">✿ ✿ ✿ ✿</div><div className="garden-rose-bed rose-bed-two">✿ ✿ ✿ ✿</div><div className="garden-fountain"><i/><b/></div><div className="garden-water"/><span className="garden-butterfly butterfly-one">✧</span><span className="garden-butterfly butterfly-two">✧</span>{Array.from({length:18},(_,index)=><span key={index} className={`garden-firefly firefly-${index%6}`}/>)}</div>
      <header className="garden-heading"><p className="journey-kicker">BEYOND THE CASTLE DOOR</p><h1>THE GARDEN OF<br/><em>BEAUTIFUL THINGS</em></h1><p>Because some things are simply too beautiful to be kept inside a castle.</p></header>
      <button className="garden-gallery-button" onClick={()=>document.getElementById("photo-museum")?.scrollIntoView({behavior:motionOn?"smooth":"auto"})}>WALK INTO THE GALLERY <span>↓</span></button>
    </section>
    <PhotoGallery/>
    <div className="garden-finale-path"><span className="path-lantern">✧</span><p>The path ends at a celebration made just for you.</p><button className="journey-button" onClick={onFinale}>FOLLOW THE LIGHTS TO THE FINALE <span>→</span></button></div>
    <button className="garden-return" onClick={onCastle}>↶ Return to the castle</button>
  </section>;
}

function PhotoGallery() {
  const [collection,setCollection]=useState<string>("All photographs");
  const [selected,setSelected]=useState<number|null>(null);
  const [failedIds,setFailedIds]=useState<number[]>([]);
  const photos=hopePhotos.filter(photo=>(collection==="All photographs"||photo.collection===collection)&&photo.imageProvided&&!failedIds.includes(photo.id));
  const featured=hopePhotos.find(photo=>photo.imageProvided&&!failedIds.includes(photo.id));
  const lightboxIndex=photos.findIndex(photo=>photo.id===selected);
  const movePhoto=(direction:number)=>{if(!photos.length)return;const next=(lightboxIndex+direction+photos.length)%photos.length;setSelected(photos[next].id)};
  useEffect(()=>{
    if(selected===null)return;
    const onKeyDown=(event:KeyboardEvent)=>{
      if(event.key==="Escape")setSelected(null);
      if(event.key==="ArrowRight")movePhoto(1);
      if(event.key==="ArrowLeft")movePhoto(-1);
    };
    window.addEventListener("keydown",onKeyDown);
    return ()=>window.removeEventListener("keydown",onKeyDown);
  },[selected,photos]);
  return <section className="photo-museum" id="photo-museum">
    <div className="gallery-heading"><p className="journey-kicker">THE OPEN-AIR PHOTO MUSEUM</p><h2>26 YEARS. A MILLION<br/><em>BEAUTIFUL MOMENTS.</em></h2><p>An entire gallery dedicated to one extraordinary girl.</p></div>
    <div className="portrait-plinth">{featured?<button className="featured-portrait" onClick={()=>setSelected(featured.id)}><img src={featured.src} alt={featured.caption} onError={()=>setFailedIds(current=>[...current,featured.id])}/><span>{featured.caption}</span></button>:<div className="portrait-placeholder-frame"><span>✧</span><strong>YOUR PORTRAIT<br/>WILL LIVE HERE</strong><small>Add a photograph in images/hope and enable it in the photo configuration.</small></div>}</div>
    <nav className="gallery-collections" aria-label="Filter photo collections">
      {["All photographs",...galleryCollections].map(name=><button key={name} className={collection===name?"active":""} onClick={()=>setCollection(name)}>{name}</button>)}
    </nav>
    <p className="gallery-edit-note">Only your supplied photographs appear here. Add images and captions in <code>src/hopeverseConfig.ts</code>.</p>
    <div className="photo-wall">{hopePhotos.filter(photo=>collection==="All photographs"||photo.collection===collection).map((photo,index)=>{
      const available=photo.imageProvided&&!failedIds.includes(photo.id);
      return <figure key={photo.id} className={`gallery-frame frame-${index%5}`}>
        {available?<button className="gallery-photo-button" onClick={()=>setSelected(photo.id)}><img src={photo.src} alt={photo.caption} onError={()=>setFailedIds(current=>[...current,photo.id])}/><span>{photo.caption}</span></button>:<div className="photo-coming-soon"><span>✦</span><strong>MEMORY {String(photo.id).padStart(2,"0")}</strong><small>{photo.caption}</small></div>}
        {photo.note&&<figcaption>{photo.note}</figcaption>}
      </figure>;
    })}</div>
    {selected!==null&&lightboxIndex>=0&&<div className="photo-lightbox" role="dialog" aria-modal="true" aria-label="Photograph viewer" onClick={()=>setSelected(null)}>
      <button className="lightbox-close" onClick={()=>setSelected(null)} aria-label="Close photograph viewer">×</button>
      <button className="lightbox-arrow previous" onClick={event=>{event.stopPropagation();movePhoto(-1)}} aria-label="Previous photograph">←</button>
      <figure onClick={event=>event.stopPropagation()}><img src={photos[lightboxIndex].src} alt={photos[lightboxIndex].caption} onError={()=>setFailedIds(current=>[...current,photos[lightboxIndex].id])}/><figcaption><strong>{photos[lightboxIndex].caption}</strong>{photos[lightboxIndex].note&&<span>{photos[lightboxIndex].note}</span>}</figcaption></figure>
      <button className="lightbox-arrow next" onClick={event=>{event.stopPropagation();movePhoto(1)}} aria-label="Next photograph">→</button>
    </div>}
  </section>;
}

function BirthdayFinale({onGarden,onRevisit,backgroundMusicOn,onToggleBackgroundMusic}:{onGarden:()=>void;onRevisit:()=>void;backgroundMusicOn:boolean;onToggleBackgroundMusic:()=>void}) {
  const thronePhoto=hopePhotos[0];
  return <section className="journey-scene finale-scene">
    <div className="fireworks" aria-hidden="true">{Array.from({length:5},(_,i)=><i key={i}/>)}</div>
    <div className="finale-confetti" aria-hidden="true">{Array.from({length:27},(_,i)=><span key={i} style={{"--confetti-left":`${(i*37)%100}%`,"--confetti-hue":(i*47)%360,"--confetti-duration":`${4+(i%5)*.8}s`,"--confetti-delay":`${i*-.6}s`} as React.CSSProperties}/>)}</div>
    <header className="room-nav finale-nav"><button onClick={onGarden}>← Back to the garden</button><span>THE GRAND FINALE</span><span>✦ 27 ✦</span></header>
    <div className="finale-stage">
      <div className="royal-throne">{thronePhoto.imageProvided?<img src={thronePhoto.src} alt="Khushi on her royal throne"/>:<div><span>♛</span><small>KHUSHI'S<br/>PORTRAIT GOES HERE</small></div>}</div>
      <div className="finale-cake"><div className="finale-candles">{Array.from({length:27},(_,i)=><i key={i}/>)}</div><b/><b/></div>
      <p className="journey-kicker">26 BEAUTIFUL YEARS COMPLETED · A NEW CHAPTER BEGINS</p>
      <h1>HAPPY 27TH<br/><em>BIRTHDAY, KHUSHI!</em></h1>
      <p className="finale-dedication">To the world, Khushi.<br/>To some, Hope.<br/>To this little universe, forever its princess.</p>
      <SoundtrackCard context="GRAND FINALE" backgroundMusicOn={backgroundMusicOn} onToggleBackgroundMusic={onToggleBackgroundMusic}/>
      <button className="journey-button revisit-button" onClick={onRevisit}>REVISIT THE HOPEVERSE <span>↻</span></button>
    </div>
  </section>;
}

function realmFor(index:number) {
  if(index<=5) return "Story & memories";
  if(index<=12||index===24) return "Letters";
  if(index<=19||index===22||index===23||index===25) return "Games & surprises";
  return "Dreams & finale";
}

function ExperiencePage({index,close,navigate}:{index:number;close:()=>void;navigate:(index:number)=>void}) {
  const [title,sub]=experiences[index];
  useEffect(()=>{window.scrollTo(0,0);},[index]);
  return <section className={`experience-page experience-page-${index}`}>
    <header className="experience-nav">
      <button className="back-link" onClick={close}><span>←</span> Back to the kingdom</button>
      <span className="page-brand"><Crown/> THE HOPEVERSE</span>
      <span className="page-count">{String(index+1).padStart(2,"0")} <i>/</i> 27</span>
    </header>
    <div className="experience-heading">
      <p>THE HOPEVERSE <span>·</span> EXPERIENCE {String(index+1).padStart(2,"0")}</p>
      <h1>{title}</h1>
      <span>{sub}</span>
    </div>
    <div className="experience-content"><ExperienceContent index={index}/></div>
    <footer className="experience-footer">
      <button disabled={index===0} onClick={()=>navigate(index-1)}>← Previous experience</button>
      <span>{index+1} of 27</span>
      <button disabled={index===26} onClick={()=>navigate(index+1)}>Next experience →</button>
    </footer>
  </section>;
}

function ExperienceContent({index}:{index:number}) {
  if(index===1||index===4) return <StoryContent timeline={index===4}/>;
  if(index===2||index===3) return <PhotoContent portrait={index===3}/>;
  if(index>=6&&index<=12) return <LetterGarden/>;
  if(index===24) return <FutureLetter/>;
  if(index===13||index===22) return <ComplimentsContent index={index}/>;
  if(index===14||index===15) return <QuizContent/>;
  if(index===16) return <CatchHearts />;
  if(index===17) return <MemoryMatch />;
  if(index===18) return <Wheel />;
  if(index===19) return <Fortune />;
  if(index===20) return <Dreams />;
  if(index===21) return <MusicShelf />;
  if(index===23) return <FlowerGarden />;
  if(index===25) return <Treasure />;
  if(index===26) return <Finale />;
  if(index===0||index===5) return <CrownMoment index={index}/>;
  return null;
}

function CrownMoment({index}:{index:number}) {
  return <div className="crown-moment"><div className="big-crown"><Crown/></div><h3>{index===0?"Her Royal Birthday Awakens":"Welcome to the 27th chapter"}</h3><p>{index===0?"May this year find you crowned with courage, love and a ridiculous amount of joy.":"Twenty-six years became the story. Now the next chapter is yours to name."}</p></div>;
}

function StoryContent({timeline}:{timeline:boolean}) {
  const [selected,setSelected]=useState(0);
  const chapter=chapters[selected];
  return <div className={`chapter-reader ${timeline?"timeline-reader":""}`}>
    <nav className="chapter-selector" aria-label="Choose a story chapter">
      {chapters.map((c,i)=><button key={c[0]} className={selected===i?"active":""} onClick={()=>setSelected(i)} aria-label={`Chapter ${i+1}: ${c[0]}`}><span>{String(i+1).padStart(2,"0")}</span></button>)}
    </nav>
    <article className="storybook-page" key={selected}>
      <div className="chapter-meta"><span>THE STORY OF KHUSHI ANAND</span><b>CHAPTER {String(selected+1).padStart(2,"0")} / 27</b></div>
      <p className="chapter-place">{chapter[1]}</p>
      <h2>{chapter[0]}</h2>
      <p className="chapter-narrative">{chapter[2]}</p>
      {selected>=10&&selected<=25&&<p className="edit-note">A blank page for Khushi's real memories — edit this chapter in <code>src/data.ts</code>.</p>}
      <div className="page-ornament">❦</div>
      <div className="chapter-controls">
        <button disabled={selected===0} onClick={()=>setSelected(s=>s-1)}>← Previous page</button>
        <span>{selected+1} / 27</span>
        <button disabled={selected===26} onClick={()=>setSelected(s=>s+1)}>Next page →</button>
      </div>
    </article>
  </div>;
}

function PhotoContent({portrait}:{portrait:boolean}) {
  const [photos,setPhotos]=useState<string[]>([]);
  const shown=photos.length?photos:Array.from({length:portrait?1:6},()=>null);
  return <div className="photo-experience">
    <div className={portrait?"portrait-gallery":"scrapbook"}>
      {shown.map((photo,i)=><figure key={`${photo||"placeholder"}-${i}`} className={portrait?"large-polaroid":"polaroid"}>{photo?<img src={photo} alt={`Khushi memory ${i+1}`}/>:<div className="photo-placeholder"><Camera/><span>{portrait?"HER ROYAL PORTRAIT":"HOPE · MEMORY "+(i+1)}</span></div>}<figcaption>{portrait?"Once a princess, always a princess.":`Memory ${String(i+1).padStart(2,"0")} · add a caption`}</figcaption></figure>)}
    </div>
    <label className="photo-upload">＋ Add real photographs<input type="file" accept="image/*" multiple={!portrait} onChange={event=>{const files=Array.from(event.target.files||[]);setPhotos(current=>[...current,...files.map(file=>URL.createObjectURL(file))]);event.target.value="";}}/></label>
    {!portrait&&<MemeMaker photos={photos}/>}
  </div>;
}

function MemeMaker({photos}:{photos:string[]}) {
  const captions=[
    "Me: one little train trip.\nAlso me: emotionally attached to the rail network.",
    "Paris isn't far. It's just a long montage away.",
    "POV: Hope finds a window seat and a new character arc.",
    "Plan: one little trip.\nPlot: the entire railway map.",
    "Political science degree.\nStill negotiating with the restaurant menu.",
    "Manifesting Paris, excellent food, and a love story with great communication.",
    "When the train starts moving and so does the main-character soundtrack.",
    "Me, checking train times: this is basically travel research."
  ];
  const [captionIndex,setCaptionIndex]=useState(0);
  const [photoIndex,setPhotoIndex]=useState(0);
  const canvasRef=useRef<HTMLCanvasElement|null>(null);
  const caption=captions[captionIndex];
  const photo=photos[photoIndex];

  useEffect(()=>{
    const canvas=canvasRef.current;
    const context=canvas?.getContext("2d");
    if(!canvas||!context)return;
    const draw=(image?:HTMLImageElement)=>{
      canvas.width=900;canvas.height=600;
      const gradient=context.createLinearGradient(0,0,900,600);
      gradient.addColorStop(0,"#321b48");gradient.addColorStop(.55,"#9c3e70");gradient.addColorStop(1,"#e8a464");
      context.fillStyle=gradient;context.fillRect(0,0,900,600);
      if(image){
        const scale=Math.max(900/image.width,600/image.height);
        const width=image.width*scale,height=image.height*scale;
        context.drawImage(image,(900-width)/2,(600-height)/2,width,height);
        const shade=context.createLinearGradient(0,0,0,600);
        shade.addColorStop(0,"#12091988");shade.addColorStop(.45,"#12091900");shade.addColorStop(1,"#120919bb");
        context.fillStyle=shade;context.fillRect(0,0,900,600);
      } else {
        context.fillStyle="#ffcc9955";context.beginPath();context.arc(730,165,110,0,Math.PI*2);context.fill();
        context.fillStyle="#ffffff22";context.fillRect(0,420,900,180);
        context.font="180px serif";context.fillStyle="#fff3fa";context.textAlign="center";context.fillText("✦",450,330);
      }
      const lines=caption.split("\n");
      context.textAlign="center";context.textBaseline="middle";
      const fontSize=lines.length>1?49:56;
      context.font=`800 ${fontSize}px "DM Sans", sans-serif`;
      lines.forEach((line,i)=>{
        const y=lines.length===1?500:470+i*62;
        context.lineWidth=9;context.strokeStyle="#201126";context.strokeText(line,450,y,820);
        context.fillStyle="#fff8f2";context.fillText(line,450,y,820);
      });
      context.fillStyle="#ffd58d";context.font="700 18px 'DM Sans', sans-serif";
      context.fillText("HOPE · THE MAIN CHARACTER",450,42);
    };
    if(photo){
      const image=new Image();
      image.onload=()=>draw(image);
      image.src=photo;
    }else draw();
  },[caption,photo]);

  function downloadMeme(){
    const canvas=canvasRef.current;if(!canvas)return;
    const link=document.createElement("a");link.download="hopeverse-meme.png";link.href=canvas.toDataURL("image/png");link.click();
  }
  return <section className="meme-lab">
    <div className="meme-heading"><p className="meme-kicker">THE HOPEVERSE MEME STUDIO</p><h3>Make a Hope meme</h3><span>Original captions, your photos, main-character energy.</span></div>
    <canvas ref={canvasRef} className="meme-canvas" aria-label="Meme preview"/>
    {photos.length>0&&<label className="meme-photo-picker">Choose photo <select value={photoIndex} onChange={event=>setPhotoIndex(Number(event.target.value))}>{photos.map((_,i)=><option key={i} value={i}>Memory {i+1}</option>)}</select></label>}
    <div className="meme-actions"><button onClick={()=>setCaptionIndex(i=>(i+1+Math.floor(Math.random()*(captions.length-1)))%captions.length)}>MAKE ANOTHER MEME ✦</button><button onClick={downloadMeme}>DOWNLOAD MEME ↓</button></div>
  </section>;
}

const availableLetterIds=new Set(letters.map(letter=>letter.id));

function readLetterIds(key:string):number[]{
  try{
    const value=JSON.parse(localStorage.getItem(key)||"[]");
    return Array.isArray(value)?value.filter((item):item is number=>Number.isInteger(item)&&availableLetterIds.has(item)):[];
  }catch{return[]}
}

type LetterFilter="all"|"favourites"|HopeLetter["mood"];

function LetterGarden() {
  const [openedIds,setOpenedIds]=useState<number[]>(()=>readLetterIds("hopeverse-opened-letters"));
  const [favouriteIds,setFavouriteIds]=useState<number[]>(()=>readLetterIds("hopeverse-favourite-letters"));
  const [filter,setFilter]=useState<LetterFilter>("all");
  const [search,setSearch]=useState("");
  const [openingId,setOpeningId]=useState<number|null>(null);
  const [selectedLetter,setSelectedLetter]=useState<HopeLetter|null>(null);
  const [showFinal,setShowFinal]=useState(false);
  const [soundOn,setSoundOn]=useState(false);
  const audioContext=useRef<AudioContext|null>(null);
  const moodFilters:LetterFilter[]=["all","happy","comfort","romantic","funny","favourites"];
  const moodNames:Record<LetterFilter,string>={all:"All letters",happy:"Happy",comfort:"Comfort",romantic:"Romantic",funny:"Funny",favourites:"Favourites"};
  const visibleLetters=letters.filter(letter=>{
    const matchesMood=filter==="all"||(filter==="favourites"?favouriteIds.includes(letter.id):letter.mood===filter);
    const matchesSearch=!search.trim()||`${letter.label} ${letter.text} ${letter.mood}`.toLowerCase().includes(search.trim().toLowerCase());
    return matchesMood&&matchesSearch;
  });
  const openedCount=letters.filter(letter=>openedIds.includes(letter.id)).length;
  const allLettersOpened=openedCount===letters.length;

  useEffect(()=>()=>{if(audioContext.current)void audioContext.current.close();},[]);

  function playPageSound(){
    if(!soundOn||typeof window.AudioContext==="undefined")return;
    const context=audioContext.current||(audioContext.current=new AudioContext());
    if(context.state==="suspended")void context.resume();
    const buffer=context.createBuffer(1,Math.floor(context.sampleRate*.24),context.sampleRate);
    const data=buffer.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(1-i/data.length);
    const source=context.createBufferSource(),filterNode=context.createBiquadFilter(),gain=context.createGain();
    source.buffer=buffer;filterNode.type="lowpass";filterNode.frequency.value=1200;gain.gain.setValueAtTime(.0001,context.currentTime);gain.gain.linearRampToValueAtTime(.025,context.currentTime+.035);gain.gain.exponentialRampToValueAtTime(.0001,context.currentTime+.23);
    source.connect(filterNode);filterNode.connect(gain);gain.connect(context.destination);source.start();source.stop(context.currentTime+.24);
  }
  function markOpened(id:number){
    setOpenedIds(current=>{
      if(current.includes(id))return current;
      const next=[...current,id];localStorage.setItem("hopeverse-opened-letters",JSON.stringify(next));return next;
    });
  }
  function openLetter(letter:HopeLetter){
    if(openingId!==null)return;
    setOpeningId(letter.id);markOpened(letter.id);playPageSound();
    window.setTimeout(()=>{setSelectedLetter(letter);setOpeningId(null);},480);
  }
  function toggleFavourite(id:number){
    setFavouriteIds(current=>{
      const next=current.includes(id)?current.filter(item=>item!==id):[...current,id];
      localStorage.setItem("hopeverse-favourite-letters",JSON.stringify(next));return next;
    });
  }
  function surprise(onlyComfort=false){
    const options=onlyComfort?letters.filter(letter=>letter.mood==="comfort"):letters;
    const pick=options[Math.floor(Math.random()*options.length)];
    openLetter(pick);
  }

  return <section className="letter-garden">
    <div className="garden-intro">
      <div><p className="garden-kicker">A LITTLE GARDEN OF WORDS</p><h2>Five letters, for the moments that matter</h2><p>Choose an envelope. Open them in any order. Keep the ones you want close.</p></div>
      <div className="letter-counter"><strong>{openedCount}<span> / {letters.length}</span></strong><small>letters opened</small></div>
    </div>
    <div className="letter-tools">
      <label className="letter-search"><span>⌕</span><input value={search} onChange={event=>setSearch(event.target.value)} placeholder="Find a letter or a feeling..." aria-label="Search letters"/></label>
      <div className="letter-actions">
        <button onClick={()=>surprise()}>✦ Surprise me</button>
        <button onClick={()=>surprise(true)}>♡ I needed this today</button>
        <button className={soundOn?"sound-on":""} aria-pressed={soundOn} onClick={()=>setSoundOn(on=>!on)}>{soundOn?"♪ Page sound on":"♪ Page sound off"}</button>
      </div>
    </div>
    <nav className="mood-filters" aria-label="Filter letters by mood">
      {moodFilters.map(mood=><button key={mood} className={filter===mood?"active":""} onClick={()=>setFilter(mood)}>{moodNames[mood]}</button>)}
      <span>{visibleLetters.length} {visibleLetters.length===1?"letter":"letters"}</span>
    </nav>
    <div className="letter-grid">
      {visibleLetters.map((letter,index)=><article key={letter.id} className={`envelope-card ${openedIds.includes(letter.id)?"has-opened":""} ${openingId===letter.id?"is-opening":""}`} style={{"--envelope-color":letter.color,"--delay":`${Math.min(index,12)*45}ms`} as React.CSSProperties}>
        <button className="envelope-face" onClick={()=>openLetter(letter)} disabled={openingId!==null} aria-label={`Open letter: ${letter.label}`}>
          <span className="envelope-number">{String(letters.findIndex(item=>item.id===letter.id)+1).padStart(2,"0")}</span>
          <span className="envelope-flap"/>
          <span className="envelope-paper-slip">H</span>
          <span className="envelope-label">{letter.label}</span>
          <span className="envelope-wax">H</span>
          {openedIds.includes(letter.id)&&<span className="envelope-read">READ</span>}
        </button>
        <button className={`letter-favourite ${favouriteIds.includes(letter.id)?"is-favourite":""}`} aria-label={favouriteIds.includes(letter.id)?"Remove favourite":"Add favourite"} aria-pressed={favouriteIds.includes(letter.id)} onClick={()=>toggleFavourite(letter.id)}>{favouriteIds.includes(letter.id)?"♥":"♡"}</button>
      </article>)}
    </div>
    {visibleLetters.length===0&&<p className="no-letters">No letters found. Try another mood or search.</p>}
    {allLettersOpened&&<button className="golden-envelope" onClick={()=>{playPageSound();setShowFinal(true)}}><span>✦ THE LAST ENVELOPE HAS APPEARED ✦</span><strong>ONE LAST THING, KHUSHI...</strong><small>Tap to open your hidden surprise</small></button>}
    {selectedLetter&&<div className={`letter-overlay mood-${selectedLetter.mood}`}>
      <button className="return-to-garden" onClick={()=>setSelectedLetter(null)}>← Return to the garden</button>
      <article className="letter-paper">
        <div className="letter-paper-top"><span>THE HOPEVERSE · LETTER {String(letters.findIndex(letter=>letter.id===selectedLetter.id)+1).padStart(2,"0")}</span><button aria-label={favouriteIds.includes(selectedLetter.id)?"Remove favourite":"Add favourite"} aria-pressed={favouriteIds.includes(selectedLetter.id)} onClick={()=>toggleFavourite(selectedLetter.id)}>{favouriteIds.includes(selectedLetter.id)?"♥":"♡"} Save favourite</button></div>
        <p className="letter-dear">Dear Hope,</p>
        <h2>{selectedLetter.label}</h2>
        <p className="letter-message">{selectedLetter.text}</p>
        <p className="letter-signoff">With all my love, <span>your little universe</span></p>
        <button className="needed-button" onClick={()=>surprise(true)}>I needed this today ♡</button>
      </article>
    </div>}
    {showFinal&&<div className="letter-overlay mood-romantic">
      <button className="return-to-garden" onClick={()=>setShowFinal(false)}>← Back to all 5 letters</button>
      <article className="letter-paper golden-paper">
        <div className="letter-paper-top"><span>A SECRET FOR KHUSHI</span><span>✦</span></div>
        <p className="letter-dear">For the girl who is always worth celebrating,</p>
        <h2>{finalLetter.title}</h2>
        <p className="letter-message">{finalLetter.text}</p>
        <p className="letter-signoff">Always cheering for you, <span>The Hopeverse</span></p>
      </article>
    </div>}
  </section>;
}

function FutureLetter() {
  const [note,setNote]=useState(()=>localStorage.getItem("hopeverse-future-letter")||"");
  const [saved,setSaved]=useState(false);
  return <div className="future-letter">
    <p className="handwritten">Dear Hope at 30,</p>
    <p className="future-prompt">What do you hope you remember about this version of you?</p>
    <textarea value={note} onChange={event=>{setNote(event.target.value);setSaved(false)}} placeholder="Write a note for the woman you're becoming..."/>
    <button className="gold-button" onClick={()=>{localStorage.setItem("hopeverse-future-letter",note);setSaved(true)}}>{saved?"SAVED FOR YOUR FUTURE":"SEAL THIS LETTER"}</button>
  </div>;
}

function ComplimentsContent({index}:{index:number}) {
  const [n,setN]=useState(0);
  const items=["You make intelligence look effortless.","You turn ordinary rooms warmer.","Your laugh is its own invitation.","You are brave in ways you do not see.","You make every friendship richer.","The world is genuinely better with you in it.","You are beautiful, difficult to forget, and entirely your own.","Your curiosity is a kind of starlight.","You make chaos feel like an adventure.","You have excellent taste and an even better heart."];
  return <div className="compliment-machine"><Heart/><blockquote>“{index===22?`Reason ${n+1}: `:""}{items[n%items.length]}”</blockquote><button className="gold-button" onClick={()=>setN(n+1)}>REVEAL ANOTHER <Sparkles/></button></div>;
}

function QuizContent() {
  const questions=hopeQuizQuestions;
  const [q,setQ]=useState(0),[answer,setAnswer]=useState<number|null>(null);
  const question=questions[q];
  return <div className="quiz"><span>QUESTION {q+1} OF {questions.length}</span><h3>{question.prompt}</h3><div>{question.options.map((option,i)=><button key={option} className={answer===i?(i===question.answer?"correct":"wrong"):""} onClick={()=>setAnswer(i)}>{option}</button>)}</div>{answer!==null&&<button className="gold-button" onClick={()=>{setQ((q+1)%questions.length);setAnswer(null)}}>{q===questions.length-1?"PLAY AGAIN":"NEXT QUESTION"} →</button>}</div>;
}

function CatchHearts() {
  const [score,setScore]=useState(()=>readGameProgress().heartScore);
  const [caught,setCaught]=useState<number[]>(()=>readGameProgress().caughtHearts);
  const hearts=useMemo(()=>Array.from({length:27},(_,i)=>({id:i,left:(i*37)%92+2,delay:(i%7)*.4,dur:4+(i%4)})),[]);
  return <div className="catch-game"><div className="score">HEARTS CAUGHT <strong>{score} / 20</strong></div><div className="falling-area">{hearts.map(h=>score<20&&!caught.includes(h.id)&&<button key={h.id} className="falling-heart" style={{left:`${h.left}%`, "--delay":`${h.delay}s`, "--dur":`${h.dur}s`} as React.CSSProperties} onClick={()=>{const next=[...caught,h.id];setCaught(next);setScore(score+1);saveGameProgress({caughtHearts:next,heartScore:score+1})}} aria-label="Catch a falling heart">♥</button>)}</div>{score>=20&&<div className="game-win">You caught every bit of love. <Heart fill="currentColor"/></div>}<button className="text-button" onClick={()=>{setCaught([]);setScore(0);saveGameProgress({caughtHearts:[],heartScore:0})}}>Play again</button></div>;
}

function MemoryMatch(){
  const symbols=["♛","✿","♥","✦","♛","✿","♥","✦"];
  const [cards,setCards]=useState<string[]>(()=>{const saved=readGameProgress().memoryCards;return saved.length===symbols.length&&[...saved].sort().join("")===[...symbols].sort().join("")?saved:shuffle(symbols)});const [open,setOpen]=useState<number[]>([]);const [matched,setMatched]=useState<string[]>(()=>readGameProgress().memoryMatched);
  useEffect(()=>{saveGameProgress({memoryCards:cards,memoryMatched:matched})},[cards,matched]);
  function pick(i:number){if(open.length===2||open.includes(i)||matched.includes(cards[i]))return;const next=[...open,i];setOpen(next);if(next.length===2){const [a,b]=next;if(cards[a]===cards[b])setMatched(m=>[...m,cards[a]]);setTimeout(()=>setOpen([]),650)}}
  return <div><div className="memory-grid">{cards.map((s,i)=><button key={i} onClick={()=>pick(i)} className={(open.includes(i)||matched.includes(s))?"flipped":""}><span>{(open.includes(i)||matched.includes(s))?s:"✦"}</span></button>)}</div>{matched.length===4&&<p className="game-win">Every pair found — just like every piece of you belongs together.</p>}</div>;
}
function shuffle<T>(a:T[]):T[]{return [...a].sort(()=>Math.random()-.5)}

function Wheel(){
  const items=["A compliment","Virtual hug","Funny dare","Birthday wish","Mystery surprise","Royal favour"];
  const [spinning,setSpinning]=useState(false);const [result,setResult]=useState("A little surprise awaits");
  function spin(){setSpinning(true);setTimeout(()=>{setResult(items[Math.floor(Math.random()*items.length)]);setSpinning(false)},900)}
  return <div className="wheel-wrap"><div className={`birthday-wheel ${spinning?"spinning":""}`}><b>✦</b><b>♥</b><b>☾</b><b>♛</b><b>✿</b><b>★</b></div><h3>{result}</h3><button className="gold-button" onClick={spin}>SPIN THE WHEEL</button></div>;
}
function Fortune(){
  const fortunes=["A brave and beautifully unexpected adventure.","A year of art, laughter and the right kind of love.","Good news arriving in an ordinary moment.","You will choose yourself—and everything will shift.","A table full of food and people who adore you.","The best chapter still has surprises left."];
  const [n,setN]=useState<number|null>(null);
  return <div className="fortune"><div className={`crystal ${n!==null?"revealed":""}`}>☾</div><p>{n===null?"The stars are listening":"27 may bring "+fortunes[n]}</p><button className="gold-button" onClick={()=>setN(Math.floor(Math.random()*fortunes.length))}>ASK THE UNIVERSE</button></div>;
}
function Dreams(){
  const [items,setItems]=useState<string[]>(()=>{try{return JSON.parse(localStorage.getItem("hopeverse-dreams")||JSON.stringify(personalWishes))}catch{return[...personalWishes]}});
  const [value,setValue]=useState("");
  const addWish=()=>{if(!value.trim())return;const next=[...items,value.trim()];setItems(next);localStorage.setItem("hopeverse-dreams",JSON.stringify(next));setValue("");};
  return <div className="dreams"><div className="wish-star">✦</div><div className="dream-list">{items.map((x,i)=><label key={`${x}-${i}`}><input type="checkbox"/><span>{x}</span></label>)}</div><div className="dream-input"><input value={value} onChange={e=>setValue(e.target.value)} placeholder="Add a dream..." onKeyDown={e=>{if(e.key==="Enter")addWish()}}/><button onClick={addWish}>MAKE A WISH</button></div></div>;
}
function MusicShelf(){
  const songs=["A thousand memories","Songs for golden evenings","The 27th chapter","A little cinematic magic"];
  const [selected,setSelected]=useState<number|null>(null);
  return <div className="music-shelf"><p className="playlist-prompt">{selected===null?"Pick the mood for this moment":`Mood selected: ${songs[selected]}`}</p>{songs.map((s,i)=><button key={s} className={selected===i?"playing":""} onClick={()=>setSelected(selected===i?null:i)}><span>{String(i+1).padStart(2,"0")}</span><div><b>{s}</b><small>{selected===i?"Selected for Hope":"Hope's playlist · choose this mood"}</small></div><i className={`equalizer ${selected===i?"moving":""}`}><b/><b/><b/><b/></i></button>)}</div>;
}
function FlowerGarden(){
  const [flowers,setFlowers]=useState(()=>readGameProgress().flowerCount);
  useEffect(()=>{saveGameProgress({flowerCount:flowers})},[flowers]);
  return <div className="flower-garden"><div className="flowers">{Array.from({length:flowers},(_,i)=><button key={i} style={{"--i":i} as React.CSSProperties} onClick={()=>setFlowers(f=>f+1)}>✿</button>)}</div><p>{flowers>=12?"Just like this garden, you make everything around you a little more beautiful.":"Every flower is a little reason to bloom."}</p><button className="gold-button" onClick={()=>setFlowers(f=>f+1)}>BLOOM ONE MORE</button></div>;
}
function Treasure(){
  const [answer,setAnswer]=useState("");const [open,setOpen]=useState(()=>readGameProgress().treasureUnlocked);
  return open?<div className="treasure-open"><Gift/><h3>For Hope</h3><p>You are the treasure. The rest of the year is simply the map.</p></div>:<div className="treasure-lock"><div className="chest">♛</div><p>I begin with 26, become 27, and belong only to you. What am I?</p><input value={answer} onChange={e=>setAnswer(e.target.value)} placeholder="Type the answer"/><button className="gold-button" onClick={()=>{const a=answer.toLowerCase();if(a.includes("year")||a==="27"||a==="birthday"){setOpen(true);saveGameProgress({treasureUnlocked:true})}}}>UNLOCK</button></div>;
}
function Finale(){
  return <div className="finale"><div className="final-cake"><div className="final-candles">{Array.from({length:27},(_,i)=><i key={i}/>)}</div><b/><b/></div><p>26 YEARS COMPLETED · 27 YEARS BEGUN</p><h3>Happy Birthday, Khushi!</h3><p className="final-message">Through every version of yourself, you have remained the protagonist. May 27 be kinder, brighter, funnier and more beautiful than you imagined.</p><strong>ONCE A PRINCESS, ALWAYS A PRINCESS.</strong></div>;
}

export default App;
