'use client';

import { useState } from 'react';
import { Check, X, AlertTriangle } from 'lucide-react';

export default function ModerationPage() {
  const [queue] = useState([
    { id: '1', title: 'Times Square NYE', type: 'video', score: 0.65, status: 'pending' },
    { id: '2', title: 'Beach party Cancun', type: 'photo', score: 0.92, status: 'pending' },
    { id: '3', title: 'Protest march', type: 'video', score: 0.45, status: 'pending' },
    { id: '4', title: 'Concert crowd', type: 'photo', score: 0.78, status: 'pending' },
  ]);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Moderation Queue</h1>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left p-3 font-medium text-gray-500">Content</th>
              <th className="text-left p-3 font-medium text-gray-500">Type</th>
              <th className="text-left p-3 font-medium text-gray-500">AI Score</th>
              <th className="text-left p-3 font-medium text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody>
            {queue.map((item) => (
              <tr key={item.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="p-3 font-medium">{item.title}</td>
                <td className="p-3 text-gray-500">{item.type}</td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    item.score >= 0.7 ? 'bg-green-100 text-green-700' :
                    item.score >= 0.4 ? 'bg-yellow-100 text-yellow-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {item.score.toFixed(2)}
                  </span>
                </td>
                <td className="p-3">
                  {item.status === 'pending' ? (
                    <div className="flex gap-1">
                      <button className="p-1.5 bg-green-50 text-green-600 rounded-lg hover:bg-green-100">
                        <Check className="w-4 h-4" />
                      </button>
                      <button className="p-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100">
                        <X className="w-4 h-4" />
                      </button>
                      <button className="p-1.5 bg-yellow-50 text-yellow-600 rounded-lg hover:bg-yellow-100">
                        <AlertTriangle className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <span className="text-gray-400 text-xs">{item.status}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
