# Factory Operations Optimization System
## Complete Technical Documentation

---

## Table of Contents
1. [System Overview](#system-overview)
2. [Architecture Design](#architecture-design)
3. [Data Models](#data-models)
4. [Algorithm Documentation](#algorithm-documentation)
5. [API Specifications](#api-specifications)
6. [Implementation Guide](#implementation-guide)
7. [Deployment Architecture](#deployment-architecture)
8. [Security & Compliance](#security-compliance)

---

## 1. System Overview

### 1.1 Purpose
A union-compliant factory optimization system that:
- Assigns tasks based on seniority rules
- Optimizes floor space layout
- Collects and analyzes operational data
- Provides real-time insights for supervisors

### 1.2 Key Features
- **Seniority-Based Task Assignment**: Respects union rules with transparent logic
- **Advanced Space Optimization**: Genetic Algorithm & Simulated Annealing
- **Computer Vision Integration**: Privacy-compliant data collection
- **Real-Time Dashboard**: Supervisor interface with analytics
- **Audit Trail**: Complete transparency for union compliance

### 1.3 Tech Stack

**Frontend:**
- React 18+ with Hooks
- Recharts for data visualization
- Tailwind CSS for styling
- Lucide React for icons

**Backend:**
- Node.js with Express or Python with FastAPI
- PostgreSQL for relational data
- TimescaleDB for time-series sensor data
- MongoDB for document storage (rules, configurations)
- Redis for caching and real-time data

**Data Collection:**
- OpenCV for computer vision
- MQTT for IoT sensor communication
- Apache Kafka for event streaming
- Apache Airflow for ETL orchestration

**ML/Analytics:**
- Python with NumPy, SciPy
- TensorFlow for predictive models
- OR-Tools for constraint optimization
- Custom algorithms for GA & SA

---

## 2. Architecture Design

### 2.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     PRESENTATION LAYER                       │
├─────────────────────────────────────────────────────────────┤
│  Supervisor Dashboard  │  Union Rep Portal  │  Mobile App   │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                     APPLICATION LAYER                        │
├─────────────────────────────────────────────────────────────┤
│   API Gateway   │   Auth Service   │   WebSocket Server    │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      BUSINESS LOGIC LAYER                    │
├─────────────────────────────────────────────────────────────┤
│  Task Assignment  │  Space Optimizer  │  Analytics Engine   │
│     Service       │     Service        │      Service        │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                       DATA LAYER                             │
├─────────────────────────────────────────────────────────────┤
│  PostgreSQL  │  TimescaleDB  │  MongoDB  │  Redis Cache    │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    DATA COLLECTION LAYER                     │
├─────────────────────────────────────────────────────────────┤
│  Computer Vision  │  IoT Sensors  │  RFID  │  ERP/HRIS     │
└─────────────────────────────────────────────────────────────┘
```

### 2.2 Microservices Architecture

**Service Breakdown:**

1. **Authentication Service**
   - User authentication & authorization
   - Role-based access control (RBAC)
   - Union rep special permissions
   - JWT token management

2. **Task Assignment Service**
   - Seniority-based algorithm execution
   - Preference matching
   - Skill validation
   - Real-time assignment updates

3. **Space Optimization Service**
   - Genetic algorithm engine
   - Simulated annealing engine
   - Layout validation
   - Simulation capabilities

4. **Data Collection Service**
   - Camera data aggregation
   - Sensor data ingestion
   - Privacy filtering
   - Data normalization

5. **Analytics Service**
   - Performance metrics calculation
   - Utilization analysis
   - Predictive forecasting
   - Report generation

6. **Notification Service**
   - Real-time alerts
   - Shift assignments notifications
   - System status updates
   - Email/SMS integration

7. **Audit Service**
   - Decision logging
   - Compliance tracking
   - Union transparency reports
   - Historical analysis

### 2.3 Data Flow Diagram

```
Camera/Sensors → Edge Processing → Privacy Filter → Kafka
                                                       ↓
HRIS System ──────────────────────────────────→ ETL Pipeline
                                                       ↓
Scheduling System ────────────────────────────→ Data Lake
                                                       ↓
Union Bid Platform ───────────────────────────→ Data Warehouse
                                                       ↓
                                        ┌──────────────┴──────────────┐
                                        ↓                              ↓
                              Task Assignment Service      Space Optimization
                                        ↓                              ↓
                              Assignment Database          Layout Database
                                        ↓                              ↓
                                   API Gateway ←──────────────────────┘
                                        ↓
                              WebSocket Distribution
                                        ↓
                    ┌───────────────────┼───────────────────┐
                    ↓                   ↓                    ↓
            Supervisor Dashboard   Union Portal      Mobile App
```

---

## 3. Data Models

### 3.1 Database Schema

**PostgreSQL - Relational Data**

```sql
-- Employees Table
CREATE TABLE employees (
    id SERIAL PRIMARY KEY,
    employee_number VARCHAR(50) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    seniority_date DATE NOT NULL,
    seniority_years DECIMAL(5,2) GENERATED ALWAYS AS 
        (EXTRACT(YEAR FROM AGE(CURRENT_DATE, seniority_date))) STORED,
    union_member BOOLEAN DEFAULT true,
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Skills Table
CREATE TABLE skills (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    category VARCHAR(50),
    requires_certification BOOLEAN DEFAULT false,
    description TEXT
);

-- Employee Skills (Many-to-Many)
CREATE TABLE employee_skills (
    id SERIAL PRIMARY KEY,
    employee_id INTEGER REFERENCES employees(id),
    skill_id INTEGER REFERENCES skills(id),
    proficiency_level INTEGER CHECK (proficiency_level BETWEEN 1 AND 5),
    certification_date DATE,
    certification_expiry DATE,
    UNIQUE(employee_id, skill_id)
);

-- Workstations Table
CREATE TABLE workstations (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    area VARCHAR(100),
    required_skill_id INTEGER REFERENCES skills(id),
    capacity INTEGER DEFAULT 1,
    x_coordinate DECIMAL(10,2),
    y_coordinate DECIMAL(10,2),
    width DECIMAL(10,2),
    height DECIMAL(10,2),
    status VARCHAR(20) DEFAULT 'active'
);

-- Workstation Interactions (for optimization)
CREATE TABLE workstation_interactions (
    id SERIAL PRIMARY KEY,
    source_workstation_id INTEGER REFERENCES workstations(id),
    target_workstation_id INTEGER REFERENCES workstations(id),
    interaction_frequency INTEGER DEFAULT 0,
    avg_items_per_shift DECIMAL(10,2),
    UNIQUE(source_workstation_id, target_workstation_id)
);

-- Tasks Table
CREATE TABLE tasks (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    workstation_id INTEGER REFERENCES workstations(id),
    required_skill_id INTEGER REFERENCES skills(id),
    required_workers INTEGER DEFAULT 1,
    priority VARCHAR(20) DEFAULT 'medium',
    shift VARCHAR(20),
    status VARCHAR(20) DEFAULT 'open'
);

-- Job Preferences (Union Bidding)
CREATE TABLE job_preferences (
    id SERIAL PRIMARY KEY,
    employee_id INTEGER REFERENCES employees(id),
    task_id INTEGER REFERENCES tasks(id),
    preference_rank INTEGER,
    bid_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(employee_id, task_id)
);

-- Assignments Table
CREATE TABLE assignments (
    id SERIAL PRIMARY KEY,
    employee_id INTEGER REFERENCES employees(id),
    task_id INTEGER REFERENCES tasks(id),
    workstation_id INTEGER REFERENCES workstations(id),
    shift_date DATE NOT NULL,
    shift VARCHAR(20) NOT NULL,
    assignment_type VARCHAR(50), -- 'preference', 'optimized', 'manual'
    match_score INTEGER,
    assigned_by VARCHAR(100),
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(20) DEFAULT 'active'
);

-- Audit Log
CREATE TABLE audit_log (
    id SERIAL PRIMARY KEY,
    entity_type VARCHAR(50),
    entity_id INTEGER,
    action VARCHAR(50),
    old_value JSONB,
    new_value JSONB,
    performed_by VARCHAR(100),
    reason TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**TimescaleDB - Time-Series Data**

```sql
-- Sensor Data (Hypertable)
CREATE TABLE sensor_data (
    time TIMESTAMPTZ NOT NULL,
    sensor_id VARCHAR(50) NOT NULL,
    sensor_type VARCHAR(50),
    workstation_id INTEGER,
    metric_name VARCHAR(100),
    metric_value DECIMAL(15,4),
    unit VARCHAR(20)
);

SELECT create_hypertable('sensor_data', 'time');

-- Utilization Metrics (Hypertable)
CREATE TABLE utilization_metrics (
    time TIMESTAMPTZ NOT NULL,
    workstation_id INTEGER,
    utilization_rate DECIMAL(5,2),
    throughput INTEGER,
    idle_time_minutes INTEGER,
    active_workers INTEGER
);

SELECT create_hypertable('utilization_metrics', 'time');

-- Camera Analytics (Hypertable)
CREATE TABLE camera_analytics (
    time TIMESTAMPTZ NOT NULL,
    camera_id VARCHAR(50),
    zone_id VARCHAR(50),
    people_count INTEGER,
    avg_dwell_time_seconds INTEGER,
    congestion_level VARCHAR(20)
);

SELECT create_hypertable('camera_analytics', 'time');
```

**MongoDB - Document Storage**

```javascript
// Union Rules Collection
{
  "_id": ObjectId("..."),
  "rule_name": "seniority_preference",
  "rule_type": "assignment",
  "version": "1.0",
  "effective_date": ISODate("2024-01-01"),
  "rule_logic": {
    "priority_order": ["seniority", "preference", "skill_match"],
    "tie_breaker": "bid_timestamp",
    "exceptions": []
  },
  "union_approved": true,
  "approved_by": "Local 123",
  "approved_date": ISODate("2024-01-01")
}

// Layout Configuration Collection
{
  "_id": ObjectId("..."),
  "layout_name": "Main Floor - Config v2.3",
  "floor_dimensions": {
    "width": 100,
    "height": 80,
    "unit": "meters"
  },
  "workstations": [
    {
      "id": 1,
      "position": { "x": 10, "y": 20 },
      "dimensions": { "width": 10, "height": 10 }
    }
  ],
  "optimization_params": {
    "algorithm": "genetic",
    "population_size": 50,
    "generations": 100
  },
  "created_at": ISODate("2024-01-15"),
  "created_by": "supervisor_john"
}

// Optimization Results Collection
{
  "_id": ObjectId("..."),
  "run_id": "opt_20240115_001",
  "algorithm": "genetic_algorithm",
  "parameters": {
    "population_size": 50,
    "mutation_rate": 0.15,
    "generations": 100
  },
  "initial_fitness": 15234.5,
  "final_fitness": 8456.2,
  "improvement_percentage": 44.5,
  "convergence_data": [...],
  "best_solution": {
    "layout": [...],
    "fitness_score": 8456.2
  },
  "execution_time_seconds": 45.3,
  "timestamp": ISODate("2024-01-15T10:30:00Z")
}
```

### 3.2 Key Entities and Relationships

```
Employee (1) ──────< (M) Employee_Skills (M) >────── (1) Skill
    │                                                     │
    │                                                     │
    │ (1)                                            (1) │
    │                                                     │
    ▼ (M)                                           (M) ▼
Job_Preferences                                      Tasks
    │                                                     │
    │                                                     │
    └────────────> (M) Assignments (M) <─────────────────┘
                          │
                          │ (M)
                          │
                          ▼ (1)
                    Workstations
                          │
                          │ (1)
                          │
                          ▼ (M)
              Workstation_Interactions
```

---

## 4. Algorithm Documentation

### 4.1 Task Assignment Algorithm

**Objective:** Assign workers to tasks respecting union seniority rules while optimizing for preferences and efficiency.

**Input:**
- List of available employees with seniority data
- List of tasks with required skills and capacity
- Employee preferences (bid data)
- Employee certifications and skills

**Algorithm Logic:**

```python
def assign_tasks_seniority_based(employees, tasks, preferences):
    """
    Two-phase assignment algorithm respecting union seniority rules
    
    Phase 1: Preference-based assignment (seniority order)
    Phase 2: Optimal fill of remaining slots
    """
    
    # Sort employees by seniority (descending)
    sorted_employees = sorted(employees, 
                            key=lambda e: e.seniority_years, 
                            reverse=True)
    
    assignments = []
    task_slots = initialize_task_slots(tasks)
    assigned_employees = set()
    
    # PHASE 1: Preference-based assignment
    for employee in sorted_employees:
        if employee.id in assigned_employees:
            continue
            
        # Get employee's preferences sorted by rank
        prefs = get_employee_preferences(employee.id, preferences)
        
        for pref in prefs:
            task = get_task_by_id(pref.task_id)
            
            # Check if employee is qualified
            if not is_qualified(employee, task):
                continue
            
            # Check if slots available
            if task_slots[task.id]['remaining'] > 0:
                # Assign!
                assignments.append({
                    'employee_id': employee.id,
                    'task_id': task.id,
                    'assignment_type': 'preference',
                    'match_score': 100,
                    'seniority': employee.seniority_years
                })
                
                task_slots[task.id]['remaining'] -= 1
                assigned_employees.add(employee.id)
                break  # Move to next employee
    
    # PHASE 2: Fill remaining slots with qualified workers
    unassigned = [e for e in sorted_employees 
                  if e.id not in assigned_employees]
    
    for employee in unassigned:
        best_match = None
        best_score = 0
        
        for task_id, slot_info in task_slots.items():
            if slot_info['remaining'] <= 0:
                continue
            
            task = get_task_by_id(task_id)
            
            if not is_qualified(employee, task):
                continue
            
            # Calculate match score
            score = calculate_match_score(employee, task)
            
            if score > best_score:
                best_score = score
                best_match = task
        
        if best_match:
            assignments.append({
                'employee_id': employee.id,
                'task_id': best_match.id,
                'assignment_type': 'optimized',
                'match_score': best_score,
                'seniority': employee.seniority_years
            })
            
            task_slots[best_match.id]['remaining'] -= 1
            assigned_employees.add(employee.id)
    
    return assignments


def calculate_match_score(employee, task):
    """
    Score calculation for task-employee matching
    Factors: skill proficiency, proximity to last assignment, training level
    """
    score = 0
    
    # Skill proficiency (0-50 points)
    skill_match = get_skill_proficiency(employee, task.required_skill)
    score += skill_match * 10
    
    # Experience with similar tasks (0-30 points)
    experience = get_task_experience(employee, task)
    score += min(experience * 3, 30)
    
    # Proximity to previous assignment (0-20 points)
    proximity_score = calculate_proximity_bonus(employee, task)
    score += proximity_score
    
    return score
```

**Complexity Analysis:**
- Time Complexity: O(n log n + n*m) where n = employees, m = tasks
- Space Complexity: O(n + m)

**Union Compliance:**
- ✓ Seniority always takes precedence
- ✓ Transparent scoring visible to union reps
- ✓ Audit trail for every assignment decision
- ✓ No "black box" decisions

### 4.2 Genetic Algorithm for Layout Optimization

**Objective:** Find optimal workstation positions minimizing material handling cost.

**Core Concepts:**
- **Chromosome:** A complete layout (array of workstation positions)
- **Gene:** Individual workstation position (x, y coordinates)
- **Fitness:** Total weighted distance (lower is better)
- **Population:** Collection of layout solutions

**Algorithm Implementation:**

```python
import random
import math
from typing import List, Tuple

class Layout:
    def __init__(self, workstations: List[dict]):
        self.workstations = workstations
        self.fitness = None
    
    def calculate_fitness(self, interaction_matrix: dict, 
                         floor_width: float, floor_height: float) -> float:
        """
        Fitness = sum(distance * interaction_frequency) + penalties
        Lower fitness is better
        """
        total_cost = 0
        
        # Material handling cost
        for i, ws1 in enumerate(self.workstations):
            for j, ws2 in enumerate(self.workstations):
                if i >= j:
                    continue
                
                interaction_freq = interaction_matrix.get(
                    (ws1['id'], ws2['id']), 0
                )
                
                if interaction_freq > 0:
                    distance = math.sqrt(
                        (ws1['x'] - ws2['x'])**2 + 
                        (ws1['y'] - ws2['y'])**2
                    )
                    total_cost += distance * interaction_freq
        
        # Overlap penalty
        overlap_penalty = self.calculate_overlap_penalty()
        total_cost += overlap_penalty * 5000
        
        # Boundary penalty
        boundary_penalty = self.calculate_boundary_penalty(
            floor_width, floor_height
        )
        total_cost += boundary_penalty * 3000
        
        self.fitness = total_cost
        return total_cost
    
    def calculate_overlap_penalty(self) -> int:
        """Check for workstation overlaps"""
        overlaps = 0
        for i, ws1 in enumerate(self.workstations):
            for j, ws2 in enumerate(self.workstations):
                if i >= j:
                    continue
                
                if self.rectangles_overlap(ws1, ws2):
                    overlaps += 1
        
        return overlaps
    
    @staticmethod
    def rectangles_overlap(r1: dict, r2: dict) -> bool:
        """Check if two rectangles overlap"""
        return (r1['x'] < r2['x'] + r2['width'] and
                r1['x'] + r1['width'] > r2['x'] and
                r1['y'] < r2['y'] + r2['height'] and
                r1['y'] + r1['height'] > r2['y'])
    
    def calculate_boundary_penalty(self, width: float, height: float) -> int:
        """Check if workstations are within boundaries"""
        violations = 0
        for ws in self.workstations:
            if (ws['x'] < 0 or ws['y'] < 0 or
                ws['x'] + ws['width'] > width or
                ws['y'] + ws['height'] > height):
                violations += 1
        
        return violations


class GeneticAlgorithm:
    def __init__(self, 
                 workstations: List[dict],
                 interaction_matrix: dict,
                 floor_width: float,
                 floor_height: float,
                 population_size: int = 50,
                 generations: int = 100,
                 mutation_rate: float = 0.15,
                 crossover_rate: float = 0.7,
                 elitism_rate: float = 0.1):
        
        self.workstations = workstations
        self.interaction_matrix = interaction_matrix
        self.floor_width = floor_width
        self.floor_height = floor_height
        self.population_size = population_size
        self.generations = generations
        self.mutation_rate = mutation_rate
        self.crossover_rate = crossover_rate
        self.elitism_rate = elitism_rate
        self.elite_count = int(population_size * elitism_rate)
    
    def initialize_population(self) -> List[Layout]:
        """Create initial random population"""
        population = []
        for _ in range(self.population_size):
            layout = self.create_random_layout()
            population.append(layout)
        return population
    
    def create_random_layout(self) -> Layout:
        """Generate a random valid layout"""
        positions = []
        for ws in self.workstations:
            x = random.uniform(0, self.floor_width - ws['width'])
            y = random.uniform(0, self.floor_height - ws['height'])
            positions.append({
                'id': ws['id'],
                'x': x,
                'y': y,
                'width': ws['width'],
                'height': ws['height']
            })
        return Layout(positions)
    
    def tournament_selection(self, population: List[Layout], 
                           tournament_size: int = 3) -> Layout:
        """Select parent using tournament selection"""
        tournament = random.sample(population, tournament_size)
        return min(tournament, key=lambda layout: layout.fitness)
    
    def crossover(self, parent1: Layout, parent2: Layout) -> Layout:
        """Single-point crossover"""
        crossover_point = random.randint(1, len(self.workstations) - 1)
        
        child_workstations = (
            parent1.workstations[:crossover_point] + 
            parent2.workstations[crossover_point:]
        )
        
        # Ensure IDs are correct
        for i, ws in enumerate(child_workstations):
            ws['id'] = self.workstations[i]['id']
        
        return Layout(child_workstations)
    
    def mutate(self, layout: Layout) -> Layout:
        """Random mutation of one workstation position"""
        mutated = [dict(ws) for ws in layout.workstations]
        idx = random.randint(0, len(mutated) - 1)
        
        ws_config = self.workstations[idx]
        mutated[idx]['x'] = random.uniform(
            0, self.floor_width - ws_config['width']
        )
        mutated[idx]['y'] = random.uniform(
            0, self.floor_height - ws_config['height']
        )
        
        return Layout(mutated)
    
    def evolve(self) -> Tuple[Layout, List[dict]]:
        """Main evolution loop"""
        population = self.initialize_population()
        history = []
        
        for generation in range(self.generations):
            # Evaluate fitness
            for layout in population:
                layout.calculate_fitness(
                    self.interaction_matrix,
                    self.floor_width,
                    self.floor_height
                )
            
            # Sort by fitness
            population.sort(key=lambda layout: layout.fitness)
            
            # Record history
            history.append({
                'generation': generation,
                'best_fitness': population[0].fitness,
                'avg_fitness': sum(l.fitness for l in population) / len(population),
                'worst_fitness': population[-1].fitness
            })
            
            # Create new generation
            new_population = population[:self.elite_count]  # Elitism
            
            while len(new_population) < self.population_size:
                # Selection
                parent1 = self.tournament_selection(population)
                parent2 = self.tournament_selection(population)
                
                # Crossover
                if random.random() < self.crossover_rate:
                    offspring = self.crossover(parent1, parent2)
                else:
                    offspring = parent1 if random.random() < 0.5 else parent2
                
                # Mutation
                if random.random() < self.mutation_rate:
                    offspring = self.mutate(offspring)
                
                new_population.append(offspring)
            
            population = new_population
        
        # Final evaluation
        for layout in population:
            layout.calculate_fitness(
                self.interaction_matrix,
                self.floor_width,
                self.floor_height
            )
        
        best_layout = min(population, key=lambda layout: layout.fitness)
        return best_layout, history


# Usage Example
if __name__ == "__main__":
    workstations = [
        {'id': 1, 'name': 'Welding', 'width': 10, 'height': 10},
        {'id': 2, 'name': 'Assembly', 'width': 15, 'height': 12},
        {'id': 3, 'name': 'Machining', 'width': 12, 'height': 10},
        # ... more workstations
    ]
    
    interaction_matrix = {
        (1, 2): 45,  # Welding to Assembly: 45 trips/day
        (2, 3): 38,  # Assembly to Machining: 38 trips/day
        # ... more interactions
    }
    
    ga = GeneticAlgorithm(
        workstations=workstations,
        interaction_matrix=interaction_matrix,
        floor_width=100,
        floor_height=80,
        population_size=50,
        generations=100
    )
    
    best_layout, history = ga.evolve()
    print(f"Best fitness: {best_layout.fitness}")
    print(f"Best layout: {best_layout.workstations}")
```

**Parameters Tuning Guide:**

| Parameter | Recommended Range | Effect |
|-----------|------------------|--------|
| Population Size | 30-100 | Larger = more diversity, slower |
| Generations | 50-200 | More = better convergence |
| Mutation Rate | 0.1-0.3 | Higher = more exploration |
| Crossover Rate | 0.6-0.9 | Higher = more recombination |
| Elitism Rate | 0.05-0.15 | Keep best solutions |

### 4.3 Simulated Annealing for Layout Optimization

**Objective:** Find near-optimal layout through probabilistic acceptance and temperature cooling.

**Algorithm Implementation:**

```python
import math
import random
from typing import List, Tuple

class SimulatedAnnealing:
    def __init__(self,
                 workstations: List[dict],
                 interaction_matrix: dict,
                 floor_width: float,
                 floor_height: float,
                 initial_temp: float = 1000,
                 cooling_rate: float = 0.95,
                 iterations: int = 200,
                 min_temp: float = 1):
        
        self.workstations = workstations
        self.interaction_matrix = interaction_matrix
        self.floor_width = floor_width
        self.floor_height = floor_height
        self.initial_temp = initial_temp
        self.cooling_rate = cooling_rate
        self.iterations = iterations
        self.min_temp = min_temp
    
    def generate_initial_solution(self) -> Layout:
        """Create initial random layout"""
        positions = []
        for ws in self.workstations:
            x = random.uniform(0, self.floor_width - ws['width'])
            y = random.uniform(0, self.floor_height - ws['height'])
            positions.append({
                'id': ws['id'],
                'x': x,
                'y': y,
                'width': ws['width'],
                'height': ws['height']
            })
        return Layout(positions)
    
    def generate_neighbor(self, layout: Layout) -> Layout:
        """
        Generate neighbor solution by moving one workstation
        """
        neighbor_workstations = [dict(ws) for ws in layout.workstations]
        
        # Select random workstation to move
        idx = random.randint(0, len(neighbor_workstations) - 1)
        ws_config = self.workstations[idx]
        
        # Random move within bounds
        move_amount = 15  # Maximum movement distance
        neighbor_workstations[idx]['x'] = max(0, min(
            self.floor_width - ws_config['width'],
            neighbor_workstations[idx]['x'] + 
            (random.random() - 0.5) * move_amount
        ))
        neighbor_workstations[idx]['y'] = max(0, min(
            self.floor_height - ws_config['height'],
            neighbor_workstations[idx]['y'] + 
            (random.random() - 0.5) * move_amount
        ))
        
        return Layout(neighbor_workstations)
    
    def acceptance_probability(self, 
                              current_fitness: float,
                              neighbor_fitness: float,
                              temperature: float) -> float:
        """
        Calculate probability of accepting worse solution
        P = exp(-ΔE / T)
        """
        if neighbor_fitness < current_fitness:
            return 1.0  # Always accept better solutions
        
        delta = neighbor_fitness - current_fitness
        return math.exp(-delta / temperature)
    
    def optimize(self) -> Tuple[Layout, List[dict]]:
        """
        Main simulated annealing loop
        """
        # Initialize
        current_layout = self.generate_initial_solution()
        current_fitness = current_layout.calculate_fitness(
            self.interaction_matrix,
            self.floor_width,
            self.floor_height
        )
        
        best_layout = Layout([dict(ws) for ws in current_layout.workstations])
        best_fitness = current_fitness
        
        temperature = self.initial_temp
        history = []
        
        iteration = 0
        while temperature > self.min_temp and iteration < self.iterations:
            # Generate neighbor
            neighbor = self.generate_neighbor(current_layout)
            neighbor_fitness = neighbor.calculate_fitness(
                self.interaction_matrix,
                self.floor_width,
                self.floor_height
            )
            
            # Calculate acceptance probability
            accept_prob = self.acceptance_probability(
                current_fitness,
                neighbor_fitness,
                temperature
            )
            
            # Accept or reject
            if random.random() < accept_prob:
                current_layout = neighbor
                current_fitness = neighbor_fitness
                
                # Update best if improved
                if current_fitness < best_fitness:
                    best_layout = Layout([dict(ws) for ws in current_layout.workstations])
                    best_fitness = current_fitness
            
            # Record history
            history.append({
                'iteration': iteration,
                'temperature': temperature,
                'current_fitness': current_fitness,
                'best_fitness': best_fitness,
                'accepted': random.random() < accept_prob
            })
            
            # Cool down
            temperature *= self.cooling_rate
            iteration += 1
        
        return best_layout, history


# Usage Example
if __name__ == "__main__":
    sa = SimulatedAnnealing(
        workstations=workstations,
        interaction_matrix=interaction_matrix,
        floor_width=100,
        floor_height=80,
        initial_temp=1000,
        cooling_rate=0.95,
        iterations=200
    )
    
    best_layout, history = sa.optimize()
    print(f"Best fitness: {best_layout.fitness}")
```

**Cooling Schedules Comparison:**

| Schedule Type | Formula | Best For |
|--------------|---------|----------|
| Exponential | T = T₀ × α^k | General purpose |
| Linear | T = T₀ - k×α | Quick convergence |
| Logarithmic | T = T₀ / log(1+k) | Better solutions |
| Adaptive | Adjust based on acceptance rate | Complex problems |

---

## 5. API Specifications

### 5.1 RESTful API Endpoints

**Base URL:** `https://api.factory-optimizer.com/v1`

#### Authentication

```
POST /auth/login
Request Body:
{
  "username": "supervisor_john",
  "password": "********",
  "role": "supervisor"
}

Response:
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
  "expires_in": 3600,
  "user": {
    "id": 123,
    "username": "supervisor_john",
    "role": "supervisor",
    "permissions": ["view_assignments", "edit_assignments"]
  }
}
```

#### Employees

```
GET /employees
Query Parameters:
  - page: integer (default: 1)
  - limit: integer (default: 50)
  - status: string (active, inactive)
  - sort_by: string (seniority, name)

Response:
{
  "data": [
    {
      "id": 1,
      "employee_number": "EMP001",
      "first_name": "John",
      "last_name": "Smith",
      "seniority_years": 15.5,
      "union_member": true,
      "skills": [
        {
          "id": 1,
          "name": "welding",
          "proficiency": 5,
          "certified": true
        }
      ]
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 150,
    "total_pages": 3
  }
}
```

```
GET /employees/{id}
Response:
{
  "id": 1,
  "employee_number": "EMP001",
  "first_name": "John",
  "last_name": "Smith",
  "seniority_date": "2009-01-15",
  "seniority_years": 15.5,
  "union_member": true,
  "status": "active",
  "skills": [...],
  "preferences": [...],
  "assignment_history": [...]
}
```

#### Task Assignment

```
POST /assignments/generate
Request Body:
{
  "shift_date": "2024-10-20",
  "shift": "day",
  "algorithm": "seniority_based",
  "constraints": {
    "respect_preferences": true,
    "allow_overtime": false,
    "max_consecutive_days": 6
  }
}

Response:
{
  "assignment_id": "ASG_20241020_001",
  "shift_date": "2024-10-20",
  "shift": "day",
  "total_employees": 45,
  "total_tasks": 38,
  "assignments": [
    {
      "employee_id": 1,
      "employee_name": "John Smith",
      "task_id": 5,
      "task_name": "Welding Station A",
      "workstation_id": 12,
      "assignment_type": "preference",
      "match_score": 100,
      "seniority_years": 15.5
    }
  ],
  "metrics": {
    "preference_match_rate": 0.78,
    "avg_match_score": 87.3,
    "unfilled_tasks": 2
  },
  "generated_at": "2024-10-19T15:30:00Z"
}
```

```
GET /assignments
Query Parameters:
  - shift_date: date
  - shift: string
  - employee_id: integer
  - status: string

Response:
{
  "data": [...],
  "pagination": {...}
}
```

```
PUT /assignments/{id}
Request Body:
{
  "status": "confirmed",
  "notes": "Employee acknowledged assignment"
}
```

#### Space Optimization

```
POST /optimization/layout
Request Body:
{
  "algorithm": "genetic",
  "parameters": {
    "population_size": 50,
    "generations": 100,
    "mutation_rate": 0.15
  },
  "floor_dimensions": {
    "width": 100,
    "height": 80
  },
  "workstations": [
    {
      "id": 1,
      "name": "Welding A",
      "width": 10,
      "height": 10,
      "fixed": false
    }
  ],
  "interactions": [
    {
      "source_id": 1,
      "target_id": 2,
      "frequency": 45
    }
  ]
}

Response:
{
  "optimization_id": "OPT_20241019_001",
  "algorithm": "genetic",
  "status": "completed",
  "execution_time_seconds": 45.3,
  "results": {
    "initial_fitness": 15234.5,
    "final_fitness": 8456.2,
    "improvement_percentage": 44.5,
    "best_layout": [
      {
        "workstation_id": 1,
        "x": 12.5,
        "y": 23.8,
        "rotation": 0
      }
    ],
    "convergence_data": [...]
  }
}
```

```
GET /optimization/results/{id}
Response:
{
  "optimization_id": "OPT_20241019_001",
  "results": {...},
  "visualizations": {
    "layout_image_url": "https://...",
    "convergence_chart_url": "https://..."
  }
}
```

#### Analytics

```
GET /analytics/utilization
Query Parameters:
  - start_date: date
  - end_date: date
  - workstation_id: integer
  - aggregation: string (hourly, daily, weekly)

Response:
{
  "data": [
    {
      "timestamp": "2024-10-19T08:00:00Z",
      "workstation_id": 1,
      "workstation_name": "Welding A",
      "utilization_rate": 85.3,
      "throughput": 42,
      "idle_time_minutes": 35
    }
  ]
}
```

```
GET /analytics/performance
Response:
{
  "period": {
    "start": "2024-10-01",
    "end": "2024-10-19"
  },
  "metrics": {
    "avg_utilization": 82.5,
    "total_throughput": 15420,
    "preference_match_rate": 0.76,
    "assignment_efficiency": 0.94,
    "floor_space_efficiency": 0.77
  },
  "trends": {
    "utilization_trend": "increasing",
    "efficiency_change": 2.3
  }
}
```

#### Audit & Compliance

```
GET /audit/log
Query Parameters:
  - entity_type: string
  - entity_id: integer
  - action: string
  - start_date: date
  - end_date: date

Response:
{
  "data": [
    {
      "id": 12345,
      "entity_type": "assignment",
      "entity_id": 456,
      "action": "updated",
      "old_value": {...},
      "new_value": {...},
      "performed_by": "supervisor_john",
      "reason": "Employee requested shift change",
      "timestamp": "2024-10-19T14:20:00Z"
    }
  ]
}
```

```
GET /audit/compliance-report
Query Parameters:
  - start_date: date
  - end_date: date

Response:
{
  "period": {...},
  "compliance_metrics": {
    "seniority_violations": 0,
    "preference_override_count": 3,
    "manual_assignment_percentage": 5.2,
    "union_grievances": 0
  },
  "violations": [],
  "overrides": [
    {
      "assignment_id": 789,
      "reason": "Emergency coverage needed",
      "approved_by": "supervisor_john",
      "union_notified": true
    }
  ]
}
```

### 5.2 WebSocket API

**Connection:** `wss://api.factory-optimizer.com/v1/ws`

**Authentication:** Include JWT token in connection header

**Message Format:**
```json
{
  "type": "message_type",
  "timestamp": "2024-10-19T15:30:00Z",
  "data": {...}
}
```

**Event Types:**

```javascript
// Assignment Update
{
  "type": "assignment_update",
  "data": {
    "assignment_id": 123,
    "status": "confirmed",
    "employee_id": 45
  }
}

// Real-time Utilization
{
  "type": "utilization_update",
  "data": {
    "workstation_id": 5,
    "current_utilization": 87.5,
    "active_workers": 3
  }
}

// Alert Notification
{
  "type": "alert",
  "data": {
    "severity": "warning",
    "message": "Workstation 7 approaching capacity",
    "workstation_id": 7,
    "action_required": true
  }
}

// Optimization Progress
{
  "type": "optimization_progress",
  "data": {
    "optimization_id": "OPT_001",
    "iteration": 45,
    "current_fitness": 9234.5,
    "progress_percentage": 45
  }
}
```

---

## 6. Implementation Guide

### 6.1 Development Environment Setup

**Prerequisites:**
```bash
# Node.js & npm
node --version  # v18+
npm --version   # v9+

# Python
python --version  # 3.9+
pip --version

# Docker
docker --version  # 20+
docker-compose --version  # 2+

# PostgreSQL Client
psql --version  # 14+
```

**Project Structure:**
```
factory-optimizer/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard/
│   │   │   ├── TaskAssignment/
│   │   │   ├── SpaceOptimization/
│   │   │   └── Analytics/
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── websocket.js
│   │   │   └── auth.js
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── services/
│   │   ├── auth-service/
│   │   ├── assignment-service/
│   │   ├── optimization-service/
│   │   ├── analytics-service/
│   │   └── notification-service/
│   ├── shared/
│   │   ├── models/
│   │   ├── utils/
│   │   └── config/
│   └── api-gateway/
├── algorithms/
│   ├── task_assignment/
│   │   ├── seniority_based.py
│   │   └── constraint_solver.py
│   ├── optimization/
│   │   ├── genetic_algorithm.py
│   │   ├── simulated_annealing.py
│   │   └── fitness_functions.py
│   └── tests/
├── data-collection/
│   ├── camera-analytics/
│   ├── sensor-integration/
│   └── etl-pipelines/
├── infrastructure/
│   ├── docker/
│   │   ├── docker-compose.yml
│   │   ├── Dockerfile.frontend
│   │   ├── Dockerfile.backend
│   │   └── Dockerfile.algorithms
│   ├── kubernetes/
│   └── terraform/
├── database/
│   ├── migrations/
│   ├── seeds/
│   └── schemas/
├── docs/
│   ├── api/
│   ├── architecture/
│   └── deployment/
└── tests/
    ├── unit/
    ├── integration/
    └── e2e/
```

### 6.2 Backend Service Implementation

**Assignment Service (Node.js/Express):**

```javascript
// assignment-service/src/index.js
const express = require('express');
const { Pool } = require('pg');
const redis = require('redis');
const { validateToken } = require('./middleware/auth');
const AssignmentAlgorithm = require('./algorithms/assignment');

const app = express();
const port = process.env.PORT || 3001;

// Database connection
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD
});

// Redis connection
const redisClient = redis.createClient({
  host: process.env.REDIS_HOST,
  port: process.env.REDIS_PORT
});

app.use(express.json());

// Generate assignments endpoint
app.post('/assignments/generate', validateToken, async (req, res) => {
  try {
    const { shift_date, shift, algorithm, constraints } = req.body;
    
    // Fetch employees with seniority
    const employeesQuery = `
      SELECT e.*, 
             EXTRACT(YEAR FROM AGE(CURRENT_DATE, e.seniority_date)) as seniority_years
      FROM employees e
      WHERE e.status = 'active'
      ORDER BY e.seniority_date ASC
    `;
    const { rows: employees } = await pool.query(employeesQuery);
    
    // Fetch tasks
    const tasksQuery = `
      SELECT t.*, w.name as workstation_name
      FROM tasks t
      JOIN workstations w ON t.workstation_id = w.id
      WHERE t.shift = $1 AND t.status = 'open'
    `;
    const { rows: tasks } = await pool.query(tasksQuery, [shift]);
    
    // Fetch employee preferences
    const preferencesQuery = `
      SELECT jp.*
      FROM job_preferences jp
      WHERE jp.employee_id = ANY($1)
      ORDER BY jp.preference_rank ASC
    `;
    const employeeIds = employees.map(e => e.id);
    const { rows: preferences } = await pool.query(preferencesQuery, [employeeIds]);
    
    // Run assignment algorithm
    const assignmentAlgo = new AssignmentAlgorithm(
      employees,
      tasks,
      preferences,
      constraints
    );
    const assignments = await assignmentAlgo.execute();
    
    // Store assignments in database
    const assignmentId = `ASG_${shift_date}_${Date.now()}`;
    for (const assignment of assignments) {
      await pool.query(`
        INSERT INTO assignments (
          employee_id, task_id, workstation_id, 
          shift_date, shift, assignment_type, 
          match_score, assigned_by
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      `, [
        assignment.employee_id,
        assignment.task_id,
        assignment.workstation_id,
        shift_date,
        shift,
        assignment.assignment_type,
        assignment.match_score,
        req.user.username
      ]);
      
      // Log to audit
      await pool.query(`
        INSERT INTO audit_log (
          entity_type, entity_id, action, 
          new_value, performed_by
        ) VALUES ($1, $2, $3, $4, $5)
      `, [
        'assignment',
        assignment.employee_id,
        'created',
        JSON.stringify(assignment),
        req.user.username
      ]);
    }
    
    // Cache results
    await redisClient.setEx(
      `assignments:${assignmentId}`,
      3600,
      JSON.stringify(assignments)
    );
    
    // Calculate metrics
    const metrics = {
      preference_match_rate: assignments.filter(a => 
        a.assignment_type === 'preference'
      ).length / assignments.length,
      avg_match_score: assignments.reduce((sum, a) => 
        sum + a.match_score, 0
      ) / assignments.length,
      unfilled_tasks: tasks.length - assignments.length
    };
    
    res.json({
      assignment_id: assignmentId,
      shift_date,
      shift,
      total_employees: employees.length,
      total_tasks: tasks.length,
      assignments,
      metrics,
      generated_at: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Assignment generation error:', error);
    res.status(500).json({ error: 'Failed to generate assignments' });
  }
});

// Get assignments
app.get('/assignments', validateToken, async (req, res) => {
  try {
    const { shift_date, shift, employee_id, status } = req.query;
    
    let query = `
      SELECT a.*, 
             e.first_name, e.last_name, e.seniority_years,
             t.name as task_name,
             w.name as workstation_name
      FROM assignments a
      JOIN employees e ON a.employee_id = e.id
      JOIN tasks t ON a.task_id = t.id
      JOIN workstations w ON a.workstation_id = w.id
      WHERE 1=1
    `;
    const params = [];
    
    if (shift_date) {
      params.push(shift_date);
      query += ` AND a.shift_date = ${params.length}`;
    }
    
    if (shift) {
      params.push(shift);
      query += ` AND a.shift = ${params.length}`;
    }
    
    if (employee_id) {
      params.push(employee_id);
      query += ` AND a.employee_id = ${params.length}`;
    }
    
    if (status) {
      params.push(status);
      query += ` AND a.status = ${params.length}`;
    }
    
    query += ` ORDER BY e.seniority_years DESC`;
    
    const { rows } = await pool.query(query, params);
    
    res.json({
      data: rows,
      count: rows.length
    });
    
  } catch (error) {
    console.error('Fetch assignments error:', error);
    res.status(500).json({ error: 'Failed to fetch assignments' });
  }
});

app.listen(port, () => {
  console.log(`Assignment service listening on port ${port}`);
});
```

**Assignment Algorithm (Node.js):**

```javascript
// assignment-service/src/algorithms/assignment.js
class AssignmentAlgorithm {
  constructor(employees, tasks, preferences, constraints) {
    this.employees = employees;
    this.tasks = tasks;
    this.preferences = preferences;
    this.constraints = constraints;
  }
  
  async execute() {
    // Sort employees by seniority (descending)
    const sortedEmployees = [...this.employees].sort((a, b) => 
      b.seniority_years - a.seniority_years
    );
    
    const assignments = [];
    const taskSlots = this.initializeTaskSlots();
    const assignedEmployees = new Set();
    
    // PHASE 1: Preference-based assignment
    for (const employee of sortedEmployees) {
      if (assignedEmployees.has(employee.id)) continue;
      
      const empPrefs = this.getEmployeePreferences(employee.id);
      
      for (const pref of empPrefs) {
        const task = this.tasks.find(t => t.id === pref.task_id);
        if (!task) continue;
        
        if (!this.isQualified(employee, task)) continue;
        
        if (taskSlots[task.id].remaining > 0) {
          assignments.push({
            employee_id: employee.id,
            employee_name: `${employee.first_name} ${employee.last_name}`,
            task_id: task.id,
            task_name: task.name,
            workstation_id: task.workstation_id,
            assignment_type: 'preference',
            match_score: 100,
            seniority_years: employee.seniority_years
          });
          
          taskSlots[task.id].remaining--;
          assignedEmployees.add(employee.id);
          break;
        }
      }
    }
    
    // PHASE 2: Fill remaining slots
    const unassigned = sortedEmployees.filter(e => 
      !assignedEmployees.has(e.id)
    );
    
    for (const employee of unassigned) {
      let bestMatch = null;
      let bestScore = 0;
      
      for (const task of this.tasks) {
        if (taskSlots[task.id].remaining <= 0) continue;
        if (!this.isQualified(employee, task)) continue;
        
        const score = this.calculateMatchScore(employee, task);
        if (score > bestScore) {
          bestScore = score;
          bestMatch = task;
        }
      }
      
      if (bestMatch) {
        assignments.push({
          employee_id: employee.id,
          employee_name: `${employee.first_name} ${employee.last_name}`,
          task_id: bestMatch.id,
          task_name: bestMatch.name,
          workstation_id: bestMatch.workstation_id,
          assignment_type: 'optimized',
          match_score: bestScore,
          seniority_years: employee.seniority_years
        });
        
        taskSlots[bestMatch.id].remaining--;
        assignedEmployees.add(employee.id);
      }
    }
    
    return assignments;
  }
  
  initializeTaskSlots() {
    const slots = {};
    for (const task of this.tasks) {
      slots[task.id] = {
        task,
        assigned: [],
        remaining: task.required_workers || 1
      };
    }
    return slots;
  }
  
  getEmployeePreferences(employeeId) {
    return this.preferences
      .filter(p => p.employee_id === employeeId)
      .sort((a, b) => a.preference_rank - b.preference_rank);
  }
  
  isQualified(employee, task) {
    // Check if employee has required skill
    // This would query employee_skills table in real implementation
    return true;
  }
  
  calculateMatchScore(employee, task) {
    let score = 0;
    
    // Skill proficiency (0-50 points)
    score += 40; // Placeholder
    
    // Experience (0-30 points)
    score += Math.min(employee.seniority_years * 2, 30);
    
    // Proximity bonus (0-20 points)
    score += 15; // Placeholder
    
    return Math.round(score);
  }
}

module.exports = AssignmentAlgorithm;
```

### 6.3 Frontend Implementation

**Dashboard Component (React):**

```jsx
// frontend/src/components/Dashboard/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { fetchAssignments, fetchAnalytics } from '../../services/api';
import { useWebSocket } from '../../hooks/useWebSocket';
import AssignmentTable from './AssignmentTable';
import MetricsPanel from './MetricsPanel';
import UtilizationChart from './UtilizationChart';

const Dashboard = () => {
  const [assignments, setAssignments] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  
  // WebSocket for real-time updates
  const { lastMessage, sendMessage } = useWebSocket();
  
  useEffect(() => {
    loadDashboardData();
  }, [selectedDate]);
  
  useEffect(() => {
    if (lastMessage) {
      handleWebSocketMessage(lastMessage);
    }
  }, [lastMessage]);
  
  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      const [assignmentsData, analyticsData] = await Promise.all([
        fetchAssignments({ shift_date: selectedDate }),
        fetchAnalytics({ start_date: selectedDate, end_date: selectedDate })
      ]);
      
      setAssignments(assignmentsData.data);
      setMetrics(analyticsData.metrics);
      
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleWebSocketMessage = (message) => {
    const data = JSON.parse(message.data);
    
    switch (data.type) {
      case 'assignment_update':
        // Update specific assignment
        setAssignments(prev => prev.map(a => 
          a.id === data.data.assignment_id 
            ? { ...a, ...data.data }
            : a
        ));
        break;
        
      case 'utilization_update':
        // Update metrics
        setMetrics(prev => ({
          ...prev,
          current_utilization: data.data.current_utilization
        }));
        break;
        
      case 'alert':
        // Show notification
        showNotification(data.data.message, data.data.severity);
        break;
    }
  };
  
  const showNotification = (message, severity) => {
    // Implement notification UI
    console.log(`${severity}: ${message}`);
  };
  
  if (loading) {
    return <LoadingSpinner />;
  }
  
  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Factory Operations Dashboard</h1>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
        />
      </header>
      
      <MetricsPanel metrics={metrics} />
      
      <div className="dashboard-grid">
        <AssignmentTable 
          assignments={assignments}
          onUpdate={loadDashboardData}
        />
        
        <UtilizationChart 
          data={metrics?.utilization_history || []}
        />
      </div>
    </div>
  );
};

export default Dashboard;
```

**API Service:**

```javascript
// frontend/src/services/api.js
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/v1';

const getAuthHeaders = () => {
  const token = localStorage.getItem('access_token');
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };
};

export const fetchAssignments = async (params) => {
  const queryString = new URLSearchParams(params).toString();
  const response = await fetch(
    `${API_BASE_URL}/assignments?${queryString}`,
    { headers: getAuthHeaders() }
  );
  
  if (!response.ok) {
    throw new Error('Failed to fetch assignments');
  }
  
  return response.json();
};

export const generateAssignments = async (data) => {
  const response = await fetch(
    `${API_BASE_URL}/assignments/generate`,
    {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    }
  );
  
  if (!response.ok) {
    throw new Error('Failed to generate assignments');
  }
  
  return response.json();
};

export const fetchAnalytics = async (params) => {
  const queryString = new URLSearchParams(params).toString();
  const response = await fetch(
    `${API_BASE_URL}/analytics/performance?${queryString}`,
    { headers: getAuthHeaders() }
  );
  
  if (!response.ok) {
    throw new Error('Failed to fetch analytics');
  }
  
  return response.json();
};

export const runOptimization = async (data) => {
  const response = await fetch(
    `${API_BASE_URL}/optimization/layout`,
    {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    }
  );
  
  if (!response.ok) {
    throw new Error('Failed to run optimization');
  }
  
  return response.json();
};
```

**WebSocket Hook:**

```javascript
// frontend/src/hooks/useWebSocket.js
import { useEffect, useRef, useState } from 'react';

export const useWebSocket = () => {
  const [lastMessage, setLastMessage] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const ws = useRef(null);
  
  useEffect(() => {
    const token = localStorage.getItem('access_token');
    const wsUrl = `${process.env.REACT_APP_WS_URL}?token=${token}`;
    
    ws.current = new WebSocket(wsUrl);
    
    ws.current.onopen = () => {
      setConnectionStatus('connected');
      console.log('WebSocket connected');
    };
    
    ws.current.onmessage = (event) => {
      setLastMessage(event);
    };
    
    ws.current.onerror = (error) => {
      console.error('WebSocket error:', error);
      setConnectionStatus('error');
    };
    
    ws.current.onclose = () => {
      setConnectionStatus('disconnected');
      console.log('WebSocket disconnected');
    };
    
    return () => {
      if (ws.current) {
        ws.current.close();
      }
    };
  }, []);
  
  const sendMessage = (message) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify(message));
    }
  };
  
  return { lastMessage, sendMessage, connectionStatus };
};
```

### 6.4 Data Collection Implementation

**Camera Analytics Service (Python/OpenCV):**

```python
# data-collection/camera-analytics/analytics_processor.py
import cv2
import numpy as np
from datetime import datetime
import paho.mqtt.client as mqtt
import json

class CameraAnalyticsProcessor:
    def __init__(self, camera_id, zone_id, mqtt_broker, mqtt_port):
        self.camera_id = camera_id
        self.zone_id = zone_id
        self.mqtt_client = mqtt.Client()
        self.mqtt_client.connect(mqtt_broker, mqtt_port)
        
        # Privacy-compliant: only aggregate data
        self.people_count = 0
        self.zone_occupancy = []
        self.congestion_threshold = 5
        
    def process_frame(self, frame):
        """
        Process camera frame with privacy filtering
        NO individual tracking, only aggregate zone data
        """
        # Background subtraction for motion detection
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        blurred = cv2.GaussianBlur(gray, (21, 21), 0)
        
        # Detect presence in zones (not individuals)
        zones = self.detect_zone_occupancy(blurred)
        
        # Calculate aggregate metrics
        metrics = {
            'timestamp': datetime.utcnow().isoformat(),
            'camera_id': self.camera_id,
            'zone_id': self.zone_id,
            'people_count': len(zones),  # Approximate count
            'congestion_level': self.calculate_congestion(len(zones)),
            'avg_dwell_time': self.estimate_dwell_time()
        }
        
        # Publish to MQTT (no individual data)
        self.publish_metrics(metrics)
        
        return metrics
    
    def detect_zone_occupancy(self, frame):
        """
        Detect occupied zones without identifying individuals
        """
        # Use contour detection for presence
        _, thresh = cv2.threshold(frame, 127, 255, cv2.THRESH_BINARY)
        contours, _ = cv2.findContours(
            thresh, 
            cv2.RETR_EXTERNAL, 
            cv2.CHAIN_APPROX_SIMPLE
        )
        
        # Filter by size (remove noise)
        occupied_zones = [c for c in contours if cv2.contourArea(c) > 500]
        
        return occupied_zones
    
    def calculate_congestion(self, count):
        """
        Categorize congestion level
        """
        if count < 3:
            return 'low'
        elif count < self.congestion_threshold:
            return 'medium'
        else:
            return 'high'
    
    def estimate_dwell_time(self):
        """
        Estimate average time spent in zone
        """
        if len(self.zone_occupancy) < 2:
            return 0
        
        return np.mean(self.zone_occupancy)
    
    def publish_metrics(self, metrics):
        """
        Publish analytics to MQTT broker
        """
        topic = f'factory/analytics/{self.zone_id}'
        self.mqtt_client.publish(
            topic, 
            json.dumps(metrics)
        )
    
    def run(self, video_source):
        """
        Main processing loop
        """
        cap = cv2.VideoCapture(video_source)
        
        while True:
            ret, frame = cap.read()
            if not ret:
                break
            
            # Process frame (privacy-compliant)
            self.process_frame(frame)
            
            # Rate limit (1 sample per second)
            cv2.waitKey(1000)
        
        cap.release()


# Usage
if __name__ == "__main__":
    processor = CameraAnalyticsProcessor(
        camera_id='CAM_001',
        zone_id='ZONE_WELDING',
        mqtt_broker='localhost',
        mqtt_port=1883
    )
    
    processor.run(video_source=0)  # 0 for webcam, or rtsp://...
```

**IoT Sensor Integration:**

```python
# data-collection/sensor-integration/sensor_collector.py
import asyncio
import aiohttp
from datetime import datetime
import json

class SensorDataCollector:
    def __init__(self, timescale_url, sensors_config):
        self.timescale_url = timescale_url
        self.sensors = sensors_config
        self.buffer = []
        self.buffer_size = 100
    
    async def collect_sensor_data(self, sensor):
        """
        Collect data from individual sensor
        """
        try:
            async with aiohttp.ClientSession() as session:
                async with session.get(sensor['endpoint']) as response:
                    if response.status == 200:
                        data = await response.json()
                        
                        # Normalize data format
                        normalized = {
                            'time': datetime.utcnow().isoformat(),
                            'sensor_id': sensor['id'],
                            'sensor_type': sensor['type'],
                            'workstation_id': sensor['workstation_id'],
                            'metric_name': sensor['metric'],
                            'metric_value': data['value'],
                            'unit': sensor['unit']
                        }
                        
                        self.buffer.append(normalized)
                        
                        # Batch insert when buffer is full
                        if len(self.buffer) >= self.buffer_size:
                            await self.flush_buffer()
                            
        except Exception as e:
            print(f"Error collecting from {sensor['id']}: {e}")
    
    async def flush_buffer(self):
        """
        Batch insert to TimescaleDB
        """
        if not self.buffer:
            return
        
        try:
            async with aiohttp.ClientSession() as session:
                async with session.post(
                    f'{self.timescale_url}/insert',
                    json={'data': self.buffer}
                ) as response:
                    if response.status == 200:
                        print(f"Inserted {len(self.buffer)} records")
                        self.buffer = []
                    else:
                        print(f"Insert failed: {response.status}")
        except Exception as e:
            print(f"Error flushing buffer: {e}")
    
    async def collect_all(self):
        """
        Collect from all sensors concurrently
        """
        while True:
            tasks = [
                self.collect_sensor_data(sensor) 
                for sensor in self.sensors
            ]
            await asyncio.gather(*tasks)
            
            # Collect every 5 seconds
            await asyncio.sleep(5)


# Configuration
sensors_config = [
    {
        'id': 'SENSOR_001',
        'type': 'temperature',
        'workstation_id': 1,
        'metric': 'temperature',
        'unit': 'celsius',
        'endpoint': 'http://192.168.1.100/api/temp'
    },
    {
        'id': 'SENSOR_002',
        'type': 'vibration',
        'workstation_id': 1,
        'metric': 'vibration',
        'unit': 'mm/s',
        'endpoint': 'http://192.168.1.101/api/vib'
    },
    # Add more sensors...
]

# Run collector
if __name__ == "__main__":
    collector = SensorDataCollector(
        timescale_url='http://localhost:8080',
        sensors_config=sensors_config
    )
    
    asyncio.run(collector.collect_all())
```

**ETL Pipeline (Apache Airflow):**

```python
# data-collection/etl-pipelines/dags/daily_aggregation_dag.py
from airflow import DAG
from airflow.operators.python import PythonOperator
from airflow.providers.postgres.hooks.postgres import PostgresHook
from datetime import datetime, timedelta
import pandas as pd

default_args = {
    'owner': 'factory-optimizer',
    'depends_on_past': False,
    'start_date': datetime(2024, 1, 1),
    'email_on_failure': True,
    'email_on_retry': False,
    'retries': 3,
    'retry_delay': timedelta(minutes=5),
}

dag = DAG(
    'daily_aggregation',
    default_args=default_args,
    description='Aggregate sensor and camera data daily',
    schedule_interval='0 1 * * *',  # Run at 1 AM daily
    catchup=False
)

def extract_sensor_data(**context):
    """
    Extract sensor data from TimescaleDB
    """
    execution_date = context['execution_date']
    start_time = execution_date.strftime('%Y-%m-%d 00:00:00')
    end_time = (execution_date + timedelta(days=1)).strftime('%Y-%m-%d 00:00:00')
    
    hook = PostgresHook(postgres_conn_id='timescale')
    
    query = f"""
        SELECT 
            time_bucket('1 hour', time) AS hour,
            workstation_id,
            metric_name,
            AVG(metric_value) as avg_value,
            MAX(metric_value) as max_value,
            MIN(metric_value) as min_value,
            COUNT(*) as sample_count
        FROM sensor_data
        WHERE time >= '{start_time}' AND time < '{end_time}'
        GROUP BY hour, workstation_id, metric_name
        ORDER BY hour, workstation_id
    """
    
    df = hook.get_pandas_df(query)
    
    # Save to XCom for next task
    context['task_instance'].xcom_push(
        key='sensor_aggregations',
        value=df.to_json()
    )
    
    return f"Extracted {len(df)} aggregated records"

def calculate_utilization(**context):
    """
    Calculate workstation utilization rates
    """
    # Get sensor data from previous task
    sensor_data_json = context['task_instance'].xcom_pull(
        task_ids='extract_sensor_data',
        key='sensor_aggregations'
    )
    
    df = pd.read_json(sensor_data_json)
    
    # Calculate utilization
    utilization_df = df.groupby(['hour', 'workstation_id']).agg({
        'avg_value': 'mean',
        'sample_count': 'sum'
    }).reset_index()
    
    # Utilization formula (example: based on activity threshold)
    utilization_df['utilization_rate'] = (
        utilization_df['avg_value'] / 100 * 100
    ).clip(0, 100)
    
    # Save to database
    hook = PostgresHook(postgres_conn_id='postgres')
    
    for _, row in utilization_df.iterrows():
        hook.run("""
            INSERT INTO utilization_metrics 
            (time, workstation_id, utilization_rate, sample_count)
            VALUES (%s, %s, %s, %s)
            ON CONFLICT (time, workstation_id) 
            DO UPDATE SET 
                utilization_rate = EXCLUDED.utilization_rate,
                sample_count = EXCLUDED.sample_count
        """, parameters=(
            row['hour'],
            row['workstation_id'],
            row['utilization_rate'],
            row['sample_count']
        ))
    
    return f"Calculated utilization for {len(utilization_df)} records"

def update_interaction_matrix(**context):
    """
    Update workstation interaction frequencies
    """
    execution_date = context['execution_date']
    
    hook = PostgresHook(postgres_conn_id='postgres')
    
    # Query assignment data to infer interactions
    query = """
        WITH sequential_assignments AS (
            SELECT 
                a1.workstation_id as source_ws,
                a2.workstation_id as target_ws,
                COUNT(*) as interaction_count
            FROM assignments a1
            JOIN assignments a2 
                ON a1.employee_id = a2.employee_id
                AND a2.assigned_at > a1.assigned_at
                AND a2.assigned_at <= a1.assigned_at + INTERVAL '1 hour'
            WHERE DATE(a1.assigned_at) = %s
            GROUP BY a1.workstation_id, a2.workstation_id
        )
        UPDATE workstation_interactions wi
        SET 
            interaction_frequency = wi.interaction_frequency + sa.interaction_count,
            updated_at = NOW()
        FROM sequential_assignments sa
        WHERE wi.source_workstation_id = sa.source_ws
        AND wi.target_workstation_id = sa.target_ws
    """
    
    hook.run(query, parameters=(execution_date.date(),))
    
    return "Updated interaction matrix"

def generate_daily_report(**context):
    """
    Generate daily performance report
    """
    execution_date = context['execution_date']
    
    hook = PostgresHook(postgres_conn_id='postgres')
    
    # Get metrics
    metrics_query = f"""
        SELECT 
            AVG(utilization_rate) as avg_utilization,
            COUNT(DISTINCT workstation_id) as active_workstations,
            SUM(sample_count) as total_samples
        FROM utilization_metrics
        WHERE DATE(time) = '{execution_date.date()}'
    """
    
    metrics = hook.get_first(metrics_query)
    
    report = {
        'date': execution_date.date().isoformat(),
        'avg_utilization': float(metrics[0]) if metrics[0] else 0,
        'active_workstations': metrics[1],
        'total_samples': metrics[2],
        'generated_at': datetime.utcnow().isoformat()
    }
    
    # Store report in MongoDB or send via email
    print(f"Daily Report: {report}")
    
    return report

# Define task dependencies
extract_task = PythonOperator(
    task_id='extract_sensor_data',
    python_callable=extract_sensor_data,
    provide_context=True,
    dag=dag
)

utilization_task = PythonOperator(
    task_id='calculate_utilization',
    python_callable=calculate_utilization,
    provide_context=True,
    dag=dag
)

interaction_task = PythonOperator(
    task_id='update_interaction_matrix',
    python_callable=update_interaction_matrix,
    provide_context=True,
    dag=dag
)

report_task = PythonOperator(
    task_id='generate_daily_report',
    python_callable=generate_daily_report,
    provide_context=True,
    dag=dag
)

# Set dependencies
extract_task >> utilization_task >> interaction_task >> report_task
```

---

## 7. Deployment Architecture

### 7.1 Docker Compose Configuration

```yaml
# infrastructure/docker/docker-compose.yml
version: '3.8'

services:
  # Frontend
  frontend:
    build:
      context: ../../frontend
      dockerfile: ../infrastructure/docker/Dockerfile.frontend
    ports:
      - "3000:3000"
    environment:
      - REACT_APP_API_URL=http://api-gateway:8080
      - REACT_APP_WS_URL=ws://api-gateway:8080/ws
    depends_on:
      - api-gateway
    networks:
      - app-network

  # API Gateway
  api-gateway:
    build:
      context: ../../backend/api-gateway
      dockerfile: ../../infrastructure/docker/Dockerfile.backend
    ports:
      - "8080:8080"
    environment:
      - NODE_ENV=production
      - JWT_SECRET=${JWT_SECRET}
      - REDIS_HOST=redis
      - REDIS_PORT=6379
    depends_on:
      - redis
      - postgres
    networks:
      - app-network

  # Assignment Service
  assignment-service:
    build:
      context: ../../backend/services/assignment-service
      dockerfile: ../../../infrastructure/docker/Dockerfile.backend
    environment:
      - DB_HOST=postgres
      - DB_PORT=5432
      - DB_NAME=factory_optimizer
      - DB_USER=postgres
      - DB_PASSWORD=${DB_PASSWORD}
      - REDIS_HOST=redis
    depends_on:
      - postgres
      - redis
    networks:
      - app-network

  # Optimization Service (Python)
  optimization-service:
    build:
      context: ../../algorithms
      dockerfile: ../infrastructure/docker/Dockerfile.algorithms
    environment:
      - DB_HOST=postgres
      - DB_PORT=5432
      - MONGODB_URI=mongodb://mongodb:27017/factory_optimizer
    depends_on:
      - postgres
      - mongodb
    networks:
      - app-network

  # PostgreSQL
  postgres:
    image: postgres:14-alpine
    ports:
      - "5432:5432"
    environment:
      - POSTGRES_DB=factory_optimizer
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=${DB_PASSWORD}
    volumes:
      - postgres-data:/var/lib/postgresql/data
      - ../../database/schemas:/docker-entrypoint-initdb.d
    networks:
      - app-network

  # TimescaleDB (for time-series data)
  timescaledb:
    image: timescale/timescaledb:latest-pg14
    ports:
      - "5433:5432"
    environment:
      - POSTGRES_DB=timeseries
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=${DB_PASSWORD}
    volumes:
      - timescale-data:/var/lib/postgresql/data
    networks:
      - app-network

  # MongoDB
  mongodb:
    image: mongo:6
    ports:
      - "27017:27017"
    environment:
      - MONGO_INITDB_ROOT_USERNAME=admin
      - MONGO_INITDB_ROOT_PASSWORD=${MONGO_PASSWORD}
    volumes:
      - mongo-data:/data/db
    networks:
      - app-network

  # Redis
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis-data:/data
    networks:
      - app-network

  # Apache Kafka
  kafka:
    image: confluentinc/cp-kafka:7.4.0
    ports:
      - "9092:9092"
    environment:
      - KAFKA_ZOOKEEPER_CONNECT=zookeeper:2181
      - KAFKA_ADVERTISED_LISTENERS=PLAINTEXT://kafka:9092
      - KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR=1
    depends_on:
      - zookeeper
    networks:
      - app-network

  zookeeper:
    image: confluentinc/cp-zookeeper:7.4.0
    environment:
      - ZOOKEEPER_CLIENT_PORT=2181
    networks:
      - app-network

  # Apache Airflow
  airflow:
    image: apache/airflow:2.7.0
    ports:
      - "8081:8080"
    environment:
      - AIRFLOW__CORE__EXECUTOR=LocalExecutor
      - AIRFLOW__DATABASE__SQL_ALCHEMY_CONN=postgresql+psycopg2://postgres:${DB_PASSWORD}@postgres/airflow
    volumes:
      - ../../data-collection/etl-pipelines/dags:/opt/airflow/dags
      - airflow-logs:/opt/airflow/logs
    depends_on:
      - postgres
    networks:
      - app-network

  # MQTT Broker (for IoT sensors)
  mosquitto:
    image: eclipse-mosquitto:2
    ports:
      - "1883:1883"
      - "9001:9001"
    volumes:
      - ./mosquitto.conf:/mosquitto/config/mosquitto.conf
      - mosquitto-data:/mosquitto/data
    networks:
      - app-network

networks:
  app-network:
    driver: bridge

volumes:
  postgres-data:
  timescale-data:
  mongo-data:
  redis-data:
  airflow-logs:
  mosquitto-data:
```

### 7.2 Kubernetes Deployment

```yaml
# infrastructure/kubernetes/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: assignment-service
  namespace: factory-optimizer
spec:
  replicas: 3
  selector:
    matchLabels:
      app: assignment-service
  template:
    metadata:
      labels:
        app: assignment-service
    spec:
      containers:
      - name: assignment-service
        image: factory-optimizer/assignment-service:latest
        ports:
        - containerPort: 3001
        env:
        - name: DB_HOST
          valueFrom:
            secretKeyRef:
              name: db-secrets
              key: host
        - name: DB_PASSWORD
          valueFrom:
            secretKeyRef:
              name: db-secrets
              key: password
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /health
            port: 3001
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /ready
            port: 3001
          initialDelaySeconds: 5
          periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: assignment-service
  namespace: factory-optimizer
spec:
  selector:
    app: assignment-service
  ports:
  - protocol: TCP
    port: 80
    targetPort: 3001
  type: ClusterIP
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: assignment-service-hpa
  namespace: factory-optimizer
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: assignment-service
  minReplicas: 2
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
  - type: Resource
    resource:
      name: memory
      target:
        type: Utilization
        averageUtilization: 80
```

---

## 8. Security & Compliance

### 8.1 Authentication & Authorization

**JWT Implementation:**

```javascript
// backend/shared/middleware/auth.js
const jwt = require('jsonwebtoken');

const generateToken = (user) => {
  const payload = {
    user_id: user.id,
    username: user.username,
    role: user.role,
    permissions: user.permissions
  };
  
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: '1h',
    issuer: 'factory-optimizer',
    audience: 'factory-optimizer-users'
  });
};

const validateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }
    
    const token = authHeader.substring(7);
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Attach user to request
    req.user = decoded;
    
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired' });
    }
    return res.status(403).json({ error: 'Invalid token' });
  }
};

const checkPermission = (requiredPermission) => {
  return (req, res, next) => {
    if (!req.user || !req.user.permissions) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    
    if (!req.user.permissions.includes(requiredPermission)) {
      return res.status(403).json({ 
        error: `Permission '${requiredPermission}' required`
      });
    }
    
    next();
  };
};

module.exports = {
  generateToken,
  validateToken,
  checkPermission
};
```

### 8.2 Data Privacy Compliance

**Privacy Controls:**

1. **Camera Data**:
   - Edge processing only (no raw video storage)
   - Aggregate zone data only
   - No facial recognition
   - No individual tracking
   - Automatic data deletion after 24 hours

2. **Employee Data**:
   - Encryption at rest (AES-256)
   - Encryption in transit (TLS 1.3)
   - Access logging
   - Data minimization
   - Right to be forgotten implementation

3. **Audit Trail**:
   ```sql
   -- Every data modification logged
   CREATE OR REPLACE FUNCTION audit_trigger_func()
   RETURNS TRIGGER AS $
   BEGIN
       IF (TG_OP = 'UPDATE') THEN
           INSERT INTO audit_log (
               entity_type, entity_id, action,
               old_value, new_value, performed_by
           ) VALUES (
               TG_TABLE_NAME, NEW.id, 'UPDATE',
               row_to_json(OLD), row_to_json(NEW),
               current_user
           );
       ELSIF (TG_OP = 'INSERT') THEN
           INSERT INTO audit_log (
               entity_type, entity_id, action,
               new_value, performed_by
           ) VALUES (
               TG_TABLE_NAME, NEW.id, 'INSERT',
               row_to_json(NEW), current_user
           );
       ELSIF (TG_OP = 'DELETE') THEN
           INSERT INTO audit_log (
               entity_type, entity_id, action,
               old_value, performed_by
           ) VALUES (
               TG_TABLE_NAME, OLD.id, 'DELETE',
               row_to_json(OLD), current_user
           );
       END IF;
       RETURN NULL;
   END;
   $ LANGUAGE plpgsql;
   ```

### 8.3 Union Compliance Features

**Transparency Dashboard for Union Reps:**

```javascript
// Union Rep API endpoints
app.get('/union/assignment-audit', validateToken, checkRole('union_rep'), async (req, res) => {
  const { start_date, end_date } = req.query;
  
  // Get all assignments with decision reasoning
  const assignments = await pool.query(`
    SELECT 
      a.*,
      e.first_name, e.last_name, e.seniority_years,
      t.name as task_name,
      al.reason as assignment_reason,
      al.old_value, al.new_value
    FROM assignments a
    JOIN employees e ON a.employee_id = e.id
    JOIN tasks t ON a.task_id = t.id
    LEFT JOIN audit_log al 
      ON al.entity_type = 'assignment' 
      AND al.entity_id = a.id
    WHERE a.shift_date BETWEEN $1 AND $2
    ORDER BY e.seniority_years DESC, a.assigned_at
  `, [start_date, end_date]);
  
  // Calculate seniority compliance
  const compliance = {
    total_assignments: assignments.rows.length,
    preference_matches: assignments.rows.filter(a => 
      a.assignment_type === 'preference'
    ).length,
    seniority_violations: 0,  // Detect any violations
    manual_overrides: assignments.rows.filter(a => 
      a.assignment_type === 'manual'
    ).length
  };
  
  res.json({
    assignments: assignments.rows,
    compliance,
    accessible_by: 'union_representative',
    generated_at: new Date().toISOString()
  });
});
```

---

## 9. Testing Strategy

### 9.1 Unit Tests

```javascript
// tests/unit/assignment-algorithm.test.js
const AssignmentAlgorithm = require('../../backend/services/assignment-service/src/algorithms/assignment');

describe('AssignmentAlgorithm', () => {
  const employees = [
    { id: 1, first_name: 'John', seniority_years: 15 },
    { id: 2, first_name: 'Jane', seniority_years: 10 },
    { id: 3, first_name: 'Bob', seniority_years: 5 }
  ];
  
  const tasks = [
    { id: 1, name: 'Welding', required_workers: 2 },
    { id: 2, name: 'Assembly', required_workers: 1 }
  ];
  
  const preferences = [
    { employee_id: 1, task_id: 1, preference_rank: 1 },
    { employee_id: 2, task_id: 1, preference_rank: 1 },
    { employee_id: 3, task_id: 2, preference_rank: 1 }
  ];
  
  test('should respect seniority order', async () => {
    const algo = new AssignmentAlgorithm(employees, tasks, preferences,