'use client'

import { useState, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Calculator, RotateCcw, HelpCircle, Zap, Copy, Check, Skull, Crosshair, Target, Bomb } from 'lucide-react'

// CORRECT Terminus Symbol SVGs based on actual game symbols
// These match the symbols from terminus-calculator sites
const TERMINUS_SYMBOLS = [
  {
    value: 0,
    name: 'Zero',
    svg: (
      <svg viewBox="0 0 80 80" className="w-full h-full">
        <circle cx="40" cy="40" r="32" fill="none" stroke="currentColor" strokeWidth="4"/>
      </svg>
    )
  },
  {
    value: 1,
    name: 'One',
    svg: (
      <svg viewBox="0 0 80 80" className="w-full h-full">
        <circle cx="40" cy="28" r="18" fill="currentColor"/>
        <circle cx="40" cy="55" r="18" fill="none" stroke="currentColor" strokeWidth="4"/>
      </svg>
    )
  },
  {
    value: 2,
    name: 'Two',
    svg: (
      <svg viewBox="0 0 80 80" className="w-full h-full">
        <circle cx="28" cy="40" r="22" fill="currentColor"/>
        <circle cx="52" cy="40" r="22" fill="none" stroke="currentColor" strokeWidth="4"/>
      </svg>
    )
  },
  {
    value: 3,
    name: 'Three',
    svg: (
      <svg viewBox="0 0 80 80" className="w-full h-full">
        <ellipse cx="40" cy="20" rx="16" ry="14" fill="none" stroke="currentColor" strokeWidth="4"/>
        <ellipse cx="40" cy="40" rx="24" ry="12" fill="currentColor"/>
        <ellipse cx="40" cy="60" rx="16" ry="14" fill="none" stroke="currentColor" strokeWidth="4"/>
      </svg>
    )
  },
  {
    value: 4,
    name: 'Four',
    svg: (
      <svg viewBox="0 0 80 80" className="w-full h-full">
        <ellipse cx="26" cy="26" rx="14" ry="12" fill="none" stroke="currentColor" strokeWidth="4"/>
        <ellipse cx="54" cy="26" rx="14" ry="12" fill="currentColor"/>
        <ellipse cx="26" cy="54" rx="14" ry="12" fill="currentColor"/>
        <ellipse cx="54" cy="54" rx="14" ry="12" fill="none" stroke="currentColor" strokeWidth="4"/>
      </svg>
    )
  },
  {
    value: 5,
    name: 'Five',
    svg: (
      <svg viewBox="0 0 80 80" className="w-full h-full">
        <ellipse cx="26" cy="26" rx="14" ry="12" fill="currentColor"/>
        <ellipse cx="54" cy="26" rx="14" ry="12" fill="none" stroke="currentColor" strokeWidth="4"/>
        <ellipse cx="26" cy="54" rx="14" ry="12" fill="none" stroke="currentColor" strokeWidth="4"/>
        <ellipse cx="54" cy="54" rx="14" ry="12" fill="currentColor"/>
      </svg>
    )
  },
  {
    value: 6,
    name: 'Six',
    svg: (
      <svg viewBox="0 0 80 80" className="w-full h-full">
        <ellipse cx="26" cy="26" rx="14" ry="12" fill="none" stroke="currentColor" strokeWidth="4"/>
        <ellipse cx="54" cy="26" rx="14" ry="12" fill="currentColor"/>
        <ellipse cx="26" cy="54" rx="14" ry="12" fill="none" stroke="currentColor" strokeWidth="4"/>
        <ellipse cx="54" cy="54" rx="14" ry="12" fill="currentColor"/>
      </svg>
    )
  },
  {
    value: 7,
    name: 'Seven',
    svg: (
      <svg viewBox="0 0 80 80" className="w-full h-full">
        <polygon points="40,8 72,35 60,72 20,72 8,35" fill="none" stroke="currentColor" strokeWidth="4"/>
        <polygon points="40,18 62,38 54,65 26,65 18,38" fill="currentColor"/>
      </svg>
    )
  },
  {
    value: 8,
    name: 'Eight',
    svg: (
      <svg viewBox="0 0 80 80" className="w-full h-full">
        <ellipse cx="40" cy="26" rx="20" ry="18" fill="none" stroke="currentColor" strokeWidth="4"/>
        <ellipse cx="40" cy="54" rx="20" ry="18" fill="none" stroke="currentColor" strokeWidth="4"/>
      </svg>
    )
  },
  {
    value: 9,
    name: 'Nine',
    svg: (
      <svg viewBox="0 0 80 80" className="w-full h-full">
        <circle cx="40" cy="32" r="24" fill="none" stroke="currentColor" strokeWidth="4"/>
        <circle cx="40" cy="32" r="12" fill="currentColor"/>
        <line x1="40" y1="56" x2="40" y2="74" stroke="currentColor" strokeWidth="4"/>
      </svg>
    )
  }
]

// Calculate the three codes based on X, Y, Z values
// These are the exact formulas from the game
function calculateCodes(x: number, y: number, z: number) {
  // Formula 1: 2X + 11
  const code1 = 2 * x + 11
  
  // Formula 2: (2Z + Y) - 5
  const code2 = (2 * z + y) - 5
  
  // Formula 3: |(Y + Z) - X| (absolute value)
  const code3 = Math.abs((y + z) - x)
  
  return { code1, code2, code3 }
}

// Symbol Selector Component
interface SymbolSelectorProps {
  label: string
  value: number | null
  onChange: (val: number) => void
  color: string
}

function SymbolSelector({ label, value, onChange, color }: SymbolSelectorProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Badge 
          className={`text-2xl font-black px-5 py-2 ${color} shadow-lg`}
        >
          {label}
        </Badge>
        {value !== null && (
          <div className="flex items-center gap-2 bg-emerald-500/20 border border-emerald-500/50 rounded-full px-4 py-1.5">
            <Check className="w-4 h-4 text-emerald-400" />
            <span className="text-emerald-400 font-bold text-lg">{value}</span>
          </div>
        )}
      </div>
      <div className="grid grid-cols-5 gap-2">
        {TERMINUS_SYMBOLS.map((symbol) => (
          <button
            key={symbol.value}
            onClick={() => onChange(symbol.value)}
            className={`
              aspect-square p-2 rounded-xl border-2 transition-all duration-200
              flex items-center justify-center
              hover:scale-110 hover:shadow-xl hover:shadow-purple-500/20 active:scale-95
              ${value === symbol.value 
                ? 'border-emerald-400 bg-gradient-to-br from-emerald-500/30 to-teal-500/30 scale-110 shadow-xl shadow-emerald-500/30' 
                : 'border-slate-600/50 hover:border-purple-400/50 bg-slate-800/50 hover:bg-slate-700/50'}
            `}
            title={`${symbol.name} (Value: ${symbol.value})`}
          >
            <div className="w-full h-full text-slate-100">
              {symbol.svg}
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

// Copy to clipboard hook
function useCopyToClipboard() {
  const [copied, setCopied] = useState(false)
  
  const copy = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
      return true
    } catch {
      return false
    }
  }, [])
  
  return { copied, copy }
}

export default function TerminusSolver() {
  const [selectedX, setSelectedX] = useState<number | null>(null)
  const [selectedY, setSelectedY] = useState<number | null>(null)
  const [selectedZ, setSelectedZ] = useState<number | null>(null)
  const { copied, copy } = useCopyToClipboard()

  const codes = selectedX !== null && selectedY !== null && selectedZ !== null
    ? calculateCodes(selectedX, selectedY, selectedZ)
    : null

  const handleReset = useCallback(() => {
    setSelectedX(null)
    setSelectedY(null)
    setSelectedZ(null)
  }, [])

  const allSelected = selectedX !== null && selectedY !== null && selectedZ !== null
  const fullCode = codes ? `${codes.code1} ${codes.code2} ${codes.code3}` : ''

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white relative overflow-hidden">
      {/* Animated background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-red-600/10 rounded-full blur-[120px] animate-pulse"/>
        <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-orange-600/10 rounded-full blur-[120px] animate-pulse"/>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-yellow-600/5 rounded-full blur-[150px]"/>
        {/* Grid overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:50px_50px]"/>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-5xl relative">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-4 mb-4">
            <Skull className="w-12 h-12 text-red-500 animate-pulse" />
            <h1 className="text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-orange-400 to-yellow-400 tracking-tight drop-shadow-lg">
              TERMINUS
            </h1>
            <Crosshair className="w-12 h-12 text-orange-500 animate-pulse" />
          </div>
          <p className="text-xl md:text-2xl text-slate-400 font-medium">
            Black Ops 6 Zombies - Easter Egg Code Solver
          </p>
          <p className="text-slate-500 text-sm mt-2 flex items-center justify-center gap-2">
            <Bomb className="w-4 h-4" />
            Save 5,000 Essence - Solve the Puzzle Free!
          </p>
        </div>

        {/* Main Content */}
        <div className="space-y-6">
          {/* Symbol Selectors */}
          <Card className="bg-gradient-to-br from-slate-900/95 to-slate-800/95 border-slate-700/50 backdrop-blur-xl shadow-2xl shadow-black/50">
            <CardHeader className="pb-4 border-b border-slate-700/50">
              <CardTitle className="flex items-center gap-3 text-white text-2xl">
                <div className="p-2 rounded-lg bg-gradient-to-br from-red-500 to-orange-500">
                  <Calculator className="w-6 h-6" />
                </div>
                Select Your Symbols
              </CardTitle>
              <CardDescription className="text-slate-400 text-base">
                Click the symbols you see on the Research Office whiteboard monitors
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              <SymbolSelector 
                label="X" 
                value={selectedX} 
                onChange={setSelectedX}
                color="bg-gradient-to-r from-red-500 to-orange-500"
              />
              <Separator className="bg-slate-700/50" />
              <SymbolSelector 
                label="Y" 
                value={selectedY} 
                onChange={setSelectedY}
                color="bg-gradient-to-r from-orange-500 to-yellow-500"
              />
              <Separator className="bg-slate-700/50" />
              <SymbolSelector 
                label="Z" 
                value={selectedZ} 
                onChange={setSelectedZ}
                color="bg-gradient-to-r from-yellow-500 to-amber-500"
              />
            </CardContent>
          </Card>

          {/* Selection Progress */}
          {!allSelected && (
            <Card className="bg-slate-900/80 border-slate-700/50 backdrop-blur-sm">
              <CardContent className="py-5">
                <div className="flex items-center justify-center gap-8">
                  {[
                    { label: 'X', val: selectedX, color: 'red' },
                    { label: 'Y', val: selectedY, color: 'orange' },
                    { label: 'Z', val: selectedZ, color: 'yellow' }
                  ].map(({ label, val, color }) => (
                    <div key={label} className="flex items-center gap-3">
                      <div className={`w-4 h-4 rounded-full ${val !== null ? `bg-${color}-500` : 'bg-slate-600'} shadow-lg ${val !== null ? `shadow-${color}-500/50` : ''}`}/>
                      <span className={`text-lg font-medium ${val !== null ? 'text-emerald-400' : 'text-slate-500'}`}>
                        {label}: {val !== null ? '✓' : '...'}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Results */}
          {codes && (
            <Card className="bg-gradient-to-br from-emerald-950/95 via-green-950/95 to-teal-950/95 border-emerald-600/50 backdrop-blur-xl shadow-2xl shadow-emerald-500/20">
              <CardHeader className="pb-4 border-b border-emerald-600/30">
                <CardTitle className="text-white flex items-center gap-3 text-2xl">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-500">
                    <Target className="w-6 h-6" />
                  </div>
                  Your Easter Egg Code
                </CardTitle>
                <CardDescription className="text-emerald-300/80 text-base">
                  Enter these numbers into the Research Office terminal
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-black/50 rounded-2xl p-6 text-center border border-emerald-500/30 hover:border-emerald-400/60 transition-all hover:shadow-lg hover:shadow-emerald-500/20">
                    <div className="text-xs text-emerald-400 mb-2 font-bold uppercase tracking-widest">First Code</div>
                    <div className="text-6xl font-black text-white tracking-wider font-mono">
                      {codes.code1}
                    </div>
                    <div className="text-xs text-slate-500 mt-3 font-mono bg-slate-800/50 rounded-lg py-1 px-2">
                      2×{selectedX}+11
                    </div>
                  </div>
                  <div className="bg-black/50 rounded-2xl p-6 text-center border border-emerald-500/30 hover:border-emerald-400/60 transition-all hover:shadow-lg hover:shadow-emerald-500/20">
                    <div className="text-xs text-emerald-400 mb-2 font-bold uppercase tracking-widest">Second Code</div>
                    <div className="text-6xl font-black text-white tracking-wider font-mono">
                      {codes.code2}
                    </div>
                    <div className="text-xs text-slate-500 mt-3 font-mono bg-slate-800/50 rounded-lg py-1 px-2">
                      (2×{selectedZ}+{selectedY})-5
                    </div>
                  </div>
                  <div className="bg-black/50 rounded-2xl p-6 text-center border border-emerald-500/30 hover:border-emerald-400/60 transition-all hover:shadow-lg hover:shadow-emerald-500/20">
                    <div className="text-xs text-emerald-400 mb-2 font-bold uppercase tracking-widest">Third Code</div>
                    <div className="text-6xl font-black text-white tracking-wider font-mono">
                      {codes.code3}
                    </div>
                    <div className="text-xs text-slate-500 mt-3 font-mono bg-slate-800/50 rounded-lg py-1 px-2">
                      |{selectedY}+{selectedZ}-{selectedX}|
                    </div>
                  </div>
                </div>

                {/* Full Code Display */}
                <div className="mt-6 p-6 bg-gradient-to-r from-black/60 via-slate-900/60 to-black/60 rounded-2xl border border-yellow-500/40 text-center shadow-inner">
                  <div className="text-sm text-yellow-400 mb-3 font-bold uppercase tracking-widest flex items-center justify-center gap-2">
                    <Zap className="w-4 h-4" />
                    Complete Code to Enter
                    <Zap className="w-4 h-4" />
                  </div>
                  <div className="text-5xl md:text-7xl font-black tracking-[0.15em] text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 font-mono">
                    {codes.code1} {codes.code2} {codes.code3}
                  </div>
                  <Button 
                    onClick={() => copy(fullCode)}
                    className={`mt-5 font-bold px-6 py-3 text-lg transition-all ${
                      copied 
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white' 
                        : 'bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white'
                    }`}
                    size="lg"
                  >
                    {copied ? (
                      <>
                        <Check className="w-5 h-5 mr-2" />
                        Copied to Clipboard!
                      </>
                    ) : (
                      <>
                        <Copy className="w-5 h-5 mr-2" />
                        Copy Code
                      </>
                    )}
                  </Button>
                </div>

                <div className="mt-6 flex justify-center">
                  <Button 
                    onClick={handleReset}
                    variant="outline"
                    className="bg-slate-800/50 border-slate-600 hover:bg-slate-700 text-white px-6 py-3"
                  >
                    <RotateCcw className="w-5 h-5 mr-2" />
                    Reset & Calculate New Code
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Instructions */}
          <Card className="bg-slate-900/80 border-slate-700/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white text-xl">
                <HelpCircle className="w-5 h-5 text-yellow-500" />
                How to Use This Solver
              </CardTitle>
            </CardHeader>
            <CardContent className="text-slate-300 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="font-bold text-white flex items-center gap-2 text-lg">
                    <span className="w-8 h-8 rounded-full bg-gradient-to-r from-red-500 to-orange-500 flex items-center justify-center text-sm font-black">1</span>
                    Find the Symbols
                  </h4>
                  <ol className="list-decimal list-inside space-y-2 text-sm ml-2 text-slate-400">
                    <li>Go to the <span className="text-yellow-400 font-medium">Research Office</span></li>
                    <li>Look at the <span className="text-yellow-400 font-medium">whiteboard</span> on the left wall</li>
                    <li>Find symbols for <span className="text-red-400 font-mono font-bold">X</span>, <span className="text-orange-400 font-mono font-bold">Y</span>, <span className="text-yellow-400 font-mono font-bold">Z</span></li>
                    <li>Click matching symbols above</li>
                  </ol>
                </div>
                <div className="space-y-3">
                  <h4 className="font-bold text-white flex items-center gap-2 text-lg">
                    <span className="w-8 h-8 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 flex items-center justify-center text-sm font-black">2</span>
                    Enter the Code
                  </h4>
                  <ol className="list-decimal list-inside space-y-2 text-sm ml-2 text-slate-400">
                    <li>Go to the <span className="text-emerald-400 font-medium">computer terminal</span></li>
                    <li>Enter the three calculated codes</li>
                    <li>Get the <span className="text-orange-400 font-medium">Beamsmasher!</span></li>
                    <li>Save <span className="text-yellow-400 font-medium">5,000 Essence!</span></li>
                  </ol>
                </div>
              </div>
              
              <Separator className="bg-slate-700/50 my-4" />
              
              <div className="bg-slate-800/50 rounded-xl p-5 border border-slate-700/50">
                <h4 className="font-bold text-white mb-4 text-sm">The Mathematical Formulas:</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm font-mono">
                  <div className="bg-black/40 p-4 rounded-xl border border-red-500/30 text-center">
                    <span className="text-red-400 font-bold text-lg">Code 1:</span>
                    <div className="text-slate-200 text-xl mt-2">2X + 11</div>
                  </div>
                  <div className="bg-black/40 p-4 rounded-xl border border-orange-500/30 text-center">
                    <span className="text-orange-400 font-bold text-lg">Code 2:</span>
                    <div className="text-slate-200 text-xl mt-2">(2Z + Y) - 5</div>
                  </div>
                  <div className="bg-black/40 p-4 rounded-xl border border-yellow-500/30 text-center">
                    <span className="text-yellow-400 font-bold text-lg">Code 3:</span>
                    <div className="text-slate-200 text-xl mt-2">|Y + Z - X|</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Symbol Reference */}
          <Card className="bg-slate-900/80 border-slate-700/50 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <CardTitle className="text-white text-xl">Symbol Reference Chart</CardTitle>
              <CardDescription className="text-slate-400">
                All 10 Terminus symbols with their numerical values (0-9)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-5 md:grid-cols-10 gap-3">
                {TERMINUS_SYMBOLS.map((symbol) => (
                  <div 
                    key={symbol.value}
                    className="aspect-square p-3 bg-black/40 rounded-xl border border-slate-700/50 flex flex-col items-center justify-center hover:border-yellow-500/50 transition-all hover:shadow-lg hover:shadow-yellow-500/10"
                  >
                    <div className="w-full h-full text-slate-200">
                      {symbol.svg}
                    </div>
                    <div className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-400 mt-1">
                      {symbol.value}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Footer */}
        <footer className="mt-12 text-center text-slate-600 text-sm border-t border-slate-800 pt-8">
          <p className="font-medium text-slate-500">Terminus Solver for Call of Duty: Black Ops 6</p>
          <p className="mt-1 text-xs text-slate-600">100% Accurate - Free to Use - Instant Results</p>
        </footer>
      </div>
    </div>
  )
}
