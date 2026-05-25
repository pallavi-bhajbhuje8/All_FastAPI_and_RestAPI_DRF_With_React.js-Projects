// src/components/layout/RightPanel.jsx
import React, { useState, useEffect } from 'react';

const RightPanel = () => {
  const [hashtags, setHashtags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchHashtags = async () => {
      try {
        setLoading(true);
        
        // Get token from localStorage
        const token = localStorage.getItem('access_token') 
                   || localStorage.getItem('token');
        
        const response = await fetch('/api/hashtags/trending/', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        setHashtags(data);
      } catch (err) {
        setError(err.message);
        console.error('Failed to fetch trending hashtags:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHashtags();
  }, []);

  if (loading) return <div className="p-4">Loading trending topics...</div>;
  if (error) return <div className="p-4 text-red-500">Error: {error}</div>;

  return (
    <div className="right-panel p-4">
      <h3 className="font-bold text-lg mb-3">Trending Hashtags</h3>
      {hashtags.length === 0 ? (
        <p className="text-gray-500">No trending hashtags</p>
      ) : (
        hashtags.map((tag) => (
          <div key={tag.id || tag.name} className="mb-2 cursor-pointer hover:bg-gray-100 p-2 rounded">
            <span className="font-semibold">#{tag.name}</span>
            {tag.count && (
              <span className="text-gray-500 text-sm ml-2">{tag.count} posts</span>
            )}
          </div>
        ))
      )}
    </div>
  );
};

export default RightPanel;