import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { authService } from '../services/authServices';
import { useAuth } from '../auth/AuthContext';

export default function LoginScreen() {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ username?: string; password?: string }>({});

  const validate = (): boolean => {
    const newErrors: typeof errors = {};
    if (!username.trim()) newErrors.username = 'El usuario es obligatorio';
    if (!password.trim()) newErrors.password = 'La contraseña es obligatoria';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const { token, user } = await authService.login(username.trim(), password);
      await login(user, token);
      // La navegación la maneja App.tsx al detectar el cambio en el contexto
    } catch (err: any) {
      const msg =
        err.response?.data?.message ||
        err.message ||
        'Error de conexión con el servidor';
      Alert.alert('Error al ingresar', Array.isArray(msg) ? msg.join('\n') : msg);
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role: 'admin' | 'user') => {
    if (role === 'admin') {
      setUsername('admin');
      setPassword('admin123');
    } else {
      setUsername('usuario');
      setPassword('user123');
    }
    setErrors({});
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoBox}>
            <Ionicons name="cube" size={40} color="#fff" />
          </View>
          <Text style={styles.appName}>InventarioApp</Text>
          <Text style={styles.subtitle}>Ingresá para continuar</Text>
        </View>

        {/* Card de login */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Iniciar sesión</Text>

          {/* Usuario */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Usuario</Text>
            <View style={[styles.inputWrapper, errors.username ? styles.inputError : null]}>
              <Ionicons name="person-outline" size={18} color="#aaa" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Nombre de usuario"
                placeholderTextColor="#bbb"
                value={username}
                onChangeText={(t) => { setUsername(t); setErrors((e) => ({ ...e, username: undefined })); }}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
            {errors.username && <Text style={styles.errorText}>⚠ {errors.username}</Text>}
          </View>

          {/* Contraseña */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Contraseña</Text>
            <View style={[styles.inputWrapper, errors.password ? styles.inputError : null]}>
              <Ionicons name="lock-closed-outline" size={18} color="#aaa" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Contraseña"
                placeholderTextColor="#bbb"
                value={password}
                onChangeText={(t) => { setPassword(t); setErrors((e) => ({ ...e, password: undefined })); }}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={18}
                  color="#aaa"
                />
              </TouchableOpacity>
            </View>
            {errors.password && <Text style={styles.errorText}>⚠ {errors.password}</Text>}
          </View>

          {/* Botón ingresar */}
          <TouchableOpacity
            style={[styles.loginBtn, loading && styles.loginBtnDisabled]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="log-in-outline" size={20} color="#fff" />
                <Text style={styles.loginBtnText}>Ingresar</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Accesos rápidos de demo */}
        <View style={styles.demoSection}>
          <Text style={styles.demoTitle}>— Accesos de prueba —</Text>
          <View style={styles.demoRow}>
            <TouchableOpacity
              style={[styles.demoBtn, styles.demoBtnAdmin]}
              onPress={() => fillDemo('admin')}
            >
              <Ionicons name="shield-checkmark-outline" size={16} color="#6C63FF" />
              <Text style={styles.demoBtnText}>Admin</Text>
              <Text style={styles.demoBtnSub}>admin / admin123</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.demoBtn, styles.demoBtnUser]}
              onPress={() => fillDemo('user')}
            >
              <Ionicons name="eye-outline" size={16} color="#4ECDC4" />
              <Text style={[styles.demoBtnText, { color: '#4ECDC4' }]}>Usuario</Text>
              <Text style={styles.demoBtnSub}>usuario / user123</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Info de roles */}
        <View style={styles.rolesInfo}>
          <View style={styles.roleRow}>
            <Ionicons name="shield-checkmark" size={14} color="#6C63FF" />
            <Text style={styles.roleText}>
              <Text style={{ fontWeight: '700', color: '#6C63FF' }}>Admin: </Text>
              puede crear, editar y eliminar productos
            </Text>
          </View>
          <View style={styles.roleRow}>
            <Ionicons name="eye" size={14} color="#4ECDC4" />
            <Text style={styles.roleText}>
              <Text style={{ fontWeight: '700', color: '#4ECDC4' }}>Usuario: </Text>
              solo puede ver el inventario
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#F0EEFF',
    paddingHorizontal: 24,
    paddingBottom: 40,
    justifyContent: 'center',
  },

  header: {
    alignItems: 'center',
    marginBottom: 32,
    paddingTop: 60,
  },
  logoBox: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: '#6C63FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
    elevation: 8,
    shadowColor: '#6C63FF',
    shadowOpacity: 0.4,
    shadowRadius: 12,
  },
  appName: {
    fontSize: 28,
    fontWeight: '900',
    color: '#1a1a1a',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: '#888',
    marginTop: 4,
  },

  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    elevation: 4,
    shadowColor: '#6C63FF',
    shadowOpacity: 0.12,
    shadowRadius: 16,
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#222',
    marginBottom: 20,
  },

  fieldContainer: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: '#555', marginBottom: 6 },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F8FF',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E0E0F0',
    paddingHorizontal: 12,
  },
  inputError: { borderColor: '#FF5252' },
  inputIcon: { marginRight: 8 },
  input: { flex: 1, height: 48, fontSize: 15, color: '#333' },
  eyeBtn: { padding: 4 },
  errorText: { fontSize: 12, color: '#FF5252', marginTop: 4 },

  loginBtn: {
    backgroundColor: '#6C63FF',
    borderRadius: 14,
    paddingVertical: 15,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
    elevation: 4,
    shadowColor: '#6C63FF',
    shadowOpacity: 0.4,
    shadowRadius: 10,
  },
  loginBtnDisabled: { opacity: 0.6 },
  loginBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },

  demoSection: { alignItems: 'center', marginBottom: 16 },
  demoTitle: { fontSize: 12, color: '#aaa', marginBottom: 12, letterSpacing: 0.5 },
  demoRow: { flexDirection: 'row', gap: 12 },
  demoBtn: {
    flex: 1,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1.5,
  },
  demoBtnAdmin: { backgroundColor: '#F0EEFF', borderColor: '#C5C1FF' },
  demoBtnUser: { backgroundColor: '#F0FFFE', borderColor: '#B2EDE9' },
  demoBtnText: { fontSize: 14, fontWeight: '700' },
  demoBtnSub: { fontSize: 11, color: '#999' },

  rolesInfo: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    gap: 10,
  },
  roleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  roleText: { fontSize: 13, color: '#555', flex: 1, lineHeight: 18 },
});