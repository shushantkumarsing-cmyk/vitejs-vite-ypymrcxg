import React, { useState, useEffect } from 'react';

// --- 1. SOUND ENGINE ---
const playSynthSound = (type) => {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  const ctx = new AudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  const now = ctx.currentTime;

  if (type === 'click') {
    osc.type = 'sine'; osc.frequency.setValueAtTime(800, now); osc.frequency.exponentialRampToValueAtTime(1200, now + 0.1);
    gain.gain.setValueAtTime(0.1, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.start(now); osc.stop(now + 0.1);
  } else if (type === 'win') {
    osc.type = 'triangle'; osc.frequency.setValueAtTime(600, now); osc.frequency.linearRampToValueAtTime(1200, now + 0.1);
    gain.gain.setValueAtTime(0.2, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    osc.start(now); osc.stop(now + 0.4);
  } else if (type === 'loss') {
    osc.type = 'sawtooth'; osc.frequency.setValueAtTime(300, now); osc.frequency.linearRampToValueAtTime(50, now + 0.4);
    gain.gain.setValueAtTime(0.3, now); gain.gain.linearRampToValueAtTime(0.001, now + 0.4);
    osc.start(now); osc.stop(now + 0.4);
  } else if (type === 'error') {
    osc.type = 'square'; osc.frequency.setValueAtTime(100, now);
    gain.gain.setValueAtTime(0.2, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.start(now); osc.stop(now + 0.2);
  } else if (type === 'back') {
    osc.type = 'triangle'; osc.frequency.setValueAtTime(400, now); osc.frequency.linearRampToValueAtTime(100, now + 0.15);
    gain.gain.setValueAtTime(0.1, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.start(now); osc.stop(now + 0.15);
  } else if (type === 'expand') {
    // New Sound for expanding stats
    osc.type = 'sine'; osc.frequency.setValueAtTime(300, now); osc.frequency.linearRampToValueAtTime(600, now + 0.2);
    gain.gain.setValueAtTime(0.1, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.start(now); osc.stop(now + 0.2);
  }
};

// --- 2. RANK & LEVEL LOGIC ---
const calculateRank = (level) => {
  if (level >= 100) return { rank: 'S+', color: '#FFD700', shadow: '0 0 20px #FFD700' };
  if (level >= 80) return { rank: 'A', color: '#ff3333', shadow: '0 0 15px #ff3333' };
  if (level >= 60) return { rank: 'B', color: '#00d2ff', shadow: '0 0 15px #00d2ff' };
  if (level >= 40) return { rank: 'C', color: '#00ff00', shadow: '0 0 10px #00ff00' };
  if (level >= 20) return { rank: 'D', color: '#aaaaaa', shadow: 'none' };
  return { rank: 'E', color: '#555555', shadow: 'none' };
};

// --- 3. COMMON COMPONENTS ---
const BackArrow = ({ onClick }) => (
  <div style={{position: 'absolute', top: '20px', left: '20px', fontSize: '3rem', color: '#FFD700', cursor: 'pointer', zIndex: 100}} 
       onClick={() => { playSynthSound('back'); onClick(); }}>&#8592;</div>
);

// --- 4. WILD INTRO ---
const WildIntro = ({ onComplete }) => {
  useEffect(() => {
    const speakWelcome = () => {
      const synth = window.speechSynthesis;
      const utterance = new SpeechSynthesisUtterance("Welcome Ishant");
      utterance.pitch = 0.1; utterance.rate = 0.6; utterance.volume = 1;
      setTimeout(() => { synth.speak(utterance); }, 500);
    };
    speakWelcome();
    const timer = setTimeout(() => { onComplete(); }, 4500);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="intro-overlay">
      <style>{`
        .intro-overlay { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background-color: #000; display: flex; justify-content: center; alignItems: center; z-index: 10000; overflow: hidden; }
        .wild-title { font-family: 'Arial Black', sans-serif; font-size: 4rem; text-align: center; color: transparent; text-transform: uppercase; background: linear-gradient(180deg, #ffffff, #555555); -webkit-background-clip: text; background-clip: text; position: relative; z-index: 2; letter-spacing: 5px; animation: textReveal 4s ease-in-out forwards; }
        .fog-container { position: absolute; width: 100%; height: 100%; top: 0; left: 0; z-index: 1; opacity: 0.6; }
        .fog-img { position: absolute; height: 100vh; width: 300vw; z-index: 1; opacity: 0.7; background: radial-gradient(ellipse at center, rgba(150,150,150,0.3) 0%, rgba(0,0,0,0) 70%); animation: fogFlow 10s linear infinite; }
        .fog-img-2 { background: radial-gradient(ellipse at center, rgba(100,100,100,0.4) 0%, rgba(0,0,0,0) 60%); animation-direction: reverse; animation-duration: 15s; top: -20%; }
        @keyframes textReveal { 0% { opacity: 0; transform: scale(0.5); filter: blur(20px); } 30% { opacity: 1; transform: scale(1.1); filter: blur(0px); } 80% { opacity: 1; transform: scale(1); filter: blur(0px); } 100% { opacity: 0; transform: scale(1.2); filter: blur(10px); } }
        @keyframes fogFlow { 0% { transform: translate3d(-50%, 0, 0); } 100% { transform: translate3d(0, 0, 0); } }
      `}</style>
      <div className="fog-container"><div className="fog-img"></div><div className="fog-img fog-img-2"></div></div>
      <h1 className="wild-title">WELCOME<br/>ISHANT</h1>
    </div>
  );
};

// --- 5. DAILY TASK MANAGER ---
const DailyTaskManager = ({ onBack }) => {
  const [taskInput, setTaskInput] = useState('');
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('dailyTasks');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => { localStorage.setItem('dailyTasks', JSON.stringify(tasks)); }, [tasks]);

  const addTask = () => {
    if (!taskInput.trim()) return;
    playSynthSound('click');
    setTasks([...tasks, { id: Date.now(), text: taskInput, status: 'pending' }]);
    setTaskInput('');
  };

  const updateTaskStatus = (id, status) => {
    if (status === 'tick') playSynthSound('win');
    if (status === 'cross') playSynthSound('loss');
    setTasks(tasks.map(t => t.id === id ? { ...t, status } : t));
  };

  const clearTasks = () => {
    if(window.confirm("Clear all daily tasks?")) setTasks([]);
  };

  return (
    <div style={{minHeight: '100vh', width: '100vw', background: '#111', color: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: '80px', fontFamily: 'Arial, sans-serif'}}>
      <BackArrow onClick={onBack} />
      <h2 style={{fontSize: '2rem', textTransform: 'uppercase', marginBottom: '20px', borderBottom: '2px solid cyan', paddingBottom: '10px'}}>Daily Operations</h2>
      <div style={{width: '90%', maxWidth: '500px', display: 'flex', gap: '10px', marginBottom: '30px'}}>
        <input type="text" placeholder="Create new task..." value={taskInput} onChange={(e) => setTaskInput(e.target.value)} style={{flex: 1, padding: '15px', borderRadius: '5px', background: '#222', border: '1px solid cyan', color: 'white', outline: 'none'}} />
        <button onClick={addTask} style={{padding: '0 20px', background: 'cyan', border: 'none', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer'}}>ADD</button>
      </div>
      <div style={{width: '90%', maxWidth: '500px', display: 'flex', flexDirection: 'column', gap: '15px'}}>
        {tasks.map(task => (
          <div key={task.id} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px', background: '#222', borderRadius: '8px', borderLeft: `5px solid ${task.status === 'tick' ? '#00ff00' : task.status === 'cross' ? '#ff3333' : '#555'}`}}>
            <span style={{fontSize: '1.2rem', textDecoration: task.status !== 'pending' ? 'line-through' : 'none', opacity: task.status !== 'pending' ? 0.5 : 1}}>{task.text}</span>
            {task.status === 'pending' && (
              <div style={{display: 'flex', gap: '10px'}}>
                <button onClick={() => updateTaskStatus(task.id, 'tick')} style={{background: 'none', border: '1px solid #00ff00', color: '#00ff00', borderRadius: '50%', width: '30px', height: '30px', cursor: 'pointer'}}>✓</button>
                <button onClick={() => updateTaskStatus(task.id, 'cross')} style={{background: 'none', border: '1px solid #ff3333', color: '#ff3333', borderRadius: '50%', width: '30px', height: '30px', cursor: 'pointer'}}>✕</button>
              </div>
            )}
            {task.status === 'tick' && <span style={{color: '#00ff00'}}>Completed</span>}
            {task.status === 'cross' && <span style={{color: '#ff3333'}}>Failed</span>}
          </div>
        ))}
        {tasks.length > 0 && <button onClick={clearTasks} style={{marginTop:'20px', background:'transparent', border:'1px solid #555', color:'#777', padding:'10px', cursor:'pointer'}}>Clear List</button>}
      </div>
    </div>
  );
};

// --- 6. PERFORMANCE STATS (UPDATED: Click to Expand) ---
const PerformanceStats = ({ challengeData, missionData, onBack }) => {
  const [expandedCard, setExpandedCard] = useState(null); // Tracks which card is expanded

  const toggleCard = (title) => {
    playSynthSound('expand');
    if (expandedCard === title) setExpandedCard(null);
    else setExpandedCard(title);
  };

  const renderStatCard = (title, data) => {
    if (!data.active) return (
      <div style={{background: '#222', padding: '20px', borderRadius: '10px', width: '80%', maxWidth: '400px', marginBottom: '20px', textAlign: 'center', border: '1px dashed #555'}}>
        <h3 style={{color: '#777'}}>{title} Inactive</h3>
        <p style={{color: '#555'}}>Start a {title.toLowerCase()} to see stats.</p>
      </div>
    );

    // LOGIC FIX: Count specific statuses from statusMap
    const ticks = Object.values(data.statusMap).filter(s => s === 'tick').length;
    const crosses = Object.values(data.statusMap).filter(s => s === 'cross').length;
    
    // Level is purely based on TICKS (Won days), Crosses do NOT add to level
    const percentage = Math.floor((ticks / data.total) * 100);
    const level = percentage; 
    const rankInfo = calculateRank(level);
    
    const isExpanded = expandedCard === title;

    return (
      <div 
        onClick={() => toggleCard(title)}
        style={{
          background: 'linear-gradient(135deg, #222, #1a1a1a)', padding: '25px', borderRadius: '15px', 
          width: '85%', maxWidth: '450px', marginBottom: '25px', border: `1px solid ${rankInfo.color}`, 
          boxShadow: '0 5px 15px rgba(0,0,0,0.5)', cursor: 'pointer', transition: 'all 0.3s ease'
        }}
      >
        {/* Header */}
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px'}}>
          <h3 style={{textTransform: 'uppercase', color: 'white', margin: 0}}>{title}</h3>
          <span style={{background: '#333', padding: '5px 10px', borderRadius: '5px', fontSize: '0.8rem', color: 'cyan'}}>
            {isExpanded ? '▼ DETAILS' : '▶ CLICK INFO'}
          </span>
        </div>

        {/* Rank & Level */}
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <div><div style={{fontSize: '3rem', fontWeight: 'bold', color: rankInfo.color, textShadow: rankInfo.shadow}}>{rankInfo.rank}</div><div style={{color: '#aaa', fontSize: '0.9rem'}}>CURRENT RANK</div></div>
          <div style={{textAlign: 'right'}}><div style={{fontSize: '2rem', color: 'white'}}>Lvl {level}</div><div style={{color: '#aaa', fontSize: '0.9rem'}}>MAX LVL 100</div></div>
        </div>

        {/* Progress Bar (Only shows TICKS) */}
        <div style={{width: '100%', height: '10px', background: '#444', borderRadius: '5px', marginTop: '20px', overflow: 'hidden'}}>
          <div style={{width: `${percentage}%`, height: '100%', background: rankInfo.color, transition: 'width 0.5s ease'}}></div>
        </div>

        {/* EXPANDED DETAILS */}
        {isExpanded ? (
          <div style={{marginTop: '20px', paddingTop: '20px', borderTop: '1px solid #444', animation: 'fadeIn 0.3s'}}>
            <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }`}</style>
            <div style={{display: 'flex', justifyContent: 'space-around', fontSize: '1.2rem'}}>
              <div style={{color: '#00ff00', textAlign: 'center'}}>
                <div style={{fontSize: '1.5rem', fontWeight: 'bold'}}>✅ {ticks}</div>
                <div style={{fontSize: '0.8rem', color: '#aaa'}}>WON</div>
              </div>
              <div style={{color: '#ff3333', textAlign: 'center'}}>
                <div style={{fontSize: '1.5rem', fontWeight: 'bold'}}>❌ {crosses}</div>
                <div style={{fontSize: '0.8rem', color: '#aaa'}}>FAILED</div>
              </div>
              <div style={{color: 'cyan', textAlign: 'center'}}>
                 <div style={{fontSize: '1.5rem', fontWeight: 'bold'}}>⏳ {data.total - (ticks + crosses)}</div>
                 <div style={{fontSize: '0.8rem', color: '#aaa'}}>LEFT</div>
              </div>
            </div>
          </div>
        ) : (
           <p style={{textAlign: 'center', marginTop: '10px', color: '#888', fontSize: '0.8rem'}}>(Tap to see Won vs Failed days)</p>
        )}
      </div>
    );
  };

  return (
    <div style={{minHeight: '100vh', width: '100vw', background: '#111', color: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: '80px', fontFamily: 'Arial, sans-serif'}}>
      <BackArrow onClick={onBack} />
      <h2 style={{fontSize: '2rem', textTransform: 'uppercase', marginBottom: '30px', borderBottom: '2px solid cyan', paddingBottom: '10px'}}>My Record</h2>
      {renderStatCard("Challenge", challengeData)}
      {renderStatCard("Mission", missionData)}
      <div style={{marginTop: '20px', color: '#555'}}>Daily Tasks Stats: Reset Daily</div>
    </div>
  );
};

// --- 7. TRACKER GRID ---
const TrackerGrid = ({ totalDays, rules, mode, currentStatus, onUpdateStatus, onDelete, onBack }) => {
  const [selectingDay, setSelectingDay] = useState(null);
  const getGridStyle = () => {
    if (totalDays <= 7) return { gridTemplateColumns: 'repeat(3, 1fr)' };
    if (totalDays <= 30) return { gridTemplateColumns: 'repeat(5, 1fr)' };
    return { gridTemplateColumns: 'repeat(8, 1fr)' };
  };
  const handleDayClick = (dayIndex) => {
    if (currentStatus[dayIndex]) return; 
    if (dayIndex > 0 && !currentStatus[dayIndex - 1]) { playSynthSound('error'); alert("⚠️ Follow the sequence!"); return; }
    playSynthSound('click');
    setSelectingDay(dayIndex);
  };
  const confirmStatus = (status) => {
    if (status === 'tick') playSynthSound('win');
    if (status === 'cross') playSynthSound('loss');
    const newStatus = { ...currentStatus, [selectingDay]: status };
    onUpdateStatus(newStatus);
    setSelectingDay(null);
  };
  
  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to DELETE this ${mode}? All progress will be lost.`)) {
        onDelete();
    }
  };

  return (
    <div style={{minHeight: '100vh', width: '100vw', background: '#111', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: '80px', color: 'white', fontFamily: 'Arial, sans-serif', overflowY: 'auto'}}>
      <BackArrow onClick={onBack} />
      <h2 style={{fontSize: '2rem', textTransform: 'uppercase'}}>{totalDays} Days {mode}</h2>
      <div style={{width: '90%', maxWidth: '800px', background: '#222', borderLeft: '5px solid #FFD700', padding: '15px', marginBottom: '30px', borderRadius: '5px', textAlign: 'left', marginTop: '20px'}}>
        <div style={{color: '#FFD700', fontWeight: 'bold'}}>RULES:</div>
        <div style={{whiteSpace: 'pre-wrap'}}>{rules}</div>
      </div>
      <div style={{display: 'grid', gap: '10px', width: '95%', maxWidth: '800px', paddingBottom: '50px', ...getGridStyle()}}>
        {Array.from({ length: totalDays }).map((_, index) => (
          <div key={index} className={`day-card ${currentStatus[index] || ''}`} onClick={() => handleDayClick(index)}
            style={{aspectRatio: 1, background: '#222', border: currentStatus[index] === 'tick' ? '1px solid #00ff00' : currentStatus[index] === 'cross' ? '1px solid #ff3333' : '1px solid #444', borderRadius: '5px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', position: 'relative'}}>
            <span style={{opacity: currentStatus[index] ? 0.3 : 1}}>{index + 1}</span>
            {currentStatus[index] === 'tick' && <div>✅</div>}
            {currentStatus[index] === 'cross' && <div>❌</div>}
          </div>
        ))}
      </div>
      <button onClick={handleDelete} style={{marginTop: '20px', marginBottom: '50px', background: 'transparent', border: '2px solid #ff3333', color: '#ff3333', padding: '15px 30px', fontSize: '1.2rem', fontWeight: 'bold', borderRadius: '30px', cursor: 'pointer', textTransform: 'uppercase'}}>DELETE {mode} 🗑️</button>
      {selectingDay !== null && (
        <div style={{position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.85)', zIndex: 200, display: 'flex', justifyContent: 'center', alignItems: 'center'}} onClick={() => setSelectingDay(null)}>
          <div style={{background: '#222', border: '2px solid cyan', padding: '30px', borderRadius: '15px', textAlign: 'center', width: '80%', maxWidth: '300px'}} onClick={(e) => e.stopPropagation()}>
            <h3 style={{color: 'white', marginBottom: '20px'}}>Day {selectingDay + 1} Result?</h3>
            <button onClick={() => confirmStatus('tick')} style={{width: '100%', padding: '15px', margin: '5px 0', borderRadius: '8px', border: 'none', background: 'linear-gradient(45deg, #00b09b, #96c93d)', color: 'white', fontWeight: 'bold', cursor: 'pointer'}}>✅ COMPLETED</button>
            <button onClick={() => confirmStatus('cross')} style={{width: '100%', padding: '15px', margin: '5px 0', borderRadius: '8px', border: 'none', background: 'linear-gradient(45deg, #ff416c, #ff4b2b)', color: 'white', fontWeight: 'bold', cursor: 'pointer'}}>❌ FAILED</button>
          </div>
        </div>
      )}
    </div>
  );
};

// --- 8. MENU & RULES ---
const MenuLayout = ({ title, options, onBack, onOptionClick, showInput, onInputChange, minVal, maxVal }) => {
  const [customVal, setCustomVal] = useState('');
  return (
    <div style={{height: '100vh', width: '100vw', background: '#111', color: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: 'Arial, sans-serif'}}>
      {onBack && <BackArrow onClick={onBack} />}
      <h2 style={{fontSize: '2.5rem', marginBottom: '30px', textTransform: 'uppercase', borderBottom: '2px solid cyan', paddingBottom: '10px'}}>{title}</h2>
      <div style={{display: 'grid', gap: '20px', width: '80%', maxWidth: '400px'}}>
        {options.map((opt, i) => (
          <div key={i} onClick={() => onOptionClick(opt)} style={{background: 'linear-gradient(45deg, #222, #333)', padding: '20px', border: '1px solid #555', borderRadius: '8px', textAlign: 'center', cursor: 'pointer', fontWeight: 'bold'}}>{opt}</div>
        ))}
        {showInput && (
          <div style={{marginTop: '20px'}}>
             <input type="number" placeholder="Enter Days" value={customVal} onChange={(e) => setCustomVal(e.target.value)} style={{padding: '15px', width: '100%', background: '#222', border: '1px solid cyan', color: 'white', borderRadius: '8px', marginBottom: '10px', textAlign: 'center'}} />
             <div onClick={() => { const v = parseInt(customVal); if(v >= (minVal||0) && v <= (maxVal||10000)) onInputChange(v); else alert("Invalid days"); }} style={{background: '#333', padding: '15px', textAlign: 'center', cursor: 'pointer', borderRadius: '8px', border: '1px solid #555'}}>START CUSTOM</div>
          </div>
        )}
      </div>
    </div>
  );
};

const RuleCreator = ({ mode, days, onStart, onBack }) => {
  const [rules, setRules] = useState('');
  return (
    <div style={{height: '100vh', width: '100vw', background: '#111', color: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: 'Arial, sans-serif'}}>
      <BackArrow onClick={onBack} />
      <h2 style={{marginBottom: '10px'}}>DEFINE RULES</h2>
      <p style={{color: '#aaa', marginBottom: '20px'}}>{days} Days {mode}</p>
      <textarea placeholder="e.g. Wake up 4AM..." value={rules} onChange={(e) => setRules(e.target.value)} style={{width: '80%', height: '150px', background: '#222', border: '2px solid cyan', color: 'white', padding: '15px', borderRadius: '10px', marginBottom: '20px'}} />
      <div onClick={() => { if(rules.trim()) { playSynthSound('click'); onStart(rules); } }} style={{background: 'linear-gradient(45deg, #222, #333)', padding: '20px 50px', border: '1px solid #555', cursor: 'pointer', borderRadius: '8px'}}>START MISSION</div>
    </div>
  );
};

// --- ROOT APP ---
export default function App() {
  const [view, setView] = useState('intro'); 
  const [selectedMode, setSelectedMode] = useState('');
  const [selectedDays, setSelectedDays] = useState(0);
  const [activeRules, setActiveRules] = useState('');

  // PERSISTENT STATE LOADING
  const [challengeData, setChallengeData] = useState(() => {
    const saved = localStorage.getItem('challengeData');
    return saved ? JSON.parse(saved) : { active: false, total: 0, completed: 0, statusMap: {}, rules: '' };
  });

  const [missionData, setMissionData] = useState(() => {
    const saved = localStorage.getItem('missionData');
    return saved ? JSON.parse(saved) : { active: false, total: 0, completed: 0, statusMap: {}, rules: '' };
  });

  // SAVE TO LOCAL STORAGE
  useEffect(() => { localStorage.setItem('challengeData', JSON.stringify(challengeData)); }, [challengeData]);
  useEffect(() => { localStorage.setItem('missionData', JSON.stringify(missionData)); }, [missionData]);

  const navigate = (v) => setView(v);

  const handleMenuClick = (opt) => {
    playSynthSound('click');
    if (opt === "Challenge") {
        if (challengeData.active) {
            setSelectedMode('challenge'); setSelectedDays(challengeData.total); setActiveRules(challengeData.rules); navigate('tracker');
        } else { navigate('challenge_menu'); }
    }
    if (opt === "Mission") {
        if (missionData.active) {
            setSelectedMode('mission'); setSelectedDays(missionData.total); setActiveRules(missionData.rules); navigate('tracker');
        } else { navigate('mission_menu'); }
    }
    if (opt === "Daily Task") navigate('daily');
    if (opt === "My Performance") navigate('performance');
  };

  const handleDurationSelect = (days, mode) => { playSynthSound('click'); setSelectedDays(days); setSelectedMode(mode); navigate('rule_creator'); };

  const handleStartTracker = (rules) => {
    setActiveRules(rules);
    const newSession = { active: true, total: selectedDays, completed: 0, statusMap: {}, rules: rules };
    if (selectedMode === 'challenge') setChallengeData(newSession);
    if (selectedMode === 'mission') setMissionData(newSession);
    navigate('tracker');
  };

  const updateProgress = (newStatusMap) => {
    // Only used to trigger state update for storage. 'completed' is technically redundant if we map in stats, but keeping it for structure.
    // Count ONLY TICKS as "Completed" for the root object logic if needed elsewhere
    const ticksCount = Object.values(newStatusMap).filter(s => s === 'tick').length;
    
    if (selectedMode === 'challenge') setChallengeData({ ...challengeData, statusMap: newStatusMap, completed: ticksCount });
    else setMissionData({ ...missionData, statusMap: newStatusMap, completed: ticksCount });
  };

  const deleteActiveMode = () => {
    if (selectedMode === 'challenge') setChallengeData({ active: false, total: 0, completed: 0, statusMap: {}, rules: '' });
    else setMissionData({ active: false, total: 0, completed: 0, statusMap: {}, rules: '' });
    navigate('main');
  };

  const renderView = () => {
    switch(view) {
      case 'intro': return <WildIntro onComplete={() => navigate('main')} />;
      case 'main': return <MenuLayout title="Main Menu" options={["Challenge", "Mission", "Daily Task", "My Performance"]} onOptionClick={handleMenuClick} />;
      case 'challenge_menu': return <MenuLayout title="Challenge Mode" options={["7 Days", "15 Days", "30 Days"]} showInput={true} onOptionClick={(opt) => handleDurationSelect(parseInt(opt), 'challenge')} onInputChange={(val) => handleDurationSelect(val, 'challenge')} onBack={() => navigate('main')} />;
      case 'mission_menu': return <MenuLayout title="Mission Mode" options={["90 Days", "180 Days", "365 Days"]} showInput={true} minVal={90} maxVal={10000} onOptionClick={(opt) => handleDurationSelect(parseInt(opt), 'mission')} onInputChange={(val) => handleDurationSelect(val, 'mission')} onBack={() => navigate('main')} />;
      case 'rule_creator': return <RuleCreator mode={selectedMode} days={selectedDays} onStart={handleStartTracker} onBack={() => navigate('main')} />;
      case 'tracker': 
        const currentData = selectedMode === 'challenge' ? challengeData : missionData;
        return <TrackerGrid totalDays={selectedDays} rules={activeRules} mode={selectedMode} currentStatus={currentData.statusMap} onUpdateStatus={updateProgress} onDelete={deleteActiveMode} onBack={() => navigate('main')} />;
      case 'daily': return <DailyTaskManager onBack={() => navigate('main')} />;
      case 'performance': return <PerformanceStats challengeData={challengeData} missionData={missionData} onBack={() => navigate('main')} />;
      default: return <div>Error</div>;
    }
  };
  return <div>{renderView()}</div>;
}