import React, { useEffect, useRef, useState } from 'react';
import { GameEngine } from './services/GameEngine';
import { GameState, SpellType, UpgradeOption, Artifact, EnemyType, PassiveType } from './types';
import { MainMenu } from './components/MainMenu';
import { ClassSelection } from './components/ClassSelection';
import { Hud } from './components/Hud';
import { LevelUpModal } from './components/LevelUpModal';
import { ChestModal } from './components/ChestModal';
import { GameOver } from './components/GameOver';
import { PauseMenu } from './components/PauseMenu';
import { Bestiary } from './components/Bestiary';
import { RecipeModal } from './components/RecipeModal';
import { AiTerminal } from './components/AiTerminal';

const App: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  
  // React State for UI
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [playerStats, setPlayerStats] = useState<any>(null);
  const [gameTime, setGameTime] = useState(0);
  const [artifacts, setArtifacts] = useState<Artifact[]>([]);
  const [spells, setSpells] = useState<Map<SpellType, any>>(new Map());
  const [passives, setPassives] = useState<Map<PassiveType, number>>(new Map());
  
  const [chestRarity, setChestRarity] = useState<'COMMON' | 'LEGENDARY'>('COMMON');
  const [finalStats, setFinalStats] = useState({ time: 0, level: 0, kills: 0 });
  const [bossInfo, setBossInfo] = useState<{name: string, hp: number, maxHp: number} | null>(null);
  
  const [killCounts, setKillCounts] = useState<Record<EnemyType, number>>({
      [EnemyType.INFECTED]: 0, 
      [EnemyType.CRAWLER]: 0, 
      [EnemyType.HIVE]: 0, 
      [EnemyType.ELITE]: 0, 
      [EnemyType.BOSS]: 0,
      [EnemyType.MINION]: 0
  });
  
  // Overlay state for in-game recipe book
  const [showRecipeBook, setShowRecipeBook] = useState(false);

  useEffect(() => {
    if (!canvasRef.current) return;

    // Handle Resize
    const handleResize = () => {
        if (canvasRef.current && engineRef.current) {
            canvasRef.current.width = window.innerWidth;
            canvasRef.current.height = window.innerHeight;
            // Re-apply scale for DPI if needed, handled in GameEngine ctor but helpful here
        }
    };
    window.addEventListener('resize', handleResize);

    const engine = new GameEngine(
      canvasRef.current,
      (level) => {
        setGameState(GameState.PAUSED); 
      },
      (rarity) => {
        setChestRarity(rarity);
        setGameState(GameState.CHEST_OPENING);
      },
      (stats) => {
        setFinalStats(stats);
        setGameState(GameState.GAME_OVER);
      },
      () => {
        if (engineRef.current) {
          setPlayerStats({ ...engineRef.current.player });
          setGameTime(engineRef.current.gameTime);
          setArtifacts([...engineRef.current.artifacts]);
          setSpells(new Map(engineRef.current.spells));
          setPassives(new Map(engineRef.current.passives));
          
          if (engineRef.current.activeBoss) {
              setBossInfo({
                  name: "THE ABOMINATION",
                  hp: engineRef.current.activeBoss.hp,
                  maxHp: engineRef.current.activeBoss.maxHp
              });
          } else {
              setBossInfo(null);
          }
        }
      }
    );

    engineRef.current = engine;

    canvasRef.current.width = window.innerWidth;
    canvasRef.current.height = window.innerHeight;

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const handleStartRequest = () => {
    setGameState(GameState.CLASS_SELECT);
  };

  const handleBestiaryRequest = () => {
    if (engineRef.current) {
        setKillCounts({...engineRef.current.killCounts});
    }
    setGameState(GameState.BESTIARY);
  }

  const handleAiTerminalRequest = () => {
    setGameState(GameState.AI_TERMINAL);
  }

  const handleBackToMenu = () => {
    setGameState(GameState.MENU);
  }

  const handleClassSelect = (classId: string) => {
    if (engineRef.current) {
       engineRef.current.start(classId);
       setGameState(GameState.PLAYING);
    }
  };

  const handleRestart = () => {
    setGameState(GameState.CLASS_SELECT);
  };

  const handleUpgradeSelect = (option: UpgradeOption) => {
    if (engineRef.current) {
      engineRef.current.applyUpgrade(option);
      engineRef.current.resume();
      setGameState(GameState.PLAYING);
    }
  };

  const handlePause = () => {
    if (engineRef.current) {
      engineRef.current.pause();
      setGameState(GameState.GAME_PAUSED);
    }
  };

  const handleResume = () => {
    if (engineRef.current) {
      engineRef.current.resume();
      setGameState(GameState.PLAYING);
    }
  };

  const handleQuitToMenu = () => {
    setGameState(GameState.MENU);
  };

  const toggleRecipeBook = () => {
      if (engineRef.current) {
          // Pause game when opening book, resume when closing
          if (!showRecipeBook) {
              engineRef.current.pause();
              setKillCounts({...engineRef.current.killCounts});
          } else {
              engineRef.current.resume();
          }
          setShowRecipeBook(!showRecipeBook);
      }
  }

  return (
    <div className="relative w-full h-screen overflow-hidden bg-slate-900 select-none cursor-crosshair">
      <canvas 
        ref={canvasRef} 
        className="block w-full h-full"
      />
      
      {gameState === GameState.MENU && (
        <MainMenu 
            onStart={handleStartRequest} 
            onBestiary={handleBestiaryRequest} 
            onAiTerminal={handleAiTerminalRequest} 
        />
      )}

      {gameState === GameState.BESTIARY && (
        <Bestiary onBack={handleBackToMenu} killCounts={killCounts} />
      )}

      {gameState === GameState.AI_TERMINAL && (
        <AiTerminal onClose={handleBackToMenu} />
      )}

      {gameState === GameState.CLASS_SELECT && (
        <ClassSelection onSelect={handleClassSelect} onBack={handleBackToMenu} />
      )}

      {(gameState === GameState.PLAYING || gameState === GameState.PAUSED || gameState === GameState.GAME_PAUSED || gameState === GameState.CHEST_OPENING) && playerStats && (
        <Hud 
            player={playerStats} 
            time={gameTime} 
            artifacts={artifacts} 
            spells={spells} 
            onPause={handlePause} 
            onOpenBestiary={toggleRecipeBook}
            boss={bossInfo} 
        />
      )}

      {showRecipeBook && (
          <RecipeModal onClose={toggleRecipeBook} killCounts={killCounts} />
      )}

      {gameState === GameState.GAME_PAUSED && !showRecipeBook && (
        <PauseMenu onResume={handleResume} onQuit={handleQuitToMenu} player={playerStats} artifacts={artifacts} spells={spells} passives={passives} />
      )}

      {gameState === GameState.PAUSED && engineRef.current && (
        <LevelUpModal 
          onSelect={handleUpgradeSelect} 
          currentSpells={spells}
          currentPassives={passives}
          player={playerStats}
          inventory={artifacts}
        />
      )}

      {gameState === GameState.CHEST_OPENING && (
        <ChestModal 
            onConfirm={handleUpgradeSelect} 
            rarity={chestRarity}
            inventory={artifacts}
        />
      )}

      {gameState === GameState.GAME_OVER && (
        <GameOver onRestart={handleRestart} stats={finalStats} />
      )}
    </div>
  );
};

export default App;