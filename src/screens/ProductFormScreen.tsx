import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Switch,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { productService } from '../services/productService';
import { Product } from '../types/product';

interface FormData {
  name: string;
  description: string;
  price: string;
  stock: string;
  category: string;
  isActive: boolean;
}

const initialForm: FormData = {
  name: '',
  description: '',
  price: '',
  stock: '',
  category: '',
  isActive: true,
};

// --- COMPONENTE FIELD MOVIDO AFUERA ---
interface FieldProps {
  label: string;
  field: keyof Omit<FormData, 'isActive'>;
  placeholder: string;
  form: FormData;
  setForm: React.Dispatch<React.SetStateAction<FormData>>;
  errors: Partial<FormData>;
  setErrors: React.Dispatch<React.SetStateAction<Partial<FormData>>>;
  keyboardType?: any;
  multiline?: boolean;
  required?: boolean;
}

const Field = ({
  label,
  field,
  placeholder,
  form,
  setForm,
  errors,
  setErrors,
  keyboardType = 'default',
  multiline = false,
  required = false,
}: FieldProps) => (
  <View style={styles.fieldContainer}>
    <Text style={styles.label}>
      {label} {required && <Text style={styles.required}>*</Text>}
    </Text>
    <TextInput
      style={[styles.input, multiline && styles.inputMultiline, errors[field] && styles.inputError]}
      placeholder={placeholder}
      value={form[field] as string}
      onChangeText={(text) => {
        setForm((prev) => ({ ...prev, [field]: text }));
        if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
      }}
      keyboardType={keyboardType}
      multiline={multiline}
      numberOfLines={multiline ? 3 : 1}
      placeholderTextColor="#bbb"
    />
    {errors[field] && (
      <Text style={styles.errorText}>⚠ {errors[field]}</Text>
    )}
  </View>
);

// --- COMPONENTE PRINCIPAL ---
export default function ProductFormScreen({ navigation, route }: any) {
  const editingProduct: Product | null = route.params?.product ?? null;
  const isEditing = editingProduct !== null;

  const [form, setForm] = useState<FormData>(initialForm);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<FormData>>({});

  useEffect(() => {
    if (isEditing && editingProduct) {
      setForm({
        name: editingProduct.name,
        description: editingProduct.description ?? '',
        price: String(editingProduct.price),
        stock: String(editingProduct.stock),
        category: editingProduct.category ?? '',
        isActive: editingProduct.isActive,
      });
    }
    navigation.setOptions({
      title: isEditing ? 'Editar Producto' : 'Nuevo Producto',
    });
  }, []);

  const validate = (): boolean => {
    const newErrors: Partial<FormData> = {};
    if (!form.name.trim()) newErrors.name = 'El nombre es obligatorio';
    if (!form.price.trim()) {
      newErrors.price = 'El precio es obligatorio';
    } else if (isNaN(Number(form.price)) || Number(form.price) < 0) {
      newErrors.price = 'El precio debe ser un número positivo';
    }
    if (!form.stock.trim()) {
      newErrors.stock = 'El stock es obligatorio';
    } else if (isNaN(Number(form.stock)) || Number(form.stock) < 0) {
      newErrors.stock = 'El stock debe ser un número positivo';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim() || undefined,
        price: parseFloat(form.price),
        stock: parseInt(form.stock),
        category: form.category.trim() || undefined,
        isActive: form.isActive,
      };

      if (isEditing && editingProduct) {
        await productService.update(editingProduct.id, payload);
        Alert.alert('✅ Éxito', 'Producto actualizado correctamente', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        await productService.create(payload);
        Alert.alert('✅ Éxito', 'Producto creado correctamente', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      }
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Field 
          label="Nombre" 
          field="name" 
          placeholder="Ej: Laptop Dell XPS 15" 
          required 
          form={form} 
          setForm={setForm} 
          errors={errors} 
          setErrors={setErrors} 
        />
        <Field
          label="Descripción"
          field="description"
          placeholder="Descripción del producto..."
          multiline
          form={form} 
          setForm={setForm} 
          errors={errors} 
          setErrors={setErrors} 
        />
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Field
              label="Precio"
              field="price"
              placeholder="0.00"
              keyboardType="decimal-pad"
              required
              form={form} 
              setForm={setForm} 
              errors={errors} 
              setErrors={setErrors} 
            />
          </View>
          <View style={{ width: 16 }} />
          <View style={{ flex: 1 }}>
            <Field
              label="Stock"
              field="stock"
              placeholder="0"
              keyboardType="number-pad"
              required
              form={form} 
              setForm={setForm} 
              errors={errors} 
              setErrors={setErrors} 
            />
          </View>
        </View>
        <Field 
          label="Categoría" 
          field="category" 
          placeholder="Ej: Electrónica" 
          form={form} 
          setForm={setForm} 
          errors={errors} 
          setErrors={setErrors} 
        />

        <View style={styles.switchRow}>
          <Text style={styles.label}>Estado del producto</Text>
          <View style={styles.switchContainer}>
            <Text style={[styles.switchLabel, !form.isActive && styles.switchLabelActive]}>
              Inactivo
            </Text>
            <Switch
              value={form.isActive}
              onValueChange={(value) => setForm((prev) => ({ ...prev, isActive: value }))}
              trackColor={{ false: '#ddd', true: '#C5C1FF' }}
              thumbColor={form.isActive ? '#6C63FF' : '#aaa'}
            />
            <Text style={[styles.switchLabel, form.isActive && styles.switchLabelActive]}>
              Activo
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Ionicons name={isEditing ? 'save' : 'add-circle'} size={20} color="#fff" />
              <Text style={styles.submitText}>
                {isEditing ? ' Guardar cambios' : ' Crear producto'}
              </Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.cancelBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.cancelText}>Cancelar</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  content: { padding: 16, paddingBottom: 40 },
  fieldContainer: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', color: '#444', marginBottom: 6 },
  required: { color: '#FF5252' },
  input: {
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#333',
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
  },
  inputMultiline: { height: 90, textAlignVertical: 'top' },
  inputError: { borderColor: '#FF5252' },
  errorText: { fontSize: 12, color: '#FF5252', marginTop: 4 },
  row: { flexDirection: 'row' },
  switchRow: { marginBottom: 20 },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 6,
  },
  switchLabel: { fontSize: 14, color: '#bbb' },
  switchLabelActive: { color: '#6C63FF', fontWeight: '600' },
  submitBtn: {
    backgroundColor: '#6C63FF',
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 12,
    elevation: 3,
    shadowColor: '#6C63FF',
    shadowOpacity: 0.35,
    shadowRadius: 8,
  },
  submitBtnDisabled: { opacity: 0.6 },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  cancelBtn: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#ddd',
  },
  cancelText: { color: '#888', fontSize: 15 },
});