import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TouchableOpacity, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AuthProvider, useAuth } from '../frontend/src/auth/AuthContext';
import { authService } from '../frontend/src/services/authServices';

import LoginScreen from './src/screens/LoginScreen';
import ProductListScreen from './src/screens/ProductListScreen';
import ProductFormScreen from './src/screens/ProductFormScreen';
import ProductDetailScreen from './src/screens/ProductDetailScreen';

export type RootStackParamList = {
  ProductList: undefined;
  ProductForm: { product: any | null };
  ProductDetail: { productId: number };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

// Navegación interna (solo si está autenticado)
function AppNavigator() {
  const { user, isAdmin, logout } = useAuth();

  const handleLogout = () => logout();

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#6C63FF' },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: '700', fontSize: 18 },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: '#F5F5F5' },
      }}
    >
      <Stack.Screen
        name="ProductList"
        component={ProductListScreen}
        options={({ navigation }) => ({
          title: '📦 Inventario',
          headerLeft: () => (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginLeft: 0 }}>
              <Ionicons
                name={isAdmin ? 'shield-checkmark' : 'eye'}
                size={14}
                color={isAdmin ? '#FFD700' : '#A0F0ED'}
              />
              <Text style={{ color: '#fff', fontSize: 12, fontWeight: '600' }}>
                {user?.username}
              </Text>
            </View>
          ),
          headerRight: () => (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              {/* Botón "+" solo para admin */}
              {isAdmin && (
                <TouchableOpacity
                  onPress={() => navigation.navigate('ProductForm', { product: null })}
                >
                  <Ionicons name="add-circle-outline" size={26} color="#fff" />
                </TouchableOpacity>
              )}
              {/* Logout */}
              <TouchableOpacity onPress={handleLogout}>
                <Ionicons name="log-out-outline" size={24} color="#fff" />
              </TouchableOpacity>
            </View>
          ),
        })}
      />
      <Stack.Screen
        name="ProductDetail"
        component={ProductDetailScreen}
        options={{ title: 'Detalle' }}
      />
      {/* ProductForm solo accesible para admins */}
      {isAdmin && (
        <Stack.Screen
          name="ProductForm"
          component={ProductFormScreen}
          options={{ title: 'Producto' }}
        />
      )}
    </Stack.Navigator>
  );
}

// Raíz: decide si mostrar Login o la app
function Root() {
  const { user, login } = useAuth();
  const [restoring, setRestoring] = useState(true);

  // Intenta restaurar sesión guardada al iniciar
  useEffect(() => {
    authService.restoreSession().then((session) => {
      if (session) login(session.user, session.token);
      setRestoring(false);
    });
  }, []);

  if (restoring) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F0EEFF' }}>
        <ActivityIndicator size="large" color="#6C63FF" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <StatusBar style="light" />
      {user ? <AppNavigator /> : <LoginOnlyStack />}
    </NavigationContainer>
  );
}

// Stack solo para login
const LoginStack = createNativeStackNavigator();
function LoginOnlyStack() {
  return (
    <LoginStack.Navigator screenOptions={{ headerShown: false }}>
      <LoginStack.Screen name="Login" component={LoginScreen} />
    </LoginStack.Navigator>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Root />
    </AuthProvider>
  );
}