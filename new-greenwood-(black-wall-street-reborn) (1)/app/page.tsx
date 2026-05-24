'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Hammer, Axe, Coins, Crown, Compass, TrendingUp, User, Plus, 
  MapPin, Sparkles, Building2, Info, BatteryCharging,
  ArrowUp, ArrowDown, ArrowLeft, ArrowRight, RefreshCw, Star, 
  ChevronRight, Check, PlayCircle, Lock, Volume2, VolumeX, HelpCircle, 
  RotateCw, AlertTriangle
} from 'lucide-react';

import RetroCharacter from '../components/RetroCharacter';
import RetroBusiness from '../components/RetroBusiness';
import splashImg from '../src/assets/images/new_greenwood_splash_1779631301817.png';

// --- TYPEWRITER SCI-FI RETRO EFFECT MODULE ---
const TypeWriterText: React.FC<{ text: string; speed?: number }> = ({ text, speed = 12 }) => {
  const [displayedText, setDisplayedText] = useState('');

  useEffect(() => {
    let active = true;
    let index = 0;
    const t = setTimeout(() => {
      if (active) setDisplayedText('');
    }, 0);
    const interval = setInterval(() => {
      if (!active) {
        clearInterval(interval);
        return;
      }
      if (index < text.length) {
        setDisplayedText((prev) => prev + text.charAt(index));
        index++;
      } else {
        clearInterval(interval);
      }
    }, speed);

    return () => {
      active = false;
      clearTimeout(t);
      clearInterval(interval);
    };
  }, [text, speed]);

  return <span>{displayedText}</span>;
};

// --- CONFIG & CONSTANTS ---
const MAP_SIZE = 64;
const VIEWPORT_SIZE = 11;
const VIEW_HALF = 5;

interface BusinessConfig {
  id: string;
  name: string;
  woodCost: number;
  stoneCost: number;
  legacyCost: number;
  bswxReward: number;
  repReward: number;
  desc: string;
}

const BUSINESS_CATALOG: Record<string, BusinessConfig> = {
  grocery: {
    id: 'grocery',
    name: 'Greenwood Grocery',
    woodCost: 50,
    stoneCost: 30,
    legacyCost: 50,
    bswxReward: 3,
    repReward: 10,
    desc: 'Provides fresh cooperative food assets.'
  },
  sugarbowl: {
    id: 'sugarbowl',
    name: 'Williams Sugar Bowl',
    woodCost: 80,
    stoneCost: 50,
    legacyCost: 75,
    bswxReward: 8,
    repReward: 20,
    desc: 'A vibrant sweetshop fueling communal joy.'
  },
  bank: {
    id: 'bank',
    name: 'Strap & Lock Safe Bank',
    woodCost: 120,
    stoneCost: 100,
    legacyCost: 150,
    bswxReward: 20,
    repReward: 40,
    desc: 'Wealth secure repository and safe deposits.'
  },
  hotel: {
    id: 'hotel',
    name: 'Gurley Luxury Hotel',
    woodCost: 200,
    stoneCost: 180,
    legacyCost: 250,
    bswxReward: 50,
    repReward: 90,
    desc: 'The landmark hospitality haven of Greenwood.'
  }
};

interface MapTile {
  x: number;
  y: number;
  type: 'grass' | 'forest_tree' | 'quarry_stone' | 'road_brick' | 'center_greenwood' | 'leasehold' | 'river' | 'built_business' | 'cottage';
  isStump?: boolean;
  isRubble?: boolean;
  isDirt?: boolean;
  cooldownRemaining?: number;
  businessId?: string;
  constructionTimer?: number;
  isConstructing?: boolean;
  level?: number;
  specialization?: 'A' | 'B' | 'C' | null;
}

interface NPCState {
  id: string;
  name: string;
  x: number;
  y: number;
  npcType: 'gurley' | 'rector' | 'stradford' | 'gerumba';
  bio: string;
}

interface DigitalApprentice {
  id: number;
  x: number;
  y: number;
  type: 'wood' | 'stone';
  state: 'walking' | 'harvesting' | 'idle';
  targetX: number;
  targetY: number;
  actionTimer: number; // For the 3-second strike animation
  skin: string;
  hair: string;
  clothing: string;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  opacity: number;
}

// Fixed quest stages configurations
interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const QUEST_QUIZZES: Record<string, Record<number, QuizQuestion>> = {
  gurley: {
    1: {
      question: "At what year did O.W. Gurley purchase the initial 40 acres of land in Tulsa?",
      options: ["1906", "1921", "1895"],
      correctIndex: 0,
      explanation: "In 1906, O.W. Gurley acquired 40 acres of land in Tulsa, creating a sanctuary restricted for sale only to Black entrepreneurs."
    },
    2: {
      question: "What was the initial occupancy scale of O.W. Gurley's pioneering boarding house in Greenwood?",
      options: ["A 50-room rooming house", "An oil refinery", "A stock brokerage"],
      correctIndex: 0,
      explanation: "Gurley began with a 50-room rooming house, which served as a staging ground for incoming Black citizens."
    },
    3: {
      question: "O.W. Gurley served in which official capacity under the Oklahoma Governor?",
      options: ["Deputy Sheriff / Peace Officer", "State Treasurer", "Supreme Court Justice"],
      correctIndex: 0,
      explanation: "He served as a Deputy Sheriff, maintaining security and civic sovereignty within the Greenwood borders."
    }
  },
  rector: {
    1: {
      question: "At age 11, what title was Sarah Rector given by national media due to her unexpected oil fortune?",
      options: ["Richest Black Girl in America", "Tulsa Cotton Queen", "Empress of Greenwood"],
      correctIndex: 0,
      explanation: "Rector became globally famous and was dubbed the 'Richest Black Girl in America' when oil was discovered on her land allotment."
    },
    2: {
      question: "Which native tribe or nation officially enrolled Sarah Rector as a citizen?",
      options: ["Creek Nation (Muscogee)", "Cherokee Nation", "Choctaw Tribe"],
      correctIndex: 0,
      explanation: "As a descendant of Creek Freedmen, she received her land allotment directly from the Creek Nation."
    },
    3: {
      question: "To protect her sovereignty, where did Sarah's family relocate to purchase a luxury mansion?",
      options: ["Kansas City, Missouri", "Chicago, Illinois", "Detroit, Michigan"],
      correctIndex: 0,
      explanation: "She purchased a historic stone mansion in Kansas City, Missouri, hosting notable figures like Joe Louis and Duke Ellington."
    }
  },
  stradford: {
    1: {
      question: "Which prestigious academic institution did J.B. Stradford obtain his law degree from in 1899?",
      options: ["Indiana Law School", "Howard University", "Harvard Law"],
      correctIndex: 0,
      explanation: "J.B. Stradford graduated from Indiana Law School, using his legal expertise to challenge segregation laws in courts."
    },
    2: {
      question: "How many luxury suites did J.B. Stradford's legendary Stradford Hotel feature in Greenwood?",
      options: ["54 rooms", "12 rooms", "100 rooms"],
      correctIndex: 0,
      explanation: "The magnificent Stradford Hotel boasted 54 suites, becoming a crowning cultural monument of luxury and elegance."
    },
    3: {
      question: "Following his wrongful arrest during the 1921 riot, where did Stradford escape to, building a new legacy?",
      options: ["Chicago, Illinois", "Los Angeles, California", "Philadelphia, Pennsylvania"],
      correctIndex: 0,
      explanation: "Stradford escaped to Chicago, Illinois, establishing a highly successful legal practice and continuing his battle for civil rights."
    }
  },
  gerumba: {
    1: {
      question: "Mansa Musa of Mali distributed so much gold during his pilgrimage in 1324 that he shifted global economies. Which travel routes cooperatively benefited from his reserves?",
      options: ["Cairo, Medina, and Mecca", "Rome, Athens, and Constantinople", "Paris, London, and Madrid"],
      correctIndex: 0,
      explanation: "Mansa Musa distributed vast gold reserves to the poor and cooperatively enriched Cairo, Medina, and Mecca, causing gold value fluctuations!"
    },
    2: {
      question: "Which ancient Egyptian (Kemet) term represents cosmic order, truth, balance, and justice, which forms the bedrock of collective cooperative systems?",
      options: ["Ma'at", "Ka", "Ankh"],
      correctIndex: 0,
      explanation: "Ma'at represents truth, balance, and justice. When we construct cooperative districts in Greenwood under Ma'at, we are divinely sustained!"
    },
    3: {
      question: "The Moorish Science Temple of America, focused on sovereign cultural identity and commerce, was established by which influential modern oracle?",
      options: ["Noble Drew Ali", "Marcus Garvey", "Elijah Muhammad"],
      correctIndex: 0,
      explanation: "Noble Drew Ali established the Moorish Science Temple in 1913, advocating for cultural pride, moral sovereignty, and independent guilds for collective reliance."
    }
  }
};

export default function HomeView() {
  const [isHydrated, setIsHydrated] = useState(false);
  const [screen, setScreen] = useState<'splash' | 'creator' | 'game'>('splash');
  const [showTutorial, setShowTutorial] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(0);
  const [activeResourceTooltip, setActiveResourceTooltip] = useState<'bswx' | 'rep' | 'lp' | 'stamina' | 'weather' | 'heritage' | null>(null);
  const [showFaintScreen, setShowFaintScreen] = useState(false);

  // --- CHARACTER CUSTOMIZATION ---
  const [charName, setCharName] = useState('Pioneer');
  const [charSkin, setCharSkin] = useState('espresso');
  const [charHair, setCharHair] = useState('afro');
  const [clothing, setClothing] = useState('gold');
  const [charAccessory, setCharAccessory] = useState<'none' | 'glasses' | 'chain' | 'cap'>('none');
  const [charGender, setCharGender] = useState<'Male' | 'Female'>('Male');
  const [charArchetype, setCharArchetype] = useState<'merchant' | 'organizer' | 'grit'>('merchant');
  const [charOrigin, setCharOrigin] = useState<'homestead' | 'academy' | 'stradford'>('homestead');
  const [charHeirloom, setCharHeirloom] = useState<'none' | 'brass_level' | 'thermos' | 'heritage_ledger'>('none');

  // --- PLAYER POSITION & NAVIGATION ---
  const [playerX, setPlayerX] = useState(16);
  const [playerY, setPlayerY] = useState(19);
  const playerXRef = useRef(16);
  const playerYRef = useRef(19);
  const [direction, setDirection] = useState<'N' | 'S' | 'E' | 'W'>('S');
  const [playerDirection, setPlayerDirection] = useState<'UP' | 'DOWN' | 'LEFT' | 'RIGHT'>('DOWN');
  const [isMoving, setIsMoving] = useState(false);
  const [collidedTile, setCollidedTile] = useState<{ x: number; y: number } | null>(null);

  // --- PERSISTENT LEDGER INVENTORIES ---
  const [wood, setWood] = useState(25);
  const [stone, setStone] = useState(25);
  const [polishedPlank, setPolishedPlank] = useState(5);
  const [reinforcedBrick, setReinforcedBrick] = useState(5);
  const [bswx, setBswx] = useState(200); // Currency
  const [reputation, setReputation] = useState(10);
  const [legacyPoints, setLegacyPoints] = useState(40);
  const [stamina, setStamina] = useState(100);
  const maxStamina = charArchetype === 'grit' ? 140 : 100;
  const [weather, setWeather] = useState<'sunny' | 'rainy' | 'foggy' | 'sunset_glow'>('sunny');
  const [weatherTimer, setWeatherTimer] = useState(45);

  // --- WORLD GRID & ENVIRONMENT ---
  const [mapGrid, setMapGrid] = useState<MapTile[][]>([]);
  const [isMuted, setIsMuted] = useState(false);
  const [masterVolume, setMasterVolume] = useState(0.5);
  const [isGamePaused, setIsGamePaused] = useState(false);
  const [pauseMenuTab, setPauseMenuTab] = useState<'academy' | 'inventory' | 'crafting' | 'exchange' | 'legacy'>('academy');
  const [selectedX, setSelectedX] = useState<number>(16);
  const [selectedY, setSelectedY] = useState<number>(19);
  const [gameSystemLogs, setGameSystemLogs] = useState<string[]>(["Welcome to New Greenwood (Lumen Labs) landing hub."]);

  // --- HARVEST ANIMATION & PARTICLE PHYSICS LAYER ---
  const [isHarvestingFreeze, setIsHarvestingFreeze] = useState(false);
  const [burstParticles, setBurstParticles] = useState<Particle[]>([]);
  const [harvestTargetCoords, setHarvestTargetCoords] = useState<{ x: number, y: number, type: 'tree' | 'stone' } | null>(null);
  const [harvestFlashFrame, setHarvestFlashFrame] = useState(0); // For alternate flash filters
  const [harvestBounceState, setHarvestBounceState] = useState(false); // For rock bounce translation

  // --- APPRENTICES LABORS & COTTAGES SYSTEM ---
  const [apprentices, setApprentices] = useState<DigitalApprentice[]>([]);
  const [cottagesCount, setCottagesCount] = useState(0);

  const spawnApprenticeParticles = (tx: number, ty: number, toolType: 'wood' | 'stone') => {
    const arr: Particle[] = [];
    for (let i = 0; i < 6; i++) {
      arr.push({
        id: Math.random() + i,
        x: tx * 24 + 12,
        y: ty * 24 + 12,
        vx: (Math.random() - 0.5) * 6,
        vy: (Math.random() - 0.5) * 6 - 4,
        color: toolType === 'wood' ? '#10b981' : '#ca8a04',
        size: Math.random() * 4 + 2,
        opacity: 1
      });
    }
    setBurstParticles(prev => [...prev, ...arr]);
  };

  // --- QUEST STAGES & INTEL QUIZZES ---
  const [questStageGurley, setQuestStageGurley] = useState<number>(1);
  const [questStageRector, setQuestStageRector] = useState<number>(1);
  const [questStageStradford, setQuestStageStradford] = useState<number>(1);
  const [questStageGerumba, setQuestStageGerumba] = useState<number>(1);
  const [activeNPC, setActiveNPC] = useState<NPCState | null>(null);
  const [activeQuiz, setActiveQuiz] = useState<{ nNPC: NPCState; stage: number; quiz: QuizQuestion } | null>(null);
  const [quizSelectedOption, setQuizSelectedOption] = useState<number | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<string | null>(null);
  const [quizComplete, setQuizComplete] = useState(false);

  // --- CULTURAL HERITAGE TIMEOUT BOOST ---
  const [heritageCatalystTime, setHeritageCatalystTime] = useState(0); // Remaining seconds for +25% active buff

  // Audio Context reference for arcade Web Audio synth
  const audioCtxRef = useRef<AudioContext | null>(null);
  const bgMusicOscRef = useRef<OscillatorNode | null>(null);
  const bgMusicGainRef = useRef<GainNode | null>(null);

  const addLog = (msg: string) => {
    setGameSystemLogs(prev => [msg, ...prev.slice(0, 8)]);
  };

  // Safe Web Audio Synthesizer
  const playRetroTone = (type: 'strike' | 'success' | 'fail' | 'level', volumeMult = 1) => {
    if (isMuted) return;
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      const effectiveVol = masterVolume * volumeMult;

      if (type === 'strike') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(140, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(effectiveVol, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
      } else if (type === 'success') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(300, ctx.currentTime);
        osc.frequency.setValueAtTime(450, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(effectiveVol * 0.5, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      } else if (type === 'level') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(200, ctx.currentTime);
        osc.frequency.setValueAtTime(400, ctx.currentTime + 0.15);
        osc.frequency.setValueAtTime(600, ctx.currentTime + 0.3);
        gain.gain.setValueAtTime(effectiveVol * 0.4, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.45);
        osc.start();
        osc.stop(ctx.currentTime + 0.45);
      } else {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(80, ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(effectiveVol * 0.5, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
      }
    } catch {
      // Audio context failure guard
    }
  };

  // Ambient Looping Background Synthetic Lull
  const startBackgroundSoundtrack = () => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      
      if (bgMusicOscRef.current) return; // Already running

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(98, ctx.currentTime); // Low tranquil bass drone

      // Safe pleasant modulation
      gain.gain.setValueAtTime(masterVolume * 0.15, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      bgMusicOscRef.current = osc;
      bgMusicGainRef.current = gain;
    } catch {
      // Guarded
    }
  };

  useEffect(() => {
    if (bgMusicGainRef.current) {
      bgMusicGainRef.current.gain.setValueAtTime(isMuted ? 0 : masterVolume * 0.12, audioCtxRef.current?.currentTime || 0);
    }
  }, [masterVolume, isMuted]);

  // --- INITIALIZE & PARSE PROCEDURAL 64x64 CRT MAP ---
  const initializeProceduralMap = (savedGrid?: MapTile[][]) => {
    if (savedGrid && savedGrid.length === MAP_SIZE) {
      setMapGrid(savedGrid);
      return;
    }

    const grid: MapTile[][] = [];
    const residentialPlots = [
      { x: 32, y: 12 }, { x: 34, y: 12 }, { x: 32, y: 14 }, { x: 34, y: 14 }
    ];
    const leaseholdPlots = [
      { x: 14, y: 13 }, { x: 18, y: 13 }, { x: 14, y: 19 }, { x: 18, y: 19 },
      { x: 12, y: 15 }, { x: 20, y: 15 }, { x: 12, y: 17 }, { x: 20, y: 17 }
    ];

    for (let y = 0; y < MAP_SIZE; y++) {
      const row: MapTile[] = [];
      for (let x = 0; x < MAP_SIZE; x++) {
        let type: MapTile['type'] = 'grass';
        let isDirt = false;

        if (x >= 60) {
          type = 'river';
        } else if (x >= 10 && x <= 22 && y >= 10 && y <= 22) {
          if (x >= 15 && x <= 17 && y >= 15 && y <= 17) {
            type = 'center_greenwood';
          } else if (x === 16 || y === 16) {
            type = 'road_brick';
          } else if (leaseholdPlots.some(p => p.x === x && p.y === y)) {
            type = 'leasehold';
          }
        } else {
          // Highways
          if (x === 16 || y === 16 || x === 40 || y === 40) {
            type = 'road_brick';
            isDirt = true;
          } else if (residentialPlots.some(p => p.x === x && p.y === y)) {
            // Residential Zone blueprints
            type = 'leasehold';
          } else {
            // Deterministic scatter
            const val = Math.sin(x * 12.5 + y * 9.7) * 43758.5;
            const decimal = Math.abs(val) % 1;
            if (decimal < 0.08) {
              type = 'forest_tree';
            } else if (decimal < 0.13) {
              type = 'quarry_stone';
            }
          }
        }

        row.push({
          x,
          y,
          type,
          isDirt,
          isStump: false,
          isRubble: false,
          cooldownRemaining: 0,
          level: 1
        });
      }
      grid.push(row);
    }
    setMapGrid(grid);
  };

  // --- CRYPTO-SECURED REVOLVING LOCAL STORAGE AUTO-SAVE ---
  const handleManualSave = () => {
    try {
      const payload = {
        charName, charSkin, charHair, clothing, charAccessory, charGender, charArchetype,
        charOrigin, charHeirloom,
        playerX: playerXRef.current, playerY: playerYRef.current, direction, playerDirection,
        wood, stone, polishedPlank, reinforcedBrick, bswx, reputation, legacyPoints, stamina,
        questStageGurley, questStageRector, questStageStradford, questStageGerumba,
        mapGrid, apprentices, cottagesCount, heritageCatalystTime
      };
      localStorage.setItem('BWS_EMPIRE_SAVE_V2', JSON.stringify(payload));
      addLog("District saved to LocalStorage safely.");
    } catch {
      // Fallback
    }
  };

  const handleResetLedger = () => {
    localStorage.removeItem('BWS_EMPIRE_SAVE_V2');
    addLog("Cache cleared. Resetting browser view...");
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  };

  useEffect(() => {
    // Mounting restoration checks
    const t = setTimeout(() => {
      setIsHydrated(true);
      try {
        const cache = localStorage.getItem('BWS_EMPIRE_SAVE_V2');
        if (cache) {
          const parsed = JSON.parse(cache);
          setCharName(parsed.charName ?? 'Pioneer');
          setCharSkin(parsed.charSkin ?? 'espresso');
          setCharHair(parsed.charHair ?? 'afro');
          setClothing(parsed.clothing ?? 'emerald');
          setCharAccessory(parsed.charAccessory ?? 'none');
          setCharGender(parsed.charGender ?? 'Male');
          setCharArchetype(parsed.charArchetype ?? 'merchant');
          setCharOrigin(parsed.charOrigin ?? 'homestead');
          setCharHeirloom(parsed.charHeirloom ?? 'none');
          
          setPlayerX(parsed.playerX ?? 16);
          setPlayerY(parsed.playerY ?? 19);
          playerXRef.current = parsed.playerX ?? 16;
          playerYRef.current = parsed.playerY ?? 19;
          setDirection(parsed.direction ?? 'S');
          setPlayerDirection(parsed.playerDirection ?? 'DOWN');

          setWood(parsed.wood ?? 20);
          setStone(parsed.stone ?? 20);
          setPolishedPlank(parsed.polishedPlank ?? 0);
          setReinforcedBrick(parsed.reinforcedBrick ?? 0);
          setBswx(parsed.bswx ?? 200);
          setReputation(parsed.reputation ?? 10);
          setLegacyPoints(parsed.legacyPoints ?? 30);
          setStamina(parsed.stamina ?? 100);

          setQuestStageGurley(parsed.questStageGurley ?? 1);
          setQuestStageRector(parsed.questStageRector ?? 1);
          setQuestStageStradford(parsed.questStageStradford ?? 1);
          setQuestStageGerumba(parsed.questStageGerumba ?? 1);
          setApprentices(parsed.apprentices ?? []);
          setCottagesCount(parsed.cottagesCount ?? 0);
          setHeritageCatalystTime(parsed.heritageCatalystTime ?? 0);

          initializeProceduralMap(parsed.mapGrid);
          addLog("Valid saving decrypted successfully. Welcome back to Greenwood.");
        } else {
          initializeProceduralMap();
        }
      } catch {
        initializeProceduralMap();
      }
    }, 0);
    return () => clearTimeout(t);
  }, []);

  // Sync state loops to localStorage every 10 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      handleManualSave();
    }, 10000);
    return () => clearInterval(timer);
  }, [
    charName, charSkin, charHair, clothing, charAccessory, charGender, charArchetype, charOrigin, charHeirloom,
    wood, stone, polishedPlank, reinforcedBrick, bswx, reputation, legacyPoints, stamina,
    questStageGurley, questStageRector, questStageStradford, questStageGerumba, mapGrid, apprentices, cottagesCount, heritageCatalystTime
  ]);

  // Custom static arrays of advisors
  const npcs: NPCState[] = [
    { id: 'gurley', name: 'O.W. Gurley', x: 16, y: 15, npcType: 'gurley', bio: 'Founder of Greenwood who created dapper parcels explicitly for cooperative Black business empowerment.' },
    { id: 'rector', name: 'Sarah Rector', x: 15, y: 16, npcType: 'rector', bio: 'Sovereign landowner details whose Creek Nation oil allotment gained high-society capital.' },
    { id: 'stradford', name: 'J.B. Stradford', x: 17, y: 16, npcType: 'stradford', bio: 'Indiana law graduate entrepreneur who designed Greenwood’s magnificent historical luxury hotel.' },
    { id: 'gerumba', name: 'Pharoah Gerumba', x: 16, y: 17, npcType: 'gerumba', bio: 'Male oracle of Kemetic history, Moorish science and community-cooperative sovereignty. "Ase\'" constitutes the flow of our cosmic legacy.' }
  ];

  // Helper arrays for AI Companion Generation
  const SPECIALIZED_APP_SKINS = ['espresso', 'umber', 'honey', 'caramel'];
  const SPECIALIZED_APP_HAIR = ['locs', 'fade', 'afro', 'braids'];
  const SPECIALIZED_APP_CLOTHING = ['emerald', 'gold', 'crimson', 'purple'];

  // --- PROCEDURAL WEATHER SYSTEM ---
  useEffect(() => {
    if (screen !== 'game') return;
    const weatherInterval = setInterval(() => {
      setWeatherTimer(prev => {
        if (prev <= 1) {
          const options: ('sunny' | 'rainy' | 'foggy' | 'sunset_glow')[] = ['sunny', 'rainy', 'foggy', 'sunset_glow'];
          setWeather(current => {
            const filtered = options.filter(o => o !== current);
            const nextWeather = filtered[Math.floor(Math.random() * filtered.length)];
            
            let logMsg = '';
            if (nextWeather === 'sunny') {
              logMsg = "🌤 Weather Report: Bright sunshine breaks through high clouds! Solar rays warm New Greenwood. Energy levels feel standard.";
            } else if (nextWeather === 'rainy') {
              logMsg = "🌧 Weather Report: Gentle spring rain is falling across Greenwood, coating cedar paths with glistening moisture.";
            } else if (nextWeather === 'foggy') {
              logMsg = "🌫 Weather Report: Dynamic mist and deep fog banks roll in from Greenwood hills, giving a cinematic, low-visibility look.";
            } else if (nextWeather === 'sunset_glow') {
              logMsg = "🌇 Weather Report: Golden Hour is active! A warm violet-amber sunset glow bathes the coordinate grid.";
            }
            addLog(logMsg);
            return nextWeather;
          });
          return 60 + Math.floor(Math.random() * 45); // 60 To 105 seconds for next switch
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(weatherInterval);
  }, [screen]);

  // --- BACKGROUND CLINT CLIPS TIMER (1s tick) ---
  useEffect(() => {
    const clock = setInterval(() => {
      // 1. Heritage catalyst duration decrements
      if (heritageCatalystTime > 0) {
        setHeritageCatalystTime(prev => prev - 1);
      }

      // 2. Cooldown cycles
      setMapGrid(prevGrid => {
        if (!prevGrid || !prevGrid.length) return prevGrid;
        return prevGrid.map(row => row.map(tile => {
          let updated = { ...tile };
          if (updated.cooldownRemaining && updated.cooldownRemaining > 0) {
            const nextCD = updated.cooldownRemaining - 1;
            if (nextCD <= 0) {
              updated.cooldownRemaining = 0;
              updated.isStump = false;
              updated.isRubble = false;
            } else {
              updated.cooldownRemaining = nextCD;
            }
          }
          if (updated.isConstructing && updated.constructionTimer !== undefined) {
            const nextTimer = updated.constructionTimer - 1;
            if (nextTimer <= 0) {
              updated.isConstructing = false;
              updated.constructionTimer = 0;
              updated.type = updated.businessId === 'cottage' ? 'cottage' : 'built_business';
              playRetroTone('level', 1.5);
            } else {
              updated.constructionTimer = nextTimer;
            }
          }
          return updated;
        }));
      });

      // 3. Passive commercial monetary output loops
      let earnedBswx = 0;
      let earnedRep = 0;
      setMapGrid(currentGrid => {
        if (!currentGrid || !currentGrid.length) return currentGrid;
        currentGrid.forEach(row => row.forEach(tile => {
          if (tile.type === 'built_business' && tile.businessId && !tile.isConstructing) {
            const config = BUSINESS_CATALOG[tile.businessId];
            if (config) {
              const currentLvl = tile.level || 1;
              const multiplier = Math.pow(2, currentLvl - 1);
              let yieldBswx = config.bswxReward * multiplier;
              let yieldRep = config.repReward * multiplier;

              // Cottage bonus: compounding 1.5x per built cottage
              const cottageFactor = Math.pow(1.5, cottagesCount);
              yieldBswx *= cottageFactor;

              // Catalyst bonus: +25% during active buff
              if (heritageCatalystTime > 0) {
                yieldBswx *= 1.25;
                yieldRep *= 1.25;
              }

              earnedBswx += (yieldBswx / 30); // scale speed down per second
              earnedRep += (yieldRep / 30);
            }
          }
        }));
        return currentGrid;
      });

      if (earnedBswx > 0 || earnedRep > 0) {
        let merchantMult = charArchetype === 'merchant' ? 1.15 : 1.0;
        if (charHeirloom === 'heritage_ledger') {
          merchantMult *= 1.10;
        }
        const organizerMult = charArchetype === 'organizer' ? 1.15 : 1.0;
        setBswx(prev => Number((prev + earnedBswx * merchantMult).toFixed(2)));
        setReputation(prev => Number((prev + earnedRep * organizerMult).toFixed(2)));
      }

      // 4. Apprentice Automation labors loop
      setApprentices(prevApps => {
        return prevApps.map(app => {
          let updated = { ...app };
          
          if (updated.state === 'idle') {
            // Locate nearest active node coordinates
            let bestDist = Infinity;
            let closestNode: MapTile | null = null;
            mapGrid.forEach(row => row.forEach(tile => {
              if (updated.type === 'wood' && tile.type === 'forest_tree' && !tile.isStump) {
                const dist = Math.abs(tile.x - app.x) + Math.abs(tile.y - app.y);
                if (dist < bestDist) {
                  bestDist = dist;
                  closestNode = tile;
                }
              } else if (updated.type === 'stone' && tile.type === 'quarry_stone' && !tile.isRubble) {
                const dist = Math.abs(tile.x - app.x) + Math.abs(tile.y - app.y);
                if (dist < bestDist) {
                  bestDist = dist;
                  closestNode = tile;
                }
              }
            }));

            if (closestNode) {
              updated.targetX = (closestNode as MapTile).x;
              updated.targetY = (closestNode as MapTile).y;
              updated.state = 'walking';
            }
          } else if (updated.state === 'walking') {
            const dx = Math.sign(updated.targetX - updated.x);
            const dy = Math.sign(updated.targetY - updated.y);
            const isAdjacent = (Math.abs(updated.targetX - updated.x) + Math.abs(updated.targetY - updated.y)) <= 1;

            if (isAdjacent) {
              // Lock adjacent stance and strike
              updated.state = 'harvesting';
              updated.actionTimer = 3; 
              // Create physical particle sparkles
              spawnApprenticeParticles(updated.targetX, updated.targetY, updated.type);
            } else {
              // Steps closer Manhattan path find
              if (dx !== 0) {
                const nextTile = mapGrid[updated.y]?.[updated.x + dx];
                if (nextTile && nextTile.type === 'grass') {
                  updated.x += dx;
                } else if (dy !== 0) {
                  updated.y += dy;
                }
              } else if (dy !== 0) {
                const nextTile = mapGrid[updated.y + dy]?.[updated.x];
                if (nextTile && nextTile.type === 'grass') {
                  updated.y += dy;
                }
              }
            }
          } else if (updated.state === 'harvesting') {
            updated.actionTimer -= 1;
            if (updated.actionTimer <= 0) {
              // Complete strike
              updated.state = 'idle';
              // Trigger node depletion
              setMapGrid(prevGrid => {
                if (!prevGrid || !prevGrid.length) return prevGrid;
                return prevGrid.map(row => row.map(tile => {
                  if (tile.x === updated.targetX && tile.y === updated.targetY) {
                    return {
                      ...tile,
                      isStump: updated.type === 'wood' ? true : tile.isStump,
                      isRubble: updated.type === 'stone' ? true : tile.isRubble,
                      cooldownRemaining: 30 // precisely thirty seconds
                    };
                  }
                  return tile;
                }));
              });

              // Add inventory materials
              if (updated.type === 'wood') {
                setWood(prev => prev + 3);
                addLog(`Companion Labor: Digital Apprentice deposited +3 Wood.`);
              } else {
                setStone(prev => prev + 3);
                addLog(`Companion Labor: Digital Apprentice deposited +3 Stone.`);
              }
              playRetroTone('success', 0.5);
            }
          }
          return updated;
        });
      });

    }, 1000);
    return () => clearInterval(clock);
  }, [mapGrid, cottagesCount, heritageCatalystTime, charArchetype, charHeirloom]);

  // Particle updates loop for arcing physics gravity
  useEffect(() => {
    if (burstParticles.length === 0) return;
    const pTimer = setInterval(() => {
      setBurstParticles(prev => {
        return prev
          .map(p => ({
            ...p,
            x: p.x + p.vx,
            y: p.y + p.vy,
            vy: p.vy + 0.5, // gravity effect
            opacity: Math.max(0, p.opacity - 0.05)
          }))
          .filter(p => p.opacity > 0);
      });
    }, 40);
    return () => clearInterval(pTimer);
  }, [burstParticles]);

  // --- CONTRACT A NEW APPRENTICE ---
  const hireApprentice = (type: 'wood' | 'stone') => {
    if (bswx < 150) {
      addLog("Fails: Contract of specialized apprentice NPC requires 150 BSWX.");
      playRetroTone('fail');
      return;
    }
    setBswx(prev => prev - 150);
    const newApp: DigitalApprentice = {
      id: Date.now(),
      x: 16,
      y: 19,
      type,
      state: 'idle',
      targetX: 16,
      targetY: 19,
      actionTimer: 0,
      skin: SPECIALIZED_APP_SKINS[Math.floor(Math.random() * SPECIALIZED_APP_SKINS.length)],
      hair: SPECIALIZED_APP_HAIR[Math.floor(Math.random() * SPECIALIZED_APP_HAIR.length)],
      clothing: SPECIALIZED_APP_CLOTHING[Math.floor(Math.random() * SPECIALIZED_APP_CLOTHING.length)]
    };
    setApprentices(prev => [...prev, newApp]);
    addLog(`Success: Contracted automated Digital Apprentice targeting ${type.toUpperCase()}`);
    playRetroTone('success');
  };

  // --- MOVEMENT COLLISIONS EXCLUSIONS BOUNDARY ---
  const attemptMove = (dir: 'N' | 'S' | 'E' | 'W') => {
    if (isHarvestingFreeze) return;
    if (stamina <= 0) {
      addLog("stamina exhausted! Rest inside Greenwood Remnants.");
      return;
    }

    setDirection(dir);
    if (dir === 'N') setPlayerDirection('UP');
    if (dir === 'S') setPlayerDirection('DOWN');
    if (dir === 'W') setPlayerDirection('LEFT');
    if (dir === 'E') setPlayerDirection('RIGHT');

    setIsMoving(true);
    setTimeout(() => setIsMoving(false), 120);

    let nextX = playerXRef.current;
    let nextY = playerYRef.current;
    if (dir === 'N') nextY -= 1;
    if (dir === 'S') nextY += 1;
    if (dir === 'W') nextX -= 1;
    if (dir === 'E') nextX += 1;

    if (nextX < 0 || nextX >= MAP_SIZE || nextY < 0 || nextY >= MAP_SIZE) {
      addLog("Boundary barriers reached.");
      return;
    }

    // BLOCK NPC spaces & River elements & build blocks
    const npcBlock = npcs.some(n => n.x === nextX && n.y === nextY);
    const tile = mapGrid[nextY]?.[nextX];
    
    if (!tile) return;

    if (tile.type === 'river') {
      addLog("Eastern exodus borders reached. Water flows beautifully.");
      return;
    }

    const isSolidRes = (
      (tile.type === 'forest_tree' && !tile.isStump) ||
      (tile.type === 'quarry_stone' && !tile.isRubble)
    );

    const isSolidCompound = tile.type === 'center_greenwood' && !(nextX === 16 && nextY === 17);

    if (npcBlock || isSolidRes || isSolidCompound || tile.type === 'built_business' || tile.type === 'cottage') {
      // PREEMPTIVE VALIDATION fails
      setCollidedTile({ x: nextX, y: nextY });
      playRetroTone('fail', 0.2);
      addLog(`Halt! Collision blocked, velocity set to 0.`);
      return;
    }

    setCollidedTile(null);
    playerXRef.current = nextX;
    playerYRef.current = nextY;
    setPlayerX(nextX);
    setPlayerY(nextY);
    setSelectedX(nextX);
    setSelectedY(nextY);
    playRetroTone('strike', 0.25);

    // DYNAMIC FOGGY WEATHER SYSTEM MIST DISCOVERY
    if (weather === 'foggy' && Math.random() < 0.08) {
      const luckyFind = Math.random();
      if (luckyFind < 0.35) {
        setBswx(prev => Number((prev + 5).toFixed(2)));
        addLog("🌫 Mist Discovery! You caught sight of a lost leather pouch. (+5.0 BSWX coins!)");
      } else if (luckyFind < 0.65) {
        setWood(prev => prev + 2);
        addLog("🌫 Mist Discovery! Found dry pine wood branches snapped off by the elements. (+2 Wood)");
      } else if (luckyFind < 0.90) {
        setStone(prev => prev + 2);
        addLog("🌫 Mist Discovery! Spotted clean wash limestone chunks on the valley path. (+2 Stone)");
      } else {
        setLegacyPoints(prev => prev + 2);
        addLog("🌫 Mist Discovery! Found a weathered handbook pages detailing New Greenwood pioneers. (+2 LP)");
      }
      playRetroTone('level', 0.5);
    }
  };

  // --- HARVEST STRIKE INTERACTION ---
  const handleActionInput = () => {
    let targetX = playerX;
    let targetY = playerY;
    if (playerDirection === 'UP') targetY -= 1;
    if (playerDirection === 'DOWN') targetY += 1;
    if (playerDirection === 'LEFT') targetX -= 1;
    if (playerDirection === 'RIGHT') targetX += 1;

    // Check interaction with and adjacent NPCs
    const adjacentNPC = npcs.find(n => n.x === targetX && n.y === targetY);
    if (adjacentNPC) {
      setActiveNPC(adjacentNPC);
      playRetroTone('success');
      return;
    }

    // Check center Greenwood entrance
    if (targetX === 16 && targetY === 17) {
      setIsGamePaused(true);
      setPauseMenuTab('crafting');
      playRetroTone('success');
      return;
    }

    const tile = mapGrid[targetY]?.[targetX];
    if (!tile) return;

    if (tile.type === 'forest_tree' && !tile.isStump) {
      // requires axe
      triggerSuccessfulHarvest(tile, 'tree');
    } else if (tile.type === 'quarry_stone' && !tile.isRubble) {
      // requires hammer
      triggerSuccessfulHarvest(tile, 'stone');
    } else if (tile.type === 'leasehold') {
      // check if it is Z-1 Residential Zone to construct cottage
      // Plot coordinates: (32, 12), (34, 12), (32, 14), (34, 14)
      const resZ1 = (targetX === 32 || targetX === 34) && (targetY === 12 || targetY === 14);
      if (resZ1) {
        constructPioneerCottage(tile);
      } else {
        addLog("Leasehold Plot. Construct properties from centralized control bar.");
      }
    }
  };

  // Keyboard binding
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === 'INPUT') return;
      if (screen !== 'game') return;

      const key = e.key.toLowerCase();
      if (e.key === 'Escape' || key === 'p') {
        e.preventDefault();
        setIsGamePaused(p => !p);
        startBackgroundSoundtrack();
        return;
      }

      if (isGamePaused) return;

      if (key === 'w' || e.key === 'ArrowUp') {
        e.preventDefault();
        attemptMove('N');
      } else if (key === 's' || e.key === 'ArrowDown') {
        e.preventDefault();
        attemptMove('S');
      } else if (key === 'a' || e.key === 'ArrowLeft') {
        e.preventDefault();
        attemptMove('W');
      } else if (key === 'd' || e.key === 'ArrowRight') {
        e.preventDefault();
        attemptMove('E');
      } else if (key === 'e' || e.key === ' ') {
        e.preventDefault();
        handleActionInput();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [screen, isGamePaused, playerX, playerY, mapGrid, stamina]);

  function triggerSuccessfulHarvest(tile: MapTile, type: 'tree' | 'stone') {
    setIsHarvestingFreeze(true);
    setHarvestTargetCoords({ x: tile.x, y: tile.y, type });
    playRetroTone('strike', 1.0);

    // Multistage visual shock triggers
    let shockTicks = 0;
    const interval = setInterval(() => {
      setHarvestFlashFrame(prev => (prev === 1 ? 2 : 1)); // alternates brightness filter
      shockTicks++;
      if (shockTicks > 6) {
        clearInterval(interval);
        setHarvestFlashFrame(0);
      }
    }, 150);

    if (type === 'stone') {
      setHarvestBounceState(true);
      setTimeout(() => setHarvestBounceState(false), 400);
    }

    // Dynamic Physics Star Sparkles
    const list: Particle[] = [];
    for (let i = 0; i < 8; i++) {
      list.push({
        id: Math.random() + i,
        x: tile.x * 24 + 12,
        y: tile.y * 24 + 12,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 8 - 3,
        color: type === 'tree' ? '#22c55e' : '#facc15',
        size: Math.random() * 5 + 3,
        opacity: 1
      });
    }
    setBurstParticles(prev => [...prev, ...list]);

    // Depletes target and awards inventory materials after 1500ms
    setTimeout(() => {
      setMapGrid(prevGrid => {
        return prevGrid.map(row => row.map(t => {
          if (t.x === tile.x && t.y === tile.y) {
            return {
              ...t,
              isStump: type === 'tree' ? true : t.isStump,
              isRubble: type === 'stone' ? true : t.isRubble,
              cooldownRemaining: 30 // 30-second localized countdown
            };
          }
          return t;
        }));
      });

      // stamina logic cost
      let staminaCost = 4;
      if (weather === 'rainy') {
        staminaCost = 5;
      } else if (weather === 'sunset_glow') {
        staminaCost = 3;
      }

      setStamina(prev => {
        const next = Math.max(0, prev - staminaCost);
        if (next <= 0) {
          setShowFaintScreen(true);
          addLog("Oh no! You collapsed from exhaustion! Rest in town...");
          playRetroTone('fail', 1.5);
        }
        return next;
      });

      if (type === 'tree') {
        let woodAdded = 5;
        let bonusText = "";
        if (weather === 'sunny') {
          woodAdded = 6;
          bonusText = "🌤 Solar boost: +6 Wood logs, -4 Stamina!";
        } else if (weather === 'rainy') {
          woodAdded = 4;
          bonusText = "🌧 Wet logs: +4 Wood logs, -5 Stamina (slippery mud).";
        } else if (weather === 'sunset_glow') {
          woodAdded = 5;
          bonusText = "🌇 Golden evening: +5 Wood logs, -3 Stamina (conserved).";
        } else {
          woodAdded = 5;
          bonusText = "🌫 Foggy Timber: +5 Wood logs, -4 Stamina.";
        }
        setWood(prev => prev + woodAdded);
        addLog(bonusText);
      } else {
        let stoneAdded = 5;
        let bonusText = "";
        if (weather === 'sunny') {
          stoneAdded = 6;
          bonusText = "🌤 Solar boost: +6 Stone ore, -4 Stamina!";
        } else if (weather === 'rainy') {
          stoneAdded = 7;
          bonusText = "🌧 Rain washed: +7 Stone ore (easier prying), -5 Stamina (heavy mud).";
        } else if (weather === 'sunset_glow') {
          stoneAdded = 5;
          bonusText = "🌇 Golden evening: +5 Stone ore, -3 Stamina (conserved).";
        } else {
          stoneAdded = 5;
          bonusText = "🌫 Foggy Quarrying: +5 Stone ore, -4 Stamina.";
        }
        setStone(prev => prev + stoneAdded);
        addLog(bonusText);
      }
      setIsHarvestingFreeze(false);
      setHarvestTargetCoords(null);
    }, 1500);
  };

  // --- CONSTRUCT RESIDENTIAL COTTAGE ---
  function constructPioneerCottage(tile: MapTile) {
    const costMult = weather === 'sunset_glow' ? 0.8 : 1.0;
    const reqPlank = Math.max(1, Math.round(20 * costMult));
    const reqBrick = Math.max(1, Math.round(20 * costMult));

    if (polishedPlank < reqPlank || reinforcedBrick < reqBrick || reputation < 100) {
      addLog(`Req: Pioneer Cottage holds ${reqPlank}x Planks, ${reqBrick}x Bricks, & 100 Reputation.`);
      playRetroTone('fail');
      return;
    }
    setPolishedPlank(p => p - reqPlank);
    setReinforcedBrick(b => b - reqBrick);
    const reputationConsumed = weather === 'sunset_glow' ? 30 : 40;
    setReputation(r => Math.max(0, r - reputationConsumed));

    setMapGrid(prevGrid => {
      return prevGrid.map(row => row.map(t => {
        if (t.x === tile.x && t.y === tile.y) {
          return {
            ...t,
            isConstructing: true,
            constructionTimer: 8,
            businessId: 'cottage',
            level: 1
          };
        }
        return t;
      }));
    });

    setCottagesCount(prev => prev + 1);
    addLog("Erected Pioneer Cottage scaffoldings! Multiplier +50% active commercial returns.");
    playRetroTone('success');
  };

  const constructStorefront = (catalogKey: string) => {
    // Requires leasehold tile selection
    const tile = mapGrid[selectedY]?.[selectedX];
    if (!tile || tile.type !== 'leasehold') {
      addLog("Fails: Select an empty yellow plot cell on the viewport matrix first.");
      playRetroTone('fail');
      return;
    }
    const config = BUSINESS_CATALOG[catalogKey];
    if (!config) return;

    if (wood < config.woodCost || stone < config.stoneCost || legacyPoints < config.legacyCost) {
      addLog(`Req: ${config.woodCost} Wood, ${config.stoneCost} Stone, ${config.legacyCost} LP.`);
      playRetroTone('fail');
      return;
    }

    setWood(w => w - config.woodCost);
    setStone(s => s - config.stoneCost);
    setLegacyPoints(l => l - config.legacyCost);

    setMapGrid(prevGrid => {
      return prevGrid.map(row => row.map(t => {
        if (t.x === tile.x && t.y === tile.y) {
          return {
            ...t,
            isConstructing: true,
            constructionTimer: 6,
            businessId: catalogKey,
            level: 1
          };
        }
        return t;
      }));
    });

    addLog(`Success: Grid lease plots assigned. Scaffolding ${config.name}.`);
    playRetroTone('success');
  };

  const upgradeStorefront = (tile: MapTile) => {
    if (!tile.businessId || tile.level === undefined) return;
    const currentLvl = tile.level;
    if (currentLvl >= 5) {
      addLog("Storefront reached absolute max 5 tier.");
      return;
    }

    // refined processing components scale upgrades
    const levelMult = charHeirloom === 'brass_level' ? 0.8 : 1.0;
    const costPlanks = Math.max(1, Math.round(currentLvl * 10 * levelMult));
    const costBricks = Math.max(1, Math.round(currentLvl * 10 * levelMult));
    const costLP = Math.max(1, Math.round(currentLvl * 30 * levelMult));

    if (polishedPlank < costPlanks || reinforcedBrick < costBricks || legacyPoints < costLP) {
      addLog(`Req: ${costPlanks}x Planks, ${costBricks}x Bricks, & ${costLP} LP.`);
      playRetroTone('fail');
      return;
    }

    setPolishedPlank(p => p - costPlanks);
    setReinforcedBrick(b => b - costBricks);
    setLegacyPoints(lp => lp - costLP);

    setMapGrid(prev => prev.map(row => row.map(t => {
      if (t.x === tile.x && t.y === tile.y) {
        return {
          ...t,
          isConstructing: true,
          constructionTimer: 5,
          level: currentLvl + 1
        };
      }
      return t;
    })));

    addLog(`Initiated Scaffolding upgrade. +1 level after delay.`);
    playRetroTone('success');
  };

  // --- INDUSTRIAL REFINEMENT PIPE ---
  const handleProcessRaw = (type: 'wood' | 'stone') => {
    if (type === 'wood') {
      if (wood < 10) {
        addLog("Fails: Polished Planks requires 10 raw wood logs.");
        playRetroTone('fail');
        return;
      }
      setWood(w => w - 10);
      setPolishedPlank(p => p + 1);
      addLog("Refined 10 Wood -> 1 Polished Plank instantly.");
    } else {
      if (stone < 10) {
        addLog("Fails: Reinforced Bricks requires 10 raw quarry stone.");
        playRetroTone('fail');
        return;
      }
      setStone(s => s - 10);
      setReinforcedBrick(b => b + 1);
      addLog("Refined 10 Stone -> 1 Reinforced Brick instantly.");
    }
    playRetroTone('success');
  };

  // --- CAFE CHEF COOKING PROVISIONS ---
  const handleEatFood = (foodType: 'pie' | 'tea') => {
    const healBoost = charHeirloom === 'thermos' ? 1.3 : 1.0;
    if (foodType === 'pie') {
      if (legacyPoints < 10) {
        addLog("Fails: Potato Pie cooking requires 10 Legacy Points.");
        playRetroTone('fail');
        return;
      }
      setLegacyPoints(lp => lp - 10);
      const heal = Math.round(50 * healBoost);
      setStamina(prev => Math.min(maxStamina, prev + heal));
      addLog(`Nourished Potato Pie! Stamina charged +${heal} slots.`);
    } else {
      if (wood < 4) {
        addLog("Fails: Warm Ginger Tea requires 4 Wood logs to boil.");
        playRetroTone('fail');
        return;
      }
      setWood(w => w - 4);
      const heal = Math.round(25 * healBoost);
      setStamina(prev => Math.min(maxStamina, prev + heal));
      addLog(`Boiled Ginger Tea! Stamina charged +${heal} slots.`);
    }
    playRetroTone('success');
  };

  // --- ANSWER MULTIPLE-CHOICE HISTORIC INTEL QUIZ ---
  const handleConfirmAnswer = (optionIndex: number) => {
    if (!activeQuiz) return;
    const { quiz, nNPC, stage } = activeQuiz;
    setQuizSelectedOption(optionIndex);

    if (optionIndex === quiz.correctIndex) {
      setQuizFeedback(`Correct Historical Truth! ${quiz.explanation}`);
      setQuizComplete(true);

      // Increment stage
      if (nNPC.id === 'gurley') {
        setQuestStageGurley(prev => prev + 1);
        setBswx(prev => prev + 100);
      } else if (nNPC.id === 'rector') {
        setQuestStageRector(prev => prev + 1);
        setBswx(prev => prev + 120);
      } else if (nNPC.id === 'stradford') {
        setQuestStageStradford(prev => prev + 1);
        setBswx(prev => prev + 150);
      } else if (nNPC.id === 'gerumba') {
        setQuestStageGerumba(prev => prev + 1);
        setBswx(prev => prev + 180);
        setReputation(prev => prev + 30);
      }

      // Award unique 120s golden catalyst boost !
      setHeritageCatalystTime(120);
      playRetroTone('level');
      addLog(`Sovereign Milestone: correct truth awards 'Cultural Heritage Catalyst' (+25% yield buffs!)`);
    } else {
      setQuizFeedback(`Respectful Correction: ${quiz.explanation} Try selecting again to honor history!`);
    }
  };

  // Check NPC available quest indicators
  const checkNpcStateIndicator = (npcId: string): 'quest' | 'incomplete' | 'ready' => {
    if (npcId === 'gurley') {
      const hasGrocery = mapGrid.some(row => row.some(t => t.type === 'built_business' && t.businessId === 'grocery'));
      if (questStageGurley === 1) return hasGrocery ? 'ready' : 'incomplete';
      if (questStageGurley === 2) {
        const groceryL2 = mapGrid.some(row => row.some(t => t.type === 'built_business' && t.businessId === 'grocery' && (t.level || 1) >= 2));
        return (groceryL2 && bswx >= 200) ? 'ready' : 'incomplete';
      }
      return 'quest';
    } else if (npcId === 'rector') {
      if (questStageRector === 1) return (wood >= 50 && stone >= 50) ? 'ready' : 'incomplete';
      if (questStageRector === 2) return (apprentices.length >= 1 && reputation >= 100) ? 'ready' : 'incomplete';
      return 'quest';
    } else if (npcId === 'stradford') {
      if (questStageStradford === 1) {
        const busCount = mapGrid.flat().filter(t => t.type === 'built_business').length;
        return busCount >= 2 ? 'ready' : 'incomplete';
      }
      if (questStageStradford === 2) return (polishedPlank >= 20 && reinforcedBrick >= 20) ? 'ready' : 'incomplete';
      return 'quest';
    } else {
      if (questStageGerumba === 1) return reputation >= 50 ? 'ready' : 'incomplete';
      if (questStageGerumba === 2) return (cottagesCount >= 1 || bswx >= 500) ? 'ready' : 'incomplete';
      return 'quest';
    }
  };

  // --- VIEWPORT VISUAL GRID COMPILATION ---
  const startX = Math.max(0, Math.min(MAP_SIZE - VIEWPORT_SIZE, playerX - VIEW_HALF));
  const startY = Math.max(0, Math.min(MAP_SIZE - VIEWPORT_SIZE, playerY - VIEW_HALF));

  const viewportTiles: MapTile[] = [];
  for (let idxY = 0; idxY < VIEWPORT_SIZE; idxY++) {
    for (let idxX = 0; idxX < VIEWPORT_SIZE; idxX++) {
      const gX = startX + idxX;
      const gY = startY + idxY;
      const t = mapGrid[gY]?.[gX];
      if (t) {
        viewportTiles.push(t);
      }
    }
  }

  return (
    <div id="landing_sandbox_screen" className="flex flex-col min-h-screen bg-[#070708] text-yellow-500 overflow-x-hidden relative font-sans select-none antialiased">
      
      {/* 1. TOP HEADER STATUS BANNER */}
      <header id="district_ledgers_header" className={`relative z-30 flex flex-wrap justify-between items-center p-3 sm:p-4 bg-zinc-950/80 border-b border-yellow-500/20 backdrop-blur-md sticky top-0 ${heritageCatalystTime > 0 ? 'ring-2 ring-yellow-405/85 shadow-[0_0_15px_#ca8a04]' : ''}`}>
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 bg-gradient-to-br from-[#22c55e] to-emerald-800 rounded-lg flex items-center justify-center border-2 border-emerald-400 font-extrabold text-black text-lg animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.3)]">
            G
          </div>
          <div>
            <h1 className="text-sm font-black text-white hover:text-emerald-400 font-mono tracking-widest uppercase truncate leading-none">NEW GREENWOOD</h1>
            <div className="text-[9px] text-gray-400 mt-1 flex flex-wrap items-center gap-2 font-sans select-none">
              <span className="flex items-center gap-1">
                <span>GROWTH MULTIPLIER:</span> 
                <span className="text-yellow-500 font-bold font-mono">{(Math.pow(1.5, cottagesCount)).toFixed(2)}x</span>
              </span>
              <span className="text-zinc-700">|</span>
              <button 
                onMouseEnter={() => setActiveResourceTooltip('weather')}
                onMouseLeave={() => setActiveResourceTooltip(null)}
                onClick={() => setActiveResourceTooltip(activeResourceTooltip === 'weather' ? null : 'weather')}
                className={`flex items-center gap-1 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 px-1.5 py-0.5 rounded text-[8px] font-mono font-bold text-white shadow-inner cursor-help transition-all transform hover:scale-105 active:scale-95 ${activeResourceTooltip === 'weather' ? 'ring-1 ring-cyan-400 border-cyan-450 bg-cyan-950/40' : ''}`}
                title="Click/Hover to see Weather info cue"
              >
                {weather === 'sunny' && "🌤 SUNNY"}
                {weather === 'rainy' && "🌧 RAIN"}
                {weather === 'foggy' && "🌫 FOG"}
                {weather === 'sunset_glow' && "🌇 SUNSET"}
                <span className="opacity-60 ml-1">({weatherTimer}s)</span>
              </button>
              <span className="text-zinc-700">|</span>
              <button 
                onMouseEnter={() => setActiveResourceTooltip('heritage')}
                onMouseLeave={() => setActiveResourceTooltip(null)}
                onClick={() => setActiveResourceTooltip(activeResourceTooltip === 'heritage' ? null : 'heritage')}
                className={`flex items-center gap-1 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 px-1.5 py-0.5 rounded text-[8px] font-mono font-bold text-white shadow-inner cursor-help transition-all transform hover:scale-105 active:scale-95 ${activeResourceTooltip === 'heritage' ? 'ring-1 ring-pink-400 border-pink-450 bg-pink-950/40' : ''}`}
                title="Click/Hover to see Pioneer Identity & Perks info cue"
              >
                👤 ID PROFILE
              </button>
            </div>
          </div>
        </div>

        {/* Resources ledger ticker widgets */}
        <div id="persistent_subsystems_ledger" className="flex items-center gap-2 sm:gap-3 flex-wrap mt-2 sm:mt-0 text-[10px] sm:text-xs">
          
          <button 
            onMouseEnter={() => setActiveResourceTooltip('bswx')}
            onMouseLeave={() => setActiveResourceTooltip(null)}
            onClick={() => setActiveResourceTooltip(activeResourceTooltip === 'bswx' ? null : 'bswx')}
            className={`flex items-center gap-1 bg-yellow-950/20 hover:bg-yellow-950/40 border border-yellow-500/20 px-2 py-1 rounded cursor-help transition-all transform hover:scale-105 active:scale-95 ${activeResourceTooltip === 'bswx' ? 'ring-1 ring-yellow-400 border-yellow-450 bg-yellow-950/40' : ''}`}
            title="Click to learn about Town Coins"
          >
            <Coins size={11} className="text-amber-500" />
            <span className="font-mono text-white font-extrabold">{bswx.toFixed(1)}</span>
            <span className="text-[7px] text-yellow-500/60 uppercase font-mono tracking-wider">Coins</span>
          </button>

          <button 
            onMouseEnter={() => setActiveResourceTooltip('rep')}
            onMouseLeave={() => setActiveResourceTooltip(null)}
            onClick={() => setActiveResourceTooltip(activeResourceTooltip === 'rep' ? null : 'rep')}
            className={`flex items-center gap-1 bg-yellow-950/20 hover:bg-yellow-950/40 border border-yellow-500/20 px-2 py-1 rounded cursor-help transition-all transform hover:scale-105 active:scale-95 ${activeResourceTooltip === 'rep' ? 'ring-1 ring-emerald-400 border-emerald-450 bg-emerald-950/40' : ''}`}
            title="Click to learn about Reputation"
          >
            <TrendingUp size={11} className="text-emerald-500" />
            <span className="font-mono text-emerald-400 font-black">{reputation.toFixed(1)}</span>
            <span className="text-[7px] text-emerald-500/60 uppercase font-mono tracking-wider">REP</span>
          </button>

          <button 
            onMouseEnter={() => setActiveResourceTooltip('lp')}
            onMouseLeave={() => setActiveResourceTooltip(null)}
            onClick={() => setActiveResourceTooltip(activeResourceTooltip === 'lp' ? null : 'lp')}
            className={`flex items-center gap-1 bg-yellow-950/20 hover:bg-yellow-950/40 border border-yellow-500/20 px-2 py-1 rounded cursor-help transition-all transform hover:scale-105 active:scale-95 ${activeResourceTooltip === 'lp' ? 'ring-1 ring-yellow-400 border-yellow-450 bg-yellow-950/40' : ''}`}
            title="Click to learn about Legacy Points"
          >
            <Crown size={11} className="text-yellow-400" />
            <span className="font-mono text-white font-black">{legacyPoints}</span>
            <span className="text-[7px] text-yellow-500/60 uppercase font-mono tracking-wider">LP</span>
          </button>

          <button 
            onMouseEnter={() => setActiveResourceTooltip('stamina')}
            onMouseLeave={() => setActiveResourceTooltip(null)}
            onClick={() => setActiveResourceTooltip(activeResourceTooltip === 'stamina' ? null : 'stamina')}
            className={`flex items-center gap-1 bg-yellow-950/20 hover:bg-yellow-950/40 border border-yellow-500/20 px-2 py-1 rounded cursor-help transition-all transform hover:scale-105 active:scale-95 mr-1 ${activeResourceTooltip === 'stamina' ? 'ring-1 ring-lime-400 border-lime-450 bg-lime-950/40' : ''}`}
            title="Click to learn about Stamina"
          >
            <BatteryCharging size={11} className="text-lime-500" />
            <span className="font-mono text-white font-black">{Math.round(stamina)}%</span>
            <span className="text-[7px] text-lime-500/60 uppercase font-mono tracking-wider">STAMINA</span>
          </button>

          <button 
            onClick={() => {
              setIsGamePaused(true);
              setPauseMenuTab('inventory');
              startBackgroundSoundtrack();
            }}
            className="p-1 px-2.5 bg-amber-600 hover:bg-yellow-400 text-black font-black font-sans uppercase rounded text-[9.5px] flex items-center gap-1 transition-all"
          >
            <span>BAG</span>
          </button>
        </div>
      </header>

      {/* Floating Info Tooltip Popover underneath District Header */}
      <AnimatePresence>
        {activeResourceTooltip && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="bg-zinc-950/95 border-b border-yellow-500/30 text-white p-3 text-xs flex justify-between items-center relative z-40 shadow-xl text-left backdrop-blur-md"
          >
            <div className="flex items-start gap-2.5 max-w-2xl">
              <Info className="w-4 h-4 text-yellow-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-white block font-semibold mb-0.5">
                  {activeResourceTooltip === 'bswx' && "Greenwood Coins (BSWX)"}
                  {activeResourceTooltip === 'rep' && "Community Reputation (REP)"}
                  {activeResourceTooltip === 'lp' && "Legacy Points (LP)"}
                  {activeResourceTooltip === 'stamina' && "Physical Stamina"}
                  {activeResourceTooltip === 'weather' && "Active Dynamic Weather Rules"}
                  {activeResourceTooltip === 'heritage' && "Pioneer Heritage ID Profile & Perks"}
                </strong>
                <p className="text-gray-350 leading-relaxed text-[11px]">
                  {activeResourceTooltip === 'bswx' && "The town's primary cooperative currency. You earn Coins from level-up shop properties or completing history quiz rewards. Spend Coins to construct cute storefronts, level up cottage structures, or hire digital apprentice helpers."}
                  {activeResourceTooltip === 'rep' && "Your respect level among New Greenwood neighbors. High reputation unlocks bigger buildings like Pioneer Cottages and increases passive income output. Build it by answering history trivia or completing elder quests!"}
                  {activeResourceTooltip === 'lp' && "Your historical wisdom points. Earned by exploring coordinates, saying hello to seniors, and learning from historical sites. Use Legacy Points to bake high-energy Potato Pies and healthy Ginger Tea inside your Bag."}
                  {activeResourceTooltip === 'stamina' && "Your physical building power, spent when harvesting pine trees or quarrying limestone ores. If it hits 0%, you collapse from exhaustion! Rest up, or heat up Potato Pies inside your Bag to recover."}
                  {activeResourceTooltip === 'weather' && (
                    <span>
                      Greenwood&apos;s climate modulates active gathering yields & labor rules: 
                      {weather === 'sunny' && " 🌤 SUNNY: Ideal visibility rewards physical lumberjacks and miners with +1 extra material yield. Resting in town is fully efficient."}
                      {weather === 'rainy' && " 🌧 SPRING RAIN: Muddy ground costs -5 stamina per harvest (instead of 4), but soft earth releases cleaner stone: you receive +7 Stone (instead of 5) on quarry strikes!"}
                      {weather === 'foggy' && " 🌫 DEEP FOG: Thick mist triggers Mist Discovery! Moving has an 8% chance to spot lost coin pouches (+5.0 BSWX) or fallen resources."}
                      {weather === 'sunset_glow' && " 🌇 SUNSET GOLDEN HOUR: Inspiring views grant -20% Planks & Bricks builders discount when constructing cottages, and consumes 25% less reputation!"}
                    </span>
                  )}
                  {activeResourceTooltip === 'heritage' && (
                    <span>
                      Your Custom Lineage Advantages: 
                      Class: <strong className="text-yellow-400 uppercase">{charArchetype === 'merchant' ? "Sovereign Merchant (+15% storefront coins)" : charArchetype === 'organizer' ? "Cooperative Organizer (+15% REP rewards)" : "Grit Pioneer (+40 max stamina)"}</strong>. 
                      Origin: <strong className="text-emerald-400 uppercase">{charOrigin === 'homestead' ? "Homesteaders (Raw Starter Stocks)" : charOrigin === 'academy' ? "Greenwood Business League (+100 BSWX)" : "Stradford Arts (+15 Rep/10 LP)"}</strong>. 
                      Heirloom: <strong className="text-pink-400 uppercase">{charHeirloom === 'none' ? "None (Modest)" : charHeirloom === 'brass_level' ? "Grandfather's Brass Level (-20% upgrade costs)" : charHeirloom === 'thermos' ? "Insulated Thermos (+30% food cooked stamina)" : "Sovereign Ledger (+10% storefront coins)"}</strong>.
                    </span>
                  )}
                </p>
              </div>
            </div>
            <button
              onClick={() => setActiveResourceTooltip(null)}
              className="px-3 py-1 bg-yellow-500 hover:bg-yellow-400 text-black rounded text-[10px] uppercase font-bold select-none ml-4 whitespace-nowrap"
            >
              Got it
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Heritage Catalyst Active alert block */}
      {heritageCatalystTime > 0 && (
        <div className="bg-gradient-to-r from-yellow-600 to-amber-600 text-black py-1 px-4 text-center text-[10px] font-extrabold tracking-widest font-mono flex items-center justify-center gap-2">
          <Sparkles size={11} className="animate-spin" />
          <span>HERITAGE BOOST ACTIVE (+25% REVENUE YIELDS): {heritageCatalystTime}s REMAINING</span>
        </div>
      )}

      {/* 2. SPLASH SCREEN PAGE */}
      {screen === 'splash' && (
        <section id="launch_splash_overlay" className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-6 relative max-w-xl mx-auto py-10 animate-fadeIn">
          {/* Custom retro 16-bit pixel art image bezel */}
          <div className="w-full max-w-sm aspect-[16/9] relative rounded-xl overflow-hidden border-2 border-yellow-500/40 shadow-[0_0_20px_rgba(234,179,8,0.2)] bg-black">
            <Image 
              src={splashImg} 
              alt="New Greenwood Retro Pixel Art" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            {/* Glossy / Scanline overlay for vintage CRT feel */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,_rgba(0,0,0,0.25)_50%),_linear-gradient(90deg,_rgba(255,0,0,0.06),_rgba(0,255,0,0.02),_rgba(0,0,255,0.06))] bg-[length:100%_4px,_6px_100%] pointer-events-none opacity-60"></div>
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-2 text-left">
              <span className="text-[8px] font-mono font-bold text-yellow-400 tracking-wider">TULSA HISTORICAL DISTRICT • RECONCEIVED</span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex flex-col items-center justify-center space-y-1">
              <span className="text-[10px] text-yellow-400 font-extrabold tracking-widest leading-none bg-yellow-400/10 border border-yellow-400/20 px-3.5 py-1 rounded-full uppercase">
                PROSPERITY • COOPERATION • SOVEREIGNTY
              </span>
              <span className="text-[9px] text-[#22c55e] font-mono tracking-widest uppercase font-bold animate-pulse mt-1">
                ⚡ POWERED BY LUMEN LABS ⚡
              </span>
            </div>
            <h2 className="text-4xl sm:text-5xl font-black text-white uppercase tracking-tight font-mono leading-tight">
              NEW GREENWOOD
            </h2>
            <p className="text-sm font-sans text-gray-300 italic font-medium leading-relaxed max-w-md mx-auto">
              Welcome to the New Greenwood Wealth Engine—a high-fidelity land platform and custom wealth cooperative simulation, powered by Lumen Labs.
            </p>
          </div>

          <div className="p-3.5 bg-zinc-950/80 rounded-xl border border-[#22c55e]/20 max-w-sm text-left shadow-[0_0_15px_rgba(34,197,94,0.05)]">
            <h4 className="text-[10px] font-black uppercase tracking-widest font-mono text-emerald-400 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[#22c55e]" /> Legacy Sovereign Protocol
            </h4>
            <p className="text-[11px] font-sans leading-normal text-gray-400 mt-1">
              Navigate coordinates, harvest lumber & rock quarries, contract Digital Apprentices, expand cottages, and solve historic factual challenges to build economic sovereignty.
            </p>
          </div>

          <button
            onClick={() => setScreen('creator')}
            className="py-3 px-8 bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-405 hover:to-amber-500 text-black font-black tracking-widest uppercase rounded border-2 border-yellow-300 shadow-[0_4px_15px_rgba(234,179,8,0.25)] transition-all transform hover:scale-105"
          >
            Enter Sanctuary
          </button>
        </section>
      )}

      {/* 3. AVATAR CREATOR SCREEN */}
      {screen === 'creator' && (
        <section id="character_creator_overlay" className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 max-w-xl mx-auto justify-center py-8 animate-fadeIn">
          <div className="w-full bg-[#0c0c0f] border-2 border-yellow-500/30 rounded-2xl p-4 sm:p-6 space-y-6">
            
            <div className="text-center">
              <span className="text-[9px] font-bold text-amber-500 tracking-widest font-mono bg-amber-500/10 px-3 py-0.5 rounded leading-none">SYSTEM SYNC</span>
              <h3 className="text-xl sm:text-2xl font-black text-white uppercase tracking-wide font-mono mt-1">Pioneer Registry</h3>
            </div>

            <div className="flex flex-col sm:flex-row gap-6 items-center">
              {/* Dynamic Retro Character SVG viewport */}
              <div className="w-28 h-28 bg-zinc-950 border border-yellow-500/30 rounded flex items-center justify-center p-2 relative">
                <RetroCharacter 
                  skin={charSkin} 
                  hair={charHair} 
                  clothing={clothing} 
                  accessory={charAccessory}
                  isMoving={false}
                  gender={charGender}
                />
              </div>

              {/* Form parameters */}
              <div className="flex-1 space-y-4 w-full">
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-400">Pioneer Handle Name</label>
                  <input 
                    type="text" 
                    value={charName} 
                    onChange={e => setCharName(e.target.value)} 
                    className="w-full mt-1.5 p-2 bg-zinc-900 border border-yellow-550/30 rounded text-sm text-white focus:outline-none focus:border-yellow-505"
                  />
                </div>

                {/* Gender and SkinTone */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[9px] font-semibold text-gray-400 block pb-1">Gender Identity</span>
                    <select value={charGender} onChange={e => setCharGender(e.target.value as any)} className="w-full p-1.5 bg-zinc-900 border border-white/5 text-white rounded focus:outline-none">
                      <option value="Male">Brother (Male)</option>
                      <option value="Female">Sister (Female)</option>
                    </select>
                  </div>
                  <div>
                    <span className="text-[9px] font-semibold text-gray-400 block pb-1">Skin Tone</span>
                    <select value={charSkin} onChange={e => setCharSkin(e.target.value)} className="w-full p-1.5 bg-zinc-900 border border-white/5 text-white rounded focus:outline-none">
                      <option value="espresso">Rich Espresso</option>
                      <option value="umber">Warm Umber</option>
                      <option value="honey">Golden Honey</option>
                      <option value="caramel">Light Caramel</option>
                    </select>
                  </div>
                </div>

                {/* Clothing, Hairstyle */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[9px] font-semibold text-gray-400 block pb-1">Clothing Color</span>
                    <select value={clothing} onChange={e => setClothing(e.target.value)} className="w-full p-1.5 bg-zinc-900 border border-white/5 text-white rounded focus:outline-none">
                      <option value="emerald">Emerald</option>
                      <option value="gold">Gold</option>
                      <option value="crimson">Crimson</option>
                      <option value="purple">Empress Purple</option>
                    </select>
                  </div>
                  <div>
                    <span className="text-[9px] font-semibold text-gray-400 block pb-1">Hairstyle</span>
                    <select value={charHair} onChange={e => setCharHair(e.target.value)} className="w-full p-1.5 bg-zinc-900 border border-white/5 text-white rounded focus:outline-none">
                      <option value="afro">Classic Afro</option>
                      <option value="locs">Empowered Locs</option>
                      <option value="braids">Heritage Braids</option>
                      <option value="fade">Lineup Fade</option>
                      <option value="headwrap">Heritage Headwrap 👑</option>
                      <option value="crown-bun">Coiled Crown Bun 🎀</option>
                      <option value="vintage-waves">Vintage Waves 🌊</option>
                      <option value="locs-bob">Styled Locs Bob ✨</option>
                    </select>
                  </div>
                </div>

                {/* Accessory & Archetype */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[9px] font-semibold text-gray-400 block pb-1">Accessory</span>
                    <select value={charAccessory} onChange={e => setCharAccessory(e.target.value as any)} className="w-full p-1.5 bg-zinc-900 border border-white/5 text-white rounded focus:outline-none">
                      <option value="none">None</option>
                      <option value="glasses">Glasses</option>
                      <option value="chain">Gold Chain</option>
                      <option value="cap">Newsboy Cap</option>
                    </select>
                  </div>
                  <div>
                    <span className="text-[9px] font-semibold text-gray-400 block pb-1">Pioneer Class (Archetype)</span>
                    <select value={charArchetype} onChange={e => setCharArchetype(e.target.value as any)} className="w-full p-1.5 bg-zinc-900 border border-white/5 text-white rounded focus:outline-none">
                      <option value="merchant">Sovereign Merchant</option>
                      <option value="organizer">Cooperative Organizer</option>
                      <option value="grit">Grit Pioneer</option>
                    </select>
                  </div>
                </div>

                {/* Heritage Origin & Kept Heirloom */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[9px] font-semibold text-gray-400 block pb-1">Heritage Household Origin</span>
                    <select value={charOrigin} onChange={e => setCharOrigin(e.target.value as any)} className="w-full p-1.5 bg-zinc-900 border border-white/5 text-white rounded focus:outline-none">
                      <option value="homestead">Sovereign Homesteaders</option>
                      <option value="academy">Greenwood Business League</option>
                      <option value="stradford">Stradford Cultural Legacy</option>
                    </select>
                  </div>
                  <div>
                    <span className="text-[9px] font-semibold text-gray-400 block pb-1">Kept Ancestral Heirloom</span>
                    <select value={charHeirloom} onChange={e => setCharHeirloom(e.target.value as any)} className="w-full p-1.5 bg-zinc-900 border border-white/5 text-white rounded focus:outline-none">
                      <option value="none">None (Modest Start)</option>
                      <option value="brass_level">Grandfather&apos;s Brass Level 📐</option>
                      <option value="thermos">Pioneer&apos;s Insulated Thermos ☕</option>
                      <option value="heritage_ledger">Legacy Sovereign Ledger 📓</option>
                    </select>
                  </div>
                </div>

                {/* Combined Origin & Heirloom Description Cards */}
                <div className="p-2.5 bg-zinc-950/80 rounded border border-emerald-500/10 text-[10px] sm:text-[11px] font-sans text-gray-400 leading-relaxed space-y-2 shadow-inner">
                  {charOrigin === 'homestead' && (
                    <p>🪵 <strong className="text-emerald-400 uppercase font-mono text-[9px] tracking-wider">Homestead Origin:</strong> Starts with ancestral resource stocks (+10 Wood, +10 Stone, and +2 Planks & +2 Bricks) for fast early building.</p>
                  )}
                  {charOrigin === 'academy' && (
                    <p>🪙 <strong className="text-amber-400 uppercase font-mono text-[9px] tracking-wider">Business League Origin:</strong> Starts game with cash grants of <span className="text-amber-400 font-bold">300 BSWX Cash</span> (instead of 200) for fast market scaling.</p>
                  )}
                  {charOrigin === 'stradford' && (
                    <p>🎭 <strong className="text-purple-400 uppercase font-mono text-[9px] tracking-wider">Stradford Origin:</strong> Starts with refined social prominence (<span className="text-purple-400 font-bold">25.0 Reputation</span> instead of 10) and <span className="text-purple-400 font-bold">50 Legacy Points</span> (instead of 40) immediately.</p>
                  )}

                  {charHeirloom === 'brass_level' && (
                    <p>📐 <strong className="text-cyan-400 uppercase font-mono text-[9px] tracking-wider">Brass Level Keepsake:</strong> Permanent reduction of <span className="text-cyan-400 font-bold">-20% component resources</span> required on all storefront grid upgrades.</p>
                  )}
                  {charHeirloom === 'thermos' && (
                    <p>☕ <strong className="text-orange-400 uppercase font-mono text-[9px] tracking-wider">Insulated Thermos Keepsake:</strong> Physical fuel efficiency of <span className="text-orange-400 font-bold">+30% extra stamina</span> recovered when consuming warm cooked rations.</p>
                  )}
                  {charHeirloom === 'heritage_ledger' && (
                    <p>📓 <strong className="text-pink-400 uppercase font-mono text-[9px] tracking-wider">Sovereign Ledger Keepsake:</strong> Financial audit advantage yielding an extra <span className="text-pink-400 font-bold">+10% coin earnings multiplier</span> from all passive storefront outputs.</p>
                  )}
                </div>

                {/* Archetype Description Card */}
                <div className="p-2.5 bg-zinc-950/80 rounded border border-yellow-500/10 text-[10px] sm:text-[11px] font-sans text-gray-400 leading-relaxed shadow-inner">
                  {charArchetype === 'merchant' && (
                    <p>💼 <strong className="text-yellow-400 uppercase font-mono text-[9px] tracking-wider">Sovereign Merchant Perks:</strong> Earns <span className="text-yellow-400 font-black">+15% Coins (BSWX)</span> from any co-op storefront operations and starts with ancestral advantages.</p>
                  )}
                  {charArchetype === 'organizer' && (
                    <p>🤝 <strong className="text-emerald-400 uppercase font-mono text-[9px] tracking-wider">Cooperative Organizer Perks:</strong> Obtains <span className="text-emerald-400 font-black">+15% Reputation (REP)</span> from satisfying elder questions or cooperative works.</p>
                  )}
                  {charArchetype === 'grit' && (
                    <p>⚡ <strong className="text-lime-400 uppercase font-mono text-[9px] tracking-wider">Grit Pioneer Perks:</strong> Possesses an expansive physical stamina reserve of <span className="text-lime-400 font-black">140 Max Stamina</span> (instead of 100) to harvest, build, and work for longer stretches.</p>
                  )}
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                setScreen('game');
                setShowTutorial(true);
                setTutorialStep(0);
                
                // Active Origin Starting Boosts
                if (charOrigin === 'homestead') {
                  setWood(35);
                  setStone(35);
                  setPolishedPlank(7);
                  setReinforcedBrick(7);
                  addLog("📋 Homestead Inheritance: Received extra starting raw lumber (+10), stone (+10), planks (+2), and bricks (+2)!");
                } else if (charOrigin === 'academy') {
                  setBswx(300);
                  addLog("📋 Academy Grant: Starts with 300 BSWX Cash (+$100 co-op endowment) for swift procurement!");
                } else if (charOrigin === 'stradford') {
                  setReputation(25);
                  setLegacyPoints(50);
                  addLog("📋 Stradford Prestige: Starts with +15 Extra Reputation (25.0 REP) and +10 bonus Legacy Points (50 LP total)!");
                }
                
                if (charHeirloom === 'brass_level') {
                  addLog("🔑 Ancient Heirloom: 'Grandfather's Brass Level' is active! Upgraders cost -20% components.");
                } else if (charHeirloom === 'thermos') {
                  addLog("🔑 Ancestral Keepsake: 'Pioneer's Warm Thermos' is active! Resting restores +30% more energy.");
                } else if (charHeirloom === 'heritage_ledger') {
                  addLog("🔑 Ledger Emblem: 'Legacy Sovereign Ledger' is active! Automated co-op apprentice labors yield +10% BSWX coins.");
                }

                addLog(`Welcome to New Greenwood, ${charName}! Enjoy growing the town!`);
                startBackgroundSoundtrack();
              }}
              className="w-full py-2.5 bg-gradient-to-r from-yellow-550 to-amber-600 hover:from-yellow-450 text-black font-black uppercase text-sm font-sans tracking-widest rounded transition-all"
            >
              Begin Your Journey ➔
            </button>
          </div>
        </section>
      )}

      {/* 4. ACTIVE GAME INTERACTIVE VIEWPORT */}
      {screen === 'game' && (
        <main className="flex-1 flex flex-col md:flex-row gap-4 p-3 sm:p-5 max-w-7xl w-full mx-auto relative z-10 animate-fadeIn">
          
          {/* LEFT SIDE: CONTROLS, DENSE VIEWPORT, LOGS */}
          <div className="flex-1 flex flex-col space-y-4">
            
            {/* STAGE CONTAINER WITH COLLISION FEED AND PARTICLE CANVAS */}
            <div 
              id="cooperative_crt_viewport" 
              className={`relative border-4 rounded-2xl bg-zinc-950 overflow-hidden shadow-2xl p-1.5 select-none aspect-square max-w-[550px] mx-auto w-full flex items-center justify-center transition-all duration-300
                ${stamina <= 0 ? 'border-red-600 shadow-[0_0_25px_rgba(220,38,38,0.6)] animate-lowStaminaShake grayscale-100' : ''}
                ${stamina > 0 && stamina <= 20 ? 'border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.25)] grayscale-30 animate-pulse' : ''}
                ${stamina > 20 ? 'border-amber-500/40 shadow-2xl' : ''}
              `}
            >
              
              {/* Dynamic canvas drawing overlay for physics sparks particles */}
              <div className="absolute inset-0 pointer-events-none z-40 overflow-hidden">
                {burstParticles.map(p => (
                  <div
                    key={p.id}
                    className="absolute rounded-full"
                    style={{
                      left: `${(p.x / (MAP_SIZE * 24)) * 100}%`,
                      top: `${(p.y / (MAP_SIZE * 24)) * 100}%`,
                      width: `${p.size}px`,
                      height: `${p.size}px`,
                      backgroundColor: p.color,
                      opacity: p.opacity,
                      boxShadow: `0 0 6px ${p.color}`,
                      transform: 'translate(-50%, -50%)'
                    }}
                  />
                ))}
              </div>

              {/* CRT screen lines simulation gloss */}
              <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%)] bg-[size:100%_4px] pointer-events-none z-30 opacity-25" />

              {/* --- DYNAMIC PROCEDURAL WEATHER SYSTEM OVERLAYS --- */}
              {weather === 'sunny' && (
                <div className="absolute inset-0 bg-yellow-400/[0.04] pointer-events-none z-30 mix-blend-color-dodge overflow-hidden">
                  <div className="absolute inset-0 animate-sunnySparkle bg-gradient-to-tr from-transparent via-yellow-200/10 to-transparent pointer-events-none" />
                </div>
              )}

              {weather === 'rainy' && (
                <div className="absolute inset-0 bg-[#0e1a2f]/25 pointer-events-none z-30 mix-blend-color-burn overflow-hidden">
                  <div className="absolute inset-0 animate-rain opacity-50 pointer-events-none flex flex-wrap justify-around">
                    {Array.from({ length: 15 }).map((_, i) => (
                      <div 
                        key={i} 
                        className="w-0.5 bg-sky-200/40 rounded-full" 
                        style={{
                          height: `${15 + (i % 3) * 10}px`,
                          marginTop: `${(i % 5) * 20}px`,
                          opacity: 0.3 + (i % 4) * 0.15
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {weather === 'foggy' && (
                <div className="absolute inset-0 bg-zinc-400/15 pointer-events-none z-30 mix-blend-overlay overflow-hidden">
                  <div 
                    className="absolute inset-0 animate-driftFog pointer-events-none filter blur-md w-[150%] h-[150%]" 
                    style={{ backgroundImage: 'radial-gradient(circle, rgba(228,228,231,0.25) 0%, transparent 80%)' }}
                  />
                  <div className="absolute -inset-10 bg-white/5 filter blur-lg animate-driftFog pointer-events-none" />
                </div>
              )}

              {weather === 'sunset_glow' && (
                <div className="absolute inset-0 bg-gradient-to-tr from-amber-600/15 via-rose-600/10 to-indigo-900/20 pointer-events-none z-30 mix-blend-screen overflow-hidden">
                  <div className="absolute inset-0 bg-orange-400/[0.03] animate-pulse pointer-events-none" />
                </div>
              )}

              {/* Map viewport coordinate grid (11x11 viewport) */}
              <div className="w-full h-full grid grid-cols-11 grid-rows-11 gap-0.5 aspect-square relative bg-zinc-950">
                {viewportTiles.map(tile => {
                  const isPlayerHere = tile.x === playerX && tile.y === playerY;
                  const isSelected = tile.x === selectedX && tile.y === selectedY;
                  
                  // Check active alert icons on top of indices NPCs
                  const relativeNPC = npcs.find(n => n.x === tile.x && n.y === tile.y);
                  const npcQuestIndicator = relativeNPC ? checkNpcStateIndicator(relativeNPC.id) : null;

                  // Shaking filters and brightness alternates during harvest strikes
                  const isBeingSwung = harvestTargetCoords?.x === tile.x && harvestTargetCoords?.y === tile.y;
                  let customStyleClasses = '';
                  if (isBeingSwung) {
                    customStyleClasses += harvestFlashFrame === 1 ? ' brightness-[2.5] scale-[1.05] ' : ' brightness-100 ';
                    customStyleClasses += ' duration-75 ';
                  }

                  // Under translation bounce
                  if (isBeingSwung && harvestTargetCoords?.type === 'stone' && harvestBounceState) {
                    customStyleClasses += ' -translate-y-2 ';
                  }

                  return (
                    <div
                      key={`${tile.x}_${tile.y}`}
                      onClick={() => {
                        setSelectedX(tile.x);
                        setSelectedY(tile.y);
                      }}
                      className={`relative w-full h-full flex items-center justify-center border border-white/5 rounded cursor-pointer transition-all duration-75 select-none ${
                        isSelected ? 'ring-2 ring-yellow-400 z-10 border-yellow-405' : ''
                      } ${
                        tile.type === 'grass' ? 'bg-[#0a190c] hover:bg-[#0c2010]' :
                        tile.type === 'forest_tree' ? 'bg-[#091a0e]' :
                        tile.type === 'quarry_stone' ? 'bg-[#18181b] hover:bg-[#202024]' :
                        tile.type === 'road_brick' ? (tile.isDirt ? 'bg-[#1e130c]' : 'bg-[#2d1b10]') :
                        tile.type === 'center_greenwood' ? 'bg-[#1c0d02]' :
                        'bg-[#060708]'
                      } ${customStyleClasses}`}
                    >
                      {/* Collision alert outline indicator */}
                      {collidedTile && collidedTile.x === tile.x && collidedTile.y === tile.y && (
                        <div className="absolute inset-0 bg-red-600/30 border border-red-500 animate-pulse rounded z-10" />
                      )}

                      {/* Display characters on map coords */}
                      {isPlayerHere ? (
                        <div id="player_sprite" className="absolute inset-0.5 z-20 flex items-center justify-center">
                          <RetroCharacter 
                            skin={charSkin} 
                            hair={charHair} 
                            clothing={clothing} 
                            accessory={charAccessory}
                            isMoving={isMoving}
                            direction={direction}
                            playerDirection={playerDirection}
                            gender={charGender}
                          />
                        </div>
                      ) : null}

                      {/* Display NPC avatars */}
                      {relativeNPC && !isPlayerHere ? (
                        <div className="absolute inset-0.5 z-20">
                          <RetroCharacter isNPC={true} npcType={relativeNPC.npcType} />
                          
                          {/* Pulsing quest status indicator alerts exactly above their head */}
                          {npcQuestIndicator && (
                            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-30">
                              {npcQuestIndicator === 'ready' && (
                                <span className="text-white bg-silver-500 text-[9px] font-black px-1.5 py-0.5 rounded-full border border-yellow-400 shadow-[0_0_8px_white] animate-bounce">
                                  ★
                                </span>
                              )}
                              {npcQuestIndicator === 'incomplete' && (
                                <span className="bg-amber-600 text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full animate-pulse">
                                  ?
                                </span>
                              )}
                              {npcQuestIndicator === 'quest' && (
                                <span className="bg-yellow-500 text-black text-[9px] font-black px-1.5 py-0.5 rounded-full leading-none animate-bounce flex items-center justify-center shadow-[0_0_6px_#facc15]">
                                  !
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      ) : null}

                      {/* Display Apprentices avatars on map */}
                      {apprentices.some(app => app.x === tile.x && app.y === tile.y) && !isPlayerHere && !relativeNPC && (
                        <div className="absolute inset-0.5 z-15">
                          {(() => {
                            const app = apprentices.find(a => a.x === tile.x && a.y === tile.y);
                            if (!app) return null;
                            return (
                              <RetroCharacter 
                                isNPC={true} 
                                npcType="apprentice" 
                                skin={app.skin} 
                                hair={app.hair} 
                                clothing={app.clothing} 
                                isMoving={app.state === 'walking'}
                              />
                            );
                          })()}
                        </div>
                      )}

                      {/* Display Grass icons */}
                      {tile.type === 'grass' && !isPlayerHere && !relativeNPC && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-40">
                          <svg viewBox="0 0 24 24" className="w-[12px] h-[12px]">
                            <rect x="6" y="14" width="2" height="4" fill="#047857" />
                            <rect x="10" y="8" width="2" height="10" fill="#10b981" />
                            <rect x="14" y="11" width="2" height="7" fill="#047857" />
                            <rect x="18" y="13" width="2" height="5" fill="#059669" />
                          </svg>
                        </div>
                      )}

                      {/* Display Pine/Oak Tree with wood grains details and gradients */}
                      {tile.type === 'forest_tree' && !isPlayerHere && !relativeNPC && (
                        <div className="absolute inset-0 flex items-center justify-center p-0.5 pointer-events-none">
                          {tile.isStump ? (
                            <span className="text-[9px] text-yellow-700 font-mono">🪵</span>
                          ) : (
                            <svg viewBox="0 0 24 24" className="w-full h-full drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
                              <defs>
                                <linearGradient id="leafGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                                  <stop offset="0%" stopColor="#34d399" />
                                  <stop offset="50%" stopColor="#059669" />
                                  <stop offset="100%" stopColor="#064e3b" />
                                </linearGradient>
                              </defs>
                              {/* Shaded Tree Trunk */}
                              <rect x="10" y="15" width="4" height="7" fill="#78350f" rx="0.5" />
                              <rect x="10" y="15" width="1.5" height="7" fill="#451a03" />
                              {/* 3 Tier Retro Canopies with glowing golden highlights */}
                              <polygon points="12,1 3,11 21,11" fill="url(#leafGrad)" />
                              <polygon points="12,5 5,14 19,14" fill="#047857" />
                              <polygon points="12,9 7,17 17,17" fill="#065f46" />
                              {/* Golden Pine Outline Tips */}
                              <circle cx="12" cy="1" r="1" fill="#fbbf24" className="animate-pulse" />
                              <circle cx="3" cy="11" r="0.8" fill="#fbbf24" opacity="0.8" />
                              <circle cx="21" cy="11" r="0.8" fill="#fbbf24" opacity="0.8" />
                            </svg>
                          )}
                        </div>
                      )}

                      {/* Display Multi-fragment rock quarry limestone */}
                      {tile.type === 'quarry_stone' && !isPlayerHere && !relativeNPC && (
                        <div className="absolute inset-0 flex items-center justify-center p-1 pointer-events-none">
                          {tile.isRubble ? (
                            <span className="text-[8px] text-gray-600 font-mono">▞</span>
                          ) : (
                            <svg viewBox="0 0 24 24" className="w-full h-full drop-shadow-[0_2px_3px_rgba(0,0,0,0.6)]">
                              {/* Layered Gem Facets */}
                              <polygon points="12,2 4,14 12,22 20,14" fill="#71717a" /> {/* Left/Overall Rock Body */}
                              <polygon points="12,2 12,22 20,14" fill="#3f3f46" /> {/* Deep shadow face */}
                              <polygon points="12,2 4,14 12,14" fill="#52525b" /> {/* Upper highlight face */}
                              {/* Glowing gold ore veins representing Tulsa oil-shale mineral wealth */}
                              <path d="M 12,6 L 8,10 L 14,14 L 11,19" fill="none" stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round" opacity="0.9" className="animate-pulse" />
                              <path d="M 12,2 L 12,22" fill="none" stroke="#27272a" strokeWidth="1" opacity="0.5" />
                            </svg>
                          )}
                        </div>
                      )}

                      {/* Display brick paved road overlays */}
                      {tile.type === 'road_brick' && !isPlayerHere && !relativeNPC && (
                        <div className="absolute inset-0 opacity-20 pointer-events-none">
                          <svg viewBox="0 0 24 24" className="w-full h-full stroke-orange-200" strokeWidth="0.8" fill="none">
                            <line x1="0" y1="6" x2="24" y2="6" />
                            <line x1="0" y1="12" x2="24" y2="12" />
                            <line x1="0" y1="18" x2="24" y2="18" />
                            <line x1="4" y1="0" x2="4" y2="6" strokeDasharray="1 1" />
                            <line x1="16" y1="0" x2="16" y2="6" strokeDasharray="1 1" />
                            <line x1="10" y1="6" x2="10" y2="12" strokeDasharray="1 1" />
                            <line x1="22" y1="6" x2="22" y2="12" strokeDasharray="1 1" />
                            <line x1="4" y1="12" x2="4" y2="18" strokeDasharray="1 1" />
                            <line x1="16" y1="12" x2="16" y2="18" strokeDasharray="1 1" />
                            <line x1="10" y1="18" x2="10" y2="24" strokeDasharray="1 1" />
                            <line x1="22" y1="18" x2="22" y2="24" strokeDasharray="1 1" />
                          </svg>
                        </div>
                      )}

                      {/* Display deep river wavy water overlays */}
                      {tile.type === 'river' && !isPlayerHere && !relativeNPC && (
                        <div className="absolute inset-0 bg-blue-900/40 overflow-hidden pointer-events-none">
                          <svg viewBox="0 0 24 24" className="w-full h-full opacity-60">
                            <path d="M-2,6 Q4,12 10,6 T22,6" fill="none" stroke="#2563eb" strokeWidth="1.5" strokeLinecap="round" className="animate-pulse" />
                            <path d="M-2,15 Q4,21 10,15 T22,15" fill="none" stroke="#3b82f6" strokeWidth="1" strokeLinecap="round" opacity="0.6" />
                          </svg>
                        </div>
                      )}

                      {/* Display Built Businesses and Cottages */}
                      {tile.type === 'built_business' && tile.businessId && (
                        <RetroBusiness 
                          businessId={tile.businessId} 
                          level={tile.level} 
                          isConstructing={tile.isConstructing}
                          constructionTimer={tile.constructionTimer}
                        />
                      )}

                      {tile.type === 'cottage' && (
                        <RetroBusiness 
                          businessId="cottage" 
                          level={1} 
                          isConstructing={tile.isConstructing}
                          constructionTimer={tile.constructionTimer}
                        />
                      )}

                      {tile.type === 'center_greenwood' && (
                        <div className="absolute inset-0 bg-[#3b1a04] flex flex-col items-center justify-center border-2 border-yellow-500/40 rounded p-0.5 shadow-inner">
                          <svg viewBox="0 0 32 32" className="w-[18px] h-[18px] drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)] fill-none stroke-yellow-400" strokeWidth="1.5">
                            {/* Dome/Arched Roof */}
                            <path d="M 2,12 L 16,3 L 30,12 Z" fill="#78350f" />
                            {/* Inner horizontal pediment */}
                            <line x1="2" y1="12" x2="30" y2="12" />
                            {/* Iconic 4 Columns */}
                            <rect x="5" y="12" width="3" height="15" fill="#facc15" />
                            <rect x="11" y="12" width="3" height="15" fill="#facc15" />
                            <rect x="18" y="12" width="3" height="15" fill="#facc15" />
                            <rect x="24" y="12" width="3" height="15" fill="#facc15" />
                            {/* Solid base */}
                            <rect x="2" y="27" width="28" height="4" fill="#fbbf24" />
                          </svg>
                          <span className="text-[5.5px] font-mono text-yellow-300 font-extrabold uppercase mt-0.5 tracking-tighter scale-95 origin-center leading-none">TRUST</span>
                        </div>
                      )}

                      {/* Default plot plots overlay */}
                      {tile.type === 'leasehold' && (
                        <div className="absolute inset-1.5 border border-dashed border-yellow-500/30 rounded flex flex-col items-center justify-center">
                          <span className="text-[5.5px] text-yellow-650 tracking-tighter uppercase">Plot</span>
                          <span className="text-[6px] text-yellow-500/40 font-bold">+</span>
                        </div>
                      )}

                    </div>
                  );
                })}
              </div>
            </div>

            {/* RETRO D-PAD NAVIGATION FOR TOUCH MOBILE */}
            <div id="navigation_controls_dpad" className="grid grid-cols-3 gap-1 max-w-[170px] mx-auto select-none sm:hidden">
              <div />
              <button onClick={() => attemptMove('N')} className="p-3 bg-zinc-900 border border-yellow-555/20 text-white rounded active:bg-yellow-500 active:text-black">▲</button>
              <div />
              <button onClick={() => attemptMove('W')} className="p-3 bg-zinc-900 border border-yellow-555/20 text-white rounded active:bg-yellow-500 active:text-black">◀</button>
              <button onClick={() => handleActionInput()} className="p-3 bg-yellow-600 text-black font-black text-xs rounded uppercase">ACT</button>
              <button onClick={() => attemptMove('E')} className="p-3 bg-zinc-900 border border-yellow-555/20 text-white rounded active:bg-yellow-500 active:text-black">▶</button>
              <div />
              <button onClick={() => attemptMove('S')} className="p-3 bg-zinc-900 border border-yellow-555/20 text-white rounded active:bg-yellow-500 active:text-black">▼</button>
              <div />
            </div>

            {/* DENSE SYSTEM AUDIT LOGS FOOTER */}
            <div id="dense_ledger_tracker_logs" className="p-3.5 bg-black/90 border border-yellow-500/20 rounded-xl space-y-1 font-mono text-[10px] sm:text-xs">
              <span className="text-yellow-500/50 block font-bold uppercase tracking-widest text-[8.5px]">COMMUNITY TRANSMISSION SYSTEM:</span>
              <div className="space-y-1 h-[95px] overflow-y-auto mt-1 scrollbar-none pr-1">
                {gameSystemLogs.map((log, lidx) => (
                  <p key={lidx} className="text-gray-300 leading-normal flex items-start gap-1">
                    <span className="text-yellow-500 leading-none">➔</span>
                    <span className="flex-1">{log}</span>
                  </p>
                ))}
              </div>
            </div>

          </div>

          {/* RIGHT SIDE: SELECTED TILE CONSOLE, CONSTRUTION SUITE, APPRENTICE LEDGERS */}
          <div className="w-full md:w-[320px] flex flex-col space-y-4">
            
            {/* VIEWPORT CONSOLE SELECTIONS */}
            <div id="inspector_ledger_panel" className="p-4 bg-[#09090c]/95 border-2 border-yellow-500/30 rounded-xl space-y-3 shadow-xl">
              <div className="border-b border-yellow-500/20 pb-2 flex justify-between items-center">
                <span className="text-xs font-black text-white font-mono uppercase">Plot Inspector</span>
                <span className="text-[9.5px] font-mono text-gray-500 font-bold">GRID ACC: ({selectedX}, {selectedY})</span>
              </div>

              {(() => {
                const tile = mapGrid[selectedY]?.[selectedX];
                if (!tile) return <p className="text-xs text-gray-400">Select map cell.</p>;

                const canBuild = tile.type === 'leasehold';
                
                return (
                  <div className="space-y-3 font-sans">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-gray-400">Cell State:</span>
                      <span className="text-white font-bold uppercase">{tile.type.replace('_', ' ')}</span>
                    </div>

                    {tile.cooldownRemaining ? (
                      <div className="p-2 bg-yellow-500/10 border border-yellow-500/20 rounded text-[10px] font-mono flex justify-between">
                        <span className="text-amber-400">Regrow countdown:</span>
                        <span className="text-white font-black">{tile.cooldownRemaining}s</span>
                      </div>
                    ) : null}

                    {/* ACTIVE SPECIALIZATION DECISIONS */}
                    {tile.type === 'built_business' && (tile.level || 1) >= 2 && !tile.specialization && (
                      <div className="p-2.5 bg-indigo-950/20 border border-indigo-400/20 rounded space-y-2">
                        <span className="text-[9.5px] font-bold text-indigo-300 block font-mono">COMMERCIAL PATHWAY OPTION</span>
                        <div className="grid grid-cols-3 gap-1.5 text-[8.5px]">
                          <button 
                            onClick={() => {
                              setMapGrid(prev => prev.map(row => row.map(t => (t.x === tile.x && t.y === tile.y) ? { ...t, specialization: 'A' } : t)));
                              setBswx(b => b + 50);
                              addLog("Specialized: Cash optimization path activated (+50 BSWX reward).");
                            }}
                            className="bg-zinc-900 border border-yellow-500/20 text-white rounded p-1 font-bold active:scale-95 transition-all"
                          >
                            📈 CASH
                          </button>
                          <button 
                            onClick={() => {
                              setMapGrid(prev => prev.map(row => row.map(t => (t.x === tile.x && t.y === tile.y) ? { ...t, specialization: 'B' } : t)));
                              setReputation(r => r + 25);
                              addLog("Specialized: Civic focus path activated (+25 Reputation gain).");
                            }}
                            className="bg-zinc-900 border border-yellow-500/20 text-white rounded p-1 font-bold active:scale-95 transition-all"
                          >
                            👑 CIVIC
                          </button>
                          <button 
                            onClick={() => {
                              setMapGrid(prev => prev.map(row => row.map(t => (t.x === tile.x && t.y === tile.y) ? { ...t, specialization: 'C' } : t)));
                              addLog("Specialized: Ecological solar array grids completed (Sovereign upgrade path).");
                            }}
                            className="bg-zinc-900 border border-yellow-500/20 text-white rounded p-1 font-bold active:scale-95 transition-all"
                          >
                            ⚙️ TECH
                          </button>
                        </div>
                      </div>
                    )}

                    {canBuild && (
                      <div className="space-y-2 pt-1">
                        <span className="text-[9px] font-black text-amber-500 block uppercase font-mono">CONSTRUTION CATALOG</span>
                        
                        <div className="space-y-1.5">
                          {Object.values(BUSINESS_CATALOG).map(biz => (
                            <button
                              key={biz.id}
                              onClick={() => constructStorefront(biz.id)}
                              className="w-full p-2 bg-gradient-to-r from-zinc-900 to-black hover:from-zinc-850 hover:to-zinc-90 w-full text-left text-[10px] rounded border border-white/5 flex justify-between items-center cursor-pointer transition-all"
                            >
                              <div>
                                <span className="font-extrabold text-white block">{biz.name}</span>
                                <span className="text-[8.5px] text-gray-500 font-sans">{biz.desc}</span>
                              </div>
                              <div className="text-right text-yellow-500 font-mono text-[9px]">
                                {biz.woodCost}W {biz.stoneCost}S
                              </div>
                            </button>
                          ))}

                          {/* Cottage construct plot checks */}
                          {((selectedX === 32 || selectedX === 34) && (selectedY === 12 || selectedY === 14)) && (
                            <button
                              onClick={() => constructPioneerCottage(tile)}
                              className="w-full p-2 bg-gradient-to-r from-teal-950/20 to-black hover:from-teal-900/30 text-left text-[10px] rounded border border-[#10b981]/30 flex justify-between items-center cursor-pointer transition-all"
                            >
                              <div>
                                <span className="font-extrabold text-[#10b981] block">Pioneer Cottage</span>
                                <span className="text-[8.5px] text-gray-400 font-sans">Compounding 1.5x output factor boost</span>
                              </div>
                              <div className="text-right text-emerald-400 font-mono text-[9px]">
                                20 PLNK 20 BRCK
                              </div>
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {tile.type === 'built_business' && !tile.isConstructing && tile.level !== undefined && tile.level < 5 && (
                      <div className="p-2.5 bg-yellow-500/5 rounded border border-yellow-500/20 space-y-2">
                        <div className="flex justify-between items-center text-[10px] font-mono">
                          <span className="text-gray-400">Current Level Status:</span>
                          <span className="text-yellow-500 font-black">Tier {tile.level}/5</span>
                        </div>
                        <button
                          onClick={() => upgradeStorefront(tile)}
                          className="w-full py-1.5 bg-yellow-600 hover:bg-yellow-500 text-black font-extrabold font-mono text-[9.5px] uppercase rounded transition-all active:scale-95"
                        >
                          Upgrade to L{tile.level + 1} ({tile.level * 10} PLK / {tile.level * 10} BRK)
                        </button>
                      </div>
                    )}

                  </div>
                );
              })()}
            </div>

            {/* DIGITAL LABOR MATRIX COMPANIONS */}
            <div id="apprentices_contracts_panel" className="p-4 bg-[#09090c]/95 border-2 border-yellow-500/30 rounded-xl space-y-3 shadow-xl">
              <div className="border-b border-yellow-500/20 pb-2">
                <span className="text-xs font-black text-white font-mono uppercase block">Apprentice Automation Ledger</span>
                <span className="text-[8.5px] text-gray-400 block mt-1 leading-normal">
                  Contract specialized automated companions. Each targets nodes, harvests and deposits raw goods to ledger (+3 logs/ore) on independent cycles.
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <button
                  onClick={() => hireApprentice('wood')}
                  className="py-1.5 bg-emerald-800 hover:bg-emerald-700 text-white font-extrabold uppercase rounded border border-emerald-500/30 font-mono active:scale-95 transition-all"
                >
                  ⚡ Hire Wood App
                </button>
                <button
                  onClick={() => hireApprentice('stone')}
                  className="py-1.5 bg-amber-700 hover:bg-amber-600 text-white font-extrabold uppercase rounded border border-amber-500/30 font-mono active:scale-95 transition-all"
                >
                  ⚡ Hire Ore App
                </button>
              </div>

              {/* Hired list status */}
              <div className="space-y-1.5 max-h-[120px] overflow-y-auto mt-2">
                {apprentices.length === 0 ? (
                  <p className="text-[10px] text-gray-500 text-center py-2 italic font-mono">No active contractors found.</p>
                ) : (
                  apprentices.map((app, appIdx) => (
                    <div key={appIdx} className="p-2 bg-black/60 rounded border border-white/5 flex justify-between items-center text-[9.5px] font-mono leading-none">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm">{app.type === 'wood' ? '🪓' : '⛏️'}</span>
                        <div>
                          <span className="text-white block font-black">Apprentice #{appIdx + 1}</span>
                          <span className="text-gray-500 text-[8px] mt-0.5 block">State: {app.state.toUpperCase()}</span>
                        </div>
                      </div>
                      <span className="bg-yellow-500/10 text-yellow-400 px-1.5 py-0.5 rounded text-[8px] font-bold">
                        {app.type.toUpperCase()}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

          {/* 5. GUEST EXCHANGE / ADVISORS MODAL */}
          <AnimatePresence>
            {activeNPC && (
              <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="w-full max-w-lg bg-[#0c0c0f] border-2 border-yellow-500/40 rounded-xl p-6 shadow-2xl relative font-sans text-left text-yellow-500"
                >
                  <button 
                    onClick={() => setActiveNPC(null)}
                    className="absolute top-3 right-3 text-gray-500 hover:text-white font-mono text-xs cursor-pointer bg-transparent border-0"
                  >
                    [CLOSE]
                  </button>

                  <div className="flex flex-col items-center text-center space-y-4">
                    <div className="w-16 h-16 bg-black border border-yellow-500/20 rounded p-1 flex items-center justify-center relative shadow">
                      <RetroCharacter isNPC={true} npcType={activeNPC.npcType} />
                    </div>

                    <div>
                      <span className="text-[8.5px] font-mono bg-yellow-500/10 text-yellow-400 px-2.5 py-0.5 rounded font-black uppercase tracking-widest leading-none block mx-auto">
                        Ancestral Architect
                      </span>
                      <h4 className="text-xl font-bold font-mono text-white mt-1">{activeNPC.name}</h4>
                    </div>

                    <p className="text-xs text-gray-400 italic leading-relaxed px-4 text-center">
                      &ldquo;<TypeWriterText text={activeNPC.bio} />&rdquo;
                    </p>

                    <div className="w-full border-t border-white/5 pt-4 space-y-3">
                      <h5 className="text-[10px] font-bold font-mono text-yellow-400 uppercase tracking-widest leading-none">ACTIVE HISTORIC TASK STAGE</h5>

                      {/* Gurley stages Dialogue details */}
                      {activeNPC.id === 'gurley' && (
                        <div className="p-3 bg-black/60 rounded border border-white/5 space-y-3 text-xs leading-normal font-sans">
                          {questStageGurley === 1 && (
                            <div>
                              <p className="text-gray-200">Stage 1: Foundation Challenges</p>
                              <div className="text-[10px] text-gray-400 mt-1">
                                <TypeWriterText text="Welcome startup entrepreneur. Build a Greenwood Grocery on our plots to establish solid physical food cooperative arrays." />
                              </div>
                              <div className="flex justify-between items-center mt-3">
                                <span className="text-[10px] font-mono text-amber-500">Status: Grocery exists?</span>
                                {mapGrid.some(row => row.some(t => t.type === 'built_business' && t.businessId === 'grocery')) ? (
                                  <button
                                    onClick={() => {
                                      setActiveQuiz({
                                        nNPC: activeNPC,
                                        stage: 1,
                                        quiz: QUEST_QUIZZES.gurley[1]
                                      });
                                      setQuizSelectedOption(null);
                                      setQuizFeedback(null);
                                      setQuizComplete(false);
                                    }}
                                    className="py-1 px-3 bg-yellow-500 text-black text-[9px] font-black uppercase rounded"
                                  >
                                    Accept Quiz Verify
                                  </button>
                                ) : (
                                  <span className="text-gray-550 italic text-[10px]">Erect Greenwood Grocery first</span>
                                )}
                              </div>
                            </div>
                          )}

                          {questStageGurley === 2 && (
                            <div>
                              <p className="text-gray-200">Stage 2: Community Development Scaling</p>
                              <div className="text-[10px] text-gray-400 mt-1">
                                <TypeWriterText text="Our physical marketplace stands proud. Now, we must cultivate our community's intellectual infrastructure—gather the refined capital to erect a localized Bookstore or Technical Innovation Hub (have Greenwood Grocery L2+ and 200 BSWX)." />
                              </div>
                              <div className="flex justify-between items-center mt-3">
                                <span className="text-[10px] font-mono text-amber-500">Status: Grocery L2 & 200 BSWX?</span>
                                {mapGrid.some(row => row.some(t => t.type === 'built_business' && t.businessId === 'grocery' && (t.level || 1) >= 2)) && bswx >= 200 ? (
                                  <button
                                    onClick={() => {
                                      setActiveQuiz({
                                        nNPC: activeNPC,
                                        stage: 2,
                                        quiz: QUEST_QUIZZES.gurley[2]
                                      });
                                      setQuizSelectedOption(null);
                                      setQuizFeedback(null);
                                      setQuizComplete(false);
                                    }}
                                    className="py-1 px-3 bg-yellow-500 text-black text-[9px] font-black uppercase rounded"
                                  >
                                    Accept Quiz Verify
                                  </button>
                                ) : (
                                  <span className="text-gray-550 italic text-[10px]">Incomplete constraints</span>
                                )}
                              </div>
                            </div>
                          )}

                          {questStageGurley >= 3 && (
                            <div className="text-center p-3">
                              <span className="text-green-400 font-bold block">★ GURLEY LINE ARCHITECT MASTERY ARCHIVED ★</span>
                              <div className="text-[10px] text-gray-400 mt-1">
                                <TypeWriterText text="O.W. Gurley honors your cooperative. Greenwood is fully sovereign!" />
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Sarah Rector stages */}
                      {activeNPC.id === 'rector' && (
                        <div className="p-3 bg-black/60 rounded border border-white/5 space-y-3 text-xs leading-normal font-sans">
                          {questStageRector === 1 && (
                            <div>
                              <p className="text-gray-200">Stage 1: Raw Materials Allotments</p>
                              <div className="text-[10px] text-gray-400 mt-1">
                                <TypeWriterText text="My oil wells are pumping beautiful liquified capital. Save 50 Wood and 50 Stone raw materials to anchor our initial infrastructure." />
                              </div>
                              <div className="flex justify-between items-center mt-3 animate-pulse">
                                <span className="text-[10px] font-mono text-amber-500">Materials targets? ({wood}/50W, {stone}/50S)</span>
                                {wood >= 50 && stone >= 50 ? (
                                  <button
                                    onClick={() => {
                                      setActiveQuiz({
                                        nNPC: activeNPC,
                                        stage: 1,
                                        quiz: QUEST_QUIZZES.rector[1]
                                      });
                                      setQuizSelectedOption(null);
                                      setQuizFeedback(null);
                                      setQuizComplete(false);
                                    }}
                                    className="py-1 px-3 bg-yellow-500 text-black text-[9px] font-black uppercase rounded"
                                  >
                                    Unlock Quiz
                                  </button>
                                ) : (
                                  <span className="text-gray-550 italic text-[10px]">Awaiting materials</span>
                                )}
                              </div>
                            </div>
                          )}

                          {questStageRector === 2 && (
                            <div>
                              <p className="text-gray-200">Stage 2: Active Labor Force recruitment</p>
                              <div className="text-[10px] text-gray-400 mt-1">
                                <TypeWriterText text="We must scale physical throughput! Contract 1 Digital Apprentice companion and accumulate 100 Reputation to lead the workforce." />
                              </div>
                              <div className="flex justify-between items-center mt-3">
                                <span className="text-[10px] font-mono text-amber-500">Requirements reached?</span>
                                {apprentices.length >= 1 && reputation >= 100 ? (
                                  <button
                                    onClick={() => {
                                      setActiveQuiz({
                                        nNPC: activeNPC,
                                        stage: 2,
                                        quiz: QUEST_QUIZZES.rector[2]
                                      });
                                      setQuizSelectedOption(null);
                                      setQuizFeedback(null);
                                      setQuizComplete(false);
                                    }}
                                    className="py-1 px-3 bg-yellow-500 text-black text-[9px] font-black uppercase rounded"
                                  >
                                    Unlock Quiz
                                  </button>
                                ) : (
                                  <span className="text-gray-550 italic text-[10px]">Awaiting contract & rep</span>
                                )}
                              </div>
                            </div>
                          )}

                          {questStageRector >= 3 && (
                            <div className="text-center p-3 animate-pulse">
                              <span className="text-[#10b981] font-black block">★ SARAH RECTOR LINE COMPLETE ★</span>
                              <div className="text-[10.5px] text-gray-400 mt-1">
                                <TypeWriterText text="The oil continues to sustain our legacy. Capital must remain within the community banks." />
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* J.B. Stradford Stages */}
                      {activeNPC.id === 'stradford' && (
                        <div className="p-3 bg-black/60 rounded border border-white/5 space-y-3 text-xs leading-normal font-sans">
                          {questStageStradford === 1 && (
                            <div>
                              <p className="text-gray-200">Stage 1: Symmetrical Foundations Layout</p>
                              <div className="text-[10px] text-gray-400 mt-1">
                                <TypeWriterText text="Solid real estate is the unbreakable floor under African American liberty. Put your feet onto our plots: secure at least 2 built businesses." />
                              </div>
                              <div className="flex justify-between items-center mt-3">
                                <span className="text-[10px] font-mono text-amber-500">Sovereign Plots count: ({mapGrid.flat().filter(t => t.type === 'built_business').length}/2)</span>
                                {mapGrid.flat().filter(t => t.type === 'built_business').length >= 2 ? (
                                  <button
                                    onClick={() => {
                                      setActiveQuiz({
                                        nNPC: activeNPC,
                                        stage: 1,
                                        quiz: QUEST_QUIZZES.stradford[1]
                                      });
                                      setQuizSelectedOption(null);
                                      setQuizFeedback(null);
                                      setQuizComplete(false);
                                    }}
                                    className="py-1 px-3 bg-yellow-500 text-black text-[9px] font-black uppercase rounded"
                                  >
                                    Solve Quiz
                                  </button>
                                ) : (
                                  <span className="text-gray-550 italic text-[10px]">Construct more plots</span>
                                )}
                              </div>
                            </div>
                          )}

                          {questStageStradford === 2 && (
                            <div>
                              <p className="text-gray-200">Stage 2: Refined Timber and Clay bricks</p>
                              <div className="text-[10px] text-gray-400 mt-1">
                                <TypeWriterText text="Raw inputs are for simple laborers; civilized barons process goods into refined structural units. Harvest wood/stone and process them into 20x Polished Planks and 20x Reinforced Bricks." />
                              </div>
                              <div className="flex justify-between items-center mt-3">
                                <span className="text-[10px] font-mono text-amber-500">Logs ({polishedPlank}/20 Plks, {reinforcedBrick}/20 Brks)</span>
                                {polishedPlank >= 20 && reinforcedBrick >= 20 ? (
                                  <button
                                    onClick={() => {
                                      setActiveQuiz({
                                        nNPC: activeNPC,
                                        stage: 2,
                                        quiz: QUEST_QUIZZES.stradford[2]
                                      });
                                      setQuizSelectedOption(null);
                                      setQuizFeedback(null);
                                      setQuizComplete(false);
                                    }}
                                    className="py-1 px-3 bg-yellow-500 text-black text-[9px] font-black uppercase rounded"
                                  >
                                    Solve Quiz
                                  </button>
                                ) : (
                                  <span className="text-gray-550 italic text-[10px]">Process raw materials</span>
                                )}
                              </div>
                            </div>
                          )}

                          {questStageStradford >= 3 && (
                            <div className="text-center p-3">
                              <span className="text-yellow-405 font-bold block">★ STRADFORD LEGACY EMBARKED ★</span>
                              <div className="text-[10px] text-gray-400 mt-1">
                                <TypeWriterText text="The luxury Stradford stands tall over Oklahoma. Greenwood is officially magnificent!" />
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Pharoah Gerumba Stages */}
                      {activeNPC.id === 'gerumba' && (
                        <div className="p-3 bg-black/60 rounded border border-white/5 space-y-3 text-xs leading-normal font-sans">
                          {questStageGerumba === 1 && (
                            <div>
                              <p className="text-gray-200">Stage 1: Ancestral Reputation Alignment</p>
                              <div className="text-[10px] text-gray-400 mt-1">
                                <TypeWriterText text="Asé! Wealth is hollow without moral status and public respect. Build your reputation up to 50 alignment slots so our cooperative trust is recognized." />
                              </div>
                              <div className="flex justify-between items-center mt-3">
                                <span className="text-[10px] font-mono text-amber-500">Reputation: ({reputation}/50)</span>
                                {reputation >= 50 ? (
                                  <button
                                    onClick={() => {
                                      setActiveQuiz({
                                        nNPC: activeNPC,
                                        stage: 1,
                                        quiz: QUEST_QUIZZES.gerumba[1]
                                      });
                                      setQuizSelectedOption(null);
                                      setQuizFeedback(null);
                                      setQuizComplete(false);
                                    }}
                                    className="py-1 px-3 bg-yellow-500 text-black text-[9px] font-black uppercase rounded"
                                  >
                                    Recite Oracle Truth
                                  </button>
                                ) : (
                                  <span className="text-gray-550 italic text-[10px]">Gain more reputation</span>
                                )}
                              </div>
                            </div>
                          )}

                          {questStageGerumba === 2 && (
                            <div>
                              <p className="text-gray-200">Stage 2: Sacred Shelters Assembly</p>
                              <div className="text-[10px] text-gray-400 mt-1">
                                <TypeWriterText text="Asé! To sustain a sacred cooperative node, we require shared housing for disciples or direct metal reserves. Build at least 1 Apprentice Cottage or accumulate 500 BSWX." />
                              </div>
                              <div className="flex justify-between items-center mt-3">
                                <span className="text-[10px] font-mono text-amber-500">Cottages ({cottagesCount}/1) or BSWX ({bswx}/500)</span>
                                {cottagesCount >= 1 || bswx >= 500 ? (
                                  <button
                                    onClick={() => {
                                      setActiveQuiz({
                                        nNPC: activeNPC,
                                        stage: 2,
                                        quiz: QUEST_QUIZZES.gerumba[2]
                                      });
                                      setQuizSelectedOption(null);
                                      setQuizFeedback(null);
                                      setQuizComplete(false);
                                    }}
                                    className="py-1 px-3 bg-yellow-500 text-black text-[9px] font-black uppercase rounded"
                                  >
                                    Recite Oracle Truth
                                  </button>
                                ) : (
                                  <span className="text-gray-550 italic text-[10px]">Erect Cottage or hold 500 BSWX</span>
                                )}
                              </div>
                            </div>
                          )}

                          {questStageGerumba >= 3 && (
                            <div className="text-center p-3 animate-pulse">
                              <span className="text-[#facc15] font-black block">★ PHAROAH GERUMBA ORACLE ALIGNED ★</span>
                              <div className="text-[10px] text-gray-400 mt-1">
                                <TypeWriterText text="Asé! You have awakened the ancient Moorish economic keys. Greenwood is aligned under divine balance of Ma'at!" />
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                    </div>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          {/* QUIZ FORM MODAL */}
          <AnimatePresence>
            {activeQuiz && (
              <div className="fixed inset-0 z-55 bg-black/95 flex items-center justify-center p-4">
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className="w-full max-w-lg bg-[#08080a] border-2 border-yellow-500/50 rounded-2xl p-6 space-y-4 font-mono shadow-[0_0_35px_#ca8a04]"
                >
                  <div className="flex justify-between items-center border-b border-white/15 pb-2">
                    <span className="text-xs font-black text-amber-500">HISTORICAL KNOWLEDGE TRUTH CERTIFICATE</span>
                    <button 
                      onClick={() => setActiveQuiz(null)}
                      className="text-gray-500 text-xs hover:text-white"
                    >
                      [CLOSE]
                    </button>
                  </div>

                  <p className="text-sm font-bold text-white">
                    <TypeWriterText text={activeQuiz.quiz.question} />
                  </p>

                  <div className="space-y-2 pt-2">
                    {activeQuiz.quiz.options.map((opt, oIdx) => (
                      <button
                        key={oIdx}
                        onClick={() => {
                          if (!quizComplete) handleConfirmAnswer(oIdx);
                        }}
                        className={`w-full p-3 text-left text-xs rounded border transition-all truncate flex justify-between items-center ${
                          quizSelectedOption === oIdx
                            ? (oIdx === activeQuiz.quiz.correctIndex ? 'bg-emerald-950/40 border-emerald-500 text-emerald-400' : 'bg-red-950/40 border-red-500 text-red-400')
                            : 'bg-[#121215] border-white/5 text-gray-300 hover:border-yellow-500/30'
                        }`}
                      >
                        <span>{String.fromCharCode(65 + oIdx)}) {opt}</span>
                        {quizSelectedOption === oIdx && oIdx === activeQuiz.quiz.correctIndex && <Check size={12} />}
                      </button>
                    ))}
                  </div>

                  {quizFeedback && (
                    <div className="p-3 bg-zinc-900 border border-white/10 rounded text-[10.5px] text-gray-400 leading-relaxed">
                      <TypeWriterText text={quizFeedback} />
                    </div>
                  )}

                  {quizComplete && (
                    <button
                      onClick={() => {
                        setActiveQuiz(null);
                        setActiveNPC(null);
                      }}
                      className="w-full py-2 bg-gradient-to-r from-yellow-500 to-amber-600 text-black font-extrabold text-xs uppercase rounded"
                    >
                      Syncretize Cultural Essence ➔
                    </button>
                  )}
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          {/* 6. CONSOLIDATED SYSTEM PAUSE BANNER */}
          <AnimatePresence>
            {isGamePaused && (
              <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 text-yellow-500 font-mono">
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-[#09090c] border-4 border-amber-600 max-w-4xl w-full h-[90vh] p-4 sm:p-5 rounded-2xl flex flex-col relative"
                >
                  <div className="flex justify-between items-center border-b border-amber-600/30 pb-3 mb-4 select-none">
                    <div className="flex items-center gap-2">
                      <span className="text-xl sm:text-2xl">🎒</span>
                      <div className="text-left font-mono leading-none">
                        <h2 className="text-sm sm:text-lg font-black text-amber-500 uppercase tracking-widest leading-none">PIONEER SYSTEM BAG</h2>
                        <p className="text-[9px] text-gray-450 mt-1 uppercase font-sans tracking-wide">Refinement pipelines, achievements, system configurations</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => setIsGamePaused(false)}
                      className="px-3 py-1.5 bg-yellow-500 text-black font-black text-[10px] rounded border border-yellow-300 transition-all uppercase"
                    >
                      [RESUME ➔]
                    </button>
                  </div>

                  {/* Horizonal Tab Navigation strip */}
                  <div className="flex border-b border-zinc-800 pb-1.5 mb-4 overflow-x-auto gap-1 select-none scrollbar-none">
                    {[
                      { id: 'academy', label: '🎓 ACADEMY' },
                      { id: 'inventory', label: '📦 INVENTORY' },
                      { id: 'crafting', label: '⚙️ CRAFTING' },
                      { id: 'exchange', label: '📈 EXCHANGE' },
                      { id: 'legacy', label: '👑 LEGACY' }
                    ].map(tab => (
                      <button
                        key={tab.id}
                        onClick={() => {
                          setPauseMenuTab(tab.id as any);
                          playRetroTone('strike', 0.5);
                        }}
                        className={`px-3.5 py-1 text-[9px] sm:text-[10px] font-black uppercase border-t-2 border-x-2 rounded-t-lg transition-all whitespace-nowrap whitespace-nowrap text-center ${
                          pauseMenuTab === tab.id
                            ? 'bg-amber-500 text-black border-amber-500'
                            : 'bg-black/40 border-stone-850 text-gray-400 hover:text-white'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {/* Main Tab Box scrolling contents */}
                  <div className="flex-1 overflow-y-auto pr-1 text-left space-y-4">
                    
                    {/* MODULE 1: ACADEMY INSTRUCTION CHECKLIST */}
                    {pauseMenuTab === 'academy' && (
                      <div className="space-y-4 font-sans text-gray-300">
                        <div className="p-3 bg-yellow-500/5 rounded border border-yellow-500/20 space-y-3">
                          <h4 className="text-xs font-bold text-amber-500 uppercase font-mono tracking-wider flex justify-between items-center">
                            <span>🎓 Greenwood Builder Academy</span>
                          </h4>
                          <p className="text-[11px] text-gray-400 font-sans">
                            A quick checklist to help you grow your town step by step:
                          </p>
                          <ul className="space-y-2.5 text-[11px] leading-relaxed">
                            <li className="flex items-start gap-2">
                              <span className="text-emerald-500 mt-0.5">✓</span>
                              <span><strong>Meet Elders:</strong> Move near O.W. Gurley in the town center to say hello!</span>
                            </li>
                            <li className="flex items-start gap-2">
                              <span className="text-yellow-500 mt-0.5">➔</span>
                              <span><strong>Harvesting:</strong> Walk directly next to Pine Trees or Stone Quarries, then press <strong>E</strong> or <strong>Space</strong>.</span>
                            </li>
                            <li className="flex items-start gap-2">
                              <span className="text-yellow-500 mt-0.5">➔</span>
                              <span><strong>Crafting:</strong> Use Wood & Stone inside the Crafting tab to make Planks and Bricks.</span>
                            </li>
                            <li className="flex items-start gap-2">
                              <span className="text-yellow-500 mt-0.5">➔</span>
                              <span><strong>Homes & Storefronts:</strong> Hire an apprentice and build a cosy cottage for them to stay in!</span>
                            </li>
                          </ul>

                          <div className="pt-2 border-t border-yellow-500/10 flex flex-col items-stretch">
                            <button
                              onClick={() => {
                                setIsGamePaused(false);
                                setShowTutorial(true);
                                setTutorialStep(0);
                              }}
                              className="w-full py-2 bg-yellow-500 hover:bg-yellow-400 text-black font-black text-xs uppercase font-mono tracking-wider rounded text-center transition-all shadow-[0_4px_10px_rgba(234,179,8,0.15)] active:scale-95"
                            >
                              ▶ Start Tour Walkthrough
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* MODULE 2: STATS AND INVENTORY */}
                    {pauseMenuTab === 'inventory' && (
                      <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                        <div className="p-3 bg-black/60 rounded border border-white/5 space-y-3">
                          <span className="text-[10px] text-amber-400 font-bold block">COMMODITY MATERIALS</span>
                          <div className="space-y-2">
                            <div className="flex justify-between"><span>🌲 Raw Wood Logs:</span><span className="text-yellow-500">{wood}</span></div>
                            <div className="flex justify-between"><span>⛰️ Raw Ore Limestone:</span><span className="text-yellow-500">{stone}</span></div>
                            <div className="flex justify-between"><span>🪵 Polished Planks:</span><span className="text-yellow-550 font-black">{polishedPlank}</span></div>
                            <div className="flex justify-between"><span>🧱 Reinforced Bricks:</span><span className="text-yellow-550 font-black">{reinforcedBrick}</span></div>
                          </div>
                        </div>

                        <div className="p-3 bg-black/60 rounded border border-white/5 space-y-3">
                          <span className="text-[10px] text-amber-400 font-bold block">PIONEER SYSTEM LOGISTICS</span>
                          <div className="space-y-2">
                            <div className="flex justify-between"><span>District Houses:</span><span className="text-white">{cottagesCount}</span></div>
                            <div className="flex justify-between"><span>Digital AI Companions:</span><span className="text-white">{apprentices.length}</span></div>
                            <div className="flex justify-between"><span>Specializations:</span><span className="text-white">Active</span></div>
                          </div>
                        </div>

                        <div className="col-span-2 p-3 bg-zinc-950/70 rounded border border-yellow-500/10 space-y-2.5">
                          <span className="text-[10px] text-amber-500 font-extrabold block uppercase tracking-wider font-mono flex items-center gap-1">👤 Pioneer Heritage ID Profile</span>
                          <div className="grid grid-cols-3 gap-2 text-[10px] font-mono leading-relaxed text-gray-400">
                            <div className="p-2 bg-black/40 rounded border border-zinc-800">
                              <span className="text-[8px] text-zinc-500 block uppercase tracking-wider">Archetype Class:</span>
                              <strong className="text-yellow-400 text-[10px] uppercase font-bold">
                                {charArchetype === 'merchant' && 'Sovereign Merchant 💼'}
                                {charArchetype === 'organizer' && 'Cooperative Organizer 🤝'}
                                {charArchetype === 'grit' && 'Grit Pioneer ⚡'}
                              </strong>
                            </div>
                            <div className="p-2 bg-black/40 rounded border border-zinc-800">
                              <span className="text-[8px] text-zinc-500 block uppercase tracking-wider">Household Origin:</span>
                              <strong className="text-emerald-400 text-[10px] uppercase font-bold">
                                {charOrigin === 'homestead' && 'Homesteaders 🪵'}
                                {charOrigin === 'academy' && 'Business League 🪙'}
                                {charOrigin === 'stradford' && 'Stradford Arts 🎭'}
                              </strong>
                            </div>
                            <div className="p-2 bg-black/40 rounded border border-zinc-800">
                              <span className="text-[8px] text-zinc-500 block uppercase tracking-wider">Kept Kept Keepsake Heirloom:</span>
                              <strong className="text-pink-400 text-[10px] uppercase font-bold">
                                {charHeirloom === 'none' && 'Modest Keepsake'}
                                {charHeirloom === 'brass_level' && 'Brass Level 📐'}
                                {charHeirloom === 'thermos' && 'Insulated Thermos ☕'}
                                {charHeirloom === 'heritage_ledger' && 'Sovereign Ledger 📓'}
                              </strong>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* MODULE 3: CRAFTING (CAFE + REFINERY SIDE-BY-SIDE) */}
                    {pauseMenuTab === 'crafting' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Provision Cuisine Cafe */}
                        <div className="p-3 bg-gradient-to-br from-emerald-950/20 to-black rounded-lg border border-emerald-500/20 space-y-3">
                          <span className="text-[11px] font-black text-emerald-400 block font-mono">🍵 Cafe Provisions Stove</span>
                          <p className="text-[10px] text-gray-400 leading-normal">Consume food baked to recover vital operational physical stamina instantly.</p>
                          
                          <div className="grid grid-cols-2 gap-2 text-[10px] font-mono leading-none pt-1">
                            <div className="p-2.5 bg-black/80 rounded border border-white/5 flex flex-col justify-between h-20">
                              <span>🥧 Potato Pie</span>
                              <span className="text-yellow-550 leading-none mt-1">Cost: 10 LP</span>
                              <button onClick={() => handleEatFood('pie')} className="mt-2 text-black bg-yellow-550 hover:bg-yellow-400 text-[8.5px] font-black rounded py-1">EAT (+50 Stam)</button>
                            </div>
                            <div className="p-2.5 bg-black/80 rounded border border-white/5 flex flex-col justify-between h-20">
                              <span>🍵 Ginger Tea</span>
                              <span className="text-yellow-550 leading-none mt-1">Cost: 4 Wood</span>
                              <button onClick={() => handleEatFood('tea')} className="mt-2 text-black bg-yellow-550 hover:bg-yellow-400 text-[8.5px] font-black rounded py-1">DRINK (+25 Stam)</button>
                            </div>
                          </div>
                        </div>

                        {/* Industrial Refinery pipelines */}
                        <div className="p-3 bg-gradient-to-br from-yellow-950/20 to-black rounded-lg border border-yellow-500/20 space-y-3">
                          <span className="text-[11px] font-black text-amber-500 block font-mono">⚙️ Industrial Refinery pipeline</span>
                          <p className="text-[10px] text-gray-400 leading-normal">Refine raw structural ores into high-grade planks and bricks.</p>

                          <div className="grid grid-cols-2 gap-2 text-[10px] font-mono leading-none pt-1">
                            <div className="p-2.5 bg-black/80 rounded border border-white/5 flex flex-col justify-between h-20">
                              <span>🪵 Saws Plank</span>
                              <span className="text-gray-500 leading-none mt-1">Refine 10 Wood</span>
                              <button onClick={() => handleProcessRaw('wood')} className="mt-2 text-black bg-emerald-600 hover:bg-emerald-500 text-[8.5px] text-white font-black rounded py-1">PROCESS +1</button>
                            </div>
                            <div className="p-2.5 bg-black/80 rounded border border-white/5 flex flex-col justify-between h-20">
                              <span>🧱 High-Heated Clay</span>
                              <span className="text-gray-500 leading-none mt-1">Refine 10 Ore</span>
                              <button onClick={() => handleProcessRaw('stone')} className="mt-2 text-black bg-emerald-600 hover:bg-emerald-500 text-[8.5px] text-white font-black rounded py-1">PROCESS +1</button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* MODULE 4: CONTRACT VALUES AND EXCHANGE TICKER */}
                    {pauseMenuTab === 'exchange' && (
                      <div className="p-3.5 bg-black/80 rounded border border-white/5 space-y-3 text-xs leading-normal">
                        <span className="text-xs font-black text-white block uppercase tracking-wide font-mono">COMMERCE EXCHANGE INDEX</span>
                        <div className="grid grid-cols-2 gap-3 text-center p-2 rounded bg-zinc-950 border border-yellow-500/10 font-mono">
                          <div>
                            <span className="text-[9.5px] text-gray-500 block">Wood Spot Value</span>
                            <span className="text-xs text-emerald-400 font-bold">12.5 BSWX</span>
                          </div>
                          <div>
                            <span className="text-[9.5px] text-gray-500 block">Ore spot Value</span>
                            <span className="text-xs text-emerald-400 font-bold">14.0 BSWX</span>
                          </div>
                        </div>
                        <p className="text-[10px] text-gray-400">
                          Corporate indexes fluctuate depending on overall housing counts. Refined items are best reserved for erecting high-society structures under plot consoles.
                        </p>
                      </div>
                    )}

                    {/* MODULE 5: achievements and sound controller configurations */}
                    {pauseMenuTab === 'legacy' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
                        <div className="p-3.5 bg-black/80 rounded border border-white/5 space-y-3">
                          <span className="text-[10px] text-amber-550 block font-bold leading-none uppercase">🏆 COOP HISTORIC ACHIEVEMENT LIST</span>
                          <div className="space-y-2 text-[10px]">
                            <div className="flex justify-between items-center bg-zinc-900 px-2 py-1 rounded">
                              <span>🥇 Greenwood Architect</span>
                              <span className="text-emerald-500 font-bold">Completed</span>
                            </div>
                            <div className="flex justify-between items-center bg-zinc-900 px-2 py-1 rounded">
                              <span>🌾 Sovereignty Food chain</span>
                              <span className={mapGrid.some(row => row.some(t => t.type === 'built_business' && t.businessId === 'grocery')) ? "text-emerald-500 font-black" : "text-gray-500"}>
                                {mapGrid.some(row => row.some(t => t.type === 'built_business' && t.businessId === 'grocery')) ? "Completed" : "Locked"}
                              </span>
                            </div>
                            <div className="flex justify-between items-center bg-zinc-900 px-2 py-1 rounded">
                              <span>🏡 District Cottage Baron</span>
                              <span className={cottagesCount >= 1 ? "text-emerald-500 font-black" : "text-gray-500"}>
                                {cottagesCount >= 1 ? "Completed" : "Locked"}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* MASTER VOLUME KNOB WITH DIRECT SLIDER CONTROL */}
                        <div className="p-3.5 bg-black/80 rounded border border-white/5 space-y-3">
                          <span className="text-[10px] text-amber-550 block font-bold leading-none uppercase">⚙️ SYSTEM SOUND REGULATION</span>
                          
                          <div className="flex justify-between items-center pt-2">
                            <span className="text-[10px]">Audio Status Mute:</span>
                            <button
                              onClick={() => setIsMuted(prev => !prev)}
                              className="p-1 px-3 bg-zinc-900 text-white border border-white/10 rounded active:scale-95 text-[9px] uppercase"
                            >
                              {isMuted ? 'UNMUTE AUDIO' : 'MUTE AUDIO'}
                            </button>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[9.5px] text-gray-400 block pb-1">Master Physical Slider ({Math.round(masterVolume * 100)}%):</label>
                            <input 
                              type="range"
                              min="0"
                              max="1"
                              step="0.05"
                              value={masterVolume}
                              onChange={e => {
                                setMasterVolume(parseFloat(e.target.value));
                                startBackgroundSoundtrack();
                              }}
                              className="w-full accent-yellow-500 bg-zinc-800 rounded h-1 cursor-pointer"
                            />
                          </div>

                          <p className="text-[9px] text-gray-500 pt-2 leading-relaxed font-sans">
                            Ambient synthesis bass drone will start looping under browser restrictions upon first physical adjustment or button trigger above.
                          </p>
                        </div>
                      </div>
                    )}

                  </div>

                  {/* RESET RESET DISTRICT LEDGER FLOATING FOOTER */}
                  <div className="border-t border-amber-600/35 pt-4 flex flex-col sm:flex-row gap-2 justify-between items-center mt-4 text-[10px]">
                    <span className="text-gray-500 uppercase font-sans">New Greenwood Town Cooperative © Lumen Labs</span>
                    <button
                      onClick={handleResetLedger}
                      className="px-3 py-1 bg-red-800 hover:bg-red-700 text-white rounded font-sans uppercase font-bold text-[9px]"
                    >
                      ☠ RESET GAME STATE
                    </button>
                  </div>

                </motion.div>
              </div>
            )}
          </AnimatePresence>

          {/* Interactive Walkthrough Modal Overlay */}
          <AnimatePresence>
            {showTutorial && (
              <div id="interactive_tutorial_modal" className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-zinc-900 border-2 border-yellow-500 max-w-md w-full rounded-2xl p-6 shadow-2xl relative text-left font-sans text-white"
                >
                  <div className="flex justify-between items-center mb-4 pb-2 border-b border-white/10">
                    <span className="text-[10px] font-mono text-yellow-500 uppercase tracking-widest font-black">
                      🎓 Greenwood Walkthrough ({tutorialStep + 1} / 6)
                    </span>
                    <button 
                      onClick={() => setShowTutorial(false)}
                      className="text-gray-400 hover:text-white font-bold text-xs"
                    >
                      [Skip]
                    </button>
                  </div>

                  <div className="space-y-4">
                    {tutorialStep === 0 && (
                      <div className="space-y-3">
                        <h3 className="text-xl font-bold text-white flex items-center gap-2">
                          <span>Welcome to New Greenwood! 🏠</span>
                        </h3>
                        <p className="text-xs text-gray-300 leading-relaxed">
                          This is a cozy 16-bit history-inspired game about community, local business, and cooperation. Your goal is to grow the local economy by collecting resources, building homes, and upgrading shops!
                        </p>
                        <div className="aspect-[16/9] bg-black/60 border border-white/5 rounded-lg flex items-center justify-center text-[10px] text-yellow-500 font-mono italic">
                          <span>Goal: Learn to trade & thrive safely</span>
                        </div>
                      </div>
                    )}

                    {tutorialStep === 1 && (
                      <div className="space-y-3">
                        <h3 className="text-xl font-bold text-white flex items-center gap-2">
                          <span>Walk around & Gather resources 🌲</span>
                        </h3>
                        <p className="text-xs text-gray-300 leading-relaxed">
                          Move around using the <b>W, A, S, D</b> keys or the standard physical <b>Arrow keys</b>. Walk directly next to a raw Pine Tree or Stone Quarry, and press <b>E</b> or <b>Spacebar</b> to gather Wood and Stone!
                        </p>
                        <div className="p-3 bg-zinc-950 rounded border border-white/5 space-y-2 text-[10px] font-mono">
                          <div className="flex justify-between"><span>🌲 Pine Trees</span><span className="text-emerald-500">Provide Wood Logs</span></div>
                          <div className="flex justify-between"><span>⛰️ Stone Quarries</span><span className="text-yellow-600">Provide Stone Ore</span></div>
                        </div>
                      </div>
                    )}

                    {tutorialStep === 2 && (
                      <div className="space-y-3">
                        <h3 className="text-xl font-bold text-white flex items-center gap-2">
                          <span>Open your Bag & Create 🪵</span>
                        </h3>
                        <p className="text-xs text-gray-300 leading-relaxed">
                          Press the <b>Esc or P</b> key or click the big <b>BAG &amp; CONTROLS</b> button in the bottom menu. Under the <b>&quot;Crafting&quot;</b> tab, you can turn raw timber/ore into building Planks and Bricks, or eat Potato Pies to restore energy!
                        </p>
                        <div className="p-3 bg-zinc-950 rounded border border-white/5 space-y-1.5 text-[10px] font-mono">
                          <div className="flex justify-between"><span>10x Wood Logs</span><span>➔ 1x Polished Plank</span></div>
                          <div className="flex justify-between"><span>10x Stone Ore</span><span>➔ 1x Building Brick</span></div>
                        </div>
                      </div>
                    )}

                    {tutorialStep === 3 && (
                      <div className="space-y-3">
                        <h3 className="text-xl font-bold text-white flex items-center gap-2">
                          <span>Build Cozy Shops & Homes 🏬</span>
                        </h3>
                        <p className="text-xs text-gray-300 leading-relaxed">
                          Walk onto any yellow or brown plot labeled with a <b>Hard Hat</b> or click it on your viewport. Select it to reveal properties like <b>Greenwood Grocery</b>, <b>Co-op Bookstore</b>, or <b>Pioneer Cottages</b> to construct and level up!
                        </p>
                        <div className="text-[10px] text-amber-500 italic font-mono bg-amber-500/5 px-2.5 py-2 border border-amber-500/20 rounded">
                          Constructing buildings gains you automatic hourly income in Greenwood Coins!
                        </div>
                      </div>
                    )}

                    {tutorialStep === 4 && (
                      <div className="space-y-3">
                        <h3 className="text-xl font-bold text-white flex items-center gap-2">
                          <span>Quests & History Trivia 🎓</span>
                        </h3>
                        <p className="text-xs text-gray-300 leading-relaxed">
                          Talk to O.W. Gurley or Sarah Rector standing near the town center. Accept their quests and answer historical context quiz questions. This builds respect/reputation and earns large coin bonuses!
                        </p>
                        <div className="text-[9.5px] italic text-emerald-400 bg-emerald-500/5 p-2 rounded border border-emerald-500/10">
                          Tip: Talk directly to people by standing near them!
                        </div>
                      </div>
                    )}

                    {tutorialStep === 5 && (
                      <div className="space-y-3">
                        <h3 className="text-sm font-bold text-white flex items-center gap-2 font-mono text-yellow-400">
                          <span>🌧 Weather & Heritage Benefits ☀️</span>
                        </h3>
                        <p className="text-[11px] text-gray-300 leading-relaxed">
                          Greenwood is a living, breathing ecosystem. Visual weather states actively modulate your physical stamina reserves and material harvesting yields:
                        </p>
                        <div className="p-2.5 bg-zinc-950 rounded border border-white/5 space-y-1.5 text-[9.5px] font-mono text-gray-400">
                          <p><strong className="text-yellow-400">🌤 Sunny Day:</strong> Harvesting yields <strong className="text-white">+1 bonus raw material</strong>. Rest recovers energy faster.</p>
                          <p><strong className="text-sky-400">🌧 Spring Rain:</strong> Heavy mud drains stamina, but washed earth yields <strong className="text-white">+7 Stone</strong> (with a slight wood penalty).</p>
                          <p><strong className="text-zinc-400">🌫 Deep Fog:</strong> Low-vis unlocks <strong className="text-white">Mist Discovery events</strong>. Walk paths to search out lost coin pouches/branches (8% chance per step!).</p>
                          <p><strong className="text-amber-500">🌇 Sunset Golden Hour:</strong> Warm winds grant <strong className="text-white">-20% component discounts</strong> for building development!</p>
                        </div>
                        <p className="text-[10px] text-zinc-400 font-sans italic leading-tight">
                          💡 Your custom Pioneer Identity, Origin State & kept Ancestral Heirlooms further amplify these core gameplay modifiers!
                        </p>
                      </div>
                    )}

                  </div>

                  <div className="flex justify-between items-center mt-6 pt-4 border-t border-white/10">
                    <button
                      onClick={() => setTutorialStep(prev => Math.max(0, prev - 1))}
                      disabled={tutorialStep === 0}
                      className="px-4 py-1.5 bg-zinc-800 text-gray-300 hover:text-white rounded text-xs font-bold disabled:opacity-40 select-none"
                    >
                      Back
                    </button>
                    {tutorialStep < 5 ? (
                      <button
                        onClick={() => setTutorialStep(prev => prev + 1)}
                        className="px-5 py-1.5 bg-yellow-500 hover:bg-yellow-400 text-black rounded text-xs font-bold select-none"
                      >
                        Next Step
                      </button>
                    ) : (
                      <button
                        onClick={() => setShowTutorial(false)}
                        className="px-5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-bold select-none"
                      >
                        Got it, Lets Play!
                      </button>
                    )}
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          {/* Fainted / Exhausted Recovery Screen Overlay */}
          <AnimatePresence>
            {showFaintScreen && (
              <div id="exhausted_recovery_overlay" className="fixed inset-0 bg-black/95 backdrop-blur-md z-50 flex items-center justify-center p-4">
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-zinc-950 border-2 border-red-500 max-w-md w-full rounded-2xl p-6 shadow-2xl relative text-left font-sans text-white space-y-5"
                >
                  <div className="flex items-center gap-3 text-red-500 border-b border-red-500/20 pb-2.5">
                    <BatteryCharging className="w-8 h-8 animate-pulse text-red-500" />
                    <div>
                      <h3 className="text-xl font-black uppercase tracking-wider font-mono">ENERGY DEPLETED!</h3>
                      <p className="text-[10px] text-gray-400 font-sans tracking-tight">System Status: Fainted &amp; Rescued by neighbors</p>
                    </div>
                  </div>

                  <p className="text-xs text-gray-300 leading-relaxed font-sans">
                    You worked extremely hard growing New Greenwood, but you fainted from pure physical exhaustion! Luckily, the Greenwood town cooperative found you and took care of you.
                  </p>

                  <div className="p-3 bg-zinc-900 rounded-lg border border-red-500/10 space-y-2">
                    <h4 className="text-[11px] font-bold text-red-400 uppercase font-mono tracking-wider">Town Progress Recap</h4>
                    <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-gray-300">
                      <div>💰 Coins Held:</div>
                      <div className="text-right text-yellow-500 font-bold">{bswx.toFixed(1)} Coins</div>
                      <div>📈 Reputation:</div>
                      <div className="text-right text-emerald-400 font-bold">{reputation.toFixed(1)} REP</div>
                      <div>👑 Legacy Points:</div>
                      <div className="text-right text-white font-bold">{legacyPoints} LP</div>
                      <div>👥 Helpers Engaged:</div>
                      <div className="text-right text-white font-bold">{apprentices.length} Active</div>
                    </div>
                  </div>

                  <p className="text-[10px] text-gray-400 italic font-sans leading-normal">
                    Would you like to pay a small contribution from your co-op savings to get back on your feet (restores 50% stamina), or start a fresh town run from Day 1?
                  </p>

                  <div className="flex flex-col gap-2.5 pt-2">
                    <button
                      onClick={() => {
                        const cost = Math.min(bswx, 50);
                        setBswx(prev => Math.max(0, prev - cost));
                        setStamina(50);
                        setShowFaintScreen(false);
                        addLog(`Rescue: The co-op waives part of the fee. Debited -${cost.toFixed(1)} Coins. Stamina is back to 50%!`);
                      }}
                      className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase text-xs font-mono tracking-widest rounded-lg transition-all shadow-[0_4px_10px_rgba(16,185,129,0.2)]"
                    >
                      🤝 Ask Neighbors for Help (Costs -50 Coins)
                    </button>
                    
                    <button
                      onClick={handleResetLedger}
                      className="w-full py-2 bg-red-800 hover:bg-red-700 text-red-100 hover:text-white font-bold uppercase text-[10px] sm:text-xs font-mono tracking-wider rounded-lg border border-red-500/20 transition-all"
                    >
                      ☠ Reset State (Start Day 1 Fresh)
                    </button>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

        </main>
      )}

    </div>
  );
}
