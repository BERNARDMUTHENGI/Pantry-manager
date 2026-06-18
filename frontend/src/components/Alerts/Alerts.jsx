import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { AlertTriangle, Clock, Package, X } from 'lucide-react';
import toast from 'react-hot-toast';

const Alerts = () => {
  const [expiringItems, setExpiringItems] = useState([]);
  const [lowStockItems, setLowStockItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      const [expiringRes, lowStockRes] = await Promise.all([
        API.get('/items/expiring'),
        API.get('/items/low-stock')
      ]);
      setExpiringItems(expiringRes.data);
      setLowStockItems(lowStockRes.data);
    } catch (error) {
      toast.error('Failed to fetch alerts');
    } finally {
      setLoading(false);
    }
  };

  const dismissAlert = (id, type) => {
    if (type === 'expiring') {
      setExpiringItems(expiringItems.filter(item => item._id !== id));
    } else {
      setLowStockItems(lowStockItems.filter(item => item._id !== id));
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-500">Loading alerts...</div>
      </div>
    );
  }

  const totalAlerts = expiringItems.length + lowStockItems.length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Alerts</h1>
      
      {totalAlerts === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <div className="text-green-500 text-6xl mb-4">✅</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">All Clear!</h3>
          <p className="text-gray-600">No expiring or low stock items at the moment.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {expiringItems.length > 0 && (
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="bg-yellow-50 px-6 py-4 border-b border-yellow-200">
                <h2 className="text-lg font-semibold text-yellow-800 flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Expiring Soon ({expiringItems.length})
                </h2>
              </div>
              <ul className="divide-y divide-gray-200">
                {expiringItems.map(item => {
                  const daysUntilExpiry = Math.ceil(
                    (new Date(item.expirationDate) - new Date()) / (1000 * 60 * 60 * 24)
                  );
                  return (
                    <li key={item._id} className="px-6 py-4 flex justify-between items-center hover:bg-gray-50">
                      <div>
                        <p className="font-medium text-gray-900">{item.name}</p>
                        <p className="text-sm text-gray-500">
                          Expires in {daysUntilExpiry} days • {item.quantity} {item.unit}
                        </p>
                      </div>
                      <button
                        onClick={() => dismissAlert(item._id, 'expiring')}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {lowStockItems.length > 0 && (
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="bg-red-50 px-6 py-4 border-b border-red-200">
                <h2 className="text-lg font-semibold text-red-800 flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Low Stock ({lowStockItems.length})
                </h2>
              </div>
              <ul className="divide-y divide-gray-200">
                {lowStockItems.map(item => (
                  <li key={item._id} className="px-6 py-4 flex justify-between items-center hover:bg-gray-50">
                    <div>
                      <p className="font-medium text-gray-900">{item.name}</p>
                      <p className="text-sm text-gray-500">
                        Only {item.quantity} {item.unit} remaining (threshold: {item.lowStockThreshold})
                      </p>
                    </div>
                    <button
                      onClick={() => dismissAlert(item._id, 'low-stock')}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Alerts;