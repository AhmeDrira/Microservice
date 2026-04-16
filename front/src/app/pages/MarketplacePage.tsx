import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { ShoppingCart, Star, Package, Search, Store, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { useKeycloak } from '@react-keycloak/web';
import { productService, type Product } from '../../services/productService';
import { useCart } from '../context/CartContext';

function getMockRating(productId: number): number {
  return Number((4.5 + (productId % 5) * 0.1).toFixed(1));
}

function getMockSales(productId: number): number {
  return 80 + (productId % 11) * 37;
}

function toNumericProductId(id: string): number {
  const parsed = Number(id);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function MarketplacePage() {
  const { keycloak } = useKeycloak();
  const { addItem, itemsCount } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  useEffect(() => {
    let cancelled = false;

    const loadProducts = async () => {
      setLoading(true);
      setErrorMessage(null);

      try {
        const allProducts = await productService.getAll(keycloak.token);
        console.log('[Marketplace] Tous les produits recus:', allProducts);

        if (!cancelled) {
          setProducts((currentProducts) => {
            if (allProducts.length === 0 && currentProducts.length > 0) {
              console.warn('[Marketplace] API returned empty list, preserving current products state.');
              return currentProducts;
            }

            return allProducts;
          });
        }
      } catch (error) {
        if (!cancelled) {
          console.error('[Marketplace] Erreur chargement produits:', error);
          const message = error instanceof Error ? error.message : 'Unable to fetch products.';
          setErrorMessage(message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadProducts();

    return () => {
      cancelled = true;
    };
  }, [keycloak.token]);

  const visibleProducts = useMemo(() => {
    const base = products.filter((product) => product.status === 'ACTIVE' && product.stockQuantity > 0);
    console.log('[Marketplace] Produits ACTIFS avec stock:', base);

    return base.filter((product) => {
      const matchesCategory = selectedCategory === 'ALL' || product.category === selectedCategory;
      const normalized = `${product.name} ${product.description} ${product.sellerName}`.toLowerCase();
      const matchesSearch = normalized.includes(searchTerm.trim().toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [products, searchTerm, selectedCategory]);

  const categories = useMemo(() => {
    const unique = new Set(products.map((product) => product.category).filter(Boolean));
    return ['ALL', ...Array.from(unique)];
  }, [products]);

  const addToCart = (product: Product) => {
    const productId = toNumericProductId(product.id);
    if (productId <= 0) {
      toast.error('Invalid product id. Cannot add to cart.');
      return;
    }

    addItem({
      productId,
      name: product.name,
      price: product.price,
      sellerName: product.sellerName,
    });
    toast.success('Product added to cart');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Marketplace</h1>
          <p className="text-gray-600 mt-1">Browse and purchase premium learning resources</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/my-orders"
            className="flex items-center gap-2 px-4 py-2.5 border-2 border-gray-200 rounded-xl hover:bg-gray-50 transition-colors font-medium"
          >
            <Package className="w-5 h-5" />
            My Orders
          </Link>
          <Link
            to="/cart"
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors shadow-sm relative"
          >
            <ShoppingCart className="w-5 h-5" />
            Cart
            <span className="absolute -top-2 -right-2 min-w-6 h-6 px-1 bg-amber-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
              {itemsCount}
            </span>
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              type="text"
              placeholder="Search by name, description or seller..."
              className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
              className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category === 'ALL' ? 'All Categories' : category}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading && (
        <div className="bg-white rounded-2xl p-8 border border-gray-200 text-gray-600">Loading products...</div>
      )}

      {!loading && errorMessage && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-red-700 flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          {errorMessage}
        </div>
      )}

      {!loading && !errorMessage && visibleProducts.length === 0 && (
        <div className="bg-white rounded-2xl p-10 border border-gray-200 text-center text-gray-600">
          No active products with stock are available right now.
        </div>
      )}

      {!loading && !errorMessage && visibleProducts.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleProducts.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06 }}
              className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-200 hover:shadow-lg transition-all"
            >
              <div className="h-32 bg-gradient-to-r from-indigo-100 via-cyan-50 to-emerald-100 flex items-center justify-center">
                <Store className="w-10 h-10 text-indigo-500" />
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{product.name}</h3>
                  <p className="text-sm text-gray-600 mt-2 line-clamp-3">{product.description}</p>
                </div>

                <div className="text-sm text-gray-700 space-y-1">
                  <p>Category: {product.category}</p>
                  <p>Sold by: {product.sellerName}</p>
                </div>

                <div className="flex items-center gap-3 text-sm">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    <span className="font-medium">{getMockRating(toNumericProductId(product.id))}</span>
                  </div>
                  <span className="text-gray-400">•</span>
                  <span className="text-gray-600">{getMockSales(toNumericProductId(product.id))} sold</span>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                  <span className="text-2xl font-bold text-indigo-600">${product.price.toFixed(2)}</span>
                  <button
                    onClick={() => addToCart(product)}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium flex items-center gap-2"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    Add to Cart
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
