'use client';

export default function AdminDashboard() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
      <div className="grid grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Pending Review', value: '143' },
          { label: 'Approved Today', value: '12,450' },
          { label: 'Reports', value: '89' },
          { label: 'MAU', value: '50K' },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
            <div className="text-2xl font-bold">{s.value}</div>
            <div className="text-sm text-gray-500">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-semibold mb-4">Platform Overview</h2>
        <div className="grid grid-cols-2 gap-6 text-sm">
          <div>
            <p className="text-gray-500 mb-1">Active Hotspots</p>
            <p className="text-xl font-bold">2,847</p>
          </div>
          <div>
            <p className="text-gray-500 mb-1">Content Uploaded (24h)</p>
            <p className="text-xl font-bold">8,231</p>
          </div>
          <div>
            <p className="text-gray-500 mb-1">API Requests/min</p>
            <p className="text-xl font-bold">12.4K</p>
          </div>
          <div>
            <p className="text-gray-500 mb-1">Avg Response Time</p>
            <p className="text-xl font-bold">187ms</p>
          </div>
        </div>
      </div>
    </div>
  );
}
