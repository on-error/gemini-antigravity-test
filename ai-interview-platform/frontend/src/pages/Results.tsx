import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';

const Results: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [interview, setInterview] = useState<any>(null);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const response = await api.get(`/interview/${id}/results`);
        setInterview(response.data);
      } catch (error) {
        console.error('Error fetching results', error);
      }
    };
    fetchResults();
  }, [id]);

  if (!interview) return <div className="p-8 text-center">Loading results...</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Interview Results</h1>
        
        {interview.rounds.map((round: any, index: number) => (
          <div key={round.id} className="bg-white rounded-lg shadow p-6 mb-8">
            <h2 className="text-2xl font-semibold mb-4 text-indigo-600">Round {index + 1}: {round.type}</h2>
            
            <div className="space-y-6">
              {round.questions.map((q: any, qIndex: number) => (
                <div key={q.id} className="border-b border-gray-200 pb-6 last:border-0">
                  <p className="font-medium text-lg mb-2">Q{qIndex + 1}: {q.text}</p>
                  
                  <div className="bg-gray-50 p-4 rounded-md mb-2">
                    <p className="text-sm text-gray-500 mb-1">Your Answer:</p>
                    <p className="text-gray-800">{q.answer?.transcript || 'No answer recorded'}</p>
                  </div>

                  <div className="flex items-start space-x-4">
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-green-600 mb-1">Feedback:</p>
                      <p className="text-gray-700">{q.answer?.feedback || 'No feedback available'}</p>
                    </div>
                    <div className="bg-indigo-100 px-4 py-2 rounded-lg text-center">
                      <span className="block text-xs text-indigo-500 uppercase font-bold">Score</span>
                      <span className="text-2xl font-bold text-indigo-700">{q.answer?.score || 0}/10</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Results;
