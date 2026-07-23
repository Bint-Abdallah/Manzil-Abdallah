import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Colors } from '../constants/Colors';

interface SurahNumberBadgeProps {
  number: number;
  size?: number;
}

export default function SurahNumberBadge({ number, size = 40 }: SurahNumberBadgeProps) {
  return (
    <View style={{ width: size, height: size }}>
      <Image
        source={require('../assets/images/surah_badge.png')}
        style={{ width: size, height: size, position: 'absolute' }}
      />
      <View style={[StyleSheet.absoluteFillObject, styles.center]}>
        <Text style={[styles.text, { fontSize: size * 0.35 }]}>{number}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: Colors.primary,
    fontWeight: 'bold',
  },
});
