'use client';

import { useState } from 'react';
import { type ILink } from '@/models';

interface PollMiniPageProps {
  link: ILink;
  config?: any;
}

interface PollOption {
  id: string;
  text: string;
  votes: number;
}

export default function PollMiniPage({ link, config }: PollMiniPageProps) {
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [hasVoted, setHasVoted] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Default poll data (in a real app, this would come from the config or database)
  const pollData = config?.poll || {
    question: 'What do you think about this content?',
    options: [
      { id: '1', text: 'Very helpful', votes: 0 },
      { id: '2', text: 'Somewhat helpful', votes: 0 },
      { id: '3', text: 'Not helpful', votes: 0 },
    ],
    allowMultiple: false,
    showResults: true
  };

  const [pollOptions, setPollOptions] = useState<PollOption[]>(pollData.options);

  const handleVote = async () => {
    if (!selectedOption || hasVoted || loading) return;

    setLoading(true);
    
    try {
      // In a real app, this would be an API call
      await new Promise(resolve => setTimeout(resolve, 500)); // Simulate API call
      
      // Update vote count
      setPollOptions(prev => prev.map(option =>
        option.id === selectedOption
          ? { ...option, votes: option.votes + 1 }
          : option
      ));
      
      setHasVoted(true);
    } catch (error) {
      console.error('Error submitting vote:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalVotes = pollOptions.reduce((sum, option) => sum + option.votes, 0);

  return (
    <div className="space-y-6">
      {/* Poll Header */}
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Quick Poll</h1>
        <p className="text-gray-600">Your feedback helps us improve!</p>
      </div>

      {/* Poll Question */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">
          {pollData.question}
        </h2>

        <div className="space-y-3">
          {pollOptions.map((option) => {
            const percentage = totalVotes > 0 ? (option.votes / totalVotes) * 100 : 0;
            const isSelected = selectedOption === option.id;
            
            return (
              <div key={option.id} className="relative">
                {!hasVoted ? (
                  <label className="flex items-center space-x-3 p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                    <input
                      type={pollData.allowMultiple ? 'checkbox' : 'radio'}
                      name="poll-option"
                      value={option.id}
                      checked={isSelected}
                      onChange={(e) => setSelectedOption(e.target.value)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                    />
                    <span className="text-gray-900">{option.text}</span>
                  </label>
                ) : (
                  <div className="relative p-3 border border-gray-300 rounded-lg overflow-hidden">
                    {/* Progress bar background */}
                    <div 
                      className="absolute inset-0 bg-blue-100 transition-all duration-500 ease-out"
                      style={{ width: `${percentage}%` }}
                    />
                    
                    {/* Content */}
                    <div className="relative flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        {isSelected && (
                          <svg className="h-5 w-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                        <span className="text-gray-900 font-medium">{option.text}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-600">{option.votes} votes</span>
                        <span className="text-sm font-semibold text-gray-900">
                          {percentage.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {!hasVoted && (
          <div className="mt-6">
            <button
              onClick={handleVote}
              disabled={!selectedOption || loading}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              {loading ? 'Submitting...' : 'Vote'}
            </button>
          </div>
        )}

        {hasVoted && (
          <div className="mt-6 text-center">
            <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
              <svg className="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Thank you for voting!
            </div>
            <p className="text-sm text-gray-600 mt-2">
              Total votes: {totalVotes}
            </p>
          </div>
        )}
      </div>

      {/* Continue to Original Link */}
      <div className="text-center">
        <a
          href={link.target}
          className="inline-block bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700 transition-colors"
          target="_blank"
          rel="noopener noreferrer"
        >
          Continue to Content
        </a>
      </div>
    </div>
  );
}