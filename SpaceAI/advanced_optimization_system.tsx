import React, { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { Play, Pause, RotateCcw, Zap, TrendingDown, Settings, CheckCircle, MapPin } from 'lucide-react';

const AdvancedOptimizationSystem = () => {
  const [activeAlgorithm, setActiveAlgorithm] = useState('genetic');
  const [isRunning, setIsRunning] = useState(false);
  const [iteration, setIteration] = useState(0);
  const [convergenceData, setConvergenceData] = useState([]);
  const [temperature, setTemperature] = useState(1000);
  const [currentSolution, setCurrentSolution] = useState(null);
  const [bestSolution, setBestSolution] = useState(null);
  
  // Workstation data with interaction frequencies
  const [workstations] = useState([
    { id: 1, name: 'Welding A', width: 10, height: 10, interactions: { 2: 45, 3: 12, 4: 8 } },
    { id: 2, name: 'Assembly 1', width: 15, height: 12, interactions: { 1: 45, 3: 38, 5: 25, 7: 15 } },
    { id: 3, name: 'Machining', width: 12, height: 10, interactions: { 1: 12, 2: 38, 4: 22 } },
    { id: 4, name: 'Quality', width: 8, height: 8, interactions: { 1: 8, 3: 22, 5: 18, 6: 30 } },
    { id: 5, name: 'Assembly 2', width: 15, height: 12, interactions: { 2: 25, 4: 18, 6: 20 } },
    { id: 6, name: 'Packaging', width: 10, height: 10, interactions: { 4: 30, 5: 20, 7: 35 } },
    { id: 7, name: 'Shipping', width: 12, height: 10, interactions: { 2: 15, 6: 35 } },
  ]);

  const [floorSpace] = useState({ width: 100, height: 80 });
  
  // Genetic Algorithm Parameters
  const [gaParams, setGaParams] = useState({
    populationSize: 50,
    mutationRate: 0.15,
    crossoverRate: 0.7,
    elitismRate: 0.1,
    generations: 100
  });

  // Simulated Annealing Parameters
  const [saParams, setSaParams] = useState({
    initialTemp: 1000,
    coolingRate: 0.95,
    iterations: 200,
    minTemp: 1
  });

  // Calculate distance between two points
  const calculateDistance = (x1, y1, x2, y2) => {
    return Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
  };

  // Fitness function: minimize weighted distance based on interaction frequency
  const calculateFitness = (layout) => {
    let totalCost = 0;
    
    for (let i = 0; i < layout.length; i++) {
      const ws1 = layout[i];
      const station1 = workstations.find(w => w.id === ws1.id);
      
      if (station1.interactions) {
        Object.entries(station1.interactions).forEach(([targetId, frequency]) => {
          const ws2 = layout.find(w => w.id === parseInt(targetId));
          if (ws2) {
            const distance = calculateDistance(ws1.x, ws1.y, ws2.x, ws2.y);
            totalCost += distance * frequency;
          }
        });
      }
    }
    
    // Penalize overlaps
    for (let i = 0; i < layout.length; i++) {
      for (let j = i + 1; j < layout.length; j++) {
        const ws1 = layout[i];
        const ws2 = layout[j];
        const station1 = workstations.find(w => w.id === ws1.id);
        const station2 = workstations.find(w => w.id === ws2.id);
        
        if (
          ws1.x < ws2.x + station2.width &&
          ws1.x + station1.width > ws2.x &&
          ws1.y < ws2.y + station2.height &&
          ws1.y + station1.height > ws2.y
        ) {
          totalCost += 5000; // Heavy penalty for overlap
        }
      }
    }
    
    // Penalize out of bounds
    layout.forEach(ws => {
      const station = workstations.find(w => w.id === ws.id);
      if (ws.x < 0 || ws.y < 0 || 
          ws.x + station.width > floorSpace.width || 
          ws.y + station.height > floorSpace.height) {
        totalCost += 3000;
      }
    });
    
    return totalCost;
  };

  // Generate random layout
  const generateRandomLayout = () => {
    return workstations.map(ws => ({
      id: ws.id,
      x: Math.random() * (floorSpace.width - ws.width),
      y: Math.random() * (floorSpace.height - ws.height)
    }));
  };

  // GENETIC ALGORITHM IMPLEMENTATION
  const geneticAlgorithm = () => {
    let population = Array.from({ length: gaParams.populationSize }, generateRandomLayout);
    let history = [];
    
    for (let gen = 0; gen < gaParams.generations; gen++) {
      // Evaluate fitness
      const fitnessScores = population.map(layout => ({
        layout,
        fitness: calculateFitness(layout)
      }));
      
      fitnessScores.sort((a, b) => a.fitness - b.fitness);
      
      history.push({
        iteration: gen,
        bestFitness: fitnessScores[0].fitness,
        avgFitness: fitnessScores.reduce((sum, s) => sum + s.fitness, 0) / fitnessScores.length,
        algorithm: 'Genetic Algorithm'
      });
      
      // Elitism: keep best solutions
      const eliteCount = Math.floor(gaParams.populationSize * gaParams.elitismRate);
      const newPopulation = fitnessScores.slice(0, eliteCount).map(s => s.layout);
      
      // Create new generation
      while (newPopulation.length < gaParams.populationSize) {
        // Tournament selection
        const parent1 = tournamentSelection(fitnessScores, 3);
        const parent2 = tournamentSelection(fitnessScores, 3);
        
        // Crossover
        let offspring;
        if (Math.random() < gaParams.crossoverRate) {
          offspring = crossover(parent1, parent2);
        } else {
          offspring = Math.random() < 0.5 ? parent1 : parent2;
        }
        
        // Mutation
        if (Math.random() < gaParams.mutationRate) {
          offspring = mutate(offspring);
        }
        
        newPopulation.push(offspring);
      }
      
      population = newPopulation;
    }
    
    const finalScores = population.map(layout => ({
      layout,
      fitness: calculateFitness(layout)
    }));
    finalScores.sort((a, b) => a.fitness - b.fitness);
    
    return { bestLayout: finalScores[0].layout, history };
  };

  const tournamentSelection = (fitnessScores, tournamentSize) => {
    const tournament = [];
    for (let i = 0; i < tournamentSize; i++) {
      const idx = Math.floor(Math.random() * fitnessScores.length);
      tournament.push(fitnessScores[idx]);
    }
    tournament.sort((a, b) => a.fitness - b.fitness);
    return tournament[0].layout;
  };

  const crossover = (parent1, parent2) => {
    const crossoverPoint = Math.floor(Math.random() * parent1.length);
    return parent1.map((ws, idx) => 
      idx < crossoverPoint ? { ...ws } : { ...parent2[idx] }
    );
  };

  const mutate = (layout) => {
    const mutated = layout.map(ws => ({ ...ws }));
    const idx = Math.floor(Math.random() * mutated.length);
    const station = workstations.find(w => w.id === mutated[idx].id);
    
    mutated[idx].x = Math.max(0, Math.min(
      floorSpace.width - station.width,
      mutated[idx].x + (Math.random() - 0.5) * 20
    ));
    mutated[idx].y = Math.max(0, Math.min(
      floorSpace.height - station.height,
      mutated[idx].y + (Math.random() - 0.5) * 20
    ));
    
    return mutated;
  };

  // SIMULATED ANNEALING IMPLEMENTATION
  const simulatedAnnealing = () => {
    let currentLayout = generateRandomLayout();
    let currentFitness = calculateFitness(currentLayout);
    let bestLayout = currentLayout.map(ws => ({ ...ws }));
    let bestFitness = currentFitness;
    let temp = saParams.initialTemp;
    let history = [];
    
    for (let iter = 0; iter < saParams.iterations; iter++) {
      // Generate neighbor solution
      const neighbor = generateNeighbor(currentLayout);
      const neighborFitness = calculateFitness(neighbor);
      
      // Calculate acceptance probability
      const delta = neighborFitness - currentFitness;
      const acceptanceProbability = delta < 0 ? 1 : Math.exp(-delta / temp);
      
      // Accept or reject
      if (Math.random() < acceptanceProbability) {
        currentLayout = neighbor;
        currentFitness = neighborFitness;
        
        if (currentFitness < bestFitness) {
          bestLayout = currentLayout.map(ws => ({ ...ws }));
          bestFitness = currentFitness;
        }
      }
      
      history.push({
        iteration: iter,
        bestFitness: bestFitness,
        currentFitness: currentFitness,
        temperature: temp,
        algorithm: 'Simulated Annealing'
      });
      
      // Cool down
      temp *= saParams.coolingRate;
      
      if (temp < saParams.minTemp) break;
    }
    
    return { bestLayout, history };
  };

  const generateNeighbor = (layout) => {
    const neighbor = layout.map(ws => ({ ...ws }));
    const idx = Math.floor(Math.random() * neighbor.length);
    const station = workstations.find(w => w.id === neighbor[idx].id);
    
    const moveAmount = 15;
    neighbor[idx].x = Math.max(0, Math.min(
      floorSpace.width - station.width,
      neighbor[idx].x + (Math.random() - 0.5) * moveAmount
    ));
    neighbor[idx].y = Math.max(0, Math.min(
      floorSpace.height - station.height,
      neighbor[idx].y + (Math.random() - 0.5) * moveAmount
    ));
    
    return neighbor;
  };

  // Run optimization
  const runOptimization = () => {
    setIsRunning(true);
    setIteration(0);
    setConvergenceData([]);
    
    setTimeout(() => {
      let result;
      if (activeAlgorithm === 'genetic') {
        result = geneticAlgorithm();
      } else {
        result = simulatedAnnealing();
      }
      
      setCurrentSolution(result.bestLayout);
      setBestSolution(result.bestLayout);
      setConvergenceData(result.history);
      setIteration(result.history.length);
      setIsRunning(false);
    }, 100);
  };

  const resetOptimization = () => {
    setIteration(0);
    setConvergenceData([]);
    setCurrentSolution(null);
    setBestSolution(null);
    setTemperature(saParams.initialTemp);
  };

  const getColorForStation = (id) => {
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6'];
    return colors[id % colors.length];
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Advanced Layout Optimization Engine</h1>
          <p className="text-gray-600">Genetic Algorithm & Simulated Annealing for Factory Floor Planning</p>
        </div>

        {/* Algorithm Selection */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Select Optimization Algorithm</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={() => setActiveAlgorithm('genetic')}
              className={`p-6 rounded-lg border-2 text-left transition-all ${
                activeAlgorithm === 'genetic' 
                  ? 'border-blue-500 bg-blue-50' 
                  : 'border-gray-200 hover:border-blue-300'
              }`}
            >
              <div className="flex items-center mb-2">
                <Zap className={activeAlgorithm === 'genetic' ? 'text-blue-600' : 'text-gray-400'} size={24} />
                <h3 className="ml-2 font-bold text-lg">Genetic Algorithm</h3>
              </div>
              <p className="text-sm text-gray-600 mb-3">
                Evolution-inspired optimization using selection, crossover, and mutation operators
              </p>
              <div className="text-xs text-gray-500 space-y-1">
                <div>Population: {gaParams.populationSize}</div>
                <div>Generations: {gaParams.generations}</div>
                <div>Mutation Rate: {(gaParams.mutationRate * 100).toFixed(0)}%</div>
              </div>
            </button>

            <button
              onClick={() => setActiveAlgorithm('annealing')}
              className={`p-6 rounded-lg border-2 text-left transition-all ${
                activeAlgorithm === 'annealing' 
                  ? 'border-purple-500 bg-purple-50' 
                  : 'border-gray-200 hover:border-purple-300'
              }`}
            >
              <div className="flex items-center mb-2">
                <TrendingDown className={activeAlgorithm === 'annealing' ? 'text-purple-600' : 'text-gray-400'} size={24} />
                <h3 className="ml-2 font-bold text-lg">Simulated Annealing</h3>
              </div>
              <p className="text-sm text-gray-600 mb-3">
                Physics-inspired optimization using probabilistic hill climbing with cooling schedule
              </p>
              <div className="text-xs text-gray-500 space-y-1">
                <div>Initial Temp: {saParams.initialTemp}°</div>
                <div>Cooling Rate: {(saParams.coolingRate * 100).toFixed(0)}%</div>
                <div>Iterations: {saParams.iterations}</div>
              </div>
            </button>
          </div>
        </div>

        {/* Control Panel */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex gap-3">
              <button
                onClick={runOptimization}
                disabled={isRunning}
                className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
                  isRunning 
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                    : 'bg-green-600 text-white hover:bg-green-700'
                }`}
              >
                <Play size={20} />
                Run Optimization
              </button>
              <button
                onClick={resetOptimization}
                className="flex items-center gap-2 px-6 py-3 rounded-lg font-medium bg-gray-600 text-white hover:bg-gray-700"
              >
                <RotateCcw size={20} />
                Reset
              </button>
            </div>
            
            {convergenceData.length > 0 && (
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm text-gray-500">Best Fitness</p>
                  <p className="text-2xl font-bold text-green-600">
                    {convergenceData[convergenceData.length - 1].bestFitness.toFixed(0)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">Iterations</p>
                  <p className="text-2xl font-bold text-blue-600">{iteration}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {isRunning && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-center">
              <Settings className="animate-spin text-blue-600 mr-3" size={24} />
              <div>
                <p className="font-medium text-blue-900">Optimization in Progress...</p>
                <p className="text-sm text-blue-700">
                  {activeAlgorithm === 'genetic' 
                    ? 'Evolving population through selection, crossover, and mutation' 
                    : 'Exploring solution space with probabilistic acceptance and cooling'}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Convergence Chart */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="font-bold text-gray-900 mb-4">Convergence Analysis</h3>
            {convergenceData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={convergenceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="iteration" label={{ value: 'Iteration', position: 'insideBottom', offset: -5 }} />
                  <YAxis label={{ value: 'Fitness (lower is better)', angle: -90, position: 'insideLeft' }} />
                  <Tooltip />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="bestFitness" 
                    stroke="#10b981" 
                    strokeWidth={2}
                    name="Best Solution"
                    dot={false}
                  />
                  {activeAlgorithm === 'annealing' && (
                    <Line 
                      type="monotone" 
                      dataKey="currentFitness" 
                      stroke="#3b82f6" 
                      strokeWidth={1}
                      strokeOpacity={0.5}
                      name="Current Solution"
                      dot={false}
                    />
                  )}
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-300 flex items-center justify-center text-gray-400">
                <div className="text-center">
                  <Settings size={48} className="mx-auto mb-2" />
                  <p>Run optimization to see convergence</p>
                </div>
              </div>
            )}
          </div>

          {/* Layout Visualization */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="font-bold text-gray-900 mb-4">Optimized Floor Layout</h3>
            {bestSolution ? (
              <div className="relative bg-gray-100 rounded-lg" style={{ height: '300px', position: 'relative' }}>
                <svg width="100%" height="100%" viewBox={`0 0 ${floorSpace.width} ${floorSpace.height}`}>
                  {/* Grid */}
                  <defs>
                    <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                      <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#e5e7eb" strokeWidth="0.5"/>
                    </pattern>
                  </defs>
                  <rect width={floorSpace.width} height={floorSpace.height} fill="url(#grid)" />
                  
                  {/* Connection lines */}
                  {bestSolution.map(ws1 => {
                    const station1 = workstations.find(w => w.id === ws1.id);
                    return Object.entries(station1.interactions || {}).map(([targetId, freq]) => {
                      const ws2 = bestSolution.find(w => w.id === parseInt(targetId));
                      if (!ws2) return null;
                      const s2 = workstations.find(w => w.id === ws2.id);
                      return (
                        <line
                          key={`${ws1.id}-${targetId}`}
                          x1={ws1.x + station1.width / 2}
                          y1={ws1.y + station1.height / 2}
                          x2={ws2.x + s2.width / 2}
                          y2={ws2.y + s2.height / 2}
                          stroke="#cbd5e1"
                          strokeWidth={Math.sqrt(freq) / 3}
                          strokeOpacity={0.3}
                        />
                      );
                    });
                  })}
                  
                  {/* Workstations */}
                  {bestSolution.map(ws => {
                    const station = workstations.find(w => w.id === ws.id);
                    return (
                      <g key={ws.id}>
                        <rect
                          x={ws.x}
                          y={ws.y}
                          width={station.width}
                          height={station.height}
                          fill={getColorForStation(ws.id)}
                          fillOpacity={0.8}
                          stroke="#1f2937"
                          strokeWidth={0.5}
                          rx={1}
                        />
                        <text
                          x={ws.x + station.width / 2}
                          y={ws.y + station.height / 2}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fill="white"
                          fontSize="3"
                          fontWeight="bold"
                        >
                          {station.name}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            ) : (
              <div className="h-300 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400">
                <div className="text-center">
                  <MapPin size={48} className="mx-auto mb-2" />
                  <p>Run optimization to see layout</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Algorithm Explanation */}
        <div className="bg-white rounded-lg shadow-sm p-6 mt-6">
          <h3 className="font-bold text-gray-900 mb-4">How It Works</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-blue-900 mb-2">Genetic Algorithm Process</h4>
              <ol className="text-sm text-gray-700 space-y-2">
                <li><strong>1. Initialize:</strong> Create random population of layouts</li>
                <li><strong>2. Evaluate:</strong> Calculate fitness (distance × interaction frequency)</li>
                <li><strong>3. Select:</strong> Tournament selection favors better layouts</li>
                <li><strong>4. Crossover:</strong> Combine parent layouts to create offspring</li>
                <li><strong>5. Mutate:</strong> Random position changes for diversity</li>
                <li><strong>6. Repeat:</strong> Evolve over generations until convergence</li>
              </ol>
            </div>
            <div>
              <h4 className="font-semibold text-purple-900 mb-2">Simulated Annealing Process</h4>
              <ol className="text-sm text-gray-700 space-y-2">
                <li><strong>1. Initialize:</strong> Start with random layout and high temperature</li>
                <li><strong>2. Generate:</strong> Create neighbor by moving one workstation</li>
                <li><strong>3. Evaluate:</strong> Compare fitness of neighbor to current</li>
                <li><strong>4. Accept:</strong> Always accept better, sometimes accept worse (probability based on temp)</li>
                <li><strong>5. Cool:</strong> Gradually reduce temperature</li>
                <li><strong>6. Repeat:</strong> Continue until temperature reaches minimum</li>
              </ol>
            </div>
          </div>
        </div>

        {/* Performance Metrics */}
        {bestSolution && (
          <div className="bg-white rounded-lg shadow-sm p-6 mt-6">
            <h3 className="font-bold text-gray-900 mb-4">Optimization Results</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-sm text-green-700 mb-1">Final Fitness Score</p>
                <p className="text-2xl font-bold text-green-900">
                  {calculateFitness(bestSolution).toFixed(0)}
                </p>
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-700 mb-1">Iterations</p>
                <p className="text-2xl font-bold text-blue-900">{iteration}</p>
              </div>
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <p className="text-sm text-purple-700 mb-1">Algorithm</p>
                <p className="text-lg font-bold text-purple-900">
                  {activeAlgorithm === 'genetic' ? 'Genetic' : 'Simulated Annealing'}
                </p>
              </div>
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <p className="text-sm text-orange-700 mb-1">Improvement</p>
                <p className="text-2xl font-bold text-orange-900">
                  {convergenceData.length > 0 
                    ? ((1 - convergenceData[convergenceData.length - 1].bestFitness / convergenceData[0].bestFitness) * 100).toFixed(1)
                    : 0}%
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdvancedOptimizationSystem;