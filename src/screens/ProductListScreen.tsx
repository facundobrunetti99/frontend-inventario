import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  TextInput, Alert, ActivityIndicator, RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { productService } from '../services/productService';
import { Product } from '../types/product';
import { useAuth } from '../auth/AuthContext';

export default function ProductListScreen({ navigation }: any) {
  const { isAdmin } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');

  const loadProducts = async (searchText?: string) => {
    try {
      const data = await productService.getAll(searchText);
      setProducts(data);
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      loadProducts(search);
    }, []),
  );

  const handleSearch = (text: string) => {
    setSearch(text);
    loadProducts(text);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadProducts(search);
  };

  const handleDelete = (product: Product) => {
    Alert.alert(
      'Eliminar producto',
      `¿Estás seguro de eliminar "${product.name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await productService.delete(product.id);
              setProducts((prev) => prev.filter((p) => p.id !== product.id));
            } catch (error: any) {
              Alert.alert('Error', error.message);
            }
          },
        },
      ],
    );
  };

  const renderProduct = ({ item }: { item: Product }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
      activeOpacity={0.85}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.productName}>{item.name}</Text>
        <View style={[styles.badge, item.isActive ? styles.badgeActive : styles.badgeInactive]}>
          <Text style={styles.badgeText}>{item.isActive ? 'Activo' : 'Inactivo'}</Text>
        </View>
      </View>

      {item.category && <Text style={styles.category}>📂 {item.category}</Text>}
      {item.description && (
        <Text style={styles.description} numberOfLines={2}>{item.description}</Text>
      )}

      <View style={styles.cardFooter}>
        <View style={styles.priceRow}>
          <Text style={styles.price}>${Number(item.price).toFixed(2)}</Text>
          <Text style={styles.stock}>Stock: {item.stock}</Text>
        </View>

        {/* Acciones solo para admin */}
        {isAdmin && (
          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.btn, styles.btnEdit]}
              onPress={() => navigation.navigate('ProductForm', { product: item })}
            >
              <Ionicons name="pencil" size={16} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.btn, styles.btnDelete]}
              onPress={() => handleDelete(item)}
            >
              <Ionicons name="trash" size={16} color="#fff" />
            </TouchableOpacity>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#6C63FF" />
        <Text style={styles.loadingText}>Cargando productos...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Banner de rol para usuarios */}
      {!isAdmin && (
        <View style={styles.roleBanner}>
          <Ionicons name="eye" size={14} color="#4ECDC4" />
          <Text style={styles.roleBannerText}>Modo solo lectura — {products.length} producto{products.length !== 1 ? 's' : ''} en inventario</Text>
        </View>
      )}

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#888" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar por nombre o categoría..."
          value={search}
          onChangeText={handleSearch}
          placeholderTextColor="#aaa"
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => handleSearch('')}>
            <Ionicons name="close-circle" size={20} color="#888" />
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={products}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderProduct}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="cube-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No hay productos</Text>
            <Text style={styles.emptySubText}>
              {search ? 'Intenta con otro término de búsqueda' : 'No hay productos cargados aún'}
            </Text>
          </View>
        }
      />

      {/* FAB solo para admin */}
      {isAdmin && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate('ProductForm', { product: null })}
        >
          <Ionicons name="add" size={32} color="#fff" />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 10, color: '#888', fontSize: 14 },

  roleBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F0FFFE',
    borderBottomWidth: 1,
    borderBottomColor: '#B2EDE9',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  roleBannerText: { fontSize: 13, color: '#2E9E98', fontWeight: '600' },

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    margin: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, height: 46, fontSize: 15, color: '#333' },

  list: { paddingHorizontal: 12, paddingBottom: 90 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  productName: { fontSize: 17, fontWeight: '700', color: '#222', flex: 1 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  badgeActive: { backgroundColor: '#E6F9EE' },
  badgeInactive: { backgroundColor: '#FFE9E9' },
  badgeText: { fontSize: 11, fontWeight: '600', color: '#333' },
  category: { fontSize: 13, color: '#888', marginBottom: 4 },
  description: { fontSize: 13, color: '#666', marginBottom: 8 },

  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 8,
  },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  price: { fontSize: 18, fontWeight: '800', color: '#6C63FF' },
  stock: { fontSize: 13, color: '#888' },
  actions: { flexDirection: 'row', gap: 8 },
  btn: { padding: 8, borderRadius: 8 },
  btnEdit: { backgroundColor: '#6C63FF' },
  btnDelete: { backgroundColor: '#FF5252' },

  empty: { alignItems: 'center', paddingTop: 80 },
  emptyText: { fontSize: 18, color: '#aaa', fontWeight: '600', marginTop: 12 },
  emptySubText: { fontSize: 14, color: '#ccc', marginTop: 4, textAlign: 'center' },

  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#6C63FF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#6C63FF',
    shadowOpacity: 0.4,
    shadowRadius: 10,
  },
});