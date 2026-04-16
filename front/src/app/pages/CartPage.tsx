import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { ArrowLeft, Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import { useKeycloak } from '@react-keycloak/web';
import { useCart } from '../context/CartContext';
import { orderService } from '../../services/orderService';
import { orderItemService } from '../../services/orderItemService';
import { useAuth } from '../context/AuthContext';
import { productService } from '../../services/productService';

export function CartPage() {
  const navigate = useNavigate();
  const { keycloak } = useKeycloak();
  const { user } = useAuth();
  const { items: cartItems, updateQuantity, removeItem, clearCart } = useCart();
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const changeQuantity = (productId: number, delta: number) => {
    const item = cartItems.find((row) => row.productId === productId);
    if (!item) {
      return;
    }

    const nextQuantity = Math.max(1, item.quantity + delta);
    updateQuantity(productId, nextQuantity);
  };

  const deleteItem = (productId: number) => {
    removeItem(productId);
    toast.success('Item removed from cart');
  };

  const subtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cartItems],
  );
  const tax = subtotal * 0.1;
  const total = subtotal + tax;

  const handleCheckout = async () => {
    console.log('=== CHECKOUT DEBUT ===');
    const resolvedUserId = user?.id ?? keycloak.subject ?? keycloak.tokenParsed?.sub;

    if (!resolvedUserId) {
      toast.error('User session is not available. Please sign in again.');
      return;
    }

    if (cartItems.length === 0) {
      toast.error('Your cart is empty.');
      return;
    }

    setIsCheckingOut(true);

    try {
      console.log('1. Creation commande...');
      const orderPayload = {
        userId: String(resolvedUserId),
        totalPrice: Number(total.toFixed(2)),
        status: 'PENDING' as const,
      };
      console.log('[Checkout] Envoi commande:', orderPayload);

      const createdOrder = await orderService.create(
        orderPayload,
        keycloak.token,
      );
      console.log('2. Commande creee:', createdOrder);
      console.log('[Checkout] Commande creee:', createdOrder);

      const orderId = Number(createdOrder?.id ?? 0);
      if (!Number.isFinite(orderId) || orderId <= 0) {
        throw new Error('Order creation failed');
      }

      console.log('3. Creation OrderItems...');
      await Promise.all(
        cartItems.map((item) =>
          {
            const orderItemPayload = {
              quantity: item.quantity,
              price: item.price,
              order: { id: orderId },
              product: { id: item.productId },
            };

            console.log('[Checkout] Envoi OrderItem:', orderItemPayload);
            return orderItemService.create(orderItemPayload, keycloak.token);
          },
        ),
      );
      console.log('4. OrderItems crees');

      console.log('5. Vidage panier...');
      clearCart();
      console.log('6. Panier vide');

      console.log('7. Re-fetch des produits...');
      const products = await productService.getAll(keycloak.token);
      console.log('8. Produits recus:', products);

      toast.success('Order placed successfully!');
      console.log('=== CHECKOUT FIN ===');
      navigate('/marketplace');
    } catch (error) {
      console.error('[Checkout] Erreur checkout:', error);
      const message = error instanceof Error ? error.message : 'Checkout failed.';
      toast.error(message);
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Back Button */}
      <Link
        to="/marketplace"
        className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        Continue Shopping
      </Link>

      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Shopping Cart</h1>
        <p className="text-gray-600 mt-1">{cartItems.length} items in your cart</p>
      </div>

      {cartItems.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 shadow-sm border border-gray-200 text-center">
          <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Your cart is empty</h2>
          <p className="text-gray-600 mb-6">Add some products to get started!</p>
          <Link
            to="/marketplace"
            className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item) => (
              <div
                key={item.productId}
                className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200"
              >
                <div className="flex gap-6">
                  <div className="flex-1">
                    <p className="text-lg font-semibold text-gray-900">{item.name}</p>
                    <p className="text-sm text-gray-600 mt-1">Sold by: {item.sellerName}</p>
                    <p className="text-2xl font-bold text-indigo-600 mt-2">
                      ${item.price.toFixed(2)}
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-4">
                    <button
                      onClick={() => deleteItem(item.productId)}
                      className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-5 h-5 text-red-600" />
                    </button>
                    
                    <div className="flex items-center gap-3 bg-gray-50 rounded-lg px-3 py-2">
                      <button
                        onClick={() => changeQuantity(item.productId, -1)}
                        className="p-1 hover:bg-white rounded transition-colors"
                        disabled={item.quantity <= 1}
                      >
                        <Minus className="w-4 h-4 text-gray-600" />
                      </button>
                      <span className="w-8 text-center font-medium">{item.quantity}</span>
                      <button
                        onClick={() => changeQuantity(item.productId, 1)}
                        className="p-1 hover:bg-white rounded transition-colors"
                      >
                        <Plus className="w-4 h-4 text-gray-600" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200 sticky top-24">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Order Summary</h2>
              
              <div className="space-y-3 mb-6">
                <div className="flex items-center justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span className="font-medium">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between text-gray-600">
                  <span>Tax (10%)</span>
                  <span className="font-medium">${tax.toFixed(2)}</span>
                </div>
                <div className="pt-3 border-t border-gray-200">
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-semibold text-gray-900">Total</span>
                    <span className="text-2xl font-bold text-indigo-600">${total.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <button
                disabled={isCheckingOut || cartItems.length === 0}
                onClick={() => void handleCheckout()}
                className="w-full px-6 py-3.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium mb-3 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isCheckingOut ? 'Processing...' : 'Proceed to Checkout'}
              </button>
              
              <Link
                to="/marketplace"
                className="block text-center text-sm text-indigo-600 hover:text-indigo-700 font-medium"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
