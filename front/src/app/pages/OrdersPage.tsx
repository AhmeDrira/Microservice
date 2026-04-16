import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, Package, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { useKeycloak } from '@react-keycloak/web';
import { useAuth } from '../context/AuthContext';
import { orderService, type Order } from '../../services/orderService';

const statusColors: Record<string, string> = {
  PENDING: 'bg-amber-100 text-amber-700',
  COMPLETED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
};

export function OrdersPage() {
  const { user } = useAuth();
  const { keycloak } = useKeycloak();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const resolvedUserId = user?.id ?? keycloak.subject ?? keycloak.tokenParsed?.sub;

    const loadOrders = async () => {
      if (!resolvedUserId) {
        console.log('[Orders] Aucun userId disponible pour charger les commandes.');
        setOrders([]);
        setLoading(false);
        return;
      }

      console.log('[Orders] Recuperation commandes pour userId:', resolvedUserId);

      setLoading(true);
      setErrorMessage(null);

      try {
        const payload = await orderService.getByUser(String(resolvedUserId), keycloak.token);
        console.log('[Orders] Commandes recues:', payload);

        if (!cancelled) {
          setOrders((currentOrders) => {
            if (payload.length === 0 && currentOrders.length > 0) {
              console.warn('[Orders] API returned empty list, preserving current orders state.');
              return currentOrders;
            }

            return payload;
          });
        }
      } catch (error) {
        if (!cancelled) {
          console.error('[Orders] Erreur chargement commandes:', error);
          setErrorMessage(error instanceof Error ? error.message : 'Unable to fetch orders.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadOrders();

    return () => {
      cancelled = true;
    };
  }, [user?.id, keycloak.subject, keycloak.tokenParsed, keycloak.token]);

  const sortedOrders = useMemo(
    () => [...orders].sort((a, b) => new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime()),
    [orders],
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <Link
        to="/marketplace"
        className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        Back to Marketplace
      </Link>

      <div>
        <h1 className="text-3xl font-bold text-gray-900">My Orders</h1>
        <p className="text-gray-600 mt-1">View and manage your purchase history</p>
      </div>

      {loading && (
        <div className="bg-white rounded-2xl p-8 border border-gray-200 text-gray-600">Loading orders...</div>
      )}

      {!loading && errorMessage && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-red-700 flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          {errorMessage}
        </div>
      )}

      {!loading && !errorMessage && sortedOrders.length > 0 && (
      <div className="space-y-4">
        {sortedOrders.map((order) => (
          <div
            key={order.id}
            className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-200"
          >
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <div>
                    <p className="text-sm text-gray-600">Order ID</p>
                    <p className="font-semibold text-gray-900">#{order.id}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Date</p>
                    <p className="font-semibold text-gray-900">
                      {order.createdAt ? format(new Date(order.createdAt), 'MMM dd, yyyy') : '-'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Total</p>
                    <p className="font-semibold text-indigo-600">${order.totalPrice.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Items</p>
                    <p className="font-semibold text-gray-900">{order.itemsCount ?? 0}</p>
                  </div>
                </div>
                <span className={`px-4 py-2 rounded-full text-sm font-medium ${statusColors[order.status] ?? 'bg-gray-100 text-gray-700'}`}>
                  {order.status}
                </span>
              </div>
            </div>

            <div className="p-6 text-sm text-gray-600">
              Order history loaded from the real Marketplace API.
            </div>
          </div>
        ))}
      </div>
      )}

      {!loading && !errorMessage && sortedOrders.length === 0 && (
        <div className="bg-white rounded-2xl p-12 shadow-sm border border-gray-200 text-center">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">No orders yet</h2>
          <p className="text-gray-600 mb-6">Start shopping to see your orders here!</p>
          <Link
            to="/marketplace"
            className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium"
          >
            Browse Products
          </Link>
        </div>
      )}
    </div>
  );
}
