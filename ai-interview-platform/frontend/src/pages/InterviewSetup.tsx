import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';

const InterviewSetup: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [rounds, setRounds] = useState([{ type: 'Frontend Technical' }]);

  const addRound = () => {
    setRounds([...rounds, { type: 'Frontend Technical' }]);
  };

  const updateRound = (index: number, type: string) => {
    const newRounds = [...rounds];
    newRounds[index].type = type;
    setRounds(newRounds);
  };

  const handleStart = async () => {
    try {
      // Save the configured rounds to the backend
      await api.post(`/interview/${id}/configure`, {
        rounds: rounds,
      });

      // Navigate to the interview room
      navigate(`/interview/${id}/room`);
    } catch (error) {
      console.error('Failed to start interview', error);
      alert('Failed to start interview. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto bg-white rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold mb-6">Configure Interview</h1>
        
        <div className="space-y-4 mb-8">
          {rounds.map((round, index) => (
            <div key={index} className="flex items-center space-x-4">
              <span className="font-medium">Round {index + 1}:</span>
              <select
                value={round.type}
                onChange={(e) => updateRound(index, e.target.value)}
                className="border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option>Frontend Technical</option>
                <option>Backend Technical</option>
                <option>Full Stack</option>
                <option>DSA</option>
                <option>Hiring Manager</option>
              </select>
            </div>
          ))}
        </div>

        <div className="flex space-x-4">
          <button
            onClick={addRound}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
          >
            Add Round
          </button>
          <button
            onClick={handleStart}
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
          >
            Start Interview
          </button>
        </div>
      </div>
    </div>
  );
};

export default InterviewSetup;
