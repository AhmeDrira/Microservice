import { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router';
import { ArrowLeft, ShoppingCart, Star, Store, AlertCircle } from 'lucide-react';
import { useKeycloak } from '@react-keycloak/web';
import { toast } from 'sonner';
import { productService, type Product } from '../../services/productService';
import { useCart } from '../context/CartContext';

function getMockRating(productId: number): number {
  return Number((4.5 + (productId % 5) * 0.1).toFixed(1));
}

function getMockSales(productId: number): number {
  return 80 + (productId % 11) * 37;
}

export function ProductDetailsPage() {
  const { id } = useParams();
  const productId = String(id ?? '');
  const { keycloak } = useKeycloak();
  const { addItem } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadProduct = async () => {
      if (!productId) {
        setLoading(false);
        setErrorMessage('Invalid product id.');
        return;
      }

      setLoading(true);
      setErrorMessage(null);

      try {
        const payload = await productService.getById(productId, keycloak.token);

        if (!cancelled) {
          if (!payload) {
            setErrorMessage('Product not found.');
          }
          setProduct(payload);
        }
      } catch (error) {
        if (!cancelled) {
          setErrorMessage(error instanceof Error ? error.message : 'Unable to fetch product details.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadProduct();

    return () => {
      cancelled = true;
    };
  }, [productId, keycloak.token]);

  const numericProductId = Number(product?.id ?? 0);

  const canAddToCart = useMemo(
    () => !!product && product.status === 'ACTIVE' && product.stockQuantity > 0,
    [product],
  );

  const handleAddToCart = () => {
    if (!product || !canAddToCart) {
      return;
    }

    const parsedProductId = Number(product.id);
    if (!Number.isFinite(parsedProductId) || parsedProductId <= 0) {
      toast.error('Invalid product id. Cannot add to cart.');
      return;
    }

    addItem({
      productId: parsedProductId,
      name: product.name,
      price: product.price,
      sellerName: product.sellerName,
    });
    toast.success('Product added to cart');
  };

  return (
    <div className="space-y-6">
      <Link
        to="/marketplace"
        className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        Back to Marketplace
      </Link>

      {loading && (
        <div className="bg-white rounded-2xl p-8 border border-gray-200 text-gray-600">Loading product...</div>
      )}

      {!loading && errorMessage && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-red-700 flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          {errorMessage}
        </div>
      )}

      {!loading && !errorMessage && product && (
        <>
          <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-200">
            <div className="grid md:grid-cols-2 gap-8 p-8">
              <div className="rounded-xl bg-gradient-to-r from-indigo-100 via-cyan-50 to-emerald-100 min-h-[280px] flex items-center justify-center">
                <Store className="w-20 h-20 text-indigo-500" />
              </div>

              <div>
                <div className="mb-6">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="flex items-center gap-1">
                      <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                      <span className="font-semibold">{getMockRating(Number.isFinite(numericProductId) ? numericProductId : 0)}</span>
                    </div>
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-600">{getMockSales(Number.isFinite(numericProductId) ? numericProductId : 0)} sold</span>
                  </div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-3">{product.name}</h1>
                  <p className="text-lg text-gray-600">{product.description}</p>
                </div>

                <div className="mb-6 pb-6 border-b border-gray-200 space-y-2">
                  <span className="text-4xl font-bold text-indigo-600">${product.price.toFixed(2)}</span>
                  <p className="text-sm text-gray-600">Category: {product.category}</p>
                  <p className="text-sm text-gray-600">Sold by: {product.sellerName}</p>
                  <p className="text-sm text-gray-600">
                    {product.stockQuantity > 0 ? (
                      <span className="text-green-600 font-medium">In stock ({product.stockQuantity} available)</span>
                    ) : (
                      <span className="text-red-600 font-medium">Out of stock</span>
                    )}
                  </p>
                </div>

                <button
                  disabled={!canAddToCart}
                  onClick={handleAddToCart}
                  className="w-full px-6 py-3.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <ShoppingCart className="w-5 h-5" />
                  Add to Cart
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Description</h2>
            <p className="text-gray-600 leading-relaxed">{product.description}</p>
          </div>
        </>
      )}
    </div>
  );
}
