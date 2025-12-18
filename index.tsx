
import React, { useState, useEffect, useCallback } from 'react';
import { createRoot } from 'react-dom/client';
import { 
  Trophy, 
  RotateCcw, 
  Heart, 
  Star, 
  Moon, 
  Sun, 
  Cloud, 
  Flame, 
  Anchor, 
  Crown,
  Sparkles
} from 'lucide-react';

// --- Types & Constants ---

interface Card {
  id: number;
  icon: React.ElementType;
  isFlipped: boolean;
  isMatched: boolean;
}

const ICONS = [Heart, Star, Moon, Sun, Cloud, Flame, Anchor, Crown];

// --- Helper Functions ---

const generateCards = (): Card[] => {
  const deck = [...ICONS, ...ICONS].map((Icon, index) => ({
    id: index,
    icon: Icon,
    isFlipped: false,
    isMatched: false,
  }));
  return deck.sort(() => Math.random() - 0.5);
};

// --- Main Component ---

const ZenMatchGame = () => {
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [isWon, setIsWon] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const initGame = useCallback(() => {
    setCards(generateCards());
    setFlippedCards([]);
    setMoves(0);
    setMatches(0);
    setIsWon(false);
    setIsProcessing(false);
  }, []);

  useEffect(() => {
    initGame();
  }, [initGame]);

  const handleCardClick = (id: number) => {
    const clickedCard = cards.find(c => c.id === id);
    if (!clickedCard || clickedCard.isFlipped || clickedCard.isMatched || flippedCards.length === 2 || isProcessing) {
      return;
    }

    const newFlipped = [...flippedCards, id];
    setFlippedCards(newFlipped);
    
    // Update visual state immediately for the flip
    setCards(prev => prev.map(c => c.id === id ? { ...c, isFlipped: true } : c));

    if (newFlipped.length === 2) {
      setMoves(m => m + 1);
      const [firstId, secondId] = newFlipped;
      const firstCard = cards.find(c => c.id === firstId)!;
      const secondCard = cards.find(c => c.id === secondId)!;

      if (firstCard.icon === secondCard.icon) {
        // Match found
        setMatches(m => m + 1);
        setFlippedCards([]);
        setCards(prev => prev.map(c => 
          (c.id === firstId || c.id === secondId) 
            ? { ...c, isMatched: true, isFlipped: true } 
            : c
        ));
        if (matches + 1 === ICONS.length) {
          setTimeout(() => setIsWon(true), 600);
        }
      } else {
        // No match
        setIsProcessing(true);
        setTimeout(() => {
          setCards(prev => prev.map(c => 
            (c.id === firstId || c.id === secondId) 
              ? { ...c, isFlipped: false } 
              : c
          ));
          setFlippedCards([]);
          setIsProcessing(false);
        }, 1000);
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden opacity-20">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-400 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-400 blur-[120px] rounded-full"></div>
      </div>

      <div className="max-w-md w-full relative z-10 space-y-8">
        {/* Header Section */}
        <header className="flex items-center justify-between text-white backdrop-blur-md bg-white/10 p-4 rounded-2xl border border-white/20 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-500/30 p-2 rounded-lg border border-indigo-400/50">
              <Sparkles className="w-5 h-5 text-indigo-200" />
            </div>
            <div>
              <h1 className="font-bold text-xl tracking-tight">ZenMatch</h1>
              <p className="text-[10px] uppercase tracking-widest text-indigo-200 font-bold opacity-70">Harmony in memory</p>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="text-center">
              <p className="text-[10px] uppercase font-bold text-indigo-200 opacity-60">Moves</p>
              <p className="text-xl font-black tabular-nums">{moves}</p>
            </div>
            <button 
              onClick={initGame}
              className="p-2.5 bg-white/10 hover:bg-white/20 rounded-xl transition-all border border-white/10 hover:border-white/30 group active:scale-90"
              title="Restart Game"
            >
              <RotateCcw className="w-5 h-5 group-hover:rotate-[-45deg] transition-transform duration-300" />
            </button>
          </div>
        </header>

        {/* Game Grid */}
        <div className="grid grid-cols-4 gap-3 md:gap-4 aspect-square">
          {cards.map((card) => (
            <div 
              key={card.id}
              onClick={() => handleCardClick(card.id)}
              className="perspective-1000 cursor-pointer h-full w-full"
            >
              <div className={`relative w-full h-full duration-500 transform-style-3d transition-all ${card.isFlipped ? 'rotate-y-180' : ''}`}>
                
                {/* Front (Hidden) Face */}
                <div className="absolute inset-0 backface-hidden flex items-center justify-center rounded-xl border border-white/20 bg-white/10 backdrop-blur-sm shadow-inner group hover:bg-white/20 transition-colors">
                  <div className="w-8 h-8 rounded-full border-2 border-white/10 flex items-center justify-center">
                    <div className="w-1 h-1 bg-white/40 rounded-full"></div>
                  </div>
                </div>

                {/* Back (Revealed) Face */}
                <div className={`absolute inset-0 backface-hidden rotate-y-180 flex items-center justify-center rounded-xl border-2 transition-all duration-300 ${
                  card.isMatched 
                    ? 'bg-emerald-500/20 border-emerald-400/50 shadow-[0_0_20px_rgba(52,211,153,0.3)] scale-[0.98]' 
                    : 'bg-white/90 border-white shadow-xl'
                }`}>
                  <card.icon className={`w-8 h-8 ${card.isMatched ? 'text-emerald-400 animate-pulse' : 'text-slate-800'}`} />
                </div>

              </div>
            </div>
          ))}
        </div>

        {/* Footer Hint */}
        <p className="text-center text-indigo-200/50 text-xs font-medium uppercase tracking-[0.2em]">
          Pair the symbols to achieve stillness
        </p>
      </div>

      {/* Win Modal Overlay */}
      {isWon && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-xl bg-slate-900/60 animate-in fade-in duration-700">
          <div className="bg-white rounded-[2.5rem] p-10 max-w-sm w-full shadow-2xl text-center space-y-6 transform animate-in zoom-in-95 slide-in-from-bottom-10 duration-500">
            <div className="relative inline-block">
              <div className="absolute inset-0 bg-yellow-400 blur-2xl opacity-20 animate-pulse"></div>
              <div className="bg-yellow-100 p-6 rounded-3xl relative">
                <Trophy className="w-16 h-16 text-yellow-600" />
              </div>
            </div>
            
            <div className="space-y-2">
              <h2 className="text-3xl font-black text-slate-800 leading-tight">Perfect Harmony!</h2>
              <p className="text-slate-500 font-medium">You completed the grid in <span className="text-indigo-600 font-bold">{moves} moves</span>.</p>
            </div>

            <button 
              onClick={initGame}
              className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold text-sm uppercase tracking-widest hover:bg-indigo-600 hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-slate-200"
            >
              Begin Anew
            </button>
          </div>
        </div>
      )}

      {/* Styles Injection */}
      <style>{`
        .perspective-1000 {
          perspective: 1000px;
        }
        .transform-style-3d {
          transform-style: preserve-3d;
        }
        .backface-hidden {
          backface-visibility: hidden;
        }
        .rotate-y-180 {
          transform: rotateY(180deg);
        }
      `}</style>
    </div>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<ZenMatchGame />);
