import React from 'react';
import { Header } from './components/Header';
import { ArmyBuilder } from './components/ArmyBuilder';

function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 overflow-auto bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-fixed">
        <div className="absolute inset-0 bg-background/90 pointer-events-none mix-blend-multiply" />
        <div className="relative z-0 h-full">
          <ArmyBuilder />
        </div>
      </main>
    </div>
  );
}

export default App;
