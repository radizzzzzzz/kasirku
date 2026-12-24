import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  FlatList,
  RefreshControl,
  Vibration,
  Alert,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Accelerometer } from 'expo-sensors';
import { THEME } from '../constants/theme';
import { INITIAL_CATEGORIES } from '../constants/initialData';
import { StorageService } from '../services/storage';
import { ApiClient } from '../services/api';
import { showAlert } from '../utils/alert';
import ProductCard from '../components/ProductCard';
import CartModal from '../components/CartModal';
import PaymentModal from '../components/PaymentModal';
import ReceiptModal from '../components/ReceiptModal';
import ApiStateView from '../components/ApiStateView';

export default function KasirScreen({
  products = [],
  onUpdateProducts,
  activeEmployee,
  activeShift,
  storeInfo,
  onTransactionComplete,
  isOnline = true,
}) {
  const { width: windowWidth } = useWindowDimensions();
  const numColumns = windowWidth >= 1100 ? 3 : windowWidth >= 700 ? 2 : 1;

  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState([]);
  const [isCartVisible, setIsCartVisible] = useState(false);
  const [isPaymentVisible, setIsPaymentVisible] = useState(false);
  const [isReceiptVisible, setIsReceiptVisible] = useState(false);
  const [lastTransaction, setLastTransaction] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Pull-to-refresh handler
  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const fresh = await ApiClient.fetchProductsWithHandling();
      if (fresh && Array.isArray(fresh)) {
        onUpdateProducts(fresh);
      }
    } catch (e) {
      console.warn('Kasir refresh error:', e);
    } finally {
      setIsRefreshing(false);
    }
  }, [onUpdateProducts]);

  // Cart operations
  // Ref untuk mendeteksi keranjang dan debounce goyangan (Sensor Accelerometer)
  const lastShakeTime = useRef(0);
  const cartRef = useRef(cart);
  useEffect(() => {
    cartRef.current = cart;
  }, [cart]);

  // Sensor Accelerometer: Deteksi Guncangan untuk Kosongkan Keranjang (Shake to Clear Cart)
  useEffect(() => {
    if (Platform.OS === 'web') return;

    let sub = null;
    try {
      Accelerometer.setUpdateInterval(150);
      sub = Accelerometer.addListener(({ x, y, z }) => {
        const magnitude = Math.sqrt(x * x + y * y + z * z);
        if (magnitude > 1.85) {
          const now = Date.now();
          if (now - lastShakeTime.current > 1200) {
            lastShakeTime.current = now;
            if (cartRef.current && cartRef.current.length > 0) {
              try {
                Vibration.vibrate([0, 120, 80, 120]);
              } catch (e) {}
              Alert.alert(
                'Goyangan Terdeteksi! 🔔',
                `Sensor mendeteksi guncangan perangkat. Ingin mengosongkan ${cartRef.current.length} item di keranjang belanja?`,
                [
                  { text: 'Batal', style: 'cancel' },
                  {
                    text: 'Kosongkan Keranjang',
                    style: 'destructive',
                    onPress: () => {
                      setCart([]);
                      try {
                        Vibration.vibrate(60);
                      } catch (e) {}
                    },
                  },
                ]
              );
            }
          }
        }
      });
    } catch (e) {
      console.warn('Accelerometer Kasir listener error:', e);
    }

    return () => {
      if (sub) sub.remove();
    };
  }, []);

  const handleAddToCart = useCallback((product) => {
    // Sensor Getar: Haptic feedback lembut saat menambah barang
    try {
      Vibration.vibrate(30);
    } catch (e) {}
    if (product.stock <= 0) {
      showAlert('Stok Habis', 'Produk ini sedang tidak tersedia.');
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          showAlert('Batas Stok', `Maksimal stok tersedia hanya ${product.stock}`);
          return prev;
        }
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1, notes: '' }];
    });
  }, []);

  const handleRemoveFromCart = useCallback((productId) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === productId);
      if (!existing) return prev;
      if (existing.quantity === 1) {
        return prev.filter((item) => item.id !== productId);
      }
      return prev.map((item) =>
        item.id === productId ? { ...item, quantity: item.quantity - 1 } : item
      );
    });
  }, []);

  const handleUpdateQuantity = (productId, newQty) => {
    if (newQty <= 0) {
      setCart((prev) => prev.filter((item) => item.id !== productId));
    } else {
      const prod = products.find((p) => p.id === productId);
      if (prod && newQty > prod.stock) {
        showAlert('Batas Stok', `Maksimal stok tersedia hanya ${prod.stock}`);
        return;
      }
      setCart((prev) =>
        prev.map((item) => (item.id === productId ? { ...item, quantity: newQty } : item))
      );
    }
  };

  const handleUpdateNotes = (productId, notes) => {
    setCart((prev) =>
      prev.map((item) => (item.id === productId ? { ...item, notes } : item))
    );
  };

  const handleClearCart = () => {
    showAlert('Kosongkan Keranjang', 'Apakah Anda yakin ingin menghapus semua item?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Ya, Kosongkan', style: 'destructive', onPress: () => setCart([]) },
    ]);
  };

  // Filtered Products & Cart Summary (Memoized)
  const filteredProducts = useMemo(() => {
    const query = searchQuery.toLowerCase();
    return products.filter((prod) => {
      const matchCat = selectedCategory === 'Semua' || prod.category === selectedCategory;
      const matchSearch =
        !query ||
        prod.name.toLowerCase().includes(query) ||
        prod.category.toLowerCase().includes(query);
      return matchCat && matchSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  // Lookup O(1) jumlah item di keranjang per produk
  const cartQuantityMap = useMemo(() => {
    const map = {};
    for (let i = 0; i < cart.length; i++) {
      map[cart[i].id] = cart[i].quantity;
    }
    return map;
  }, [cart]);

  const { cartTotalAmount, cartTotalQty } = useMemo(() => {
    let totalAmount = 0;
    let totalQty = 0;
    for (let i = 0; i < cart.length; i++) {
      totalAmount += cart[i].price * cart[i].quantity;
      totalQty += cart[i].quantity;
    }
    return { cartTotalAmount: totalAmount, cartTotalQty: totalQty };
  }, [cart]);

  const renderProductItem = useCallback(
    ({ item }) => (
      <View style={numColumns > 1 ? styles.gridItemWrapper : undefined}>
        <ProductCard
          product={item}
          cartQuantity={cartQuantityMap[item.id] || 0}
          onAddToCart={handleAddToCart}
          onRemoveFromCart={handleRemoveFromCart}
        />
      </View>
    ),
    [numColumns, cartQuantityMap, handleAddToCart, handleRemoveFromCart]
  );

  const keyExtractor = useCallback((item) => item.id, []);

  // Complete Payment Flow
  const handleConfirmPayment = async (paymentData) => {
    setIsPaymentVisible(false);
    setIsCartVisible(false);

    const now = new Date();
    const newTx = {
      id: `TRX-${now.getFullYear()}${(now.getMonth() + 1).toString().padStart(2, '0')}${now
        .getDate()
        .toString()
        .padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`,
      date: now.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
      time: now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      cashierId: activeEmployee ? activeEmployee.id : 'EMP-01',
      cashierName: activeEmployee ? activeEmployee.name : 'Kasir',
      shiftId: activeShift ? activeShift.id : 'DEFAULT',
      shiftName: activeShift ? activeShift.shiftName : 'Shift Umum',
      items: cart,
      subtotal: paymentData.subtotal,
      discount: paymentData.discount,
      grandTotal: paymentData.grandTotal,
      paymentMethod: paymentData.paymentMethod,
      cashGiven: paymentData.cashGiven,
      change: paymentData.change,
    };

    // 1. Reduce product stock
    const updatedProducts = products.map((prod) => {
      const inCart = cart.find((item) => item.id === prod.id);
      if (inCart) {
        return {
          ...prod,
          stock: Math.max(0, prod.stock - inCart.quantity),
          isAvailable: prod.stock - inCart.quantity > 0,
        };
      }
      return prod;
    });

    await StorageService.saveProducts(updatedProducts);
    onUpdateProducts(updatedProducts);

    // 2. Save Transaction & update active shift
    await StorageService.addTransaction(newTx);
    if (onTransactionComplete) {
      onTransactionComplete(newTx);
    }

    // Sensor Getar: Haptic feedback transaksi selesai dan nota dicetak
    try {
      Vibration.vibrate([0, 80, 50, 100]);
    } catch (e) {}

    // 3. Clear cart & open Receipt
    setCart([]);
    setLastTransaction(newTx);
    setIsReceiptVisible(true);
  };

  return (
    <View style={styles.container}>
      {/* Search & Category Filter */}
      <View style={styles.topFilterSection}>
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={18} color={THEME.colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Cari menu makanan, minuman, snack..."
            placeholderTextColor={THEME.colors.textLight}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color={THEME.colors.textLight} />
            </TouchableOpacity>
          )}
        </View>
        {/* Categories Bar */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryScroll}
        >
          {INITIAL_CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.categoryPill, isSelected && styles.categoryPillActive]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text
                  style={[
                    styles.categoryPillText,
                    isSelected && styles.categoryPillTextActive,
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Sensor Gesture Hint: Shake to Clear Cart */}
      {cart.length > 0 && (
        <View style={styles.sensorHintBar}>
          <Ionicons name="phone-portrait-outline" size={13} color={THEME.colors.primary} />
          <Text style={styles.sensorHintText}>
            Fitur Sensor: Goyangkan HP untuk mereset {cart.length} item di keranjang
          </Text>
        </View>
      )}

      {/* Product List or Empty State */}
      {products.length === 0 ? (
        <ApiStateView
          type="empty"
          title="Belum Ada Menu Kasir"
          message="Saat ini belum ada menu atau produk yang tersedia untuk dijual."
          onRetry={async () => {
            await StorageService.init();
            const defaultProds = await StorageService.getProducts();
            onUpdateProducts(defaultProds || []);
          }}
          retryLabel="Muat Menu Bawaan"
        />
      ) : (
        <FlatList
          key={`kasir-cols-${numColumns}`}
          numColumns={numColumns}
          columnWrapperStyle={numColumns > 1 ? styles.gridRow : undefined}
          data={filteredProducts}
          keyExtractor={keyExtractor}
          renderItem={renderProductItem}
          style={styles.productList}
          contentContainerStyle={[
            styles.productListContent,
            cart.length > 0 && { paddingBottom: 110 },
          ]}
          showsVerticalScrollIndicator={false}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={5}
          removeClippedSubviews={Platform.OS !== 'web'}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              colors={[THEME.colors.primary]}
              tintColor={THEME.colors.primary}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="search" size={48} color={THEME.colors.textLight} />
              <Text style={styles.emptyTitle}>Menu Tidak Ditemukan</Text>
              <Text style={styles.emptySubtitle}>
                Coba gunakan kata kunci lain atau pilih kategori berbeda.
              </Text>
            </View>
          }
        />
      )}

      {/* Floating Bottom Cart Bar */}
      {cart.length > 0 && (
        <View style={styles.floatingCart}>
          <TouchableOpacity
            style={styles.cartBarButton}
            onPress={() => setIsCartVisible(true)}
            activeOpacity={0.9}
          >
            <View style={styles.cartBarLeft}>
              <View style={styles.cartBadgeIcon}>
                <Ionicons name="bag-handle" size={20} color="#FFFFFF" />
                <View style={styles.itemCountBadge}>
                  <Text style={styles.itemCountText}>{cartTotalQty}</Text>
                </View>
              </View>
              <View style={styles.cartTextInfo}>
                <Text style={styles.cartTotalText}>
                  {StorageService.formatIDR(cartTotalAmount)}
                </Text>
                <Text style={styles.cartSubText}>{cart.length} macam item</Text>
              </View>
            </View>

            <View style={styles.cartBarRight}>
              <Text style={styles.payNowText}>Bayar</Text>
              <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
            </View>
          </TouchableOpacity>
        </View>
      )}

      {/* Cart Modal */}
      <CartModal
        visible={isCartVisible}
        cartItems={cart}
        onClose={() => setIsCartVisible(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onUpdateNotes={handleUpdateNotes}
        onClearCart={handleClearCart}
        onProceedToPayment={() => {
          setIsCartVisible(false);
          setIsPaymentVisible(true);
        }}
      />

      {/* Payment Modal */}
      <PaymentModal
        visible={isPaymentVisible}
        totalAmount={cartTotalAmount}
        onClose={() => setIsPaymentVisible(false)}
        onConfirmPayment={handleConfirmPayment}
      />

      {/* Receipt Modal */}
      <ReceiptModal
        visible={isReceiptVisible}
        transaction={lastTransaction}
        storeInfo={storeInfo}
        onClose={() => setIsReceiptVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  topFilterSection: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.border,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: THEME.colors.text,
    paddingVertical: 0,
    textAlignVertical: 'center',
  },
  categoryScroll: {
    paddingVertical: 10,
    gap: 8,
  },
  categoryPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  categoryPillActive: {
    backgroundColor: THEME.colors.primary,
    borderColor: THEME.colors.primary,
  },
  categoryPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: THEME.colors.textMuted,
  },
  sensorHintBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#EFF6FF',
    paddingVertical: 7,
    paddingHorizontal: 12,
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  sensorHintText: {
    fontSize: 11,
    fontWeight: '700',
    color: THEME.colors.primaryDark,
  },
  categoryPillTextActive: {
    color: '#FFFFFF',
  },
  productList: {
    flex: 1,
    paddingHorizontal: 16,
  },
  productListContent: {
    paddingTop: 12,
    paddingBottom: 30,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME.colors.text,
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 12,
    color: THEME.colors.textMuted,
    textAlign: 'center',
    marginTop: 6,
    paddingHorizontal: 30,
  },
  floatingCart: {
    position: 'absolute',
    bottom: 12,
    left: 16,
    right: 16,
  },
  cartBarButton: {
    backgroundColor: THEME.colors.primary,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    ...THEME.shadows.lg,
  },
  cartBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cartBadgeIcon: {
    position: 'relative',
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemCountBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: THEME.colors.danger,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  itemCountText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  cartTextInfo: {
    justifyContent: 'center',
  },
  cartTotalText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  cartSubText: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  cartBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 6,
  },
  payNowText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  gridRow: {
    gap: 10,
  },
  gridItemWrapper: {
    flex: 1,
  },
});
