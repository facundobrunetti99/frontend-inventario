import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Alert, ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { productService } from '../services/productService';
import { Product } from '../types/product';
import { useAuth } from '../auth/AuthContext';

export default function ProductDetailScreen({ navigation, route }: any) {
  const { productId } = route.params;
  const { isAdmin } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProduct = async () => {
    try {
      const data = await productService.getById(productId);
      setProduct(data);
      navigation.setOptions({ title: data.name });
    } catch (error: any) {
      Alert.alert('Error', error.message, [
        { text: 'Volver', onPress: () => navigation.goBack() },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      loadProduct();
    }, [productId]),
  );

  const handleDelete = () => {
    Alert.alert(
      'Eliminar producto',
      `¿Estás seguro de eliminar "${product?.name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await productService.delete(productId);
              navigation.goBack();
            } catch (error: any) {
              Alert.alert('Error', error.message);
            }
          },
        },
      ],
    );
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#6C63FF" />
      </View>
    );
  }

  if (!product) return null;

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('es-AR', {
      day: '2-digit', month: 'long', year: 'numeric',
    });

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.heroCard}>
        <View style={styles.heroTop}>
          <View style={styles.categoryChip}>
            <Ionicons name="folder-open-outline" size={13} color="#6C63FF" />
            <Text style={styles.categoryChipText}>{product.category || 'Sin categoría'}</Text>
          </View>
          <View style={[styles.statusBadge, product.isActive ? styles.statusActive : styles.statusInactive]}>
            <View style={[styles.dot, product.isActive ? styles.dotActive : styles.dotInactive]} />
            <Text style={styles.statusText}>{product.isActive ? 'Activo' : 'Inactivo'}</Text>
          </View>
        </View>
        <Text style={styles.heroName}>{product.name}</Text>
        <Text style={styles.heroPrice}>${Number(product.price).toFixed(2)}</Text>
      </View>

      {product.description && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Descripción</Text>
          <Text style={styles.description}>{product.description}</Text>
        </View>
      )}

      <View style={styles.grid}>
        <InfoCard icon="layers-outline" label="Stock disponible" value={`${product.stock} unidades`} color="#6C63FF" />
        <InfoCard icon="pricetag-outline" label="Precio" value={`$${Number(product.price).toFixed(2)}`} color="#FF6B6B" />
        <InfoCard icon="calendar-outline" label="Creado" value={formatDate(product.createdAt)} color="#4ECDC4" />
        <InfoCard icon="time-outline" label="Última actualización" value={formatDate(product.updatedAt)} color="#FFB347" />
      </View>

      {/* Acciones: solo admin */}
      {isAdmin ? (
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.editBtn}
            onPress={() => navigation.navigate('ProductForm', { product })}
          >
            <Ionicons name="pencil" size={18} color="#fff" />
            <Text style={styles.editBtnText}>Editar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
            <Ionicons name="trash-outline" size={18} color="#FF5252" />
            <Text style={styles.deleteBtnText}>Eliminar</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.readOnlyBanner}>
          <Ionicons name="eye-outline" size={16} color="#4ECDC4" />
          <Text style={styles.readOnlyText}>Solo tenés permisos de visualización</Text>
        </View>
      )}
    </ScrollView>
  );
}

function InfoCard({ icon, label, value, color }: { icon: any; label: string; value: string; color: string }) {
  return (
    <View style={styles.infoCard}>
      <View style={[styles.infoIcon, { backgroundColor: color + '18' }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  content: { padding: 16, paddingBottom: 40 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  heroCard: {
    backgroundColor: '#fff', borderRadius: 18, padding: 20, marginBottom: 16,
    elevation: 3, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 8,
  },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  categoryChip: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#F0EEFF',
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, gap: 4,
  },
  categoryChipText: { fontSize: 12, color: '#6C63FF', fontWeight: '600' },
  statusBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, gap: 5 },
  statusActive: { backgroundColor: '#E6F9EE' },
  statusInactive: { backgroundColor: '#FFE9E9' },
  dot: { width: 7, height: 7, borderRadius: 4 },
  dotActive: { backgroundColor: '#2ED573' },
  dotInactive: { backgroundColor: '#FF5252' },
  statusText: { fontSize: 12, fontWeight: '600', color: '#555' },
  heroName: { fontSize: 24, fontWeight: '800', color: '#1a1a1a', marginBottom: 8 },
  heroPrice: { fontSize: 36, fontWeight: '900', color: '#6C63FF' },

  section: {
    backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 16,
    elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4,
  },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: '#888', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 },
  description: { fontSize: 15, color: '#555', lineHeight: 22 },

  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 20 },
  infoCard: {
    backgroundColor: '#fff', borderRadius: 14, padding: 14, width: '47%',
    elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4,
  },
  infoIcon: { width: 38, height: 38, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  infoLabel: { fontSize: 11, color: '#aaa', fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  infoValue: { fontSize: 15, color: '#222', fontWeight: '700' },

  actionsRow: { flexDirection: 'row', gap: 12 },
  editBtn: {
    flex: 1, backgroundColor: '#6C63FF', borderRadius: 12, paddingVertical: 14,
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8,
    elevation: 3, shadowColor: '#6C63FF', shadowOpacity: 0.35, shadowRadius: 8,
  },
  editBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  deleteBtn: {
    flex: 1, backgroundColor: '#fff', borderRadius: 12, paddingVertical: 14,
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8,
    borderWidth: 1.5, borderColor: '#FF5252',
  },
  deleteBtnText: { color: '#FF5252', fontWeight: '700', fontSize: 15 },

  readOnlyBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#F0FFFE', borderRadius: 12, padding: 14,
    borderWidth: 1, borderColor: '#B2EDE9',
  },
  readOnlyText: { color: '#2E9E98', fontWeight: '600', fontSize: 14 },
});