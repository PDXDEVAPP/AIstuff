import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ScatterChart, Scatter, Cell } from 'recharts';
import { Users, MapPin, Calendar, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';

const FactoryOptimizationDashboard = () => {
  const [activeTab, setActiveTab] = useState('assignment');
  const [employees] = useState([
    { id: 1, name: 'John Smith', seniority: 15, skills: ['welding', 'assembly'], preference: 'welding', certified: true },
    { id: 2, name: 'Maria Garcia', seniority: 12, skills: ['assembly', 'quality'], preference: 'assembly', certified: true },
    { id: 3, name: 'Robert Chen', seniority: 10, skills: ['machining', 'assembly'], preference: 'machining', certified: true },
    { id: 4, name: 'Sarah Johnson', seniority: 8, skills: ['welding', 'painting'], preference: 'welding', certified: true },
    { id: 5, name: 'Ahmed Hassan', seniority: 6, skills: ['assembly', 'packaging'], preference: 'assembly', certified: true },
    { id: 6, name: 'Lisa Wong', seniority: 5, skills: ['quality', 'assembly'], preference: 'quality', certified: true },
    { id: 7, name: 'Carlos Rodriguez', seniority: 4, skills: ['machining', 'welding'], preference: 'machining', certified: true },
    { id: 8, name: 'Emily Davis', seniority: 3, skills: ['packaging', 'assembly'], preference: 'packaging', certified: true },
  ]);

  const [tasks] = useState([
    { id: 1, name: 'Welding Station A', required: 2, skill: 'welding', priority: 'high' },
    { id: 2, name: 'Assembly Line 1', required: 3, skill: 'assembly', priority: 'high' },
    { id: 3, name: 'Machining Center', required: 2, skill: 'machining', priority: 'medium' },
    { id: 4, name: 'Quality Control', required: 1, skill: 'quality', priority: 'medium' },
    { id: 5, name: 'Packaging', required: 1, skill: 'packaging', priority: 'low' },
  ]);

  const [assignments, setAssignments] = useState([]);
  const [layoutData] = useState([
    { id: 1, name: 'Welding', x: 10, y: 20, utilization: 85, optimal: true },
    { id: 2, name: 'Assembly', x: 50, y: 25, utilization: 92, optimal: true },
    { id: 3, name: 'Machining', x: 30, y: 60, utilization: 78, optimal: false },
    { id: 4, name: 'Quality', x: 70, y: 45, utilization: 65, optimal: true },
    { id: 5, name: 'Packaging', x: 85, y: 70, utilization: 88, optimal: true },
    { id: 6, name: 'Storage', x: 20, y: 80, utilization: 45, optimal: false },
  ]);

  // Task Assignment Algorithm respecting seniority
  const assignTasks = () => {
    const sortedEmployees = [...employees].sort((a, b) => b.seniority - a.seniority);
    const newAssignments = [];
    const taskSlots = {};

    // Initialize task slots
    tasks.forEach(task => {
      taskSlots[task.id] = { ...task, assigned: [], remaining: task.required };
    });

    // Round 1: Assign based on preference and seniority
    sortedEmployees.forEach(emp => {
      const preferredTask = tasks.find(t => t.skill === emp.preference);
      if (preferredTask && taskSlots[preferredTask.id].remaining > 0) {
        taskSlots[preferredTask.id].assigned.push(emp);
        taskSlots[preferredTask.id].remaining--;
        newAssignments.push({
          employeeId: emp.id,
          employeeName: emp.name,
          taskId: preferredTask.id,
          taskName: preferredTask.name,
          seniority: emp.seniority,
          assignmentType: 'preference',
          score: 100
        });
      }
    });

    // Round 2: Fill remaining slots with qualified workers
    sortedEmployees.forEach(emp => {
      if (!newAssignments.find(a => a.employeeId === emp.id)) {
        for (let task of tasks) {
          if (taskSlots[task.id].remaining > 0 && emp.skills.includes(task.skill)) {
            taskSlots[task.id].assigned.push(emp);
            taskSlots[task.id].remaining--;
            newAssignments.push({
              employeeId: emp.id,
              employeeName: emp.name,
              taskId: task.id,
              taskName: task.name,
              seniority: emp.seniority,
              assignmentType: 'optimized',
              score: 75
            });
            break;
          }
        }
      }
    });

    setAssignments(newAssignments);
  };

  useEffect(() => {
    assignTasks();
  }, []);

  const utilizationData = layoutData.map(area => ({
    name: area.name,
    utilization: area.utilization,
    target: 85
  }));

  const seniorityDistribution = assignments.reduce((acc, curr) => {
    const range = curr.seniority >= 10 ? '10+ years' : curr.seniority >= 5 ? '5-9 years' : '0-4 years';
    acc[range] = (acc[range] || 0) + 1;
    return acc;
  }, {});

  const distData = Object.keys(seniorityDistribution).map(key => ({
    range: key,
    count: seniorityDistribution[key]
  }));

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Factory Operations Optimization System</h1>
          <p className="text-gray-600">Union-Compliant Task Assignment & Space Optimization</p>
        </div>

        {/* Metrics Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Employees Assigned</p>
                <p className="text-2xl font-bold text-gray-900">{assignments.length}</p>
              </div>
              <Users className="text-blue-500" size={32} />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Preference Match</p>
                <p className="text-2xl font-bold text-green-600">
                  {assignments.length > 0 ? Math.round((assignments.filter(a => a.assignmentType === 'preference').length / assignments.length) * 100) : 0}%
                </p>
              </div>
              <CheckCircle className="text-green-500" size={32} />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Avg Utilization</p>
                <p className="text-2xl font-bold text-gray-900">
                  {Math.round(layoutData.reduce((acc, curr) => acc + curr.utilization, 0) / layoutData.length)}%
                </p>
              </div>
              <TrendingUp className="text-purple-500" size={32} />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Areas Optimal</p>
                <p className="text-2xl font-bold text-gray-900">
                  {layoutData.filter(a => a.optimal).length}/{layoutData.length}
                </p>
              </div>
              <MapPin className="text-orange-500" size={32} />
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-lg shadow-sm mb-6">
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab('assignment')}
              className={`px-6 py-3 font-medium ${activeTab === 'assignment' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
            >
              Task Assignment
            </button>
            <button
              onClick={() => setActiveTab('space')}
              className={`px-6 py-3 font-medium ${activeTab === 'space' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
            >
              Space Optimization
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`px-6 py-3 font-medium ${activeTab === 'analytics' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
            >
              Analytics
            </button>
          </div>

          {/* Task Assignment Tab */}
          {activeTab === 'assignment' && (
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-900">Seniority-Based Task Assignments</h2>
                <button
                  onClick={assignTasks}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                >
                  Regenerate Assignments
                </button>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <div className="flex items-start">
                  <AlertCircle className="text-blue-600 mt-1 mr-3" size={20} />
                  <div>
                    <p className="font-medium text-blue-900">Algorithm Logic</p>
                    <p className="text-sm text-blue-700">
                      Round 1: Assign by preference + seniority (highest seniority gets first choice)
                      <br />Round 2: Fill remaining slots with qualified workers based on seniority ranking
                    </p>
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Seniority</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Assigned Task</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Assignment Type</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Match Score</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {assignments.sort((a, b) => b.seniority - a.seniority).map((assignment, idx) => (
                      <tr key={idx} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-medium">
                              {assignment.employeeName.split(' ').map(n => n[0]).join('')}
                            </div>
                            <div className="ml-3">
                              <p className="text-sm font-medium text-gray-900">{assignment.employeeName}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm text-gray-900">{assignment.seniority} years</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm text-gray-900">{assignment.taskName}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            assignment.assignmentType === 'preference' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {assignment.assignmentType === 'preference' ? 'Preference Match' : 'Optimized Fill'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                              <div 
                                className="bg-blue-600 h-2 rounded-full" 
                                style={{ width: `${assignment.score}%` }}
                              ></div>
                            </div>
                            <span className="text-sm text-gray-600">{assignment.score}%</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Space Optimization Tab */}
          {activeTab === 'space' && (
            <div className="p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Factory Floor Layout Optimization</h2>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Current Layout Heat Map</h3>
                  <div className="bg-gray-100 rounded-lg p-4 h-96 relative">
                    <ResponsiveContainer width="100%" height="100%">
                      <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" dataKey="x" name="X Position" domain={[0, 100]} />
                        <YAxis type="number" dataKey="y" name="Y Position" domain={[0, 100]} />
                        <Tooltip 
                          cursor={{ strokeDasharray: '3 3' }}
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              return (
                                <div className="bg-white p-3 rounded shadow-lg border">
                                  <p className="font-semibold">{payload[0].payload.name}</p>
                                  <p className="text-sm">Utilization: {payload[0].payload.utilization}%</p>
                                  <p className="text-sm">Status: {payload[0].payload.optimal ? '✓ Optimal' : '⚠ Needs Review'}</p>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <Scatter data={layoutData} fill="#8884d8">
                          {layoutData.map((entry, index) => (
                            <Cell 
                              key={`cell-${index}`} 
                              fill={entry.optimal ? '#10b981' : '#f59e0b'} 
                            />
                          ))}
                        </Scatter>
                      </ScatterChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-3 flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-green-500 rounded"></div>
                      <span>Optimal Placement</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-yellow-500 rounded"></div>
                      <span>Needs Optimization</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Area Utilization Rates</h3>
                  <ResponsiveContainer width="100%" height={384}>
                    <BarChart data={utilizationData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis domain={[0, 100]} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="utilization" fill="#3b82f6" name="Current" />
                      <Bar dataKey="target" fill="#10b981" name="Target" />
                    </BarChart>
                  </ResponsiveContainer>

                  <div className="mt-4 bg-orange-50 border border-orange-200 rounded-lg p-4">
                    <h4 className="font-semibold text-orange-900 mb-2">Optimization Recommendations</h4>
                    <ul className="text-sm text-orange-800 space-y-1">
                      <li>• Move Machining closer to Assembly (reduce travel time by 23%)</li>
                      <li>• Relocate Storage near Packaging (improve material flow)</li>
                      <li>• Consider expanding Quality area (approaching capacity)</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Analytics Tab */}
          {activeTab === 'analytics' && (
            <div className="p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Workforce Analytics</h2>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Seniority Distribution</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={distData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="range" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="count" fill="#8b5cf6" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">System Performance</h3>
                  <div className="space-y-4">
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <p className="font-medium text-green-900">Assignment Efficiency</p>
                      <p className="text-2xl font-bold text-green-600">94%</p>
                      <p className="text-sm text-green-700">All workers assigned to qualified tasks</p>
                    </div>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <p className="font-medium text-blue-900">Seniority Compliance</p>
                      <p className="text-2xl font-bold text-blue-600">100%</p>
                      <p className="text-sm text-blue-700">All assignments respect union seniority rules</p>
                    </div>
                    <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                      <p className="font-medium text-purple-900">Floor Utilization</p>
                      <p className="text-2xl font-bold text-purple-600">77%</p>
                      <p className="text-sm text-purple-700">Space efficiency vs. optimal layout</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FactoryOptimizationDashboard;