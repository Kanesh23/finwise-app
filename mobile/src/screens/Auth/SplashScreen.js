// ============================================
// Splash Screen
// ============================================
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { darkTheme } from '../../theme/colors';

export default function SplashScreen({ navigation }) {
  const scale = useRef(new Animated.Value(0.8)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, friction: 5, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 1, duration: 600, useNativeDriver: true })
    ]).start();

    const timer = setTimeout(() => {
      navigation.replace('Login');
    }, 1600);
    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: darkTheme.background }]}>
      <Animated.View style={{ transform: [{ scale }], opacity }}>
        <Text style={styles.logo}>💠</Text>
        <Text style={styles.title}>FinWise</Text>
        <Text style={styles.subtitle}>Your money, made clear.</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logo: { fontSize: 56, textAlign: 'center' },
  title: { fontSize: 32, fontWeight: '800', color: '#fff', textAlign: 'center', marginTop: 8 },
  subtitle: { fontSize: 14, color: '#9298B3', textAlign: 'center', marginTop: 6 }
});
