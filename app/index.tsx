import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Dimensions, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { Colors } from '../constants/Colors';

const { width } = Dimensions.get('window');

export default function Index() {
  const router = useRouter();


  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkFirstLaunch();
  }, []);

  const checkFirstLaunch = async () => {
    try {
      const hasLaunched = await AsyncStorage.getItem('hasLaunched');
      if (hasLaunched === 'true') {
        router.replace('/screens/HomeScreens');
      } else {
        setIsLoading(false);
      }
    } catch (error) {
      console.error('Error checking first launch:', error);
      setIsLoading(false);
    }
  };

  const handleStart = async () => {
    try {
      await AsyncStorage.setItem('hasLaunched', 'true');
      router.push('/screens/HomeScreens');
    } catch (error) {
      console.error('Error setting first launch:', error);
      router.push('/screens/HomeScreens');
    }
  };

  if (isLoading) {
    return null;
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <LinearGradient
        colors={[Colors.primary, '#0f2916', '#000000']}
        style={styles.background}
      >
        <Animated.View
          entering={FadeInDown.delay(300).springify()}
          style={styles.imageContainer}
        >
          <Image
            source={require("./assets/images/lune.png")}
            style={styles.image}
            resizeMode="contain"
          />
        </Animated.View>

        <View style={styles.contentContainer}>
          <Animated.View entering={FadeInUp.delay(600).duration(1000)}>
            <Text style={styles.arabicTitle}>منزل عبد الله</Text>
            <Text style={styles.title}>MANZIL ABDALLAH</Text>
            <Text style={styles.subtitle}>
              Votre compagnon quotidien pour lire,{'\n'}apprendre et méditer sur le Saint Coran
            </Text>
          </Animated.View>

          <Animated.View
            entering={FadeInUp.delay(1000).springify()}
            style={styles.buttonContainer}
          >
            <TouchableOpacity
              onPress={handleStart}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={[Colors.secondary, '#B8860B']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.button}
              >
                <Text style={styles.buttonText}>Commencer</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageContainer: {
    marginTop: 50,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.secondary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
  },
  image: {
    width: width * 0.9,
    height: width * 0.9,
    maxWidth: 400,
    maxHeight: 400,
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 60,
    width: '100%',
  },
  title: {
    color: Colors.secondary,
    fontSize: 36,
    fontWeight: 'bold',
    textAlign: 'center',
    letterSpacing: 1.5,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
    marginBottom: 10,
    fontFamily: 'System', // Fallback, will use default nicely
  },
  subtitle: {
    color: '#E0E0E0',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 24,
    opacity: 0.9,
  },
  arabicTitle: {
    color: Colors.secondary,
    fontSize: 40,
    fontFamily: 'Amiri_700Bold',
    textAlign: 'center',
    marginBottom: 5,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  buttonContainer: {
    width: '100%',
    alignItems: 'center',
  },
  button: {
    paddingVertical: 16,
    paddingHorizontal: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.secondary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
});
