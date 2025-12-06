import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { Mic, Square, AlertCircle, Play } from 'lucide-react';

const InterviewRoom: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [currentQuestion, setCurrentQuestion] = useState<string>('');
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  
  // Speech Recognition Setup
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Initialize Speech Recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;

      recognitionRef.current.onresult = (event: any) => {
        let interimTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            setTranscript((prev) => prev + event.results[i][0].transcript + ' ');
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        if (event.error === 'not-allowed') {
            setError('Microphone access denied. Please allow microphone access.');
        } else {
            // Ignore 'no-speech' error as it just means silence
            if (event.error !== 'no-speech') {
                 setError(`Speech recognition error: ${event.error}`);
            }
        }
        setIsRecording(false);
      };
      
      recognitionRef.current.onend = () => {
          setIsRecording(false);
      };

    } else {
      setError('Speech recognition is not supported in this browser. Please use Chrome or Edge.');
    }

    return () => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
        }
        window.speechSynthesis.cancel();
    };
  }, []);

  const startInterview = async () => {
    try {
      setHasStarted(true);
      setError(null);
      const interviewRes = await api.get(`/interview/${id}/results`);
      const rounds = interviewRes.data.rounds;
      
      if (rounds && rounds.length > 0) {
        const roundId = rounds[0].id;
        const questionsRes = await api.post('/interview/round/start', { roundId });
        setQuestions(questionsRes.data);
        if (questionsRes.data.length > 0) {
          const firstQuestion = questionsRes.data[0].text;
          setCurrentQuestion(firstQuestion);
          speak(firstQuestion);
        }
      } else {
          setError("No interview rounds found. Please contact support.");
      }
    } catch (error) {
      console.error('Error starting round', error);
      setError('Failed to start interview round. Please check your connection.');
      setHasStarted(false);
    }
  };

  const speak = (text: string) => {
    window.speechSynthesis.cancel(); // Stop any previous speech
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Select a better voice if available
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => v.name.includes('Google US English') || v.name.includes('Samantha'));
    if (preferredVoice) utterance.voice = preferredVoice;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = (e) => {
        console.error("Speech synthesis error", e);
        setIsSpeaking(false);
    };

    window.speechSynthesis.speak(utterance);
  };

  const toggleRecording = () => {
    if (!recognitionRef.current) {
        setError("Speech recognition not initialized.");
        return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
    } else {
      setTranscript('');
      setError(null);
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (e) {
          console.error("Error starting recognition", e);
      }
    }
  };

  const submitAnswer = async () => {
    if (!questions[currentQuestionIndex]) return;
    
    // Stop recording if active
    if (isRecording && recognitionRef.current) {
        recognitionRef.current.stop();
    }

    try {
      await api.post('/interview/answer', {
        questionId: questions[currentQuestionIndex].id,
        answerText: transcript,
      });

      // Move to next question
      const nextIndex = currentQuestionIndex + 1;
      if (nextIndex < questions.length) {
        setCurrentQuestionIndex(nextIndex);
        const nextQuestion = questions[nextIndex].text;
        setCurrentQuestion(nextQuestion);
        setTranscript('');
        speak(nextQuestion);
      } else {
        // Finish interview
        navigate(`/results/${id}`);
      }
    } catch (error) {
      console.error('Error submitting answer', error);
      setError('Failed to submit answer. Please try again.');
    }
  };

  if (!hasStarted) {
      return (
        <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-8">
            <div className="max-w-md w-full text-center space-y-8">
                <h1 className="text-4xl font-bold text-indigo-400">Ready for your Interview?</h1>
                <p className="text-gray-300 text-lg">
                    Ensure your microphone is enabled. The AI interviewer will speak the questions.
                </p>
                <button
                    onClick={startInterview}
                    className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 rounded-lg font-bold text-xl transition-all flex items-center justify-center gap-2"
                >
                    <Play className="h-6 w-6" /> Start Interview
                </button>
                {error && (
                    <div className="text-red-400 bg-red-900/20 p-4 rounded-lg">
                        {error}
                    </div>
                )}
            </div>
        </div>
      );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-8">
      <div className="max-w-4xl w-full space-y-12 text-center">
        
        {/* Error Display */}
        {error && (
            <div className="bg-red-500/10 border border-red-500 text-red-500 p-4 rounded-lg flex items-center justify-center gap-2">
                <AlertCircle className="h-5 w-5" />
                <span>{error}</span>
            </div>
        )}

        {/* AI Avatar / Visualizer Placeholder */}
        <div className="relative w-32 h-32 mx-auto">
          <div className={`absolute inset-0 bg-indigo-500 rounded-full opacity-75 animate-ping ${isSpeaking ? 'duration-1000' : 'hidden'}`}></div>
          <div className={`relative w-32 h-32 bg-indigo-600 rounded-full flex items-center justify-center border-4 ${isSpeaking ? 'border-indigo-300' : 'border-indigo-400'}`}>
            <Mic className="h-12 w-12 text-white" />
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-2xl font-light text-indigo-200">AI Interviewer</h2>
          {/* Show question text but maybe smaller or less prominent if user wants "real" feel */}
          <p className="text-3xl font-semibold leading-relaxed transition-opacity duration-500">
              {currentQuestion || "..."}
          </p>
        </div>

        <div className="bg-gray-800 p-6 rounded-lg min-h-[150px] text-left">
          <p className="text-gray-400 text-sm mb-2">Your Answer:</p>
          <p className="text-lg">{transcript || (isRecording ? "Listening..." : "Click microphone to start answering...")}</p>
        </div>

        <div className="flex justify-center space-x-6">
          <button
            onClick={toggleRecording}
            disabled={!!error && !recognitionRef.current}
            className={`p-6 rounded-full transition-all ${
              isRecording ? 'bg-red-600 hover:bg-red-700' : 'bg-indigo-600 hover:bg-indigo-700'
            } ${(!recognitionRef.current && !error) ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {isRecording ? <Square className="h-8 w-8" /> : <Mic className="h-8 w-8" />}
          </button>
          
          {!isRecording && transcript && (
            <button
              onClick={submitAnswer}
              className="px-8 py-4 bg-green-600 hover:bg-green-700 rounded-full font-bold text-lg transition-all"
            >
              Submit Answer
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default InterviewRoom;
